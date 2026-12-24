import type {Product} from '@/lib/zenvya/catalog';

const EDITORIAL_ALIASES: Record<string, string> = {
  'tinted-lip-balm': 'lip-balm',
};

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
