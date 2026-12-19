using Microsoft.EntityFrameworkCore;
using Zenvya.Application.Catalog;
using Zenvya.Domain.Entities;
using Zenvya.Infrastructure.Data;

namespace Zenvya.Infrastructure.Catalog;

public sealed class SqlCatalogReader(ZenvyaDbContext db) : ICatalogReader
{
    private IQueryable<Product> Query() => db.Products
        .AsNoTracking()
        .Where(x => !x.IsArchived)
        .Include(x => x.Category)
        .Include(x => x.Variants);

    public async Task<IReadOnlyList<ProductDto>> ListAsync(
        string? category, string? query, CancellationToken cancellationToken = default)
    {
        var products = Query();
        if (!string.IsNullOrWhiteSpace(category))
        {
            var value = category.Trim();
            products = products.Where(x => x.Category.Name == value || x.CategoryId == value);
        }
        if (!string.IsNullOrWhiteSpace(query))
        {
            var value = query.Trim();
            products = products.Where(x => x.Name.Contains(value) || x.Category.Name.Contains(value));
        }
        var rows = await products.OrderBy(x => x.SortOrder).ThenBy(x => x.Id)
            .ToListAsync(cancellationToken);
        return rows.Select(Map).ToArray();
    }

    public async Task<ProductDto?> FindAsync(
        string slug, CancellationToken cancellationToken = default)
    {
        var product = await Query().SingleOrDefaultAsync(x => x.Slug == slug, cancellationToken);
        return product is null ? null : Map(product);
    }

    public async Task<IReadOnlyList<CategoryDto>> CategoriesAsync(
        CancellationToken cancellationToken = default) =>
        await db.Categories.AsNoTracking().OrderBy(x => x.SortOrder)
            .Select(x => new CategoryDto(x.Id, x.Name, x.Family))
            .ToListAsync(cancellationToken);

    private static ProductDto Map(Product product) => new(
        product.Id, product.Slug, product.Name, product.Category.Name,
        product.Category.Family, product.Image, product.Description,
        product.Variants.OrderBy(x => x.SortOrder)
            .Select(x => new VariantDto(x.Id, x.Label, x.PricePaise, x.DemoLimit)).ToArray(),
        product.IsSample, product.Ingredients, product.Benefits,
        product.Directions, product.Precautions, Array.Empty<object>());
}
