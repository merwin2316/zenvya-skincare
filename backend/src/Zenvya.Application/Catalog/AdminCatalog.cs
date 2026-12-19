using System.ComponentModel.DataAnnotations;

namespace Zenvya.Application.Catalog;

public sealed record AdminProductDto(
    string Id, string Slug, string Name, string CategoryId, string Image,
    string Description, IReadOnlyList<VariantDto> Variants, string? Ingredients,
    string? Benefits, string? Directions, string? Precautions,
    int SortOrder, bool IsArchived, Guid Version);

public sealed class ProductWriteRequest
{
    [Required, StringLength(200)] public string Name { get; set; } = "";
    [Required, StringLength(120), RegularExpression("^[a-z0-9]+(?:-[a-z0-9]+)*$")]
    public string Slug { get; set; } = "";
    [Required, StringLength(40)] public string CategoryId { get; set; } = "";
    [Required, StringLength(500), RegularExpression(@"^/images/[a-zA-Z0-9_/-]+\.(webp|png|jpg|jpeg)$")]
    public string Image { get; set; } = "";
    [Required, StringLength(2000)] public string Description { get; set; } = "";
    [Required, MinLength(1), MaxLength(20)] public List<VariantWriteRequest> Variants { get; set; } = [];
    [StringLength(4000)] public string? Ingredients { get; set; }
    [StringLength(4000)] public string? Benefits { get; set; }
    [StringLength(4000)] public string? Directions { get; set; }
    [StringLength(4000)] public string? Precautions { get; set; }
    [Range(0, 10000)] public int SortOrder { get; set; }
    public Guid? Version { get; set; }
}

public sealed class VariantWriteRequest
{
    [StringLength(60)] public string? Id { get; set; }
    [Required, StringLength(60)] public string Label { get; set; } = "";
    [Range(0, 100000000)] public int PricePaise { get; set; }
    [Range(1, 99)] public int DemoLimit { get; set; } = 10;
}

public sealed class VisibilityRequest
{
    [Required] public Guid? Version { get; set; }
    public bool IsArchived { get; set; }
}

public sealed class CatalogEditException(int status, string message) : Exception(message)
{
    public int Status { get; } = status;
}

public interface IAdminCatalog
{
    Task<IReadOnlyList<AdminProductDto>> ListAsync(CancellationToken cancellationToken);
    Task<AdminProductDto> SaveAsync(string? id, ProductWriteRequest request, CancellationToken cancellationToken);
    Task<AdminProductDto> SetVisibilityAsync(string id, VisibilityRequest request, CancellationToken cancellationToken);
}
