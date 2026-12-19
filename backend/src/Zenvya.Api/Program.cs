using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using Zenvya.Api.Admin;
using Zenvya.Api.Media;
using Zenvya.Application.Catalog;
using Zenvya.Infrastructure.Catalog;
using Zenvya.Infrastructure.Data;

var adminCommands = args.Where(x => x is "--create-admin" or "--reset-admin-password").ToArray();
if (adminCommands.Length > 1) throw new InvalidOperationException("Choose one administrator setup command.");
var builder = WebApplication.CreateBuilder(args.Except(adminCommands).ToArray());

builder.Services.AddControllers();
builder.Services.AddProblemDetails();

var connection = builder.Configuration.GetConnectionString("Zenvya")
    ?? throw new InvalidOperationException("Configure ConnectionStrings:Zenvya.");

builder.Services.AddDbContext<ZenvyaDbContext>(options =>
    options.UseSqlServer(connection));
builder.Services.AddScoped<ICatalogReader, SqlCatalogReader>();
builder.Services.AddScoped<IAdminCatalog, SqlAdminCatalog>();
builder.Services.AddScoped<AdminCsrfFilter>();
builder.Services.AddSingleton<ProductImageStore>();
builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.Password.RequiredLength = 12;
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = true;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    options.Lockout.AllowedForNewUsers = true;
}).AddEntityFrameworkStores<ZenvyaDbContext>().AddDefaultTokenProviders();
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Zenvya.Admin";
    options.Cookie.Path = "/api/admin";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.None : CookieSecurePolicy.Always;
    options.ExpireTimeSpan = TimeSpan.FromMinutes(30);
    options.SlidingExpiration = false;
    options.Events.OnRedirectToLogin = context => { context.Response.StatusCode = 401; return Task.CompletedTask; };
    options.Events.OnRedirectToAccessDenied = context => { context.Response.StatusCode = 403; return Task.CompletedTask; };
});
builder.Services.Configure<SecurityStampValidatorOptions>(options => options.ValidationInterval = TimeSpan.FromMinutes(1));
builder.Services.AddAuthorization(options => options.AddPolicy("CatalogAdministrator", policy =>
    policy.RequireAuthenticatedUser().RequireRole("Administrator")));
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "Zenvya.Admin.Csrf";
    options.Cookie.Path = "/api/admin";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.None : CookieSecurePolicy.Always;
});
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;
    options.AddPolicy("admin-images", context => RateLimitPartition.GetFixedWindowLimiter(
        context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "anonymous",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
    options.AddPolicy("admin-login", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
});

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("Storefront", policy =>
    {
        if (allowedOrigins.Length > 0)
            policy.WithOrigins(allowedOrigins).WithMethods("GET").AllowAnyHeader();
    });
});

var app = builder.Build();
if (adminCommands.Length == 1)
{
    await AdminBootstrap.RunAsync(app.Services, adminCommands[0] == "--reset-admin-password");
    return;
}

// Log failures on the server and return standard error responses.
app.UseExceptionHandler();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseRouting();
app.UseCors("Storefront");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    name = "ZENVYA catalog API",
    stage = "Sample catalog only",
    products = "/api/v1/products",
    categories = "/api/v1/categories",
    health = "/health"
}));

// This reports process health. A successful products request verifies the database.
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

await app.RunAsync();
