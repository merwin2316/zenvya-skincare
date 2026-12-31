import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, test} from 'node:test';
import {
  filterCatalogProducts,
  findProductBySlug,
  formatCatalogProductList,
  matchesProductQuery,
  MOISTURIZER_PREVIEW,
  withCatalogPreviews,
} from '../components/zenvya/product-slugs.ts';
import {sampleProducts} from '../lib/zenvya/catalog.ts';

const repoRoot = process.cwd();

describe('ZV-01 catalog consistency across storefront surfaces', () => {
  test('withCatalogPreviews yields all 6 formulations and avoids duplicates', () => {
    const augmented = withCatalogPreviews(sampleProducts);
    assert.equal(sampleProducts.length, 5);
    assert.equal(augmented.length, 6);
    assert.ok(augmented.some(p => p.id === 'moisturizer' && p.slug === 'moisturizer'));

    const customMoisturizer = {
      ...MOISTURIZER_PREVIEW,
      name: 'The Moisturizer Custom',
    };
    const alreadySeeded = withCatalogPreviews([
      ...sampleProducts,
      customMoisturizer,
    ]);
    assert.equal(alreadySeeded.length, 6);
    assert.equal(
      alreadySeeded.filter(p => p.id === 'moisturizer').length,
      1,
    );
  });

  test('Shop displays all 6 formulations including The Moisturizer', () => {
    const catalog = withCatalogPreviews(sampleProducts);
    const shopAll = filterCatalogProducts(catalog, {maxPriceRupees: 1000});
    assert.equal(shopAll.length, 6);
    assert.deepEqual(
      shopAll.map(p => p.slug),
      ['hair-serum', 'shampoo', 'hair-oil', 'lip-balm', 'ubtan', 'moisturizer'],
    );
  });

  test('Skincare collection filter includes Lip Balm, Ubtan, and Moisturizer', () => {
    const catalog = withCatalogPreviews(sampleProducts);
    const skincare = filterCatalogProducts(catalog, {
      family: 'Skincare',
      maxPriceRupees: 1000,
    });
    assert.equal(skincare.length, 3);
    assert.deepEqual(
      skincare.map(p => p.slug),
      ['lip-balm', 'ubtan', 'moisturizer'],
    );
  });

  test('Shop search and category filter find The Moisturizer', () => {
    const catalog = withCatalogPreviews(sampleProducts);

    const byName = filterCatalogProducts(catalog, {
      query: '  moisturizer ',
      maxPriceRupees: 1000,
    });
    assert.deepEqual(byName.map(p => p.id), ['moisturizer']);

    const byCategoryQuery = filterCatalogProducts(catalog, {
      query: 'barrier',
      maxPriceRupees: 1000,
    });
    assert.deepEqual(byCategoryQuery.map(p => p.id), ['moisturizer']);

    const byCategoryTab = filterCatalogProducts(catalog, {
      category: 'Barrier Cream',
      maxPriceRupees: 1000,
    });
    assert.deepEqual(byCategoryTab.map(p => p.id), ['moisturizer']);
  });

  test('Global search returns all 6 items cleanly and matches Moisturizer', () => {
    const catalog = withCatalogPreviews(sampleProducts);
    assert.equal(catalog.filter(p => matchesProductQuery(p, '')).length, 6);
    assert.deepEqual(
      catalog.filter(p => matchesProductQuery(p, 'moisturizer')).map(p => p.slug),
      ['moisturizer'],
    );
    assert.deepEqual(
      catalog.filter(p => matchesProductQuery(p, 'barrier')).map(p => p.slug),
      ['moisturizer'],
    );
  });

  test('Our Story summary reflects all 6 formulations including moisturizer', () => {
    const catalog = withCatalogPreviews(sampleProducts);
    const summary = formatCatalogProductList(catalog);
    assert.equal(
      summary,
      'hair serum, shampoo, hair oil, lip balm, ubtan, and moisturizer',
    );
  });

  test('Slug resolution finds Moisturizer and Hair Serum across alias variants', () => {
    const catalog = withCatalogPreviews(sampleProducts);
    assert.equal(findProductBySlug(catalog, 'moisturizer')?.id, 'moisturizer');
    assert.equal(findProductBySlug(catalog, 'the-moisturizer')?.id, 'moisturizer');
    assert.equal(findProductBySlug(catalog, 'hair-serum')?.id, 'serum');
    assert.equal(findProductBySlug(catalog, 'the-hair-serum')?.id, 'serum');
  });

  test('Storefront views consistently consume withCatalogPreviews helper', () => {
    const files = [
      'components/zenvya/catalog.tsx',
      'components/zenvya/header.tsx',
      'components/zenvya/product-detail.tsx',
      'components/zenvya/product-card.tsx',
      'app/our-story/page.tsx',
      'app/products/[slug]/page.tsx',
      'app/sitemap.ts',
    ];
    for (const rel of files) {
      const content = readFileSync(join(repoRoot, rel), 'utf8');
      assert.ok(
        content.includes('withCatalogPreviews'),
        `${rel} must consume withCatalogPreviews from product-slugs.ts`,
      );
    }

    const ourStory = readFileSync(join(repoRoot, 'app/our-story/page.tsx'), 'utf8');
    assert.ok(
      ourStory.includes('formatCatalogProductList'),
      'app/our-story/page.tsx must format collection copy dynamically from formatCatalogProductList',
    );
  });

  test('ZV-02 header prioritizes Shop and Our Story and hero omits clutter', () => {
    const header = readFileSync(join(repoRoot, 'components/zenvya/header.tsx'), 'utf8');
    assert.ok(header.includes("['Shop', '/shop']"));
    assert.ok(header.includes("['Our Story', '/our-story']"));

    const hero = readFileSync(join(repoRoot, 'components/zenvya/hero-motion.tsx'), 'utf8');
    assert.ok(hero.includes('Where Beauty'));
    assert.ok(hero.includes('Balance.'));
    assert.ok(hero.includes('Explore Collection'));
    assert.ok(hero.includes('Pause motion'));
    assert.ok(hero.includes('Play motion'));
    assert.ok(hero.includes('useSafeReducedMotion'));
    assert.ok(!hero.includes('hero-copy-card'));
    assert.ok(!hero.includes('hero-caption-pill'));
    assert.ok(!hero.includes('hero-product-rail'));
    assert.ok(!hero.includes('Our Philosophy'));
  });

  test('ZV-03 simplifies homepage sections, cards, lip balm details, and shop filters', () => {
    const home = readFileSync(join(repoRoot, 'app/page.tsx'), 'utf8');
    assert.ok(!home.includes('SECTION 0'));
    assert.ok(!home.includes('pillar-num'));
    assert.ok(!home.includes('<Reveal>'));
    assert.ok(!home.includes('loading="lazy"'));

    const card = readFileSync(
      join(repoRoot, 'components/zenvya/product-card.tsx'),
      'utf8',
    );
    assert.ok(!card.includes('rituals-index-rail'));
    assert.ok(!card.includes('sample-badge'));
    assert.ok(!card.includes('SECTION 01'));
    assert.ok(!card.includes('className="quick-view"'));
    assert.ok(card.includes('visual-preview-trigger'));
    assert.ok(card.includes('Quick view'));
    assert.ok(card.includes("previewOnly ? 'Next release' : 'Add to bag'"));

    const science = readFileSync(
      join(repoRoot, 'components/zenvya/botanical-science.tsx'),
      'utf8',
    );
    assert.ok(!science.includes('SECTION 02'));
    assert.ok(!science.includes('Inside the'));
    assert.ok(!science.includes('Intense Hydration'));

    const detail = readFileSync(
      join(repoRoot, 'components/zenvya/product-detail.tsx'),
      'utf8',
    );
    assert.ok(detail.includes('LIP_BALM_BENEFITS'));
    assert.ok(detail.includes('lip-benefits-section'));

    const catalog = readFileSync(
      join(repoRoot, 'components/zenvya/catalog.tsx'),
      'utf8',
    );
    assert.ok(catalog.includes("'All Products'"));
    assert.ok(catalog.includes("'Haircare'"));
    assert.ok(catalog.includes("'Skincare'"));
    assert.ok(!catalog.includes('ui/slider'));
    assert.ok(!catalog.includes('filter-panel'));
  });

  test('ZV-04 handles single-size text vs multi-size selector, previewOnly hierarchy, and secondary pages', () => {
    const detail = readFileSync(
      join(repoRoot, 'components/zenvya/product-detail.tsx'),
      'utf8',
    );
    assert.ok(detail.includes('hasMultipleSizes = p.variants.length > 1'));
    assert.ok(detail.includes('detail-fixed-size'));
    assert.ok(detail.includes('detail-unapproved-note'));
    assert.ok(detail.includes("previewOnly ? 'Join Next Release' : 'Add to Bag'"));
    assert.ok(detail.includes('{!previewOnly && ('));

    const story = readFileSync(
      join(repoRoot, 'app/our-story/page.tsx'),
      'utf8',
    );
    assert.ok(!story.includes('!text-6xl'));
    assert.ok(story.includes('Clarity before claims.'));

    const account = readFileSync(
      join(repoRoot, 'app/account/page.tsx'),
      'utf8',
    );
    assert.ok(!account.includes('ml-6'));
    assert.ok(account.includes('account-actions'));
    assert.ok(account.includes('Prototype preview'));

    const journal = readFileSync(
      join(repoRoot, 'app/journal/page.tsx'),
      'utf8',
    );
    assert.ok(journal.includes('page-intro'));
    assert.ok(journal.includes('Editorial preview notes'));

    const contact = readFileSync(
      join(repoRoot, 'components/zenvya/contact.tsx'),
      'utf8',
    );
    assert.ok(contact.includes('Preview form only'));
  });

  test('ZV-05 enforces 44px dialog close targets, bag focus safety, label association, and WCAG Label-in-Name', () => {
    const dialog = readFileSync(join(repoRoot, 'components/ui/dialog.tsx'), 'utf8');
    const sheet = readFileSync(join(repoRoot, 'components/ui/sheet.tsx'), 'utf8');
    assert.ok(dialog.includes('min-h-11 min-w-11'));
    assert.ok(sheet.includes('min-h-11 min-w-11'));

    const chrome = readFileSync(join(repoRoot, 'components/zenvya/chrome.tsx'), 'utf8');
    assert.ok(chrome.includes('onOpenAutoFocus'));

    const catalog = readFileSync(join(repoRoot, 'components/zenvya/catalog.tsx'), 'utf8');
    assert.ok(catalog.includes('id="shop-search-input"'));
    assert.ok(catalog.includes('min-h-11'));

    const hero = readFileSync(join(repoRoot, 'components/zenvya/hero-motion.tsx'), 'utf8');
    assert.ok(hero.includes('Pause motion —'));
    assert.ok(hero.includes('Play motion —'));

    const css = readFileSync(join(repoRoot, 'app/globals.css'), 'utf8');
    assert.ok(css.includes('@media (max-width: 1080px)'));
    assert.ok(css.includes('@media (max-width: 375px)'));
    assert.ok(css.includes('[data-sonner-toaster]'));
  });

  test('ZV-06 removes dead Reveal component and pre-ZV-02/ZV-03/ZV-04 CSS rules', () => {
    assert.equal(existsSync(join(repoRoot, 'components/zenvya/reveal.tsx')), false);

    const css = readFileSync(join(repoRoot, 'app/globals.css'), 'utf8');
    assert.ok(!css.includes('.btn-frosted-pill'));
    assert.ok(!css.includes('.trust-band'));
    assert.ok(!css.includes('.gallery-head'));
    assert.ok(!css.includes('.buy-box-tag'));
    assert.ok(!css.includes('--gold-deep'));
    assert.ok(!css.includes('--studio:'));
    assert.ok(!css.includes('ZenvyaSerif'));
    assert.ok(!css.includes('ZenvyaSans'));
    assert.ok(!css.includes('.hero-eyebrow'));
    assert.ok(!css.includes('-webkit-backdrop-filter'));

    const hero = readFileSync(join(repoRoot, 'components/zenvya/hero-motion.tsx'), 'utf8');
    assert.ok(!hero.includes('SMALL-BATCH INDIAN APOTHECARY'));
    assert.ok(!hero.includes('hero-eyebrow'));

    const home = readFileSync(join(repoRoot, 'app/page.tsx'), 'utf8');
    assert.ok(home.includes('/images/editorial-six-products.webp'));

    const story = readFileSync(join(repoRoot, 'app/our-story/page.tsx'), 'utf8');
    assert.ok(story.includes('/images/editorial-six-products.webp'));
  });
});
