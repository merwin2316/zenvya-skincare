using Microsoft.AspNetCore.Mvc;
using Zenvya.Application.Catalog;

namespace Zenvya.Api.Controllers;

[ApiController]
[Route("api/v1/products")]
public sealed class ProductsController(ICatalogReader catalog) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProductDto>>> List(
        [FromQuery] string? category,
        [FromQuery] string? q,
        CancellationToken cancellationToken)
    {
        if (category?.Length > 100 || q?.Length > 100)
            return BadRequest(new { message = "Filters must be 100 characters or fewer." });

        return Ok(await catalog.ListAsync(category, q, cancellationToken));
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ProductDto>> Get(
        string slug, CancellationToken cancellationToken)
    {
        var product = await catalog.FindAsync(slug, cancellationToken);
        return product is null ? NotFound() : Ok(product);
    }
}
