# Zenvya Storefront Refinement Progress

## Rollback Checkpoints

- **Base `main` HEAD (untouched)**: `0a85240` (`fix(hero): refine showcase dock geometry, framing, and header spacing`)
- **Feature branch**: `feat/zenvya-premium-refinement`
- **ZV-00 baseline checkpoint (`c2006ac`)**: snapshots carried-over working-tree hero/header edits (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) onto `feat/zenvya-premium-refinement` while leaving `main` at `0a85240` (untracked `public/images/heroold.webp` left untouched).

- **ZV-01 catalog consistency checkpoint (`4722673`)**: unified `withCatalogPreviews(...)` across `/shop`, collections, global search, PDP related rituals, `/our-story`, and `/sitemap.xml` + added `tests/catalog.test.ts`.
- **ZV-02 header and hero redesign checkpoint (`cb88dfe`)**: simplified top bar to prioritize `Shop` and `Our Story`, switched to an unboxed split hero layout clear of packaging, and added an accessible `Pause motion` / `Play motion` hero video toggle.
- **ZV-03 homepage and shop simplification checkpoint (`3a07d2d`)**: simplified homepage section flow, decluttered cards with keyboard/mobile image Quick View triggers, moved Lip Balm 4-benefit block to `/products/lip-balm`, and consolidated `/shop` filters to 3 collection tabs without price slider.
- **Full-Bleed Edge-to-Edge Hero checkpoint (`8894949`)**: converted `.hero-media-stage` to full-bleed backdrop with soft smoked-plum scrim & 10% dissolve mask, wired `NEXT_PUBLIC_HERO_VIDEO_SRC` + `readyState`/abort handling so `"STATIC VIEW"` does not false-trigger.

### Rollback Instructions
- To undo `ZV-04` while keeping `8894949` on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 8894949
  ```
- Or revert only `ZV-04`:
  ```powershell
  git revert HEAD
  ```
- To undo back to `ZV-03` (`3a07d2d`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 3a07d2d
  ```
- To undo back to `ZV-02` (`cb88dfe`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard cb88dfe
  ```
- To undo back to `ZV-01` (`4722673`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 4722673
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

---

## ZV-03 — Homepage and Shop Simplification (`2026-12-30`)

### 1. Summary of Changes
- **Homepage Flow & Section Cleanup (`app/page.tsx`, `components/zenvya/product-card.tsx`, `components/zenvya/botanical-science.tsx`, `app/globals.css`)**:
  - Preserved the clean progression: Navigation -> Hero -> Six-product collection (`Daily Botanical Rituals.`) -> Botanical ingredients (`Botanicals, Quietly Sourced.`) -> Concise brand story (`OUR STORY`) -> Footer.
  - Removed decorative section numbering (`01 / SECTION 01`, `02 / SECTION 02`, `03 / SECTION 03`, `01 — 04`, and `01`–`03` story pillar numerals), removed the duplicated `.rituals-index-rail`, removed redundant header borders/meta clutter, and removed `<Reveal>` `whileInView` `opacity: 0` gating and lazy-load deferral from `OUR STORY` (`editorial.webp`) so the bottom story section is always visible without scroll-timing glitches.
- **Simplified Product Cards & Accessible Quick View (`components/zenvya/product-card.tsx`, `app/globals.css`)**:
  - Simplified cards to image + existing hover/scroll ritual video, title (`<h3>`), dynamic price, variant size chips / static size, wishlist heart toggle, and context-appropriate CTA (`Add to bag` for seeded items, `Next release` for preview-only `The Moisturizer`).
  - Removed floating `QUICK VIEW` overlay buttons, card `.sample-badge` chips, `.product-category` labels, card descriptions, and card benefit pills; made Quick View keyboard and mobile accessible via `.visual-preview-trigger` (`<button type="button" aria-label="Quick view ...">` wrapping the card visual).
- **Lip Balm Benefits Moved to Product Page (`components/zenvya/product-card.tsx`, `components/zenvya/botanical-science.tsx`, `components/zenvya/product-detail.tsx`)**:
  - Removed the `Inside the Tinted Lip Balm.` 4-benefit block from `BotanicalScienceBand` on `/`, leaving `BotanicalScienceBand` focused solely on the interactive Botanical Ingredients showcase (`Kashmiri Saffron`, `Bhringraj Leaf`, `Licorice Root`, `Crimson Hibiscus`).
  - Added `.lip-benefits-section` (`Inside the Formulation.` displaying `Intense Hydration`, `Subtle Berry Tint`, `De-Pigmentation`, and `Heals Chapped Lips`) cleanly on `/products/lip-balm` in `components/zenvya/product-detail.tsx`, and removed the `.buy-box-tag` promo chip.
- **Simplified `/shop` Filters (`components/zenvya/catalog.tsx`, `app/globals.css`)**:
  - Reduced filter tabs to **All Products**, **Haircare**, and **Skincare**, removed the `<Slider>` / `.filter-panel` sample-price slider, kept search and sorting, and included `.catalog-grid` inside the `<= 640px` 1-column responsive rule.
- **Regression Tests (`tests/catalog.test.ts`)**:
  - Added ZV-03 assertions verifying homepage cleanup, simplified product cards & context CTAs, Lip Balm benefits relocation to `product-detail.tsx`, and `/shop` 3-tab collection filtering without a price slider (`10` tests total).

### 2. Verification
- **Lint**: `pnpm exec eslint app/page.tsx components/zenvya/product-card.tsx components/zenvya/botanical-science.tsx components/zenvya/product-detail.tsx components/zenvya/catalog.tsx tests/catalog.test.ts` -> `0 errors` (6 pre-existing `@next/next/no-img-element` warnings).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Unit & regression tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `10/10 passed` (`0 failed`, `0 skipped`, `239.6ms`).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `20.1s`, TypeScript in `7.2s`, `9/9` static pages built.
- **HTTP SSR verification (`http://127.0.0.1:4010`)**: `/`, `/shop`, `/shop?collection=Skincare`, `/products/lip-balm`, `/products/moisturizer`, and `/our-story` all returned `HTTP 200` with verified SSR counts (`6 rituals to discover` on `/shop`, `3 rituals to discover · Skincare`), visible `OUR STORY`, `All Products` / `Haircare` / `Skincare` tabs, and all 4 moved benefits on `/products/lip-balm`.
- **Browser note**: Full-page `1440x900` capture before `<Reveal>` removal verified hero, 6 simplified cards, and Botanical Ingredients visually; subsequent browser pass hit a Chrome DevTools remote-debugging timeout (`list_pages` timed out awaiting approval), so post-`<Reveal>` visual inspection relied on HTTP SSR verification and unit/build checks.

---

## Full-Bleed Edge-to-Edge Hero Update (`2026-12-30`)

### 1. Summary of Changes
- **Full-Bleed Hero Backdrop & Scrim (`components/zenvya/hero-motion.tsx`, `app/page.tsx`, `app/globals.css`)**:
  - Converted `.hero-media-stage` to a full-bleed edge-to-edge backdrop (`min-height: clamp(560px, 82svh, 820px)` on desktop, `aspect-ratio: 16 / 10` stacked cleanly above copy on `<= 640px` mobile) pairing `/images/hero.webp` and `/media/hero-botanical-ritual.mp4?v=2`.
  - Applied a soft left smoked-plum gradient scrim (`linear-gradient(90deg, rgba(26,15,26,0.92) 0%, rgba(26,15,26,0.68) 34%, transparent 62%)`) alongside a 10% left dissolve mask (`left: clamp(200px, 22.5vw, 330px)` on desktop) so the unboxed left editorial copy (`SMALL-BATCH INDIAN APOTHECARY`, `Where Beauty Meets Balance.`, supporting sentence, and single warm-sand `Explore Collection →` CTA) achieves high contrast while keeping all 6 product bottles and logos crisp and completely unobstructed.
  - Positioned `PAUSE MOTION` / `PLAY MOTION` in the upper-right foliage zone on desktop and cleanly below `.hero-media-stage` on mobile (`<= 640px`), preserving `prefers-reduced-motion: reduce` static `/images/hero.webp` fallback and keeping floating white cards, product cards, and `01–04` selector pills removed.
- **`"STATIC VIEW"` Diagnosis & Video Availability Wiring (`components/zenvya/hero-motion.tsx`, `app/page.tsx`)**:
  - Wired `NEXT_PUBLIC_HERO_VIDEO_SRC` cleanly (`app/page.tsx` passes `process.env.NEXT_PUBLIC_HERO_VIDEO_SRC || HERO_BACKDROP_VIDEO_SRC`, and `HeroMediaMotion` checks explicit prop → `NEXT_PUBLIC_HERO_VIDEO_SRC` → `HERO_BACKDROP_VIDEO_SRC`) instead of letting a default parameter bypass the env variable.
  - Switched hero video `<video>` to `preload="auto"` with `el.defaultMuted = true`, hydrated `el.readyState >= 2` sync via `requestAnimationFrame`, reset `videoError(false)` on metadata/data/play events, handled `NotAllowedError` by flipping honestly to `Play motion`, and ignored transient `MEDIA_ERR_ABORTED` (`error.code === 1`) so cancelled/remounted loads on localhost no longer latch the pill on `"STATIC VIEW"`.

### 2. Verification
- **Lint**: `pnpm exec eslint components/zenvya/hero-motion.tsx app/page.tsx tests/catalog.test.ts` -> `0 errors` (2 pre-existing `@next/next/no-img-element` warnings).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Unit & regression tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `10/10 passed` (`0 failed`, `0 skipped`, `327.1ms`).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `17.3s`, TypeScript in `8.8s`, `9/9` static pages built.
- **Live Chrome DevTools verification (`http://localhost:4010/`)**:
  - `1440x900`: full-bleed `1424.8px × 738px` hero stage, all 6 bottles/logos crisp and unobstructed, zero floating cards/pills, `0px` horizontal overflow, `PAUSE MOTION` ↔ `PLAY MOTION` verified cleanly.
  - `390x844` mobile: edge-to-edge `390px × 243.75px` hero frame stacked above copy, `PAUSE MOTION` (`44px`) positioned cleanly below `.hero-media-stage`, full-width `EXPLORE COLLECTION →` CTA (`362px × 48px`), zero horizontal overflow, stable through clean desktop→mobile resize.
  - `prefers-reduced-motion: reduce`: `<video>` omitted, zero `.mp4` network requests, static `/images/hero.webp` active, disabled `REDUCED MOTION` state displayed.
  - **Screenshots saved**: `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv02-hero-fullbleed-1440x900.png` and `zv02-hero-fullbleed-390x844.png`.

---

## ZV-04 — Product Detail and Secondary Pages (`2026-12-30`)

### 1. Summary of Changes
- **Product Detail Refinement (`components/zenvya/product-detail.tsx`, `app/globals.css`)**:
  - Updated variant handling so fixed single-size formulations (`The Lip Balm 10 g`, `The Ubtan 100 g`, `The Hair Oil 100 ml`, `The Moisturizer 50 g`) display plain text (`Size · <label> · Single sample size`) with zero radio selector chrome, while multi-variant formulations (`The Hair Serum`, `The Shampoo`) retain the interactive `<RadioGroup>` selector and price updates.
  - Refined `previewOnly` purchase hierarchy (e.g., `The Moisturizer`): displays `UPCOMING PREVIEW`, omits quantity stepper and `Preview Buy Now`, shows `Join Next Release` + Wishlist heart, and clearly displays `"Upcoming release preview · Not yet available in the sample bag."`
  - Added clear `.detail-unapproved-note` disclosure in `.product-buy-box` and concept-profile disclaimers across unapproved accordion entries and `.lip-benefits-section` on `/products/lip-balm`, while preserving galleries, zoom, and all approved ritual videos.
- **Secondary Page Simplification (`app/our-story/page.tsx`, `app/journal/page.tsx`, `app/journal/[slug]/page.tsx`, `components/zenvya/catalog.tsx`, `app/account/page.tsx`, `app/contact/page.tsx`, `components/zenvya/contact.tsx`, `app/policies/[slug]/page.tsx`, `app/globals.css`)**:
  - Unified page top offset and typography under `.secondary-page`, removed fixed `!text-6xl` on `/our-story` (scaling `<h1>` fluidly from `40.8px` mobile), added `.story-essay` spacing, aligned `.journal-card` flex columns cleanly, centered `.account-panel` & `.account-actions` (eliminating mobile `ml-6` offset), refined `/wishlist` device-storage count & spacing, streamlined `/contact` & `/policies/[slug]` `.reading-page` actions, and kept every preview/demo notice intact.
- **Regression Tests (`tests/catalog.test.ts`)**:
  - Added ZV-04 assertions covering single-size plain text vs multi-size `RadioGroup`, `previewOnly` PDP hierarchy, `.detail-unapproved-note`, and secondary page notices/layout fixes (`11` tests total).

### 2. Verification
- **Lint**: `pnpm exec eslint components/zenvya/product-detail.tsx components/zenvya/catalog.tsx components/zenvya/contact.tsx app/our-story/page.tsx app/journal/page.tsx "app/journal/[slug]/page.tsx" app/account/page.tsx app/contact/page.tsx "app/policies/[slug]/page.tsx" tests/catalog.test.ts` -> `0 errors` (4 pre-existing `@next/next/no-img-element` warnings).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Unit & regression tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `11/11 passed` (`0 failed`, `0 skipped`, `241.7ms`).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `14.1s`, TypeScript in `8.0s`, `9/9` static pages built.
- **Live Chrome DevTools verification (`http://localhost:4010/`)**:
  - `/products/hair-serum`: `30 ml` / `50 ml` RadioGroup (`₹649` -> `₹949`), quantity stepper, `ADD TO BAG`, `PREVIEW BUY NOW`, `RITUAL` video (`hair-serum-ritual.mp4?v=1` `206`/`304`), and unapproved disclosure verified cleanly.
  - `/products/moisturizer`: `50 g · Single sample size` plain text, no quantity stepper or `Preview Buy Now`, `JOIN NEXT RELEASE`, and upcoming-release notice verified cleanly.
  - `/products/lip-balm` (`1440x900` & `390x844` mobile): `10 g · Single sample size` plain text, `Inside the Formulation.` 4 benefits + disclaimer, and `RITUAL` video (`lip-balm-ritual.mp4?v=2` `206`) with zero horizontal overflow.
  - `/our-story` (`1440x900` & `390x844`), `/journal`, `/journal/a-moment-for-yourself`, `/wishlist`, `/account` (`390x844`), `/contact`, `/policies/privacy`: all verified cleanly with zero app console/network errors and zero horizontal overflow.
  - **Screenshots saved**: `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv04-moisturizer-1440x900.png`, `zv04-lipbalm-390x844.png`, and `zv04-account-390x844.png`.
