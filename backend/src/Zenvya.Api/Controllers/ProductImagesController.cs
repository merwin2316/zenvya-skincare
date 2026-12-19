using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Zenvya.Api.Media;

namespace Zenvya.Api.Controllers;

[ApiController, Route("api/v1/images")]
public sealed class ProductImagesController(ProductImageStore images) : ControllerBase
{
    [AllowAnonymous, HttpGet("{fileName}")]
    public IActionResult Image(string fileName)
    {
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        Response.Headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
        var contentType = ProductImageStore.ContentType(fileName);
        var stream = contentType is null ? null : images.Open(fileName);
        if (stream is null) { Response.Headers.CacheControl = "no-store"; return NotFound(); }
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(stream, contentType!);
    }
}
