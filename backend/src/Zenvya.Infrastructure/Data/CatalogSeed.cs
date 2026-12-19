using Zenvya.Domain.Entities;

namespace Zenvya.Infrastructure.Data;

// Mirrored from the frontend sample catalog. No product is approved for sale.
internal static class CatalogSeed
{
    public static readonly Category[] Categories =
    [
        new() { Id = "hair-serum", Name = "Hair Serum", Family = "Haircare", SortOrder = 0 },
        new() { Id = "shampoo", Name = "Shampoo", Family = "Haircare", SortOrder = 1 },
        new() { Id = "hair-oil", Name = "Hair Oil", Family = "Haircare", SortOrder = 2 },
        new() { Id = "lip-balm", Name = "Lip Balm", Family = "Skincare", SortOrder = 3 },
        new() { Id = "ubtan", Name = "Ubtan", Family = "Skincare", SortOrder = 4 },
    ];

    public static readonly Product[] Products =
    [
        new()
        {
            Id = "serum", Slug = "hair-serum", Name = "The Hair Serum",
            CategoryId = "hair-serum", Image = "/images/hair-serum.webp",
            Description = "A considered addition to your haircare shelf. Explore the first ZENVYA hair serum concept, part of our everyday care collection.",
            IsSample = true, SortOrder = 0
        },
        new()
        {
            Id = "shampoo", Slug = "shampoo", Name = "The Shampoo",
            CategoryId = "shampoo", Image = "/images/shampoo.webp",
            Description = "Make space for your wash-day ritual. Meet the ZENVYA shampoo concept, designed as part of a thoughtful haircare collection.",
            IsSample = true, SortOrder = 1
        },
        new()
        {
            Id = "oil", Slug = "hair-oil", Name = "The Hair Oil",
            CategoryId = "hair-oil", Image = "/images/hair-oil.webp",
            Description = "A moment to slow down. Discover the ZENVYA hair oil concept and imagine a little more time for your personal care ritual.",
            IsSample = true, SortOrder = 2
        },
        new()
        {
            Id = "balm", Slug = "lip-balm", Name = "The Lip Balm",
            CategoryId = "lip-balm", Image = "/images/lip-balm.webp",
            Description = "A small place in your everyday essentials. Discover the ZENVYA lip balm concept, a compact companion for your personal care shelf.",
            IsSample = true, SortOrder = 3
        },
        new()
        {
            Id = "ubtan", Slug = "ubtan", Name = "The Ubtan",
            CategoryId = "ubtan", Image = "/images/ubtan.webp",
            Description = "A familiar ritual, reimagined in the world of ZENVYA. Explore our ubtan concept, part of the first skincare collection.",
            IsSample = true, SortOrder = 4
        },
    ];

    public static readonly ProductVariant[] Variants =
    [
        new() { Id = "serum-30", ProductId = "serum", Label = "30 ml", PricePaise = 64900, DemoLimit = 10, SortOrder = 0 },
        new() { Id = "serum-50", ProductId = "serum", Label = "50 ml", PricePaise = 94900, DemoLimit = 10, SortOrder = 1 },
        new() { Id = "shampoo-200", ProductId = "shampoo", Label = "200 ml", PricePaise = 49900, DemoLimit = 10, SortOrder = 0 },
        new() { Id = "shampoo-400", ProductId = "shampoo", Label = "400 ml", PricePaise = 84900, DemoLimit = 10, SortOrder = 1 },
        new() { Id = "oil-100", ProductId = "oil", Label = "100 ml", PricePaise = 59900, DemoLimit = 10, SortOrder = 0 },
        new() { Id = "balm-10", ProductId = "balm", Label = "10 g", PricePaise = 24900, DemoLimit = 10, SortOrder = 0 },
        new() { Id = "ubtan-100", ProductId = "ubtan", Label = "100 g", PricePaise = 39900, DemoLimit = 10, SortOrder = 0 },
    ];
}
