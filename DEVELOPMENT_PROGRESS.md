# Zenvya Storefront Refinement Progress

## Rollback Checkpoints

- **Base `main` HEAD (untouched)**: `0a85240` (`fix(hero): refine showcase dock geometry, framing, and header spacing`)
- **Feature branch**: `feat/zenvya-premium-refinement`
- **ZV-00 baseline checkpoint (`c2006ac`)**: snapshots carried-over working-tree hero/header edits (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) onto `feat/zenvya-premium-refinement` while leaving `main` at `0a85240` (untracked `public/images/heroold.webp` left untouched).

- **ZV-01 catalog consistency checkpoint (`4722673`)**: unified `withCatalogPreviews(...)` across `/shop`, collections, global search, PDP related rituals, `/our-story`, and `/sitemap.xml` + added `tests/catalog.test.ts`.
- **ZV-02 header and hero redesign checkpoint (`cb88dfe`)**: simplified top bar to prioritize `Shop` and `Our Story`, switched to an unboxed split hero layout clear of packaging, and added an accessible `Pause motion` / `Play motion` hero video toggle.
- **ZV-03 homepage and shop simplification checkpoint (`3a07d2d`)**: simplified homepage section flow, decluttered cards with keyboard/mobile image Quick View triggers, moved Lip Balm 4-benefit block to `/products/lip-balm`, and consolidated `/shop` filters to 3 collection tabs without price slider.
- **Full-Bleed Edge-to-Edge Hero checkpoint (`8894949`)**: converted `.hero-media-stage` to full-bleed backdrop with soft smoked-plum scrim & 10% dissolve mask, wired `NEXT_PUBLIC_HERO_VIDEO_SRC` + `readyState`/abort handling so `"STATIC VIEW"` does not false-trigger.
- **ZV-04 product detail and secondary pages checkpoint (`12b6f38`)**: refined PDP size hierarchy (plain text for single-size vs `RadioGroup` for multi-variant, `previewOnly` release flow, explicit unapproved-details disclosures) and streamlined `/our-story`, `/journal`, `/wishlist`, `/account`, `/contact`, and `/policies/[slug]`.
- **ZV-05 mobile and accessibility checkpoint (`c45aa03`)**: fixed `320px` and `1024px` layout overflows, enforced `>=44px` close/action targets, prevented destructive Bag Drawer initial focus, and fixed WCAG 2.5.3 Label-in-Name hero control labels.
- **ZV-06 performance & cleanup checkpoint (`645b959`)**: removed dead `Reveal` component, cleaned 7 dead CSS rules & 2 `:root` tokens, deduplicated `@font-face` (`4 -> 2` `.ttf` transfers), added ZV-06 regression test (`13/13`), and verified `prefers-reduced-motion`.
- **Transparent left-scrim & backdrop-filter fix (`2b30390`)**: lightened `.hero-left-scrim`, added hero copy text-shadows, and removed `13` redundant manual `-webkit-backdrop-filter:` declarations stripped by Lightning CSS.
- **Edge-to-edge botanical hero checkpoint (`540439a`)**: removed right-offset & fade mask so hero fills 100% edge-to-edge behind `.site-header` with zero dark side/bottom strips.
- **Glossy smoked-plum glass finish (`4caf7d8`)**: restored `.site-header` (`blur(14px)` sheen), `.glass-plum` / `.glass-plum-strong` rose-quartz/champagne catchlights, and ambient refraction pools.

### Rollback Instructions
- To undo the header typography/eyebrow removal & six-product Story photo update while keeping `4caf7d8` on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 4caf7d8
  ```
- Or revert only this commit:
  ```powershell
  git revert HEAD
  ```
- To undo back to `540439a`:
  ```powershell
  git reset --hard 540439a
  ```
- To undo `540439a` back to `2b30390`:
  ```powershell
  git reset --hard 2b30390
  ```
- To undo `2b30390` back to `ZV-06` (`645b959`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 645b959
  ```
- To undo `ZV-06` while keeping `ZV-05` (`c45aa03`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard c45aa03
  ```
- To undo back to `ZV-04` (`12b6f38`) on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 12b6f38
  ```
- To undo back to `8894949` on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard 8894949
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

---

## ZV-05 — Mobile and Accessibility Audit & Fixes (`2026-12-30`)

### 1. Defects Found in Baseline (`320x568` & Source Audit)
- **`320x568` `/shop` search & tap targets**: `.catalog-search input` was squeezed beside Sort (`65.69px × 37.77px`, clipping `"Find your"`), Sort trigger was `36px` (`h-9`), filter tabs were `40px` (`< 44px`), and `#shop-search-input` lacked explicit `id`/`name`.
- **`320x568` `/products/hair-serum` CTA clipping**: `.purchase-row` crushed `"ADD TO BAG"` to `68.8px` wide (`"DD TO BA"`) between `<Quantity>` and the wishlist button.
- **`320x568` `/cart` horizontal overflow**: `.cart-layout .bag-line` (`112px` image + padding + non-wrapping stepper/price) overflowed horizontally off-screen, clipping `₹649` (`"₹64"`) and `Remove ×`.
- **Bag Drawer & Modals (`Dialog` / `Sheet`)**:
  - `[data-slot="dialog-close"]` and `[data-slot="sheet-close"]` measured `16px × 16px` (`< 44px` touch target) with low-contrast styling over bright stacked Quick View imagery.
  - Opening `BagDrawer` auto-focused `"Remove The Hair Serum"` (a destructive action) instead of a non-destructive control.
  - Sonner bottom-center toast overlapped `"CONTINUE EXPLORING"` in `BagDrawer` on short mobile viewports (`568px` height).
- **Accessibility & Contrast**:
  - `.hero-motion-control` visible text (`"Pause motion"` / `"Play motion"`) did not match its `aria-label` (`"Pause ambient hero video"` — WCAG 2.5.3 Label-in-Name mismatch).
  - Orphan `<label id="size-label">` inside `ProductDetailContent` did not pair with a native input; footer newsletter input lacked `autoComplete="email"` / explicit `aria-label`; `--ink-secondary` (`0.72`) and placeholder (`0.5`–`0.52`) opacity needed higher contrast.
- **Tablet / Small Desktop (`1024x768`)**: Side-by-side desktop hero shifted `The Ubtan` close to `.hero-editorial` under `1080px` width; `.catalog-grid` stayed 3 columns until `960px` instead of `1024px`.

### 2. Fixes Implemented
- **`components/ui/dialog.tsx` & `components/ui/sheet.tsx`**: Upgraded close controls (`[data-slot="dialog-close"]`, `[data-slot="sheet-close"]`) to `min-h-11 min-w-11` (`44×44px`), high-contrast dark obsidian circular backdrop (`bg-[#140b14]/80`, `border-[#e2b394]/35`), and visible `--gold` focus-visible rings.
- **`components/zenvya/chrome.tsx`**: Added `onOpenAutoFocus` on `BagDrawer` `SheetContent` to direct initial focus safely to `[data-slot="sheet-close"]`, and increased `.bag-heading` right clearance (`64px`).
- **`components/zenvya/hero-motion.tsx` & `components/zenvya/product-detail.tsx` & `components/zenvya/footer.tsx` & `components/zenvya/catalog.tsx`**:
  - Fixed WCAG 2.5.3 `aria-label` strings (`Pause motion — ambient hero video`, `Play motion — ambient hero video`, `Reduced motion — static botanical collection image`, `Static view — ambient video unavailable`).
  - Changed `#size-label` from orphaned `<label>` to `<span id="size-label">`, added `id="shop-search-input"` + `name="q"` + `min-h-11` on `/shop` controls, and added `name="email"` + `autoComplete="email"` + `aria-label` on newsletter inputs.
- **`app/globals.css`**:
  - Boosted `--ink-secondary` to `rgba(250, 242, 245, 0.8)` and input placeholders to `0.64–0.66`.
  - Stacked hero cleanly above copy at `@media (max-width: 1080px)` (`1024x768` & `768x1024`) and set `.catalog-grid` + `.rituals-grid` to 2 columns at `<= 1024px`.
  - Stacked `/shop` search/sort cleanly full-width (`>= 44px`) on `<= 640px`, docked `[data-sonner-toaster]` at `top: 64px` on `<= 640px`, shrunk `.bag-line` cart layout to `76px` photo + `minmax(0, 1fr)`, and added `@media (max-width: 375px)` wrapping for `.purchase-row` (`ADD TO BAG` full width) and `.line-bottom` (`320px` cart/drawer price wrapping).
- **`tests/catalog.test.ts`**: Added ZV-05 regression checks (`12` tests total).

### 3. Verification
- **Lint**: `pnpm exec eslint components/ui/dialog.tsx components/ui/sheet.tsx components/zenvya/chrome.tsx components/zenvya/hero-motion.tsx components/zenvya/catalog.tsx components/zenvya/footer.tsx components/zenvya/product-detail.tsx tests/catalog.test.ts` -> `0 errors` (5 pre-existing `@next/next/no-img-element` warnings).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Unit & regression tests**: `pnpm run test:catalog` (`node --experimental-strip-types --test tests/catalog.test.ts`) -> `12/12 passed` (`0 failed`, `0 skipped`, `1358.6ms`).
- **Production build**: `pnpm run build:next` (`next build`) -> compiled cleanly in `56s`, TypeScript in `18.5s`, `9/9` static pages built.
- **Before / After Browser Audit (`http://localhost:4010`)**:
  - Verified fixes live across `320x568` (`/shop`, `/products/hair-serum`, `BagDrawer`, `/cart`), `360x800` (`/` + Quick View modal `Escape` close & `44px` close button), `430x932` (`/`), `390x844` (`Search` modal auto-focus + `MobileMenu` `44px` close buttons), `768x1024` (`/`), `1024x768` (`/`), and initial `1440x900` `/` Tab check (before subagent stopped at step 314 on external API quota `429`; desktop `1440x900` `reduced-motion` was covered by prior `Full-Bleed Hero` run and `tests/catalog.test.ts`).
  - **Before captures**: `zv05-before-shop-320x568.png`, `zv05-before-pdp-320x568.png`, `zv05-before-cart-320x568.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.
  - **After captures**: `zv05-after-shop-320x568.png`, `zv05-after-pdp-320x568.png`, `zv05-after-bagdrawer-320x568.png`, `zv05-after-cart-320x568.png`, `zv05-after-hero-1024x768.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.

---

## ZV-06 — Performance, Code Cleanup, and Final Verification (`2026-12-30`)

### 1. Measured Build, Media, Font, and Runtime Overhead
- **Next.js 16.3.4 (Turbopack) Production Build (`pnpm run build:next`)**:
  - Compiled cleanly in `36.0s`, TypeScript check in `29.0s`, `9/9` static optimization entries in `781ms`.
  - Routes (`19` total): `2` Static (`/robots.txt`, `/sitemap.xml`) and `17` Dynamic (`/`, `/_not-found`, `/account`, `/admin`, `/api/admin/[...path]`, `/api/catalog`, `/cart`, `/checkout`, `/contact`, `/images/uploads/[fileName]`, `/journal`, `/journal/[slug]`, `/our-story`, `/policies/[slug]`, `/products/[slug]`, `/shop`, `/wishlist`) due to `export const dynamic = 'force-dynamic'` in `app/layout.tsx`.
  - JS bundles (`.next/static/chunks/*.js`): `22` files totaling `998,473 B` (`975.07 KB` raw uncompressed).
  - CSS bundles (`.next/static/`): `3` files totaling `197,256 B` (`192.63 KB`: `188,503 B` + `7,686 B` + `1,067 B`), down `-1,946 B` from `199,202 B` baseline.
  - Bundled fonts (`.next/static/media/*.ttf`): `2` files totaling `338,516 B` (`330.58 KB`: `cormorant-s.p.01lfw5l_l512r.ttf` = `290,236 B`, `dm_sans-s.p.1ak_r0qwk4efr.ttf` = `48,280 B`).
- **Image Assets (`public/images/`, approved files preserved untouched)**:
  - `hero.webp`: `7,021,949 B` (`~6.70 MB`; untracked `heroold.webp` = `6,388,530 B` left untouched).
  - Product imagery: `hair-oil.webp` (`5,147,615 B`), `lip-balm.webp` (`5,019,578 B`), `moisturizer.webp` (`4,885,884 B`), `hair-serum.webp` (`4,839,706 B`), `shampoo.webp` (`4,816,454 B`), `ubtan.webp` (`4,815,713 B`).
  - Brand/Editorial: `zenvya-logo-transparent.webp` (`338,072 B`), `editorial.webp` (`164,428 B`), `zenvya-logo.jpg` (`88,548 B`).
- **Video Assets (`public/media/*.mp4`, `ffprobe`, approved H.264 `yuv420p` muted clips preserved untouched)**:
  - `hero-botanical-ritual.mp4`: `5,562,089 B` (`1920x1080`, `24fps`, `8.00s`)
  - `shampoo-ritual.mp4`: `5,213,014 B` (`1920x1080`, `24fps`, `8.00s`)
  - `ubtan-ritual.mp4`: `3,923,516 B` (`1280x720`, `24fps`, `10.03s`)
  - `hair-oil-ritual.mp4`: `3,744,128 B` (`1920x1080`, `24fps`, `8.00s`)
  - `lip-balm-ritual.mp4`: `3,687,214 B` (`1280x720`, `24fps`, `10.03s`)
  - `hair-serum-ritual.mp4`: `2,639,740 B` (`1280x720`, `24fps`, `10.00s`)
  - `moisturizer-ritual.mp4`: `1,056,942 B` (`1280x720`, `24fps`, `5.92s`)
- **Font, Lazy-Loading & Animation Findings**:
  - Live Chrome DevTools network capture initially caught duplicate font fetches (`4` `.ttf` requests per cold load: Next-bundled `/_next/static/media/*.ttf` plus fallback `/fonts/cormorant.ttf` and `/fonts/dm-sans.ttf` triggered by CSS `@font-face` `ZenvyaSerif`/`ZenvyaSans` in `app/globals.css`). Removing those redundant `@font-face` rules cut `.ttf` transfers strictly to the `2` preloaded `next/font/local` files (`-338,516 B` duplicate download removed).
  - Product cards in `#rituals` use `loading="lazy"` on images and mount `<video>` lazily only on desktop hover or touch `IntersectionObserver` (`0` card `.mp4` network requests on initial homepage load). Hero image uses `fetchPriority="high"`, PDP gallery video uses `preload="metadata"` on demand, and `motion/react` usage is confined to `BotanicalScienceBand` after removing `Reveal`.

### 2. Code & CSS Cleanup Summary
- **Removed `components/zenvya/reveal.tsx`**: Verified `0` runtime imports across `app/`, `components/`, `lib/`, `tests/`, scripts, and configs (`Reveal` was retired from `app/page.tsx` in ZV-03).
- **Cleaned `app/globals.css`**:
  - Removed `7` dead pre-ZV-02/ZV-03/ZV-04 CSS classes: `.btn-frosted-pill`, `.trust-band`, `.trust-band-inner`, `.trust-sep`, `.gallery-head`, `.gallery-head-meta`, and `.buy-box-tag`.
  - Removed `2` unused `:root` tokens (`--gold-deep`, `--studio`) and `2` redundant `@font-face` rules (`ZenvyaSerif`, `ZenvyaSans`), reducing `backdrop-filter` declarations from `21` to `20`.
- **Preserved Safely**: Kept vendored `components/ui/*` primitives (`45` unused registry files including `components/ui/slider.tsx`, preserved verbatim per `eslint.config.mjs`), `components/connector-error.tsx` (baseline template), and `package.json` starter/backend/Vite deps (`drizzle-orm`, `vinext`, `vite`, `wrangler`, `@hookform/resolvers`, `date-fns`).
- **`tests/catalog.test.ts`**: Added ZV-06 regression check verifying `reveal.tsx`, dead CSS classes, and redundant `@font-face` names stay absent (`13` tests total).

### 3. Final Verification & Reduced-Motion Browser Proof
- **Storefront ESLint** (`pnpm exec eslint` across modified/storefront `app/`, `components/zenvya/*` excluding protected `store-provider.tsx` and untouched `admin-catalog.tsx`, plus `tests/catalog.test.ts`): `0 errors` (`11` pre-existing `@next/next/no-img-element` warnings; note full-repo `pnpm run lint` reports `3` pre-existing React hook errors in untouched `admin-catalog.tsx` [1] and protected `store-provider.tsx` [2]).
- **Typecheck**: `pnpm run typecheck` (`tsc --noEmit`) -> `0 errors`.
- **Catalog & Regression Tests**: `pnpm run test:catalog` -> `13/13 passed` (`0 failed`, `0 skipped`, `618.55ms`).
- **Clean Production Build**: `pnpm run build:next` -> succeeded cleanly (`tsconfig.tsbuildinfo` restored).
- **Chrome DevTools (`http://localhost:4010/`, `1440x900` in fresh isolated contexts)**:
  - Normal load: `2` `.ttf` fonts only (`/_next/static/media/*.ttf`, `0` `/fonts/*.ttf` duplicates), `1` hero `.mp4` (`hero-botanical-ritual.mp4?v=2`, `206`), `0` `#rituals` card `.mp4` requests upfront, `PAUSE MOTION` active, `0` console/HTTP errors.
  - Reduced-motion (`prefers-reduced-motion: reduce`): `<video>` omitted from hero DOM, static `/images/hero.webp` displayed, `REDUCED MOTION` disabled button rendered, **`0` `.mp4` requests**, `2` `.ttf` fonts only, `0` console/HTTP errors.
  - **Capture saved**: `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\zv06-reduced-motion-1440.png`.

---

## Transparent Hero Left-Scrim & Backdrop-Filter Polish (`2026-12-30`, after `645b959`)

### 1. Changes in `app/globals.css`
- **`.hero-left-scrim`**: Updated directional fade to `linear-gradient(90deg, rgba(26, 15, 26, 0.58) 0%, rgba(26, 15, 26, 0.30) 36%, rgba(26, 15, 26, 0) 66%)` so botanical florals and `The Ubtan` / `Hair Serum` edge glow stay clearly visible.
- **Hero copy readability**: Added `text-shadow: 0 2px 18px rgba(14, 7, 15, 0.62)` on `.hero-editorial h1` and boosted `.hero-editorial p` to `rgba(250, 242, 245, 0.88)` with `text-shadow: 0 1px 14px rgba(14, 7, 15, 0.65)`.
- **`.site-header`**: Styled in translucent smoked-plum (`rgba(26, 15, 26, 0.72)` at top, `0.88` on scroll) with `backdrop-filter: blur(10px)` while keeping `PAUSE MOTION` / `PLAY MOTION` anchored upper-right over foliage (`top: 20px; right: clamp(20px, 3vw, 36px)`).
- **Lightning CSS `backdrop-filter` fix**: Removed `13` redundant manual `-webkit-backdrop-filter:` declarations in `app/globals.css` after live inspection revealed Lightning CSS stripped unprefixed `backdrop-filter:` when manual `-webkit-backdrop-filter:` followed it. Rebuilding restored both `-webkit-backdrop-filter` and standard `backdrop-filter` across all `23` rules (including `.site-header` `blur(10px)` and `.hero-motion-control` `blur(12px)`).

### 2. Verification & Browser Audit
- **Storefront ESLint**: `0` errors (`11` pre-existing `@next/next/no-img-element` warnings).
- **Typecheck (`pnpm run typecheck`)**: `0` errors.
- **Catalog Tests (`pnpm run test:catalog`)**: `13/13` passed (`399.96ms`).
- **Next Build (`pnpm run build:next`)**: Compiled cleanly in `34.0s`, TypeScript `9.8s`, `9/9` static items `728ms` (`tsconfig.tsbuildinfo` restored).
- **Chrome DevTools (`http://localhost:4010/`, fresh isolated contexts)**:
  - `1440x900` Normal: `header.site-header` computed `backdrop-filter: blur(10px)`, `button.hero-motion-control` computed `backdrop-filter: blur(12px)`, `0` horizontal overflow, `2` `.ttf` fonts (`/_next/static/media/*.ttf`, `0` `/fonts/*.ttf` duplicates), `1` hero `.mp4`, `0` card `.mp4`s, `0` console/HTTP errors.
  - `1440x900` `prefers-reduced-motion: reduce`: `<video>` omitted, static `/images/hero.webp`, disabled `REDUCED MOTION` button, `0` `.mp4` requests, `2` `.ttf` fonts, `0` horizontal overflow, `0` console/HTTP errors.
  - `390x844` Mobile: `0` horizontal overflow (`390px` fit), stacked media + pill above editorial copy, `2` `.ttf` fonts, `1` hero `.mp4`, `0` card `.mp4`s, `0` console/HTTP errors.
  - **Captures saved**: `zv-hero-scrim-1440x900.png`, `zv-hero-scrim-rm-1440x900.png`, and `zv-hero-scrim-390x844.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.

---

## Full Edge-to-Edge Botanical Hero & Smoked-Glass Header (`2026-12-30`, after `2b30390`)

### 1. Root Cause & Changes in `app/globals.css`
- **Removed desktop right-offset & mask block**: Removed `left: clamp(200px, 22.5vw, 330px)`, `width: calc(...)`, and `-webkit-mask-image`/`mask-image` on `.hero-photo, .hero-video` so `.hero-media-wrap`, `.hero-media-stage`, `.hero-photo`, and `.hero-video` fill `position: absolute; inset: 0; width: 100%; height: 100%;` edge-to-edge without any solid `#1a0f1a` block on the left.
- **Removed top header block & bottom dark strip**: Set desktop `.hero` to `min-height: clamp(640px, 100svh, 960px); padding-top: 0; background: transparent; overflow: hidden;` so the sunlit botanical backdrop runs cleanly under the fixed header (`padding-top: calc(64px + clamp(28px, 7.5svh, 96px))` on `.hero-content-layer`, aligning hero copy/CTA cleanly above `The Ubtan` over open upper-left foliage, with `top: 84px` keeping `.hero-motion-control` below the header in upper-right foliage). Preserved stacked `flex-direction: column` mobile/tablet framing under `@media (max-width: 1080px)`.
- **Feathered scrim & translucent header**: Updated `.hero-left-scrim` to `linear-gradient(90deg, rgba(20, 13, 18, 0.52) 0%, rgba(20, 13, 18, 0.28) 38%, rgba(20, 13, 18, 0) 68%)` with subtle text shadows (`0 2px 20px rgba(14, 7, 15, 0.68)` on `h1`, `0 1px 14px rgba(14, 7, 15, 0.72)` on `p`), and styled `.site-header` in `rgba(36, 26, 24, 0.34)` with `backdrop-filter: blur(10px)` (`rgba(24, 14, 22, 0.84)` on `.is-scrolled`).

### 2. Verification & Browser Audit
- **Storefront ESLint**: `0` errors (`11` pre-existing `@next/next/no-img-element` warnings).
- **Typecheck (`pnpm run typecheck`)**: `0` errors.
- **Catalog Tests (`pnpm run test:catalog`)**: `13/13` passed (`359.11ms`).
- **Next Build (`pnpm run build:next`)**: Compiled cleanly in `15.4s`, TypeScript `10.7s`, `9/9` static items `584ms` (`tsconfig.tsbuildinfo` restored).
- **Chrome DevTools (`http://localhost:4010/`, fresh isolated contexts)**:
  - `1440x900` Normal: `header.site-header` computed `background-color: rgba(36, 26, 24, 0.34)` and `backdrop-filter: blur(10px)`, `section.hero` measured `900px` high (`padding-top: 0px`), `button.hero-motion-control` computed `top: 84px; right: 36px; height: 44px; backdrop-filter: blur(12px)`, `0` horizontal overflow (`1424.8px`), `2` `.ttf` fonts only, `1` hero `.mp4`, `0` card `.mp4`s, `0` console/HTTP errors.
  - `1440x900` `prefers-reduced-motion: reduce`: `<video>` omitted from DOM, static `/images/hero.webp` edge-to-edge, disabled `REDUCED MOTION` button, `0` `.mp4` requests, `2` `.ttf` fonts only, `0` horizontal overflow, `0` console/HTTP errors.
  - `390x844` Mobile: `0` horizontal overflow (`390px` across header, hero, main, footer), crisp stacked framing, `2` `.ttf` fonts only, `1` hero `.mp4`, `0` card `.mp4`s, `0` console/HTTP errors.
  - **Captures saved**: `zv-edge-hero-1440x900.png`, `zv-edge-hero-rm-1440x900.png`, and `zv-edge-hero-390x844.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.

---

## Glossy Smoked-Plum, Rose-Quartz & Champagne Glass Finish (`2026-12-31`, after `540439a`)

### 1. Changes in `app/globals.css`
- **Header (`.site-header` & `.site-header.is-scrolled`)**: Restored frosted translucent rose-champagne & smoked-plum sheen (`backdrop-filter: blur(14px) saturate(145%)`, top/bottom inset specular highlights, and champagne bottom hairline) while preserving `64px` desktop / `56px` mobile single-row geometry.
- **Hero Scrim & Warm Text Depth**: Preserved edge-to-edge hero positioning from `540439a`, refined `.hero-left-scrim` (`rgba(28, 15, 27, 0.46) 0% -> rgba(38, 20, 34, 0.22) 38% -> rgba(28, 15, 27, 0) 66%`) with subtle warm text-shadows across eyebrow/headline/subcopy, and gave `.hero-motion-control` (`top: 84px` desktop, below media on `<= 640px` mobile) a rose-champagne specular rim + `backdrop-filter: blur(14px) saturate(145%)`.
- **Glass Cards & Section Surfaces**: Enriched `body::before` ambient rose-quartz/champagne refraction pools, upgraded `.glass-plum` (`backdrop-filter: blur(24px) saturate(150%)`, rose/champagne `1px` top/left catchlights, inner top sheen) and `.glass-plum-strong` (`backdrop-filter: blur(28px) saturate(155%)`), refined `.product-card::before` / `.product-visual`, `.science-showcase`, `.story-media`, `.site-footer`, `.formulation-card`, `.cart-layout .bag-line`, `.cart-summary`, `.checkout-panel`, and `.journal-card` without adding back promo chips, decorative numbers, or manual `-webkit-backdrop-filter:` declarations (`0` in CSS source; `23/23` matched `-webkit-backdrop-filter` + `backdrop-filter` in compiled CSS).

### 2. Verification & Browser Audit
- **Storefront ESLint**: `0` errors (`11` pre-existing `@next/next/no-img-element` warnings).
- **Typecheck (`pnpm run typecheck`)**: `0` errors.
- **Catalog Tests (`pnpm run test:catalog`)**: `13/13` passed (`255.29ms` during pre-commit build; re-verified post-commit).
- **Next Build (`pnpm run build:next`)**: Compiled cleanly in `16.2s`, TypeScript `6.6s`, `9/9` static items `1323ms` (`tsconfig.tsbuildinfo` restored).
- **Chrome DevTools (`http://localhost:4010/`, fresh isolated contexts)**:
  - `1440x900` Normal: `header.site-header` computed `backdrop-filter: blur(14px) saturate(1.45)`, `button.hero-motion-control` computed `backdrop-filter: blur(14px) saturate(1.45)` at `top: 84px; right: 36px`, `section.hero` `900px` high, `footer.site-footer` `backdrop-filter: blur(24px) saturate(1.4)`, `0` horizontal overflow (`1424.8px`), `2` `.ttf` fonts only (`/_next/static/media/*.ttf`, `0` `/fonts/*.ttf`), `1` hero `.mp4`, `0` card `.mp4`s on initial load, `0` console/HTTP errors.
  - `1440x900` `prefers-reduced-motion: reduce`: `<video>` omitted from DOM, static `/images/hero.webp`, disabled `REDUCED MOTION` button, `0` `.mp4` requests, `2` `.ttf` fonts only, `0` horizontal overflow, `0` console/HTTP errors.
  - `390x844` Mobile: `0` horizontal overflow (`390px` across header, hero, main, footer), single-row `56.8px` header, `2` `.ttf` fonts only, `1` hero `.mp4`, `0` card `.mp4`s, `0` console/HTTP errors.
  - **Captures saved**: `zv-glass-hero-1440x900.png`, `zv-glass-rituals-1440x900.png`, `zv-glass-rm-1440x900.png`, and `zv-glass-mobile-390x844.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.

---

## Header Logo/Nav Polish, Eyebrow Removal & Six-Product Story Photography (`2026-12-31`, after `4caf7d8`)

### 1. Changes Implemented
- **`components/zenvya/hero-motion.tsx` & `app/globals.css`**: Removed the `"SMALL-BATCH INDIAN APOTHECARY"` eyebrow line (`.hero-eyebrow`, `.hero-eyebrow-rule`, `.hero-stagger-4`), bumped remaining stagger classes (`1`–`3`), and adjusted `.hero-content-layer` top offset (`calc(64px + clamp(42px, 9.5svh, 118px))`) so hero typography sits cleanly in the open left canopy.
- **Header (`app/globals.css`)**:
  - Enlarged `.header-brand-logo` to `max-height: 48px; max-width: 176px;` desktop (`40px × 140px` `<= 640px` mobile, `36px × 112px` `<= 375px`) inside the fixed `64px` / `56px` single-row bar without clipping or wrapping.
  - Upgraded `.desktop-nav` (`SHOP`, `OUR STORY`) to `0.88rem`, `letter-spacing: 0.16em`, `gap: 44px`, and warm champagne gold `#e6c596` with crisp shadow (`#f9e3be` + `brightness(1.06)` on hover/active), while keeping `0` manual `-webkit-backdrop-filter:` declarations (`23/23` matched in built CSS).
- **Story Photography (`app/page.tsx` & `app/our-story/page.tsx`)**: Replaced `/images/editorial.webp` (`1122x1402`) with `/images/editorial-six-products.webp` (`1728x2304`, stepped six-product arrangement on travertine with jasmine blossoms and warm glass reflections) and updated `alt` descriptions inside existing `.story-media` (`glass-plum`) / `.story-section` framing.
- **Regression Tests (`tests/catalog.test.ts`)**: Added assertions verifying `"SMALL-BATCH INDIAN APOTHECARY"` / `.hero-eyebrow` removal, zero manual `-webkit-backdrop-filter:`, and `/images/editorial-six-products.webp` usage across Story sections.

### 2. Verification & Browser Audit
- **Storefront ESLint**: `0` errors (`11` pre-existing `@next/next/no-img-element` warnings).
- **Typecheck (`pnpm run typecheck`)**: `0` errors.
- **Catalog Tests (`pnpm run test:catalog`)**: `13/13` passed (`267.86ms`).
- **Next Build (`pnpm run build:next`)**: Compiled cleanly in `13.7s`, TypeScript `6.2s`, `9/9` static items `366ms` (`tsconfig.tsbuildinfo` restored).
- **Chrome DevTools (`http://localhost:4010/`, fresh isolated contexts)**:
  - `1440x900` Normal: Eyebrow removed cleanly; `header.site-header` `64.8px` tall (`backdrop-filter: blur(14px) saturate(1.45)`); `img.header-brand-logo` `63.51px × 47.99px` (no clipping/wrapping); `.desktop-nav` `SHOP`/`OUR STORY` at `14.08px` `#e6c596` (`#f9e3be` on hover); `/images/editorial-six-products.webp` `[200]` crisp inside `.story-media`; `0` horizontal overflow (`1424.8px`); `2` `.ttf` fonts only; `1` hero `.mp4`; `0` card `.mp4`s on initial load; `0` console/HTTP errors.
  - `1440x900` `prefers-reduced-motion: reduce`: Eyebrow removed; `<video>` omitted; static `hero.webp`; disabled `REDUCED MOTION` button; `0` `.mp4` requests; `2` `.ttf` fonts only; `0` horizontal overflow; `0` console/HTTP errors.
  - `390x844` Mobile: `56.8px` single-row header; `img.header-brand-logo` `52.93px × 39.99px` with `0` clipping/wrapping; `0` horizontal overflow (`390px`); `2` `.ttf` fonts only; `1` hero `.mp4`; `0` card `.mp4`s; `0` console/HTTP errors.
  - **Captures saved**: `zv-final-hero-1440x900.png`, `zv-final-story-1440x900.png`, `zv-final-rm-1440x900.png`, and `zv-final-mobile-390x844.png` in `C:\Users\merwi\.gemini\antigravity\brain\21aec754-9160-447e-8a49-409d92848dde\scratch\`.





