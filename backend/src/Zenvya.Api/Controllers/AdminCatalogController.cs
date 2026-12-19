using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Zenvya.Api.Admin;
using Zenvya.Application.Catalog;

namespace Zenvya.Api.Controllers;

[ApiController, Route("api/admin")]
[Authorize(Policy = "CatalogAdministrator")]
[ServiceFilter(typeof(AdminCsrfFilter))]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
[RequestSizeLimit(65536)]
public sealed class AdminCatalogController(IAdminCatalog catalog, ICatalogReader reader,
    ILogger<AdminCatalogController> logger) : ControllerBase
{
    [HttpGet("products")]
    public async Task<IActionResult> Products(CancellationToken cancellationToken) => Ok(await catalog.ListAsync(cancellationToken));

    [HttpGet("categories")]
    public async Task<IActionResult> Categories(CancellationToken cancellationToken) => Ok(await reader.CategoriesAsync(cancellationToken));

    [HttpPost("products")]
    public Task<IActionResult> Create(ProductWriteRequest request, CancellationToken cancellationToken) => Save(null, request, cancellationToken);

    [HttpPut("products/{id}")]
    public Task<IActionResult> Update(string id, ProductWriteRequest request, CancellationToken cancellationToken) => Save(id, request, cancellationToken);

    [HttpPost("products/{id}/visibility")]
    public async Task<IActionResult> Visibility(string id, VisibilityRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await catalog.SetVisibilityAsync(id, request, cancellationToken);
            logger.LogInformation("Admin {AdminId} set archive={Archived} on product {ProductId}",
                User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, result.IsArchived, id);
            return Ok(result);
        }
        catch (CatalogEditException ex) { return StatusCode(ex.Status, new { error = ex.Message }); }
    }

    private async Task<IActionResult> Save(string? id, ProductWriteRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await catalog.SaveAsync(id, request, cancellationToken);
            logger.LogInformation("Admin {AdminId} saved product {ProductId}",
                User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value, result.Id);
            return StatusCode(id is null ? 201 : 200, result);
        }
        catch (CatalogEditException ex) { return StatusCode(ex.Status, new { error = ex.Message }); }
    }
}
