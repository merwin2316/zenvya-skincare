using Microsoft.AspNetCore.Mvc;
using Zenvya.Application.Catalog;

namespace Zenvya.Api.Controllers;

[ApiController]
[Route("api/v1/categories")]
public sealed class CategoriesController(ICatalogReader catalog) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CategoryDto>>> List(
        CancellationToken cancellationToken) =>
        Ok(await catalog.CategoriesAsync(cancellationToken));
}
