namespace Zenvya.Domain.Entities;

public sealed class ProductVariant
{
    public string Id { get; set; } = "";
    public string ProductId { get; set; } = "";
    public Product Product { get; set; } = null!;
    public string Label { get; set; } = "";

    // Money uses integer paise: 64900 means INR 649.00.
    public int PricePaise { get; set; }

    // A preview quantity limit, not real stock.
    public int DemoLimit { get; set; } = 10;
    public int SortOrder { get; set; }
}
