# ZENVYA storefront

Private, interactive Phase 1–2 storefront preview. Built with TypeScript, React, Next.js App Router conventions, Tailwind CSS, Motion, and accessible Radix/shadcn primitives. Hosted with the Sites Vinext build adapter; the source retains the Next.js app structure and dependency.

For Windows setup, an editable-file map and future custom-domain hosting, start with [DEVELOPMENT.md](./DEVELOPMENT.md). Use `pnpm dev:next` for standard Next.js development and `pnpm build:next` / `pnpm start:next` for a standard Next.js production build. The default scripts retain the Sites hosting adapter.

## Implemented

- Responsive editorial homepage, official uploaded logo, original concept campaign images, local fonts, design tokens and reduced-motion support.
- Product/category architecture, searchable and sortable catalog with category and sample-price filtering, product detail URLs, sample variants, concept gallery/zoom, quick view and related products.
- Browser-local persistent bag and wishlist with validation, quantity limits, removal, sample coupon and integer-paise delivery calculations.
- Preview checkout, story, journal, contact/newsletter demonstration forms, account holding page and clearly labelled policy drafts.
- Metadata, sitemap, noindex for this private prototype, basic Product JSON-LD without invented Offer or review facts.
- Optional browser WebMCP catalog, bag read, and sample-bag addition tools, feature-detected. None creates an order.

## Data boundaries

All prices, product sizes, availability limits, packaging images, coupons and shipping calculations are sample data. `lib/zenvya/catalog.ts` contains typed fixtures and `CatalogRepository`; `sampleCatalog` is the current adapter. No real ingredients, benefits, reviews, certifications, stock, taxes, orders or payments have been invented. Contact and newsletter forms never transmit or persist entries. The official logo is retained unchanged as a reference; a transparent derivative is used in the header and footer.

Cart and wishlist are intentionally local to each browser (`zenvya.preview.v1`). No account sync is implied. Hosting authentication protects access to the private Site, and is not customer authentication.

## Next development stages

1. Confirm the owner's real product names, SKU variants, prices, sizes, photos, ingredient lists, benefits, directions, precautions and legal business/policy details.
2. Build a separate ASP.NET Core Web API solution (Domain, Application, Infrastructure, Api) with EF Core and SQL Server. Keep C# server code separate from this frontend. Host the .NET API on a suitable .NET service such as Azure; this frontend’s Worker host is not a SQL Server or ASP.NET runtime.
3. API resources: `/api/v1/products`, `/categories`, `/carts`, `/customers/me`, `/orders`, `/orders/{id}/tracking`. Map API DTOs to the existing catalog interface. Use server-authoritative prices and inventory, authenticated cart merge, validation, CORS allowlist and secure cookie/CSRF handling as appropriate.
4. Implement guest checkout, secure customer sign-in and order history. Add server-enforced roles and an independently protected admin area for product/category/image/inventory/order/customer/coupon/content management and real analytics. No browser-only admin password or fake role check is used here.
5. Add cloud image uploads, email and consent-aware analytics only with configured services. Connect Razorpay test mode when approved. Never trust a client total or payment callback; create orders server-side, verify payment signatures/webhooks, use idempotency and handle stock transactions.
6. Before real commerce, approve final policy documents, real product schema Offers, tax and shipping rules, accessibility and security checks. Remove noindex only when public launch is authorized.

## Run

Use the project's managed pnpm install and scripts. `pnpm dev`, `pnpm build`. The site is served through the Sites runtime for the private preview. Source and all used assets are in this repository.

## Verification of this preview

TypeScript check passed. Browser checks covered the desktop homepage, catalog filtering, wishlist, cart addition and quantity changes, and sample coupon totals. Mobile-width homepage, product page and empty bag layouts were visually checked. Pure commerce checks covered integer-paise totals, discounts, free-delivery thresholds, invalid stored data, quantity caps, and merged variants. The available browser did not expose a supported WebMCP context, so these optional tools could not be exercised.

Update of 10 October 2026: background-removed logo integrated in header/footer; compact navigation starts below 1024px. The transparent asset was inspected against the actual header green at desktop, mobile and footer sizes. Responsive CSS was reviewed, and a standard Next.js 16.3.4 production build passed (including TypeScript and all 25 generated pages). A fresh browser visual check was unavailable for this update; the browser checks above describe the earlier preview, not this update.
