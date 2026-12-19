namespace Zenvya.Application.Catalog;

// ASP.NET Core serializes these property names as camelCase for the frontend.
public sealed record VariantDto(string Id, string Label, int PricePaise, int DemoLimit);

public sealed record ProductDto(
    string Id,
    string Slug,
    string Name,
    string Category,
    string Family,
    string Image,
    string Description,
    IReadOnlyList<VariantDto> Variants,
    bool IsSample,
    string? Ingredients,
    string? Benefits,
    string? Directions,
    string? Precautions,
    IReadOnlyList<object> Reviews);

public sealed record CategoryDto(string Id, string Name, string Family);
