import { z } from 'zod';
import { sampleProducts, type Product } from './catalog.ts';

const identifier = z.string().min(1).max(100);
const variantSchema = z.object({
  id: identifier,
  label: z.string().min(1),
  pricePaise: z.number().int().nonnegative().refine(Number.isSafeInteger),
  demoLimit: z.number().int().positive().refine(Number.isSafeInteger),
});
const productSchema = z.object({
  id: identifier,
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  category: z.string().min(1),
  family: z.enum(['Haircare', 'Skincare']),
  image: z.string().startsWith('/images/').refine(value => !value.includes('..')),
  description: z.string(),
  variants: z.array(variantSchema).min(1),
  isSample: z.literal(true),
  ingredients: z.string().nullable(),
  benefits: z.string().nullable(),
  directions: z.string().nullable(),
  precautions: z.string().nullable(),
  reviews: z.array(z.never()),
});

export function parseCatalog(value: unknown): Product[] {
  const products = z.array(productSchema).parse(value);
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const variants = new Set<string>();
  for (const product of products) {
    if (ids.has(product.id) || slugs.has(product.slug)) {
      throw new Error('Duplicate product identifier in catalog.');
    }
    ids.add(product.id);
    slugs.add(product.slug);
    for (const variant of product.variants) {
      if (variants.has(variant.id)) throw new Error('Duplicate variant identifier in catalog.');
      variants.add(variant.id);
    }
  }
  return products;
}

export type CatalogResult = {
  source: 'api' | 'sample';
  available: boolean;
  products: Product[];
};

// No fallback to fixtures after an API error. An empty API catalog is also valid.
export async function loadCatalog(
  apiUrl?: string,
  request: typeof fetch = fetch,
  timeoutMs = 8000,
): Promise<CatalogResult> {
  if (!apiUrl?.trim()) return { source: 'sample', available: true, products: sampleProducts };
  try {
    const base = new URL(apiUrl.trim().replace(/\/+$/, '') + '/');
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
      throw new Error('ZENVYA_API_URL must be an HTTP(S) base URL without credentials or query parameters.');
    }
    const response = await request(new URL('api/v1/products', base), {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`Catalog API returned HTTP ${response.status}.`);
    return { source: 'api', available: true, products: parseCatalog(await response.json()) };
  } catch (error) {
    console.error('[ZENVYA catalog] Could not load API products:', error instanceof Error ? error.message : 'Unknown error');
    return { source: 'api', available: false, products: [] };
  }
}
