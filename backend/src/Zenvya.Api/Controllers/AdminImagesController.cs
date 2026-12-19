using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Zenvya.Api.Admin;
using Zenvya.Api.Media;

namespace Zenvya.Api.Controllers;

[ApiController, Route("api/admin/images")]
[Authorize(Policy = "CatalogAdministrator")]
[ServiceFilter(typeof(AdminCsrfFilter))]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AdminImagesController(ProductImageStore images, ILogger<AdminImagesController> logger) : ControllerBase
{
    [HttpPost, Consumes("multipart/form-data"), EnableRateLimiting("admin-images")]
    [RequestSizeLimit(ProductImageStore.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = ProductImageStore.MaxRequestBytes)]
    public async Task<IActionResult> Upload([FromForm] IFormFile? file, CancellationToken cancellationToken)
    {
        if (file is null || Request.Form.Files.Count != 1 || Request.Form.Count != 0)
            return BadRequest(new { error = "Choose one image to upload." });
        try
        {
            var fileName = await images.SaveAsync(file, cancellationToken);
            logger.LogInformation("Admin {AdminId} uploaded product image {Image}",
                User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, fileName);
            return StatusCode(201, new { image = "/images/uploads/" + fileName });
        }
        catch (ImageUploadException ex) { return StatusCode(ex.Status, new { error = ex.Message }); }
        catch (IOException ex)
        {
            logger.LogError(ex, "Could not save product image");
            return StatusCode(503, new { error = "The image could not be stored. Please try again." });
        }
    }
}
