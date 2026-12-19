namespace Zenvya.Application.Catalog;

public interface ICatalogReader
{
    Task<IReadOnlyList<ProductDto>> ListAsync(
        string? category, string? query, CancellationToken cancellationToken = default);

    Task<ProductDto?> FindAsync(string slug, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<CategoryDto>> CategoriesAsync(
        CancellationToken cancellationToken = default);
}
