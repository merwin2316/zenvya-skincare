using System.Buffers.Binary;
using System.Text.RegularExpressions;

namespace Zenvya.Api.Media;

// Files live outside wwwroot. Only the image controller exposes validated names.
public sealed class ProductImageStore(IWebHostEnvironment environment, IConfiguration configuration)
{
    public const int MaxFileBytes = 5 * 1024 * 1024;
    public const int MaxRequestBytes = MaxFileBytes + 64 * 1024;
    private static readonly Regex StoredName = new(@"\A[a-f0-9]{32}\.(jpg|png|webp)\z", RegexOptions.CultureInvariant);
    private readonly string directory = Path.GetFullPath(configuration["Storage:ProductImagesPath"]
        ?? Path.Combine("App_Data", "product-images"), environment.ContentRootPath);

    public static string? ContentType(string fileName) => !StoredName.IsMatch(fileName) ? null :
        Path.GetExtension(fileName) switch { ".jpg" => "image/jpeg", ".png" => "image/png", ".webp" => "image/webp", _ => null };

    public async Task<string> SaveAsync(IFormFile file, CancellationToken cancellationToken)
    {
        if (file.Length < 1 || file.Length > MaxFileBytes)
            throw new ImageUploadException(file.Length > MaxFileBytes ? 413 : 400, "Choose an image between 1 byte and 5 MB.");
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (extension == ".jpeg") extension = ".jpg";
        if (extension is not (".jpg" or ".png" or ".webp"))
            throw new ImageUploadException(415, "Choose a JPG, PNG or WebP image.");

        await using var input = file.OpenReadStream();
        using var memory = new MemoryStream();
        var buffer = new byte[65536];
        int count;
        while ((count = await input.ReadAsync(buffer.AsMemory(), cancellationToken)) > 0)
        {
            if (memory.Length + count > MaxFileBytes) throw new ImageUploadException(413, "The image must be 5 MB or smaller.");
            memory.Write(buffer, 0, count);
        }
        var bytes = memory.ToArray();
        if (!MatchesFormat(bytes, extension))
            throw new ImageUploadException(415, "This file does not match its image format. Export it as JPG, PNG or WebP and try again.");

        // Never use a supplied filename for a filesystem path; replacement gets a new URL.
        Directory.CreateDirectory(directory);
        var fileName = Guid.NewGuid().ToString("N") + extension;
        var destination = Path.Combine(directory, fileName);
        var temporary = destination + ".pending";
        try
        {
            await File.WriteAllBytesAsync(temporary, bytes, cancellationToken);
            File.Move(temporary, destination, overwrite: false);
        }
        finally { if (File.Exists(temporary)) File.Delete(temporary); }
        return fileName;
    }

    public FileStream? Open(string fileName)
    {
        if (ContentType(fileName) is null) return null;
        try { return new FileStream(Path.Combine(directory, fileName), FileMode.Open, FileAccess.Read, FileShare.Read); }
        catch (FileNotFoundException) { return null; }
        catch (DirectoryNotFoundException) { return null; }
    }

    // Signature/container checks are applied server-side, independent of the browser's MIME type.
    // They are not a full image decoder or malware scanner.
    public static bool MatchesFormat(ReadOnlySpan<byte> data, string extension)
    {
        if (extension == ".jpg") return data.Length >= 4 && data[0] == 0xff && data[1] == 0xd8 && data[2] == 0xff
            && data[^2] == 0xff && data[^1] == 0xd9;
        if (extension == ".png") return data.Length >= 45
            && data[..8].SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })
            && BinaryPrimitives.ReadUInt32BigEndian(data.Slice(8, 4)) == 13
            && data.Slice(12, 4).SequenceEqual("IHDR"u8)
            && data.Slice(data.Length - 12, 8).SequenceEqual(new byte[] { 0, 0, 0, 0, 73, 69, 78, 68 });
        return extension == ".webp" && data.Length >= 20 && data[..4].SequenceEqual("RIFF"u8)
            && BinaryPrimitives.ReadUInt32LittleEndian(data.Slice(4, 4)) == (uint)(data.Length - 8)
            && data.Slice(8, 4).SequenceEqual("WEBP"u8)
            && (data.Slice(12, 4).SequenceEqual("VP8 "u8) || data.Slice(12, 4).SequenceEqual("VP8L"u8)
                || data.Slice(12, 4).SequenceEqual("VP8X"u8));
    }
}

public sealed class ImageUploadException(int status, string message) : Exception(message)
{
    public int Status { get; } = status;
}
