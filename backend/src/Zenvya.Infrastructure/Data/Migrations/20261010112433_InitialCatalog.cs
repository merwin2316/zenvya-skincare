using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Zenvya.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCatalog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Family = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Slug = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CategoryId = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Image = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    IsSample = table.Column<bool>(type: "bit", nullable: false),
                    Ingredients = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    Benefits = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    Directions = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    Precautions = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    SortOrder = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Products_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ProductVariants",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    ProductId = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Label = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    PricePaise = table.Column<int>(type: "int", nullable: false),
                    DemoLimit = table.Column<int>(type: "int", nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductVariants", x => x.Id);
                    table.CheckConstraint("CK_ProductVariants_DemoLimit", "[DemoLimit] >= 1");
                    table.CheckConstraint("CK_ProductVariants_PricePaise", "[PricePaise] >= 0");
                    table.ForeignKey(
                        name: "FK_ProductVariants_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Family", "Name", "SortOrder" },
                values: new object[,]
                {
                    { "hair-oil", "Haircare", "Hair Oil", 2 },
                    { "hair-serum", "Haircare", "Hair Serum", 0 },
                    { "lip-balm", "Skincare", "Lip Balm", 3 },
                    { "shampoo", "Haircare", "Shampoo", 1 },
                    { "ubtan", "Skincare", "Ubtan", 4 }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "Benefits", "CategoryId", "Description", "Directions", "Image", "Ingredients", "IsSample", "Name", "Precautions", "Slug", "SortOrder" },
                values: new object[,]
                {
                    { "balm", null, "lip-balm", "A small place in your everyday essentials. Discover the ZENVYA lip balm concept, a compact companion for your personal care shelf.", null, "/images/lip-balm.webp", null, true, "The Lip Balm", null, "lip-balm", 3 },
                    { "oil", null, "hair-oil", "A moment to slow down. Discover the ZENVYA hair oil concept and imagine a little more time for your personal care ritual.", null, "/images/hair-oil.webp", null, true, "The Hair Oil", null, "hair-oil", 2 },
                    { "serum", null, "hair-serum", "A considered addition to your haircare shelf. Explore the first ZENVYA hair serum concept, part of our everyday care collection.", null, "/images/hair-serum.webp", null, true, "The Hair Serum", null, "hair-serum", 0 },
                    { "shampoo", null, "shampoo", "Make space for your wash-day ritual. Meet the ZENVYA shampoo concept, designed as part of a thoughtful haircare collection.", null, "/images/shampoo.webp", null, true, "The Shampoo", null, "shampoo", 1 },
                    { "ubtan", null, "ubtan", "A familiar ritual, reimagined in the world of ZENVYA. Explore our ubtan concept, part of the first skincare collection.", null, "/images/ubtan.webp", null, true, "The Ubtan", null, "ubtan", 4 }
                });

            migrationBuilder.InsertData(
                table: "ProductVariants",
                columns: new[] { "Id", "DemoLimit", "Label", "PricePaise", "ProductId", "SortOrder" },
                values: new object[,]
                {
                    { "balm-10", 10, "10 g", 24900, "balm", 0 },
                    { "oil-100", 10, "100 ml", 59900, "oil", 0 },
                    { "serum-30", 10, "30 ml", 64900, "serum", 0 },
                    { "serum-50", 10, "50 ml", 94900, "serum", 1 },
                    { "shampoo-200", 10, "200 ml", 49900, "shampoo", 0 },
                    { "shampoo-400", 10, "400 ml", 84900, "shampoo", 1 },
                    { "ubtan-100", 10, "100 g", 39900, "ubtan", 0 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categories_Name",
                table: "Categories",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Products_CategoryId",
                table: "Products",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Products_Slug",
                table: "Products",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProductVariants_ProductId",
                table: "ProductVariants",
                column: "ProductId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProductVariants");

            migrationBuilder.DropTable(
                name: "Products");

            migrationBuilder.DropTable(
                name: "Categories");
        }
    }
}
