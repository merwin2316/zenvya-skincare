using Microsoft.EntityFrameworkCore;
using Zenvya.Application.Catalog;
using Zenvya.Domain.Entities;
using Zenvya.Infrastructure.Data;

namespace Zenvya.Infrastructure.Catalog;

public sealed class SqlAdminCatalog(ZenvyaDbContext db) : IAdminCatalog
{
    public async Task<IReadOnlyList<AdminProductDto>> ListAsync(CancellationToken cancellationToken) =>
        (await db.Products.AsNoTracking().Include(p => p.Variants)
            .OrderBy(p => p.SortOrder).ThenBy(p => p.Id).ToListAsync(cancellationToken))
        .Select(Map).ToArray();

    public async Task<AdminProductDto> SaveAsync(string? id, ProductWriteRequest request, CancellationToken cancellationToken)
    {
        if (request.Variants is null || request.Variants.Count is < 1 or > 20 || request.Variants.Any(v => v is null))
            throw new CatalogEditException(400, "Add at least one valid size.");
        var suppliedIds = request.Variants.Where(v => !string.IsNullOrEmpty(v.Id)).Select(v => v.Id!).ToArray();
        if (suppliedIds.Distinct().Count() != suppliedIds.Length)
            throw new CatalogEditException(400, "Each size must have a distinct identifier.");
        if (request.Variants.Select(v => v.Label.Trim().ToUpperInvariant()).Distinct().Count() != request.Variants.Count)
            throw new CatalogEditException(400, "Give each size a different label.");
        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId, cancellationToken))
            throw new CatalogEditException(400, "Choose an existing category.");
        if (await db.Products.AnyAsync(p => p.Slug == request.Slug && p.Id != id, cancellationToken))
            throw new CatalogEditException(409, "This product address is already in use, including archived products.");

        Product product;
        if (id is null)
        {
            if (suppliedIds.Length != 0) throw new CatalogEditException(400, "New sizes must not specify an identifier.");
            product = new Product { Id = Guid.NewGuid().ToString("N") };
            db.Products.Add(product);
        }
        else
        {
            product = await db.Products.Include(p => p.Variants).SingleOrDefaultAsync(p => p.Id == id, cancellationToken)
                ?? throw new CatalogEditException(404, "Product not found.");
            CheckVersion(product, request.Version);
            if (suppliedIds.Any(variantId => product.Variants.All(v => v.Id != variantId)))
                throw new CatalogEditException(400, "A size does not belong to this product. Reload the editor.");
        }

        product.Name = request.Name.Trim();
        product.Slug = request.Slug;
        product.CategoryId = request.CategoryId;
        product.Image = request.Image;
        product.Description = request.Description.Trim();
        product.Ingredients = Clean(request.Ingredients);
        product.Benefits = Clean(request.Benefits);
        product.Directions = Clean(request.Directions);
        product.Precautions = Clean(request.Precautions);
        product.SortOrder = request.SortOrder;
        product.IsSample = true;
        product.Revision = Guid.NewGuid();

        foreach (var removed in product.Variants.Where(v => !suppliedIds.Contains(v.Id)).ToArray())
        {
            db.ProductVariants.Remove(removed);
            product.Variants.Remove(removed);
        }
        for (var i = 0; i < request.Variants.Count; i++)
        {
            var input = request.Variants[i];
            var variant = string.IsNullOrEmpty(input.Id) ? null : product.Variants.Single(v => v.Id == input.Id);
            if (variant is null)
            {
                variant = new ProductVariant { Id = Guid.NewGuid().ToString("N"), ProductId = product.Id };
                product.Variants.Add(variant);
            }
            variant.Label = input.Label.Trim();
            variant.PricePaise = input.PricePaise;
            variant.DemoLimit = input.DemoLimit;
            variant.SortOrder = i;
        }
        await CommitAsync(cancellationToken);
        return Map(product);
    }

    public async Task<AdminProductDto> SetVisibilityAsync(string id, VisibilityRequest request, CancellationToken cancellationToken)
    {
        var product = await db.Products.Include(p => p.Variants).SingleOrDefaultAsync(p => p.Id == id, cancellationToken)
            ?? throw new CatalogEditException(404, "Product not found.");
        CheckVersion(product, request.Version);
        product.IsArchived = request.IsArchived;
        product.Revision = Guid.NewGuid();
        await CommitAsync(cancellationToken);
        return Map(product);
    }

    private void CheckVersion(Product product, Guid? version)
    {
        if (version is null) throw new CatalogEditException(400, "Reload the product before saving.");
        if (product.Revision != version) throw new CatalogEditException(409, "This product changed in another session. Reload before saving.");
        db.Entry(product).Property(p => p.Revision).OriginalValue = version.Value;
    }

    private async Task CommitAsync(CancellationToken cancellationToken)
    {
        try { await db.SaveChangesAsync(cancellationToken); }
        catch (DbUpdateConcurrencyException)
        { throw new CatalogEditException(409, "This product changed in another session. Reload before saving."); }
        catch (DbUpdateException)
        { throw new CatalogEditException(409, "The product could not be saved. Check that its address is unique, then reload and retry."); }
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private static AdminProductDto Map(Product p) => new(p.Id, p.Slug, p.Name, p.CategoryId, p.Image,
        p.Description, p.Variants.OrderBy(v => v.SortOrder).Select(v => new VariantDto(v.Id, v.Label, v.PricePaise, v.DemoLimit)).ToArray(),
        p.Ingredients, p.Benefits, p.Directions, p.Precautions, p.SortOrder, p.IsArchived, p.Revision);
}
