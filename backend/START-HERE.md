# ZENVYA product API: first backend milestone

**Admin update:** If your database and frontend API connection are already running, follow `../ADMIN-SETUP.md` for the new admin migration and account creation. Keep your existing InitialCatalog migration. The setup below remains a reference for a fresh database.

Goal: read the five ZENVYA sample products from SQL Server through a separate ASP.NET Core Web API.

This starter contains C# source. Its .NET build, EF migrations and database calls have not been executed in the authoring environment because the .NET SDK and SQL Server are unavailable there. Run the checks below on your laptop before relying on it.

## 1. Put the folder in your project

Extract the ZIP. Copy its backend folder into your existing frontend project:

    C:\Users\merwi\Desktop\Github\zenvya_skincare\backend

Your current app, components, public, and package.json stay in their existing places. The C# solution is inside backend; frontend commands still run from zenvya_skincare.

Keep the frontend terminal running. Open a second PowerShell terminal.

## 2. Check your development tools

    dotnet --list-sdks
    sqllocaldb info

This starter targets **.NET 10**. The SDK list must include a 10.0.xxx entry, not just a runtime. If missing, install the .NET 10 SDK from [Microsoft's download page](https://dotnet.microsoft.com/en-us/download/dotnet/10.0), then reopen VS Code. The included global.json selects an installed .NET 10 SDK.

The default database connection uses Windows SQL Server Express LocalDB, instance MSSQLLocalDB. LocalDB is a database engine; installing SQL Server Management Studio alone does not install it. Follow [Microsoft's LocalDB setup](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb) if needed.

If you already use an ordinary SQL Server instance, use it with the alternative connection setting in step 4; LocalDB is not mandatory.

## 3. Restore and build

From the existing frontend folder:

    cd backend
    dotnet tool restore
    dotnet restore Zenvya.slnx
    dotnet build Zenvya.slnx --no-restore

Continue only after Build succeeded. The local tool manifest pins dotnet-ef; a globally installed EF tool is unnecessary. EF Core packages and the tool use the same version, 10.0.12.

## 4. Create the development database

The included development connection uses:

    Server=(localdb)\MSSQLLocalDB;Database=ZenvyaDev;Trusted_Connection=True;TrustServerCertificate=True;

This database is for sample development data. Check the database name before running migration commands; use a fresh development database if ZenvyaDev is already used for something else.

For LocalDB, start the existing instance:

    sqllocaldb start MSSQLLocalDB

If sqllocaldb info showed no MSSQLLocalDB instance, create it once with:

    sqllocaldb create MSSQLLocalDB -s

If the utility is unavailable, resolve the LocalDB installation or configure your existing SQL Server first.

For an existing SQL Server instance using Windows authentication, set this in the same terminal, replacing the server name with yours:

    $env:ConnectionStrings__Zenvya = "Server=YOUR_SERVER_NAME;Database=ZenvyaDev;Trusted_Connection=True;TrustServerCertificate=True;"

Use user secrets or environment variables for any SQL login/password. Do not commit credentials. The local development certificate setting above is not a production TLS configuration.

Now run these one at a time from backend:

    $env:ASPNETCORE_ENVIRONMENT = "Development"
    dotnet ef migrations add InitialCatalog --project src/Zenvya.Infrastructure --startup-project src/Zenvya.Api --output-dir Data/Migrations
    dotnet ef database update --project src/Zenvya.Infrastructure --startup-project src/Zenvya.Api

Generate InitialCatalog only once. It produces the migration and model snapshot from the C# model on your machine. Keep those generated migration files in your repository. On future runs, use database update for pending migrations rather than generating another initial migration. Nothing in the app deletes or automatically recreates your database.

A fresh initial migration now creates the catalog and Identity tables, and inserts five sample products, five categories and seven variants. Administrator accounts are created separately by the terminal command in ADMIN-SETUP.md. No customer records or orders are seeded.

## 5. Start the API

    dotnet run --project src/Zenvya.Api --launch-profile http

The API listens on http://localhost:5080. Leave this terminal open.

Open these addresses in your browser:

- http://localhost:5080/health — confirms the API process is running.
- http://localhost:5080/api/v1/products — confirms the database can return products.
- http://localhost:5080/api/v1/products/hair-serum — returns one product.
- http://localhost:5080/api/v1/categories — returns the five categories.

There is no Swagger UI in this small first milestone. JSON endpoints can be opened directly; requests.http also contains requests for an HTTP client.

## 6. Verify the milestone

Open a third terminal:

    $catalog = Invoke-RestMethod "http://localhost:5080/api/v1/products"
    $catalog.Count
    $catalog | Select-Object id, name, category, isSample

Expect five products and isSample set to True.

    $serum = Invoke-RestMethod "http://localhost:5080/api/v1/products/hair-serum"
    $serum.variants | Select-Object id, label, pricePaise, demoLimit

Expect serum-30 at 64900 paise and serum-50 at 94900 paise. These are the current frontend's sample prices, not approved selling prices. Try an unknown product slug to confirm a 404 response.

For database persistence, stop and restart the API, then request the products again. The data lives in SQL Server, not a C# in-memory list at request time.

## What each project does

| Project | Purpose |
| --- | --- |
| Zenvya.Domain | Product, category and variant entities |
| Zenvya.Application | Response DTOs and the catalog-reader contract |
| Zenvya.Infrastructure | EF Core, SQL Server queries and sample seed definitions |
| Zenvya.Api | HTTP controllers, dependency injection and CORS configuration |

Example request: the controller asks ICatalogReader for products, SqlCatalogReader queries SQL Server through EF Core, and the controller returns DTOs as JSON. Domain code has no dependency on ASP.NET or EF Core.

## API contract

| Method and path | Result |
| --- | --- |
| GET /health | Process health; does not prove database access |
| GET /api/v1/products | Product array matching the current sample frontend fields |
| GET /api/v1/products?category=Hair%20Oil | Filter by category name or category ID |
| GET /api/v1/products?q=lip | Search product or category names |
| GET /api/v1/products/{slug} | Product object, or HTTP 404 |
| GET /api/v1/categories | Array of id/name/family objects |

pricePaise is integer money in INR's smallest unit. demoLimit is a preview quantity cap and is not inventory. Unapproved ingredient, benefit, usage and precaution fields remain null. Reviews remain empty. Product image paths point to files in the existing frontend's public/images; the API does not host those images.

## What happens next

The frontend API update reads products centrally when ZENVYA_API_URL is configured. It uses that catalog throughout product and bag flows. See CONNECT-API.md in the frontend root.

Protected admin editing is included in the admin update; follow ADMIN-SETUP.md in the frontend root. Real inventory remains a later feature. Customer authentication, carts tied to accounts, server-calculated checkout totals, orders, payment verification and production security come in subsequent milestones. The present read-only sample endpoints contain no private customer data.

CORS permits direct browser GET requests from http://localhost:3000. The Next.js catalog and admin connections run server-to-server, so port 3001 works without a CORS change. Authentication and antiforgery protect administrator operations independently of CORS.

## If something fails

- dotnet not recognized: install the .NET 10 SDK and reopen the editor.
- A compatible SDK was not found: run dotnet --list-sdks; install a .NET 10 SDK.
- LocalDB not recognized: verify the engine/utility installation, or set your existing SQL Server connection.
- SQL connection failed: verify the instance name and that the database engine is running.
- API returns HTTP 500: read the error in the API terminal; share the error text with credentials removed.
- Port 5080 is busy: identify the application using it; choose a different local port in launchSettings.json if necessary.
- Product images do not open on the API origin: image assets belong to the frontend.

## Sources used

- [ASP.NET Core controller API tutorial](https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api?view=aspnetcore-10.0)
- [EF Core SQL Server provider](https://learn.microsoft.com/en-us/ef/core/providers/sql-server/)
- [SQL Server Express LocalDB](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb)
- [EF Core SQL Server 10.0.12](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.SqlServer/10.0.12)
