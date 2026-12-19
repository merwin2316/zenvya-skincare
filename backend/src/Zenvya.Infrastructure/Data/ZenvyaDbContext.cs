using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Zenvya.Domain.Entities;

namespace Zenvya.Infrastructure.Data;

public sealed class ZenvyaDbContext(DbContextOptions<ZenvyaDbContext> options)
    : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        var categories = modelBuilder.Entity<Category>();
        categories.ToTable("Categories");
        categories.HasKey(x => x.Id);
        categories.Property(x => x.Id).HasMaxLength(40);
        categories.Property(x => x.Name).HasMaxLength(100).IsRequired();
        categories.Property(x => x.Family).HasMaxLength(30).IsRequired();
        categories.HasIndex(x => x.Name).IsUnique();

        var products = modelBuilder.Entity<Product>();
        products.ToTable("Products");
        products.HasKey(x => x.Id);
        products.Property(x => x.Revision).IsConcurrencyToken();
        products.Property(x => x.Id).HasMaxLength(40);
        products.Property(x => x.Slug).HasMaxLength(120).IsRequired();
        products.HasIndex(x => x.Slug).IsUnique();
        products.Property(x => x.Name).HasMaxLength(200).IsRequired();
        products.Property(x => x.CategoryId).HasMaxLength(40).IsRequired();
        products.Property(x => x.Image).HasMaxLength(500).IsRequired();
        products.Property(x => x.Description).HasMaxLength(2000).IsRequired();
        products.Property(x => x.Ingredients).HasMaxLength(4000);
        products.Property(x => x.Benefits).HasMaxLength(4000);
        products.Property(x => x.Directions).HasMaxLength(4000);
        products.Property(x => x.Precautions).HasMaxLength(4000);
        products.HasOne(x => x.Category).WithMany(x => x.Products)
            .HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);

        var variants = modelBuilder.Entity<ProductVariant>();
        variants.ToTable("ProductVariants", table =>
        {
            table.HasCheckConstraint("CK_ProductVariants_PricePaise", "[PricePaise] >= 0");
            table.HasCheckConstraint("CK_ProductVariants_DemoLimit", "[DemoLimit] >= 1");
        });
        variants.HasKey(x => x.Id);
        variants.Property(x => x.Id).HasMaxLength(60);
        variants.Property(x => x.ProductId).HasMaxLength(40).IsRequired();
        variants.Property(x => x.Label).HasMaxLength(60).IsRequired();
        variants.HasOne(x => x.Product).WithMany(x => x.Variants)
            .HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);

        // Deterministic sample data is inserted by the initial migration.
        categories.HasData(CatalogSeed.Categories);
        products.HasData(CatalogSeed.Products);
        variants.HasData(CatalogSeed.Variants);
    }
}
