'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Heart} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useStore} from './store-provider';
import {money,type Product} from '@/lib/zenvya/catalog';

const isEditorialPhoto = (src: string) => src === '/images/lip-balm.webp';
const isDev = process.env.NODE_ENV !== 'production';

export const LIP_BALM_EDITORIAL = {
  subtitle: 'Tinted Lip Balm with Licorice Extract',
  shortDescription:
    'A cushiony berry-tinted balm enriched with licorice root extract for lasting moisture, sheer colour, and daily barrier care.',
  description:
    'A cushiony berry-tinted balm enriched with licorice extract for intense hydration, gentle de-pigmentation care, and lasting comfort for chapped lips.',
  shortTags: ['Licorice Extract', 'Berry Tint', 'Barrier Care'],
  keyBenefitsText:
    'Formulated to deliver intense, non-sticky hydration while veiling lips in a subtle berry tint. Enriched with licorice extract to support gentle de-pigmentation care and soothe dry, chapped lips through the day.',
  howToUseText:
    'Glide evenly across clean, dry lips morning and evening, or reapply whenever you want cushiony moisture and a sheer berry sheen.',
  ingredientsCareText:
    'Botanical spotlight: Licorice Extract. Full approved INCI breakdown, storage care, and patch-test guidance will be published prior to launch. Store in a cool, dry place away from direct sunlight.',
} as const;

export function isLipBalmProduct(p: Pick<Product, 'id' | 'slug'>) {
  return p.slug === 'lip-balm' || p.id === 'balm';
}

const GALLERY_ORDER = ['serum', 'ubtan', 'shampoo', 'oil'];

export function ProductCard({
  product: p,
  lead = false,
  featuredPair = false,
  active = false,
  cardId,
  onInspect,
}: {
  product: Product;
  lead?: boolean;
  featuredPair?: boolean;
  active?: boolean;
  cardId?: string;
  onInspect?: () => void;
}) {
  const store = useStore();
  const [quick, setQuick] = useState(false);
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const saved = store.wishlist.includes(p.id);
  const editorial = isEditorialPhoto(p.image);
  const lipBalm = isLipBalmProduct(p);
  const activeVariant =
    p.variants.find(v => v.id === variantId) || p.variants[0];

  return (
    <article
      id={cardId}
      onMouseEnter={onInspect}
      onFocus={onInspect}
      className={`product-card glass-plum${lead ? ' is-lead' : ''}${featuredPair ? ' is-featured-pair' : ''}${active ? ' is-active-ritual' : ''}`}
    >
      <div className={`product-visual${editorial ? ' is-editorial' : ''}`}>
        <Link href={'/products/' + p.slug}>
          <img
            src={p.image}
            alt={`${p.name} — ZENVYA botanical packaging`}
            width={editorial ? 1790 : 397}
            height={editorial ? 2041 : 793}
            loading="lazy"
          />
        </Link>
        <span className="sample-badge">{p.family}</span>
        <button
          className={`icon-btn wishlist-pill${saved ? ' is-saved' : ''}`}
          aria-label={`${saved ? 'Remove' : 'Save'} ${p.name} ${saved ? 'from' : 'to'} wishlist`}
          aria-pressed={saved}
          onClick={() => store.toggleWish(p.id)}
        >
          <Heart fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-view" onClick={() => setQuick(true)}>
          QUICK VIEW
        </button>
      </div>

      <div className="product-info">
        <div className="product-head-row">
          <div className="product-category">
            {lipBalm ? LIP_BALM_EDITORIAL.subtitle : `${p.family} · ${p.category}`}
          </div>
          <span className="price">{money(activeVariant.pricePaise)}</span>
        </div>

        <Link href={'/products/' + p.slug}>
          <h3>{lipBalm && lead ? 'Tinted Lip Balm' : p.name}</h3>
        </Link>

        {lead && lipBalm && (
          <>
            <p className="lead-product-copy">
              {LIP_BALM_EDITORIAL.shortDescription}
            </p>
            <div className="benefit-pills" aria-label="Lip balm highlights">
              {LIP_BALM_EDITORIAL.shortTags.map(tag => (
                <span className="benefit-pill" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </>
        )}

        {featuredPair && !lead && (
          <p className="lead-product-copy is-clamped">{p.description}</p>
        )}

        <div className="product-card-footer">
          <div className="card-inline-action">
            <div
              className="card-variants"
              role="group"
              aria-label={`Size for ${p.name}`}
            >
              {p.variants.length > 1 ? (
                p.variants.map(v => (
                  <button
                    key={v.id}
                    type="button"
                    className={`variant-chip${v.id === activeVariant.id ? ' active' : ''}`}
                    aria-pressed={v.id === activeVariant.id}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.label}
                  </button>
                ))
              ) : (
                <span className="variant-static">{activeVariant.label}</span>
              )}
            </div>
            <button
              className="add-button"
              disabled={!store.ready}
              onClick={() => store.add(p.id, activeVariant.id)}
            >
              QUICK ADD +
            </button>
          </div>
        </div>
      </div>

      <Dialog open={quick} onOpenChange={setQuick}>
        <DialogContent className="dialog-content quick-dialog">
          <div className={`quick-visual${editorial ? ' is-editorial' : ''}`}>
            <img src={p.image} alt={p.name + ' packaging'} />
          </div>
          <div className="quick-info">
            <span className="eyebrow">
              {lipBalm
                ? LIP_BALM_EDITORIAL.subtitle
                : `${p.family} · ${p.category}`}
            </span>
            <DialogTitle>{p.name}</DialogTitle>
            <DialogDescription>
              {lipBalm ? LIP_BALM_EDITORIAL.description : p.description}
            </DialogDescription>
            {lipBalm && (
              <div className="benefit-pills" aria-label="Key highlights">
                {LIP_BALM_EDITORIAL.shortTags.map(tag => (
                  <span className="benefit-pill" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <span className="price">
              {money(activeVariant.pricePaise)}{' '}
              <small>{activeVariant.label}</small>
            </span>
            {isDev && (
              <p className="quick-preview-note">
                Storefront preview · Final formulation label confirmed before
                launch.
              </p>
            )}
            <button
              className="btn"
              onClick={() => {
                setQuick(false);
                store.add(p.id, activeVariant.id);
              }}
            >
              QUICK ADD +
            </button>
            <Link
              className="text-link"
              href={'/products/' + p.slug}
              onClick={() => setQuick(false)}
            >
              Discover this product
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function DailyBotanicalRituals() {
  const {products} = useStore();
  const leadProduct =
    products.find(p => isLipBalmProduct(p)) || products[0];
  const secondaryProducts = leadProduct
    ? products
        .filter(p => p.id !== leadProduct.id)
        .sort((a, b) => {
          const ia = GALLERY_ORDER.indexOf(a.id);
          const ib = GALLERY_ORDER.indexOf(b.id);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        })
    : [];
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!products.length || !leadProduct) return null;

  const orderedProducts = [leadProduct, ...secondaryProducts];
  const activeId =
    selectedId && orderedProducts.some(p => p.id === selectedId)
      ? selectedId
      : leadProduct.id;
  const companionProduct = secondaryProducts[0];
  const collectionRow = secondaryProducts.slice(1);

  return (
    <section id="rituals" className="section wrap rituals-section">
      <div className="section-head gallery-head">
        <div>
          <span className="eyebrow">01 / SECTION 01 · THE RITUALS</span>
          <h2 className="section-display">
            Daily Botanical <em>Rituals.</em>
          </h2>
        </div>
        <div className="gallery-head-meta">
          <span>{products.length} FORMULATIONS</span>
          <Link className="text-link" href="/shop">
            VIEW ALL
          </Link>
        </div>
      </div>

      <div
        className="rituals-index-rail glass-plum"
        role="navigation"
        aria-label="Rituals formulation index"
      >
        {orderedProducts.map((p, index) => {
          const isActive = activeId === p.id;
          const label = isLipBalmProduct(p) ? 'Tinted Lip Balm' : p.name;
          return (
            <button
              key={p.id}
              type="button"
              className={`rituals-index-item${isActive ? ' active' : ''}`}
              aria-pressed={isActive}
              onMouseEnter={() => setSelectedId(p.id)}
              onFocus={() => setSelectedId(p.id)}
              onClick={() => {
                setSelectedId(p.id);
                const el = document.getElementById(`ritual-card-${p.id}`);
                if (el) {
                  const reduced = window.matchMedia(
                    '(prefers-reduced-motion: reduce)',
                  ).matches;
                  el.scrollIntoView({
                    behavior: reduced ? 'auto' : 'smooth',
                    block: 'nearest',
                  });
                }
              }}
            >
              <span className="rituals-index-num">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="rituals-index-name">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="rituals-top-row">
        <ProductCard
          product={leadProduct}
          lead
          cardId={`ritual-card-${leadProduct.id}`}
          active={activeId === leadProduct.id}
          onInspect={() => setSelectedId(leadProduct.id)}
        />
        {companionProduct && (
          <ProductCard
            product={companionProduct}
            featuredPair
            cardId={`ritual-card-${companionProduct.id}`}
            active={activeId === companionProduct.id}
            onInspect={() => setSelectedId(companionProduct.id)}
          />
        )}
      </div>

      {collectionRow.length > 0 && (
        <div className="rituals-bottom-row">
          {collectionRow.map(p => (
            <ProductCard
              product={p}
              key={p.id}
              cardId={`ritual-card-${p.id}`}
              active={activeId === p.id}
              onInspect={() => setSelectedId(p.id)}
            />
          ))}
        </div>
      )}

      {isDev && (
        <p className="sample-note">
          Preview catalog · Prices and packaging shown for local evaluation.
        </p>
      )}
    </section>
  );
}
