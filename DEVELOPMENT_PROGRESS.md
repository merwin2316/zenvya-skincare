# Zenvya Storefront Refinement Progress

## Rollback Checkpoints

- **Base `main` HEAD (untouched)**: `0a85240` (`fix(hero): refine showcase dock geometry, framing, and header spacing`)
- **Feature branch**: `feat/zenvya-premium-refinement`
- **ZV-00 baseline checkpoint (`c2006ac`)**: snapshots carried-over working-tree hero/header edits (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) onto `feat/zenvya-premium-refinement` while leaving `main` at `0a85240` (untracked `public/images/heroold.webp` left untouched).

- **ZV-01 catalog consistency checkpoint (`4722673`)**: unified `withCatalogPreviews(...)` across `/shop`, collections, global search, PDP related rituals, `/our-story`, and `/sitemap.xml` + added `tests/catalog.test.ts`.

### Rollback Instructions
- To undo `ZV-02` while keeping `ZV-01` (`4722673`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 4722673
  ```
- Or revert only `ZV-02`:
  ```powershell
  git revert HEAD
  ```
- To undo back to the `ZV-00` baseline (`c2006ac`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard c2006ac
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

---

## ZV-02 — Header and Hero Redesign (`2026-12-30`)

### 1. Summary of Changes
- **Header (`components/zenvya/header.tsx`, `app/globals.css`)**:
  - Updated desktop navigation to prioritize `Shop` (`/shop`) and `Our Story` (`/our-story`) alongside brand logo, `Search`, `Wishlist`, and `Shopping Bag`.
  - Moved secondary desktop links (`The Rituals` `/#rituals`, `Botanicals` `/#botanicals`, `The Journal` `/journal`) into the mobile navigation drawer and `components/zenvya/footer.tsx` so all routes remain accessible without header crowding.
  - Restyled `.site-header` in a cohesive translucent smoked-plum obsidian glass bar (`rgba(24, 13, 24, 0.86)`, scrolled `rgba(18, 9, 18, 0.96)`) matching `--background: #1a0f1a` and maintaining a fixed `64px` desktop / `56px` mobile height across scroll states.
- **Hero (`components/zenvya/hero-motion.tsx`, `app/page.tsx`, `app/globals.css`)**:
  - Refactored the hero into an unboxed split layout pairing left smoked-plum editorial copy (`SMALL-BATCH INDIAN APOTHECARY`, `Where Beauty Meets Balance.`, supporting sentence `Thoughtful skincare and haircare rituals rooted in Indian botanicals.`, and single primary `Explore Collection →` CTA linking to `/shop`) with a right framed `16:10` showcase holding `public/images/hero.webp` and `/media/hero-botanical-ritual.mp4?v=2`.
  - Removed the translucent hero copy card panel, floating hero product card, `01–04` product selector pills, hero baseline trust dock, and secondary philosophy CTA from the hero.
  - Added an accessible Pause/Play motion toggle button (`Pause motion` / `Play motion` / `Reduced motion` under `prefers-reduced-motion: reduce`), placed top-right over foliage on desktop/tablet and cleanly below `.hero-media-stage` on mobile (`<= 640px`) so product bottles, jars, and ZENVYA logos are never covered on any viewport or video frame.
- **Regression tests (`tests/catalog.test.ts`)**:
  - Removed the stale `hero-motion.tsx` expectation from the catalog consumer assertion and added a ZV-02 check verifying prioritized header links and removal of hero card/pill/philosophy clutter.

### 2. Verification
- **Lint**: `pnpm exec eslint components/zenvya/header.tsx components/zenvya/footer.tsx components/zenvya/hero-motion.tsx app/page.tsx tests/catalog.test.ts` -> `0 errors` (3 pre-existing `@next/next/no-img-element` warnings).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Unit & regression tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `9/9 passed` (`0 failed`, `0 skipped`, `288.1ms`).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `19.5s`, TypeScript in `8.6s`, `9/9` static pages built.
- **Live browser verification (`http://localhost:4010/`)**:
  - `1440x900` & `1280x800`: zero horizontal overflow, fixed `64.8px` header height before and after scroll, clean above-the-fold split framing with unobstructed product bottles/logos, interactive `Pause motion` / `Play motion` video control.
  - `390x844` mobile: `0px` horizontal overflow, media stage stacked cleanly above copy, `PAUSE MOTION` (`44px`) positioned cleanly below `.hero-media-stage`, primary CTA `48px` tall, header controls `44x44px`, and all secondary links verified inside the mobile drawer.
  - `prefers-reduced-motion: reduce`: `<video>` omitted, zero `.mp4` network requests, static `/images/hero.webp` active, disabled `REDUCED MOTION` state displayed.
  - Verified screenshots: `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv02-hero-1440x900.png` and `zv02-hero-390x844.png`.
