# Connect your local ZENVYA storefront to the catalog API

Your `/api/v1/products` response confirms the ASP.NET Core API can query all five sample products from SQL Server. This update makes the frontend use those records.

## Apply this update once

1. Download `ZENVYA-api-update.zip` into your Windows Downloads folder.
2. Stop the frontend with Ctrl+C in its terminal. Keep the backend running at `http://localhost:5080` in its own terminal.
3. In PowerShell, run the following. The first archive is a backup of the frontend folders that this update changes. The update contains no backend files, migrations, database files, installed packages, credentials or local environment settings.

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
$zenvyaBackup = "..\zenvya-frontend-before-api-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
Compress-Archive -Path .\app, .\components, .\lib, .\package.json, .\tsconfig.json, .\DEVELOPMENT.md -DestinationPath $zenvyaBackup
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\ZENVYA-api-update.zip" -DestinationPath . -Force
$env:ZENVYA_API_URL = "http://localhost:5080"
pnpm.cmd run dev:next
```

If your browser downloaded the ZIP somewhere else or added a suffix to its filename, use that actual path in `Expand-Archive`. The ZIP has `app`, `components`, `lib` and other frontend files at its root; extract it beside `package.json`, not inside `backend`. No new dependency installation is required.

The API environment setting above lasts for this PowerShell session. For future sessions, add this line to a file called `.env.local` beside `package.json`, preserving any settings already in that file:

```dotenv
ZENVYA_API_URL=http://localhost:5080
```

`api.env.example` also contains the setting. Keep `.env.local` out of Git; the existing `.gitignore` already excludes it. Restart the frontend after changing environment settings. An environment variable set in your terminal takes precedence over `.env.local`.

## Check the connection

Open `http://localhost:3000/api/catalog`. The response should begin with:

```json
{"source":"api","count":5,"products":[...]}
```

This diagnostic URL verifies the Next.js server is getting data from the .NET API. `"source":"sample"` means `ZENVYA_API_URL` is not configured in the running frontend process. Status 503 means the API connection or response failed; the frontend terminal has the diagnostic message.

Then open `http://localhost:3000/shop`. The design looks the same because the database was seeded with the existing sample catalog. Product names, descriptions, images, variants and prices now come from the API. Homepage product sections, search, filters, quick view, detail pages, recommendations, wishlist, bag and preview totals use the catalog.

Check a useful shopping flow:

1. Open The Hair Serum and choose 50 ml. The sample price should be ₹949.
2. Add two to the bag. The sample subtotal should be ₹1,898.
3. In the cart, apply ZENVYA10. The sample discount should be ₹189.80 and the sample total ₹1,708.20, with demo delivery ₹0.
4. Save a product to the wishlist and refresh. The bag and wishlist should persist in this browser.
5. Stop the backend and refresh the storefront. Expect a collection-unavailable screen; it should not silently show the standalone fixtures. Restart the API and select Try again; the saved bag should return.

The catalog is loaded on the server and shared with the page. Perform a full browser refresh after changing database records to get a fresh catalog throughout the current browser session. There is no background polling. The diagnostic route sends `Cache-Control: no-store`.

## Daily startup

Terminal 1, backend:

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare\backend"
sqllocaldb start MSSQLLocalDB
dotnet run --project src/Zenvya.Api --launch-profile http
```

Terminal 2, frontend:

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
$env:ZENVYA_API_URL = "http://localhost:5080"
pnpm.cmd run dev:next
```

Open the localhost URL printed by Next.js, normally `http://localhost:3000`. Keep both terminals running. If port 3000 is occupied, use the port Next.js prints. Requests from Next.js to .NET run on the server, so this connection does not depend on browser CORS.

You do not need to create `InitialCatalog` again. Keep the migration you already generated in your backend project.

## Edit and verify

- Styling, layout and logos: the same frontend files listed in `DEVELOPMENT.md`.
- API reader and validation: `lib/zenvya/catalog-api.ts`.
- Server configuration and per-render sharing: `lib/zenvya/catalog-server.ts`.
- Catalog context and local bag: `components/zenvya/store-provider.tsx`.
- API-mode product data: the `ZenvyaDev` SQL database. The starter seed is in `backend/src/Zenvya.Infrastructure/Data/CatalogSeed.cs`; changing seed code alone does not update an existing database. Create and apply a new EF migration for intentional seed changes. Do not regenerate the initial migration.
- With no API URL configured, the standalone preview uses `sampleProducts` in `lib/zenvya/catalog.ts`. Editing those fixtures does not change API-mode product data.

Run automated checks from the frontend folder:

```powershell
pnpm.cmd run test:catalog
pnpm.cmd run typecheck
pnpm.cmd run build:next
```

The API adapter validates the sample product contract and enforces an eight-second request timeout. HTTP failures, unreachable servers and invalid JSON/data show an unavailable state; a successful empty catalog stays empty. Bag calculations use the loaded catalog’s prices and quantity limits. Browser storage is not overwritten while the catalog is unavailable.

## Scope and verification

This is a local frontend update. It does not publish or change the private hosted Sites preview. Your computer’s localhost API cannot be used by the cloud-hosted preview.

These remain sample products. The bag and wishlist are stored in this browser; orders, payments, customer accounts, live stock and server-authoritative checkout have not been added. The protected admin product editor is available at `/admin` after following `ADMIN-SETUP.md`. Do not treat `demoLimit` as real inventory.

Validation completed when preparing this update: TypeScript checking, eleven automated adapter and cart tests, and a standard Next.js production build. Browser interaction and the end-to-end connection to your laptop’s API must be checked locally using the steps above.

## Official references

- Next.js environment variables: https://nextjs.org/docs/app/guides/environment-variables
- Next.js route handlers: https://nextjs.org/docs/app/api-reference/file-conventions/route
