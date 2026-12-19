namespace Zenvya.Domain.Entities;

public sealed class Product
{
    public string Id { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
    public string CategoryId { get; set; } = "";
    public Category Category { get; set; } = null!;
    public string Image { get; set; } = "";
    public string Description { get; set; } = "";
    public bool IsArchived { get; set; }
    public Guid Revision { get; set; }
    public bool IsSample { get; set; } = true;
    public string? Ingredients { get; set; }
    public string? Benefits { get; set; }
    public string? Directions { get; set; }
    public string? Precautions { get; set; }
    public int SortOrder { get; set; }
    public List<ProductVariant> Variants { get; set; } = [];
}
