import type { Variant } from './catalog.ts';

export type CategoryOption = { id: string; name: string; family: string };
export type AdminProduct = {
  id: string; slug: string; name: string; categoryId: string; image: string;
  description: string; variants: Variant[]; ingredients: string | null;
  benefits: string | null; directions: string | null; precautions: string | null;
  sortOrder: number; isArchived: boolean; version: string;
};
export type ProductDraft = Omit<AdminProduct, 'id' | 'version' | 'isArchived' | 'variants'> & {
  id?: string; version?: string;
  variants: { id?: string; label: string; price: string; demoLimit: number }[];
};

export function priceToPaise(value: string): number {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) throw new Error('Enter a price with at most two decimal places.');
  const [whole, fraction = ''] = value.trim().split('.');
  const price = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(price) || price < 0 || price > 100000000) throw new Error('Enter a price between ₹0 and ₹10,00,000.');
  return price;
}

export function draftProduct(product: AdminProduct): ProductDraft {
  return { ...product, variants: product.variants.map(v => ({ id: v.id, label: v.label, price: (v.pricePaise / 100).toFixed(2), demoLimit: v.demoLimit })) };
}

export function productPayload(draft: ProductDraft) {
  if (!draft.name.trim() || !draft.description.trim()) throw new Error('Add a product name and description.');
  if (!draft.variants.length || draft.variants.length > 20) throw new Error('Add between one and twenty sizes.');
  if (new Set(draft.variants.map(v => v.label.trim().toLowerCase())).size !== draft.variants.length) throw new Error('Give each size a different label.');
  if (draft.variants.some(v => !v.label.trim() || !Number.isInteger(v.demoLimit) || v.demoLimit < 1 || v.demoLimit > 99)) throw new Error('Each size needs a label and a quantity limit from 1 to 99.');
  return {
    name: draft.name.trim(), slug: draft.slug, categoryId: draft.categoryId, image: draft.image,
    description: draft.description.trim(), ingredients: draft.ingredients || null,
    benefits: draft.benefits || null, directions: draft.directions || null, precautions: draft.precautions || null,
    sortOrder: draft.sortOrder, version: draft.version,
    variants: draft.variants.map(v => ({ id: v.id || null, label: v.label.trim(), pricePaise: priceToPaise(v.price), demoLimit: v.demoLimit })),
  };
}
