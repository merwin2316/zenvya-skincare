# ZENVYA: local admin product editor

This update adds `/admin` to your local Next.js frontend and protected catalog management to your .NET API. It builds on the frontend API update already applied to your laptop.

You can sign in, create products in the existing categories, edit product details, add/remove sizes, set sample prices, and archive/restore products. Prices entered in rupees are stored as integer paise. All products remain samples. Orders, payments, live inventory and customer accounts are separate future features.

## 1. Apply the update

Download `ZENVYA-admin-update.zip` into Downloads. Stop both the frontend and backend terminals with Ctrl+C before applying it.

Run in PowerShell, one command at a time:

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
$zenvyaBackup = "..\zenvya-before-admin-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
Compress-Archive -Path .\app, .\components, .\lib, .\tests, .\package.json, .\next.config.ts, .\DEVELOPMENT.md, .\CONNECT-API.md, .\backend\src, .\backend\START-HERE.md -DestinationPath $zenvyaBackup
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\ZENVYA-admin-update.zip" -DestinationPath . -Force
```

If the downloaded ZIP has a different name or location, use its actual path. Extract into the folder containing your frontend `package.json`. Its `backend` folder merges with your existing backend. The ZIP contains changed/new source files only and never replaces your local environment settings, tool manifest, database or generated migration files. The source backup above is not a database backup.

## 2. Restore and build the backend

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare\backend"
$env:ASPNETCORE_ENVIRONMENT = "Development"
sqllocaldb start MSSQLLocalDB
dotnet restore Zenvya.slnx
dotnet build Zenvya.slnx --no-restore
```

Continue only after `Build succeeded`. The new package is `Microsoft.AspNetCore.Identity.EntityFrameworkCore` 10.0.12, matching your existing EF packages. If a command fails, copy that error before running later commands.

## 3. Add the new database migration

Keep the `InitialCatalog` migration you already created. Generate a new migration once:

```powershell
dotnet ef migrations add AddAdminCatalog --project src/Zenvya.Infrastructure --startup-project src/Zenvya.Api --output-dir Data/Migrations
dotnet ef database update --project src/Zenvya.Infrastructure --startup-project src/Zenvya.Api
```

This adds ASP.NET Core Identity tables and product archive/revision fields. Your existing five products and variant IDs remain. No migrations are shipped because your original migration and snapshot were generated on your machine. Keep both migrations in your repository. On subsequent startups, do not generate `AddAdminCatalog` again.

## 4. Create your administrator

Still in the backend folder:

```powershell
dotnet run --project src/Zenvya.Api --launch-profile http -- --create-admin
```

Enter your chosen admin email and a password when prompted. The password must have 12–256 characters, including uppercase, lowercase, a number and a symbol. Password entry is hidden: no dots or characters appear while typing. Press Enter, then enter it again to confirm. Keep the password private; do not paste it into chat or source code.

This creates the account and Administrator role in SQL Server, then exits. There is no default password and no public registration endpoint.

Start the backend normally:

```powershell
dotnet run --project src/Zenvya.Api --launch-profile http
```

Leave it running at `http://localhost:5080`.

## 5. Start the frontend

In the other PowerShell terminal:

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
$env:ZENVYA_API_URL = "http://localhost:5080"
pnpm.cmd run dev:next --hostname localhost
```

Use the Local address printed by Next.js. If it prints port 3001, open:

- Admin sign-in: `http://localhost:3001/admin`
- Shop: `http://localhost:3001/shop`
- Catalog check: `http://localhost:3001/api/catalog`

If the terminal prints 3000 or another port, substitute that port in each URL. You can keep using Incognito to avoid the extension warning previously observed. Both servers must stay running. No additional frontend dependency installation is required.

For future sessions, you may save `ZENVYA_API_URL=http://localhost:5080` in `.env.local` beside `package.json`. Keep any existing settings in that file. Restart Next.js after changing settings.

## 6. First checks on your laptop

1. Before signing in, open `/api/admin/products` in a fresh Incognito window. It should return HTTP 401, with no product administration data. The public `/api/catalog` route should still work.
2. Open `/admin` and sign in with the account you created. You should see five products.
3. Edit The Lip Balm's sample price from ₹249 to ₹250 and save. Use View shop to open a fresh shop page. Confirm ₹250 appears in the product details and bag. Restore ₹249 afterward.
4. Archive The Ubtan. It should disappear from a freshly loaded shop, while remaining in the admin Archived view. Restore it and verify that it returns.
5. Add a temporary sample product with a unique address and one size. Verify that its new product page works, then archive it when finished.
6. Open the same product in two admin tabs. Save a change in the first; saving the stale second copy should show a conflict and ask you to reload.
7. Sign out. `/api/admin/products` should return 401 again. Public browsing should still work.

The editor fetches a fresh request-verification token for each write. If you leave it open until the session expires, sign in again. Refresh/reload after a reported save timeout to check whether the change was committed before retrying.

## Editing notes

- Existing variant IDs are preserved when you change their sizes or prices. Removing a variant removes it from saved sample bags on a fresh catalog load.
- Archiving hides a product from public listings, direct product lookup and the sitemap. It keeps the database record so you can restore it.
- Product addresses must be unique, including archived products. Changing an address changes the product URL; automatic redirects are not part of this update.
- Categories are the existing five categories. Creating additional categories can be added later.
- Images use local paths such as `/images/lip-balm.webp`. Put a new `.webp`, `.png`, `.jpg` or `.jpeg` file in `public/images` first, then enter its path. Image upload is not part of this update.
- Unconfirmed ingredient/benefit/direction/precaution fields may stay blank. Products remain marked as samples even after editing.
- The bag quantity limit is a preview limit, not actual inventory.
- Refresh the shop after edits to get a fresh catalog across the current browser session. View shop opens a fresh page.
- For products managed through this editor, make content changes here. EF seed-code changes in a later migration can update the same seeded records; review such migrations before applying them.

## Password reset on your computer

Stop the API and run this from the backend folder:

```powershell
dotnet run --project src/Zenvya.Api --launch-profile http -- --reset-admin-password
```

Enter the existing administrator email and the new password twice. Restart the API afterward. Password reset also clears lockout. Older sessions are rejected when their security stamps are next checked, configured here at one-minute intervals.

## Relevant source files

| What you want to edit | Location |
| --- | --- |
| Admin page and form behaviour | `components/zenvya/admin-catalog.tsx` |
| Admin styling and responsive layout | `app/admin/admin.css` |
| Rupee conversion and draft payloads | `lib/zenvya/admin-model.ts` |
| Same-origin admin request forwarding | `lib/zenvya/admin-proxy.ts` |
| .NET sign-in, current user and sign-out | `backend/src/Zenvya.Api/Controllers/AdminAuthController.cs` |
| .NET product administration endpoints | `backend/src/Zenvya.Api/Controllers/AdminCatalogController.cs` |
| Account creation and password reset command | `backend/src/Zenvya.Api/Admin/AdminBootstrap.cs` |
| Product persistence and edit conflict handling | `backend/src/Zenvya.Infrastructure/Catalog/SqlAdminCatalog.cs` |
| Identity, cookies, policy and rate limits | `backend/src/Zenvya.Api/Program.cs` |

## Access controls included

Product writes require an authenticated Administrator role in the .NET API. Sign-in uses ASP.NET Core Identity password hashing. Sessions use HttpOnly cookies with SameSite=Strict and expire after 30 minutes. Cookies require Secure outside Development. State-changing requests validate ASP.NET Core antiforgery tokens. The frontend additionally checks the Origin and only forwards allowed admin paths and named admin cookies. Repeated password failures lock the account for 15 minutes; the login endpoint also limits attempts per source IP.

The frontend does not store an admin password or bearer token in localStorage. The account bootstrap is a local terminal operation, not a web endpoint.

This update is for local development and has not changed the private hosted preview. For future HTTPS hosting, deploy and test the .NET API and configure persistent Data Protection key storage so authentication and request verification work reliably across server restarts/instances. If a reverse proxy changes the origin seen by Next.js, set `ZENVYA_ADMIN_ORIGIN` to the exact external origin (for example `https://your-domain.example`, no trailing slash). Do not use a localhost backend address on cloud hosting.

## Validation status

Completed during authoring:

- 23 frontend tests covering catalog pricing, API failure behaviour, admin route restrictions, origin/CSRF header checks, cookie forwarding, request size limits, authorization-status forwarding, and decimal price conversion.
- TypeScript validation and a standard Next.js production build.
- Static review of the .NET project references and authorization/validation paths.

Not executed in the authoring environment: the .NET build, EF migration, SQL Server operations, real Identity sign-in/antiforgery verification, and browser interaction. The authoring environment has no .NET SDK or SQL Server, and its SDK download attempt timed out. Run the backend build and the local checks above before relying on the editor.

Frontend checks, from the project root:

```powershell
pnpm.cmd run test:catalog
pnpm.cmd run test:admin
pnpm.cmd run typecheck
pnpm.cmd run build:next
```

## Official references

- [ASP.NET Core Identity](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity?view=aspnetcore-10.0)
- [ASP.NET Core antiforgery](https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery?view=aspnetcore-10.0)
- [EF Core concurrency conflicts](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
