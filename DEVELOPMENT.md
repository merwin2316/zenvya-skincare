# ZENVYA: edit and host your website

This folder contains the editable frontend source and all of its current images and fonts. Open the folder containing `package.json` in VS Code or Cursor. This is a storefront preview with an optional connection to the separate ASP.NET Core / SQL Server sample catalog. Customer login, order processing, inventory and payments are not implemented. Read `CONNECT-API.md` to run with the backend you have already set up. For the protected product editor, follow `ADMIN-SETUP.md` and open `/admin`.

## Run on your Windows laptop

1. Install Node.js 22.13 or newer and VS Code (or Cursor).
2. Extract the source ZIP and open its `zenvya-source` folder in the editor.
3. Open the editor's terminal in that folder and run:

```powershell
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev:next
```

Open `http://localhost:3000`. Saving a source file updates the development page. Stop the server with Ctrl+C. The `dev:next`, `build:next`, and `start:next` commands use standard Next.js; the existing `dev`, `build`, and `start` commands are for the Sites/Vinext preview adapter.

For a production build running locally:

```powershell
pnpm build:next
pnpm start:next
```

`pnpm typecheck` checks TypeScript. The ZIP intentionally excludes installed dependencies, generated output, Git history and local environment files. `pnpm install` recreates dependencies from the lockfile.

## Where to make changes

| What you want to change | File or folder |
| --- | --- |
| Homepage sections, headings and links | `app/page.tsx` |
| Header, footer, search and bag drawer | `components/zenvya/chrome.tsx` |
| Colours, typography, spacing and responsive breakpoints | `app/globals.css` |
| Product data in API mode | SQL Server, through the separate `backend` solution |
| Standalone sample fixtures (only when no API is configured) | `lib/zenvya/catalog.ts` |
| API response validation and connection | `lib/zenvya/catalog-api.ts`, `lib/zenvya/catalog-server.ts` |
| Product filters and listing | `components/zenvya/catalog.tsx` |
| Product detail layout | `components/zenvya/product-detail.tsx` |
| Persistent shopping bag and wishlist | `components/zenvya/store-provider.tsx` |
| Cart page and checkout preview calculations | `components/zenvya/cart.tsx` |
| Page routes, story, contact, journal and policies | `app/` |
| Product photos, campaign imagery and logos | `public/images/` |
| Local font files | `public/fonts/` |
| Page metadata, robots and sitemap | `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts` |

Prices in the sample catalog are stored in paise (100 paise = ₹1). Keep demo labels until actual details are approved. Bag and wishlist data live in the visitor's browser and are not a database.

Keep your own copy in a private Git repository so changes have version history and you can return to earlier versions. Adding the code to your own GitHub account is a separate action; this ZIP does not create a GitHub repository for you.

## Logo treatment

`public/images/zenvya-logo.jpg` is the unchanged original reference. The header and footer use `public/images/zenvya-logo-transparent.webp`, a background-removal derivative with actual alpha transparency, so their own green backgrounds show through. The original proportions of the image file and the displayed box differ; CSS `object-fit: contain` prevents stretching.

The derivative was produced with the built-in image-generation tool, then trimmed and resized for the web. Prompt: preserve the gold Z/face/leaves emblem, ZENVYA lettering and WHERE BEAUTY MEETS BALANCE tagline; remove only the green background, halos and separate lower-right sparkle; return a transparent cutout without redesigning the logo. Retain the original reference for brand review. A designer-supplied original SVG or transparent PNG can replace this derivative later.

## Laptop and mobile layout

Full desktop navigation is shown at browser widths of 1024 CSS pixels or more. Narrower windows use the navigation drawer. At 800px and 540px, the page sections adapt to tablet and mobile layouts. The main content is capped at 1320px so it remains readable on large monitors.

Review the homepage, collection, product page and bag at 1366×768, 1440×900 and 1920×1080, then 390px and 320px wide. Also check browser zoom, keyboard navigation and touch interactions. Source/build checks are not a substitute for a visual check on your actual laptop.

## Put it on your own domain

The domain is the address (for example `www.your-brand-domain.in`). Hosting is the service that builds and runs the application. Buying the address does not deploy the code.

One suitable path for this frontend is a standard Next.js host such as Vercel:

1. Keep the source in a repository that you control.
2. Import that repository into your hosting account. Select the Next.js framework preset.
3. Use Node.js 22.13+ and install with `pnpm install --frozen-lockfile`.
4. Override the build command to **`pnpm build:next`**. This matters because the default `build` script targets Sites. Leave Next.js output detection at its default (`.next`), not `dist`.
5. Set `NEXT_PUBLIC_SITE_URL` to your actual HTTPS domain; the sitemap reads this setting. The fallback remains the current private preview address.
6. Deploy and test the hosting preview. Configure access protection there if the preview must stay private: the existing ChatGPT Sites access policy does not transfer with the source.
7. Add your purchased domain in the host's project settings. Copy the DNS records the host gives you into your domain registrar's DNS settings. Configure HTTPS and your preferred `www`/root-domain redirect.

On a general Node.js server, build with `pnpm build:next` and run with `pnpm start:next`, behind an HTTPS web server/process supervisor. There is no prepared static export in this ZIP. A host accepting only HTML uploads would need a separate static-export configuration and validation; copying `.tsx` files into `public_html` does not run a Next.js app.

The present private storefront remains on Sites. Exporting source does not move or publicly expose that deployment.

## Backend connection

Keep the ASP.NET Core Web API in a separate solution with Domain, Application, Infrastructure and API projects. Host it on a .NET-capable service (Azure App Service is one option), and use a separately provisioned SQL Server or Azure SQL database. With `ZENVYA_API_URL` configured, the Next.js server reads `/api/v1/products` for the catalog. Add the backend base URL in the frontend host’s server environment, using an HTTPS address reachable by that host. Customer accounts, inventory, orders and payments require separate implementation. Administrator sign-in and product editing are covered by `ADMIN-SETUP.md`. The environment variable is server-only; do not prefix it with `NEXT_PUBLIC_`. Neither the current Sites frontend nor a standard Vercel frontend runs SQL Server or your .NET Web API.

Before a public store launch, replace all sample content, approve policies, deploy and verify the backend, implement customer authorization and review administrator access, verify stock/totals on the server, and activate payments only after approval. This prototype currently uses `noindex`; remove it only when public launch is approved. `noindex` is not access protection.

## Official hosting references

- [Next.js deployment options](https://nextjs.org/docs/app/getting-started/deploying)
- [Add a custom domain to Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
- [ASP.NET Core and Azure SQL on Azure App Service](https://learn.microsoft.com/en-us/azure/app-service/tutorial-dotnetcore-sqldb-app)

