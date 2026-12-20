'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Heart} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {Carousel,CarouselContent,CarouselItem,CarouselNext,CarouselPrevious} from '@/components/ui/carousel';
import {useStore} from './store-provider';
import {money,type Product} from '@/lib/zenvya/catalog';

const isEditorialPhoto = (src: string) => src === '/images/lip-balm.webp';

export const LIP_BALM_EDITORIAL = {
  subtitle: 'Tinted Lip Balm with Licorice Extract',
  description:
    'A cushiony berry-tinted balm enriched with licorice extract for intense hydration, gentle de-pigmentation care, and lasting comfort for chapped lips.',
  benefits: [
    'Intense Hydration',
    'Subtle Berry Tint',
    'De-Pigmentation',
    'Heals Chapped Lips',
  ],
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

export function ProductCard({product: p}: {product: Product}) {
  const store = useStore();
  const [quick, setQuick] = useState(false);
  const saved = store.wishlist.includes(p.id);
  const editorial = isEditorialPhoto(p.image);
  const lipBalm = isLipBalmProduct(p);

  return (
    <article className="product-card">
      <div className={`product-visual${editorial ? ' is-editorial' : ''}`}>
        <Link href={'/products/' + p.slug}>
          <img
            src={p.image}
            alt={`${p.name} — illustrative ZENVYA packaging`}
            width={397}
            height={793}
            loading="lazy"
          />
        </Link>
        <span className="sample-badge">Preview</span>
        <button
          className={`icon-btn wishlist-pill${saved ? ' is-saved' : ''}`}
          aria-label={`${saved ? 'Remove' : 'Save'} ${p.name} ${saved ? 'from' : 'to'} wishlist`}
          aria-pressed={saved}
          onClick={() => store.toggleWish(p.id)}
        >
          <Heart fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="quick-view" onClick={() => setQuick(true)}>
          Quick view
        </button>
      </div>
      <div className="product-info">
        <div className="product-category">
          {p.family} · {p.category}
        </div>
        <Link href={'/products/' + p.slug}>
          <h3>{p.name}</h3>
        </Link>
        <div className="product-card-footer">
          <div className="price-row">
            <span className="price">
              {money(p.variants[0].pricePaise)}
              <small>sample</small>
            </span>
            <span className="variant">{p.variants[0].label}</span>
          </div>
          <button
            className="add-button"
            disabled={!store.ready}
            onClick={() => store.add(p.id)}
          >
            Add to Bag
          </button>
        </div>
      </div>

      <Dialog open={quick} onOpenChange={setQuick}>
        <DialogContent className="dialog-content quick-dialog">
          <div className={`quick-visual${editorial ? ' is-editorial' : ''}`}>
            <img src={p.image} alt={p.name + ' concept packaging'} />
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
              <div className="benefit-pills" aria-label="Key benefits">
                {LIP_BALM_EDITORIAL.benefits.map(benefit => (
                  <span className="benefit-pill" key={benefit}>
                    {benefit}
                  </span>
                ))}
              </div>
            )}
            <span className="price">
              {money(p.variants[0].pricePaise)}{' '}
              <small>sample price · {p.variants[0].label}</small>
            </span>
            <p>
              Concept packaging and demonstration details. Final information
              will be confirmed before launch.
            </p>
            <button
              className="btn"
              onClick={() => {
                setQuick(false);
                store.add(p.id);
              }}
            >
              Add to Bag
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

export function ProductRail() {
  const {products} = useStore();
  if (!products.length) return null;

  return (
    <Carousel opts={{align: 'start', loop: false}} className="product-carousel">
      <div className="section-head">
        <div>
          <span className="eyebrow">THE FIRST COLLECTION</span>
          <h2>
            Meet your new <em>rituals.</em>
          </h2>
        </div>
        <div className="carousel-controls">
          <Link className="text-link" href="/shop">
            View all products
          </Link>
          <CarouselPrevious className="static translate-y-0 ml-5 rounded-full border border-emerald-950/15 bg-white/75 text-primary shadow-xs hover:bg-white size-11" />
          <CarouselNext className="static translate-y-0 rounded-full border border-emerald-950/15 bg-white/75 text-primary shadow-xs hover:bg-white size-11" />
        </div>
      </div>
      <CarouselContent className="-ml-6">
        {products.map(p => (
          <CarouselItem className="pl-6 basis-1/2 lg:basis-1/4" key={p.id}>
            <ProductCard product={p} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <p className="sample-note">
        Discover our sample collection. Prices, sizes, and packaging are
        illustrative; bestsellers will appear once genuine sales data is
        available.
      </p>
    </Carousel>
  );
}

export function FeaturedProduct({
  featuredSlug = 'lip-balm',
}: {
  featuredSlug?: string;
}) {
  const store = useStore();
  const p =
    store.products.find(p => p.slug === featuredSlug) ||
    store.products.find(p => p.slug === 'lip-balm') ||
    store.products.find(p => p.slug === 'hair-serum') ||
    store.products[0];
  if (!p) return null;

  const editorial = isEditorialPhoto(p.image);
  const lipBalm = isLipBalmProduct(p);

  return (
    <section className="spotlight wrap">
      <div className="spotlight-shell glass-panel spotlight-reveal">
        <div className={`spotlight-visual${editorial ? ' is-editorial' : ''}`}>
          <img
            src={p.image}
            alt={p.name + ' concept packaging'}
            width={397}
            height={793}
            loading="lazy"
          />
          <div className="glass-shine" aria-hidden="true" />
          <span className="spotlight-tag glass-pill">
            THE RITUAL EDIT · NO. 01
          </span>
        </div>
        <div className="spotlight-copy">
          <span className="eyebrow">IN THE SPOTLIGHT</span>
          <h2>
            A small moment.
            <br />
            An everyday <em>ritual.</em>
          </h2>
          <div className="spotlight-meta">
            <span>{p.family}</span>
            <span>{p.category}</span>
            <span>{p.variants[0].label}</span>
          </div>
          <h3>{p.name}</h3>
          {lipBalm && (
            <p className="spotlight-subtitle">{LIP_BALM_EDITORIAL.subtitle}</p>
          )}
          <p>{lipBalm ? LIP_BALM_EDITORIAL.description : p.description}</p>
          {lipBalm && (
            <div className="benefit-pills" aria-label="Lip balm benefits">
              {LIP_BALM_EDITORIAL.benefits.map(benefit => (
                <span className="benefit-pill" key={benefit}>
                  {benefit}
                </span>
              ))}
            </div>
          )}
          <div className="spotlight-price-block">
            <span className="price">{money(p.variants[0].pricePaise)}</span>
            <span className="spotlight-price-note">
              Sample price · {p.variants[0].label} sample size
            </span>
          </div>
          <div className="hero-actions mt-7">
            <button className="btn" onClick={() => store.add(p.id)}>
              Add to Bag
            </button>
            <Link className="text-link" href={'/products/' + p.slug}>
              Discover this product
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
