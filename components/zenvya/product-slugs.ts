import type {Product} from '@/lib/zenvya/catalog';

const EDITORIAL_ALIASES: Record<string, string> = {
  'tinted-lip-balm': 'lip-balm',
};

export const MOISTURIZER_PREVIEW: Product = {
  id: 'moisturizer',
  slug: 'moisturizer',
  name: 'The Moisturizer',
  category: 'Barrier Cream',
  family: 'Skincare',
  image: '/images/moisturizer.webp',
  description:
    'A calm rose-ceramide barrier moisturizer infused with soothing Indian botanicals for cushiony, dewy daily hydration.',
  variants: [{id: 'moisturizer-50', label: '50 g', pricePaise: 54900, demoLimit: 10}],
  isSample: true,
  ingredients: null,
  benefits: null,
  directions: null,
  precautions: null,
  reviews: [],
};

/** Include storefront preview items that are not yet seeded in the backend catalog. */
export function withCatalogPreviews(catalog: readonly Product[]): Product[] {
  const hasMoisturizer = catalog.some(
    p =>
      canonicalProductKey(p.id) === 'moisturizer' ||
      canonicalProductKey(p.slug) === 'moisturizer',
  );
  return hasMoisturizer ? [...catalog] : [...catalog, MOISTURIZER_PREVIEW];
}

/** Match product name or category against a user search query. */
export function matchesProductQuery(
  product: Pick<Product, 'name' | 'category'>,
  query: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return `${product.name} ${product.category}`.toLowerCase().includes(needle);
}

/** Filter and sort catalog formulations consistently across storefront views. */
export function filterCatalogProducts(
  catalog: readonly Product[],
  {
    category = 'All',
    family = '',
    query = '',
    maxPriceRupees,
    sort = 'featured',
  }: {
    category?: string;
    family?: string;
    query?: string;
    maxPriceRupees?: number;
    sort?: string;
  } = {},
): Product[] {
  const list = catalog.filter(
    p =>
      (category === 'All' || p.category === category) &&
      (!family || p.family === family) &&
      matchesProductQuery(p, query) &&
      (maxPriceRupees === undefined ||
        p.variants[0].pricePaise <= maxPriceRupees * 100),
  );
  return [...list].sort((a, b) =>
    sort === 'price-up'
      ? a.variants[0].pricePaise - b.variants[0].pricePaise
      : sort === 'price-down'
        ? b.variants[0].pricePaise - a.variants[0].pricePaise
        : sort === 'name'
          ? a.name.localeCompare(b.name)
          : 0,
  );
}

/** Format the active collection names for editorial summary copy (e.g. Our Story). */
export function formatCatalogProductList(catalog: readonly Product[]): string {
  const names = catalog.map(p => p.name.replace(/^the\s+/i, '').toLowerCase());
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

/** Normalize a URL segment, product ID, or slug for resilient comparisons. */
export function normalizeSlugToken(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep raw token if percent-encoding is malformed.
  }
  return decoded.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
}

function stripLeadingArticle(token: string): string {
  return token.replace(/^the-/, '');
}

function toSlugToken(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Resolve a catalog token to its canonical slug base (handles `the-` and editorial titles). */
export function canonicalProductKey(value: string): string {
  const normalized = normalizeSlugToken(value);
  const aliased = EDITORIAL_ALIASES[normalized] ?? normalized;
  return stripLeadingArticle(aliased);
}

/** Find a product by exact slug, ID, optional `the-` prefix, or editorial name alias. */
export function findProductBySlug(
  catalog: readonly Product[],
  rawSlug: string,
): Product | undefined {
  const target = normalizeSlugToken(rawSlug);
  if (!target) return undefined;

  const exactSlug = catalog.find(p => normalizeSlugToken(p.slug) === target);
  if (exactSlug) return exactSlug;

  const exactId = catalog.find(p => normalizeSlugToken(p.id) === target);
  if (exactId) return exactId;

  const canonicalTarget = canonicalProductKey(target);
  return catalog.find(
    p =>
      canonicalProductKey(p.slug) === canonicalTarget ||
      canonicalProductKey(p.id) === canonicalTarget ||
      stripLeadingArticle(toSlugToken(p.name)) === canonicalTarget,
  );
}
