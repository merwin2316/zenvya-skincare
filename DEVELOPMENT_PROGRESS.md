# Zenvya Storefront Refinement Progress

## Rollback Checkpoints

- **Base `main` HEAD (untouched)**: `0a85240` (`fix(hero): refine showcase dock geometry, framing, and header spacing`)
- **Feature branch**: `feat/zenvya-premium-refinement`
- **ZV-00 baseline checkpoint**: snapshots carried-over working-tree hero/header edits (`app/globals.css`, `app/page.tsx`, `components/zenvya/header.tsx`, `components/zenvya/hero-motion.tsx`) onto `feat/zenvya-premium-refinement` while leaving `main` at `0a85240` (untracked `public/images/heroold.webp` left untouched).

### Rollback Instructions
- To undo `ZV-01` while keeping the `ZV-00` baseline on `feat/zenvya-premium-refinement`:
  ```powershell
  git reset --hard <zv00-commit-hash>
  ```
- Or revert only `ZV-01`:
  ```powershell
  git revert <zv01-commit-hash>
  ```
- To return to base `main` (`0a85240`):
  ```powershell
  git checkout main
  ```
  (If you want the carried-over working-tree hero edits restored cleanly on `main` without merging, run `git checkout <zv00-commit-hash> -- app/globals.css app/page.tsx components/zenvya/header.tsx components/zenvya/hero-motion.tsx`.)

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
