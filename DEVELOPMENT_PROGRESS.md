# Zenvya Storefront Refinement Progress

## Rollback Checkpoints

- **Base `main` HEAD (untouched)**: `0a85240` (`fix(hero): refine showcase dock geometry, framing, and header spacing`)
- **Feature branch**: `feat/zenvya-premium-refinement`
- **ZV-00 baseline checkpoint (`c2006ac`)**: snapshots carried-over working-tree hero/header edits (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) onto `feat/zenvya-premium-refinement` while leaving `main` at `0a85240` (untracked `public/images/heroold.webp` left untouched).

### Rollback Instructions
- To undo `ZV-01` while keeping the `ZV-00` baseline on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard c2006ac
  ```
- Or revert only `ZV-01`:
  ```powershell
  git revert HEAD
  ```
- To return to base `main` (`0a85240`):
  ```powershell
  git checkout main
  ```
  (If you want the carried-over working-tree hero edits restored cleanly on `main` without merging, run `git checkout c2006ac -- app/globals.css app/page.tsx components/zenvya/header.tsx components/zenvya/hero-motion.tsx`.)

---

## ZV-00 — Baseline Audit (`2026-12-30`)

### 1. Git & Workspace Baseline
- Started from `main` at `0a85240` with modified working-tree files (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) and untracked `public/images/heroold.webp`.
- Created `feat/zenvya-premium-refinement` via `git checkout -b feat/zenvya-premium-refinement`, preserving every working-tree change without altering `main`.

### 2. Scripts & Existing Tests (`package.json`)
- Lint: `pnpm run lint` (`eslint . --ignore-pattern dist --ignore-pattern .next`)
- Typecheck: `pnpm run typecheck` (`tsc --noEmit`)
- Build: `pnpm run build:next` (`next build`)
- Tests defined in `package.json`: `test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`), `test:admin` (`node --experimental-strip-types --test tests/admin.test.ts`) — `tests/` directory did not exist yet on disk.

### 3. Catalogue Data Source Audit (`store.products` vs `withCatalogPreviews`)
- `lib/zenvya/catalog.ts` (`sampleProducts`, 5 items: `serum`, `shampoo`, `oil`, `balm`, `ubtan`) is the fallback fixture fed through `getCatalog()` -> `StoreProvider` (`store.products`).
- `components/zenvya/product-slugs.ts` defines `MOISTURIZER_PREVIEW` (`id: 'moisturizer'`, `slug: 'moisturizer'`, `family: 'Skincare'`, `category: 'Barrier Cream'`, `50 g`, `54900` paise) and `withCatalogPreviews(catalog)` (6 items).
- **Pre-fix parity gaps**:
  - Homepage `#rituals`, hero `01–04` showcase, and `/products/[slug]` (`Page` / `ProductDetail`) call `withCatalogPreviews(...)` -> **6 products**.
  - `/shop`, `/shop?collection=Skincare`, `/shop?q=...` (`components/zenvya/catalog.tsx`), global search (`components/zenvya/header.tsx`), `Complete your ritual.` related cards (`components/zenvya/product-detail.tsx`), `app/our-story/page.tsx` prose (`"hair serum, shampoo, hair oil, lip balm, and ubtan"`), and `app/sitemap.ts` used raw `store.products` / hardcoded 5-item copy -> **5 products** (missing `The Moisturizer`).

### 4. Baseline Browser Verification (`http://localhost:4010/`)
- **Viewports verified**: `1440x900` and `390x844` (mobile touch) — **zero horizontal overflow**; hero & 6 `#rituals` cards rendered cleanly.
- **Screenshots saved**:
  - `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv00-baseline-1440x900.png`
  - `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv00-baseline-390x844.png`
- **Baseline count mismatch observed live**: `/` `#rituals` displayed `6 FORMULATIONS` (including `The Moisturizer`), while `/shop` displayed `5 RITUALS TO DISCOVER` without `The Moisturizer` or `Barrier Cream` filter, and `/our-story` listed 5 formulations.

---

## ZV-01 — Catalogue Consistency Root-Cause Fix (`2026-12-30`)

### 1. Root Cause
- Protected `lib/zenvya/catalog.ts` (`sampleProducts`, 5 products) seeds `StoreProvider` (`store.products`).
- `MOISTURIZER_PREVIEW` (`The Moisturizer`, `Barrier Cream`, `Skincare`, `50 g`, `₹549`) and `withCatalogPreviews(...)` in `components/zenvya/product-slugs.ts` append the 6th formulation on the frontend without altering `lib/zenvya/**` or `components/zenvya/store-provider.tsx`.
- Homepage `#rituals`, hero showcase `01–04`, and `/products/[slug]` (`ProductDetail` lookup) already read `withCatalogPreviews(...)`, whereas `/shop`, `Wishlist`, Header global search, PDP `Complete your ritual.` related cards, `/our-story`, and `/sitemap.xml` read raw `store.products` / `products` or static 5-item copy.

### 2. Changed Files (ZV-01)
- `components/zenvya/product-slugs.ts` — Exported shared catalog parity helpers: `matchesProductQuery`, `filterCatalogProducts`, and `formatCatalogProductList` alongside `MOISTURIZER_PREVIEW` and `withCatalogPreviews`.
- `components/zenvya/catalog.tsx` — Switched `CatalogView` (`/shop`, collection filter, category chips, price ceiling, search query, sort) and `Wishlist` to `withCatalogPreviews(products)` and `filterCatalogProducts(...)`, passing `previewOnly={!storeIds.has(p.id)}` to `ProductCard`.
- `components/zenvya/header.tsx` — Updated Header global search dialog to query `withCatalogPreviews(store.products)` via `matchesProductQuery`.
- `components/zenvya/product-detail.tsx` — Updated `Complete your ritual.` related formulations grid to draw from `withCatalogPreviews(store.products)` with `previewOnly={!storeIds.has(x.id)}`.
- `app/our-story/page.tsx` — Converted to async Server Component reading `getCatalog()` + `withCatalogPreviews(...)` via `formatCatalogProductList` (`hair serum, shampoo, hair oil, lip balm, ubtan, and moisturizer`).
- `app/sitemap.ts` — Included `withCatalogPreviews(products)` product URLs (`/products/moisturizer`).
- `tests/catalog.test.ts` — Added 8 Node `--experimental-strip-types` regression tests covering Shop (6 items), Skincare collection (`lip-balm`, `ubtan`, `moisturizer`), Shop search/category filters, Global search, Our Story formatting, slug aliases, and `withCatalogPreviews` consumer wiring.

### 3. Verification
- **Unit tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `8/8 passed` (`0 failed`, `0 skipped`, `247.5ms`).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Lint**: `pnpm exec eslint components/zenvya/product-slugs.ts components/zenvya/catalog.tsx components/zenvya/header.tsx components/zenvya/product-detail.tsx app/our-story/page.tsx app/sitemap.ts tests/catalog.test.ts` -> `0 errors` (5 pre-existing `@next/next/no-img-element` warnings).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `17.0s`, TypeScript in `10.1s`, `9/9` static pages built.
- **Live browser verification (`http://localhost:4010` at `1440x900`)**:
  - `/shop`: `6 RITUALS TO DISCOVER`, `BARRIER CREAM` chip + `The Moisturizer` card present; typing `"moisturizer"` filters to `1 RITUAL TO DISCOVER` (`The Moisturizer`).
  - `/shop?collection=Skincare`: `3 RITUALS TO DISCOVER · SKINCARE` (`Tinted Lip Balm`, `The Ubtan`, `The Moisturizer`).
  - Header search dialog: shows 6 default items; searching `"moisturizer"` filters to `The Moisturizer` (`Barrier Cream · ₹549` -> `/products/moisturizer`).
  - `/our-story`: `"We are beginning with hair serum, shampoo, hair oil, lip balm, ubtan, and moisturizer."`
  - `/products/moisturizer`: HTTP 200, renders `The Moisturizer` (`50 g`, `₹549`).
