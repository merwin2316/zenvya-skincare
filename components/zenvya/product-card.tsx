'use client';
import Link from 'next/link';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Heart} from 'lucide-react';
import {toast} from 'sonner';
import {useSafeReducedMotion} from './use-reduced-motion';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useStore} from './store-provider';
import {MOISTURIZER_PREVIEW,canonicalProductKey,withCatalogPreviews} from './product-slugs';
import {money,type Product} from '@/lib/zenvya/catalog';

export {MOISTURIZER_PREVIEW};

export const UNIFIED_PACKSHOTS: Record<string, string> = {
  serum: '/images/hair-serum.webp',
  'hair-serum': '/images/hair-serum.webp',
  shampoo: '/images/shampoo.webp',
  oil: '/images/hair-oil.webp',
  'hair-oil': '/images/hair-oil.webp',
  ubtan: '/images/ubtan.webp',
  moisturizer: '/images/moisturizer.webp',
  balm: '/images/lip-balm.webp',
  'lip-balm': '/images/lip-balm.webp',
};

export function getProductImage(p: Pick<Product, 'id' | 'slug' | 'image'>) {
  return (
    UNIFIED_PACKSHOTS[p.id] ||
    UNIFIED_PACKSHOTS[p.slug] ||
    UNIFIED_PACKSHOTS[canonicalProductKey(p.id)] ||
    UNIFIED_PACKSHOTS[canonicalProductKey(p.slug)] ||
    p.image
  );
}

export type RitualVideoConfig = {
  id: string;
  src: string;
  poster: string;
  ariaLabel: string;
  badge: string;
  steps: readonly [string, string];
  toggleLabel: string;
  fallbackAlt: string;
};

export const RITUAL_VIDEOS: Record<
  'balm' | 'ubtan' | 'serum' | 'oil' | 'shampoo' | 'moisturizer',
  RitualVideoConfig
> = {
  balm: {
    id: 'balm',
    src: '/media/lip-balm-ritual.mp4?v=2',
    poster: '/images/lip-balm.webp',
    ariaLabel: 'Lip balm application ritual motion preview',
    badge: 'BOTANICAL APPLICATION RITUAL',
    steps: ['GLIDE · BERRY VEIL', 'LOCK · 8H MOISTURE'],
    toggleLabel: 'Preview lip application motion',
    fallbackAlt: 'ZENVYA Tinted Lip Balm jar with botanical leaves',
  },
  ubtan: {
    id: 'ubtan',
    src: '/media/ubtan-ritual.mp4?v=1',
    poster: '/images/ubtan.webp',
    ariaLabel: 'The Ubtan mixing ritual motion preview',
    badge: 'DAILY UBTAN RITUAL',
    steps: ['SCOOP · SAFFRON PASTE', 'STEEP · RADIANT POLISH'],
    toggleLabel: 'Preview ubtan mixing ritual',
    fallbackAlt: 'ZENVYA The Ubtan frosted glass jar on sunlit travertine',
  },
  serum: {
    id: 'serum',
    src: '/media/hair-serum-ritual.mp4?v=1',
    poster: '/images/hair-serum.webp',
    ariaLabel: 'The Hair Serum scalp application ritual motion preview',
    badge: 'DAILY SCALP RITUAL',
    steps: ['DROP · PARTING LINES', 'MASSAGE · ROOT BALANCE'],
    toggleLabel: 'Preview serum ritual motion',
    fallbackAlt: 'ZENVYA The Hair Serum frosted dropper bottle on sunlit travertine',
  },
  oil: {
    id: 'oil',
    src: '/media/hair-oil-ritual.mp4?v=2',
    poster: '/images/hair-oil.webp',
    ariaLabel: 'The Hair Oil pouring ritual motion preview',
    badge: 'EVENING OIL RITUAL',
    steps: ['POUR · GOLDEN BOTANICALS', 'MASSAGE · WARM SCALP CARE'],
    toggleLabel: 'Preview hair oil ritual motion',
    fallbackAlt: 'ZENVYA The Hair Oil amber glass bottle on sunlit travertine',
  },
  shampoo: {
    id: 'shampoo',
    src: '/media/shampoo-ritual.mp4?v=2',
    poster: '/images/shampoo.webp',
    ariaLabel: 'The Shampoo wash-day ritual motion preview',
    badge: 'WASH-DAY BOTANICAL RITUAL',
    steps: ['DISPENSE · CREAMY CLEANSER', 'MASSAGE · GENTLE SCALP LATHER'],
    toggleLabel: 'Preview shampoo ritual motion',
    fallbackAlt: 'ZENVYA The Shampoo ivory pump bottle on sunlit stone',
  },
  moisturizer: {
    id: 'moisturizer',
    src: '/media/moisturizer-ritual.mp4?v=2',
    poster: '/images/moisturizer.webp',
    ariaLabel: 'The Moisturizer barrier application ritual motion preview',
    badge: 'DAILY BARRIER RITUAL',
    steps: ['PRESS · CUSHIONY CREAM', 'GLIDE · DEWY BARRIER SEAL'],
    toggleLabel: 'Preview moisturizer ritual motion',
    fallbackAlt: 'ZENVYA The Moisturizer ivory tube in botanical light',
  },
};

export const RITUAL_VIDEO_SRC = RITUAL_VIDEOS.balm.src;

const RITUAL_VIDEO_KEYS: Record<string, keyof typeof RITUAL_VIDEOS> = {
  balm: 'balm',
  'lip-balm': 'balm',
  ubtan: 'ubtan',
  serum: 'serum',
  'hair-serum': 'serum',
  oil: 'oil',
  'hair-oil': 'oil',
  shampoo: 'shampoo',
  moisturizer: 'moisturizer',
};

export function getRitualVideo(
  p: Pick<Product, 'id' | 'slug'>,
): RitualVideoConfig | null {
  const key =
    RITUAL_VIDEO_KEYS[canonicalProductKey(p.id)] ||
    RITUAL_VIDEO_KEYS[canonicalProductKey(p.slug)];
  return key ? RITUAL_VIDEOS[key] : null;
}

const EDITORIAL_SRC_SET = new Set([
  ...Object.values(UNIFIED_PACKSHOTS),
  '/images/editorial.webp',
  '/images/hero.webp',
]);

export const isEditorialPhoto = (src: string) => EDITORIAL_SRC_SET.has(src);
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

export const LIP_BALM_BENEFITS = [
  {
    title: 'Intense Hydration',
    text: 'Cushiony balm texture that seals in lasting moisture without heavy waxiness.',
  },
  {
    title: 'Subtle Berry Tint',
    text: 'Sheer crimson wash engineered to flatter bare skin and build softly in two coats.',
  },
  {
    title: 'De-Pigmentation',
    text: 'Enriched with licorice root extract to gently support even-toned, luminous lips.',
  },
  {
    title: 'Heals Chapped Lips',
    text: 'Restorative barrier comfort that softens dry, flaky lips from morning to night.',
  },
] as const;

export function isLipBalmProduct(p: Pick<Product, 'id' | 'slug'>) {
  return (
    canonicalProductKey(p.slug) === 'lip-balm' ||
    canonicalProductKey(p.id) === 'balm'
  );
}

const GALLERY_ORDER = ['serum', 'ubtan', 'shampoo', 'oil', 'moisturizer'];

export function ProductCard({
  product: p,
  active = false,
  previewOnly = false,
  enableHoverVideo = false,
  allowScrollVideo = true,
  onScrollScore,
  cardId,
  onInspect,
}: {
  product: Product;
  lead?: boolean;
  featuredPair?: boolean;
  active?: boolean;
  previewOnly?: boolean;
  enableHoverVideo?: boolean;
  allowScrollVideo?: boolean;
  onScrollScore?: (productId: string, score: number) => void;
  cardId?: string;
  onInspect?: () => void;
}) {
  const store = useStore();
  const reduced = useSafeReducedMotion();
  const [quick, setQuick] = useState(false);
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [previewWish, setPreviewWish] = useState(false);
  const [videoMode, setVideoMode] = useState<'none' | 'hover' | 'scroll'>('none');
  const [hoverActive, setHoverActive] = useState(false);
  const [inView, setInView] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const hoverVideoRef = useRef<HTMLVideoElement>(null);

  const saved = previewOnly ? previewWish : store.wishlist.includes(p.id);
  const imgSrc = getProductImage(p);
  const editorial = isEditorialPhoto(imgSrc);
  const lipBalm = isLipBalmProduct(p);
  const ritualVideo = getRitualVideo(p);
  const activeVariant =
    p.variants.find(v => v.id === variantId) || p.variants[0];
  const displayName = lipBalm ? 'Tinted Lip Balm' : p.name;

  const activeMode =
    !ritualVideo || !enableHoverVideo || reduced || videoError
      ? 'none'
      : videoMode;

  useEffect(() => {
    if (!ritualVideo || !enableHoverVideo || reduced) return;
    const mqHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqNarrow = window.matchMedia('(max-width: 768px)');
    const mqTouch = window.matchMedia('(hover: none)');

    const syncMode = () => {
      if (mqTouch.matches || mqNarrow.matches) {
        setVideoMode('scroll');
      } else if (mqHover.matches) {
        setVideoMode('hover');
      } else {
        setVideoMode('none');
      }
    };

    const frame = requestAnimationFrame(syncMode);
    mqHover.addEventListener('change', syncMode);
    mqNarrow.addEventListener('change', syncMode);
    mqTouch.addEventListener('change', syncMode);
    return () => {
      cancelAnimationFrame(frame);
      mqHover.removeEventListener('change', syncMode);
      mqNarrow.removeEventListener('change', syncMode);
      mqTouch.removeEventListener('change', syncMode);
    };
  }, [ritualVideo, enableHoverVideo, reduced]);

  useEffect(() => {
    if (activeMode !== 'scroll') return;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        setInView(visible);
        if (!visible) {
          onScrollScore?.(p.id, 0);
          return;
        }
        const rect = entry.boundingClientRect;
        const viewportMid =
          (entry.rootBounds?.height || window.innerHeight) / 2;
        const cardMid = rect.top + rect.height / 2;
        const maxDist = Math.max(viewportMid, 1);
        const proximity = Math.max(
          0.01,
          1 - Math.abs(cardMid - viewportMid) / maxDist,
        );
        onScrollScore?.(p.id, proximity * entry.intersectionRatio);
      },
      {threshold: [0, 0.45, 0.65, 0.85, 1]},
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      onScrollScore?.(p.id, 0);
    };
  }, [activeMode, onScrollScore, p.id]);

  const shouldPlayScroll = activeMode === 'scroll' && inView && allowScrollVideo;

  useEffect(() => {
    if (activeMode !== 'scroll') return;
    const el = hoverVideoRef.current;
    if (!el) return;
    if (shouldPlayScroll) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [activeMode, shouldPlayScroll]);

  const stopHoverPreview = () => {
    const el = hoverVideoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
      el.removeAttribute('src');
      el.load();
    }
    setHoverActive(false);
    setVideoReady(false);
  };

  const showCardVideo =
    !!ritualVideo &&
    ((activeMode === 'scroll' && shouldPlayScroll) ||
      (activeMode === 'hover' && hoverActive));
  const isVideoVisible = videoReady && showCardVideo;

  const handleQuickAdd = () => {
    if (previewOnly) {
      toast.info(
        `${displayName} (${money(activeVariant.pricePaise)} · ${activeVariant.label}) — joining the next Apothecary release.`,
      );
      return;
    }
    store.add(p.id, activeVariant.id);
  };

  const handleWish = () => {
    if (previewOnly) {
      setPreviewWish(prev => {
        const next = !prev;
        toast(
          next
            ? `${displayName} saved to preview shortlist`
            : `${displayName} removed from preview shortlist`,
        );
        return next;
      });
      return;
    }
    store.toggleWish(p.id);
  };

  const mediaContent = (
    <>
      <img
        src={imgSrc}
        alt={`${displayName} — ZENVYA botanical packaging`}
        width={editorial ? 1200 : 397}
        height={editorial ? 1600 : 793}
        loading="lazy"
      />
      {showCardVideo && ritualVideo && (
        <video
          ref={hoverVideoRef}
          className={`lip-ritual-video lip-card-hover-video${isVideoVisible ? ' is-ready' : ''}`}
          src={ritualVideo.src}
          poster={ritualVideo.poster}
          muted
          loop
          playsInline
          autoPlay={activeMode === 'hover'}
          preload="auto"
          aria-hidden="true"
          onLoadStart={() => setVideoReady(false)}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => {
            setVideoError(true);
            stopHoverPreview();
          }}
        />
      )}
    </>
  );

  return (
    <article
      ref={cardRef}
      id={cardId}
      onMouseEnter={() => {
        onInspect?.();
        if (activeMode === 'hover') {
          setHoverActive(true);
        }
      }}
      onMouseLeave={ritualVideo && activeMode === 'hover' ? stopHoverPreview : undefined}
      onFocus={() => {
        onInspect?.();
        if (activeMode === 'hover') {
          setHoverActive(true);
        }
      }}
      onBlur={e => {
        if (
          ritualVideo &&
          activeMode === 'hover' &&
          !e.currentTarget.contains(e.relatedTarget as Node | null)
        ) {
          stopHoverPreview();
        }
      }}
      className={`product-card glass-plum${active ? ' is-active-ritual' : ''}`}
    >
      <div className={`product-visual${editorial ? ' is-editorial' : ''}`}>
        <button
          type="button"
          className="visual-preview-trigger"
          aria-label={`Quick view ${displayName}`}
          title={`Quick view ${displayName}`}
          onClick={() => setQuick(true)}
        >
          {mediaContent}
        </button>
        <button
          type="button"
          className={`icon-btn wishlist-pill${saved ? ' is-saved' : ''}`}
          aria-label={`${saved ? 'Remove' : 'Save'} ${displayName} ${saved ? 'from' : 'to'} wishlist`}
          aria-pressed={saved}
          onClick={handleWish}
        >
          <Heart fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-info">
        <div className="product-head-row">
          <Link href={'/products/' + p.slug} className="product-card-title">
            <h3>{displayName}</h3>
          </Link>
          <span className="price">{money(activeVariant.pricePaise)}</span>
        </div>

        <div className="product-card-footer">
          <div className="card-inline-action">
            <div
              className="card-variants"
              role="group"
              aria-label={`Size for ${displayName}`}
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
              type="button"
              className="add-button"
              disabled={!previewOnly && !store.ready}
              onClick={handleQuickAdd}
            >
              {previewOnly ? 'Next release' : 'Add to bag'}
            </button>
          </div>
        </div>
      </div>

      <Dialog open={quick} onOpenChange={setQuick}>
        <DialogContent className="dialog-content quick-dialog">
          <div className={`quick-visual${editorial ? ' is-editorial' : ''}`}>
            <img src={imgSrc} alt={displayName + ' packaging'} />
          </div>
          <div className="quick-info">
            <span className="eyebrow">
              {lipBalm
                ? LIP_BALM_EDITORIAL.subtitle
                : `${p.family} · ${p.category}`}
            </span>
            <DialogTitle>{displayName}</DialogTitle>
            <DialogDescription>
              {lipBalm ? LIP_BALM_EDITORIAL.description : p.description}
            </DialogDescription>
            {p.variants.length > 1 && (
              <div
                className="card-variants mb-4"
                role="group"
                aria-label={`Quick view size for ${displayName}`}
              >
                {p.variants.map(v => (
                  <button
                    key={v.id}
                    type="button"
                    className={`variant-chip${v.id === activeVariant.id ? ' active' : ''}`}
                    aria-pressed={v.id === activeVariant.id}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.label}
                  </button>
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
              type="button"
              className="btn"
              onClick={() => {
                setQuick(false);
                handleQuickAdd();
              }}
            >
              {previewOnly ? 'Join next release' : 'Add to bag'}
            </button>
            <Link
              className="text-link"
              href={'/products/' + p.slug}
              onClick={() => setQuick(false)}
            >
              View formulation
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function DailyBotanicalRituals() {
  const {products} = useStore();
  const storeIds = new Set(products.map(p => p.id));
  const combinedProducts = withCatalogPreviews(products);

  const leadProduct =
    combinedProducts.find(p => isLipBalmProduct(p)) || combinedProducts[0];
  const secondaryProducts = leadProduct
    ? combinedProducts
        .filter(p => p.id !== leadProduct.id)
        .sort((a, b) => {
          const ia = GALLERY_ORDER.indexOf(a.id);
          const ib = GALLERY_ORDER.indexOf(b.id);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        })
    : [];
  const [scrollScores, setScrollScores] = useState<Record<string, number>>({});
  const handleScrollScore = useCallback((id: string, score: number) => {
    setScrollScores(prev =>
      (prev[id] ?? 0) === score ? prev : {...prev, [id]: score},
    );
  }, []);

  if (!combinedProducts.length || !leadProduct) return null;

  const orderedProducts = [leadProduct, ...secondaryProducts];
  const activeScrollVideoId = orderedProducts.reduce<string | null>(
    (bestId, prod) => {
      const score = scrollScores[prod.id] ?? 0;
      if (score <= 0) return bestId;
      if (!bestId) return prod.id;
      return score > (scrollScores[bestId] ?? 0) ? prod.id : bestId;
    },
    null,
  );

  return (
    <section id="rituals" className="section wrap rituals-section">
      <div className="section-head">
        <div>
          <span className="eyebrow">THE COLLECTION</span>
          <h2 className="section-display">
            Daily Botanical <em>Rituals.</em>
          </h2>
        </div>
        <Link className="text-link" href="/shop">
          View all <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div
        className={`rituals-grid${orderedProducts.length >= 6 ? ' has-six-plus' : ''}`}
      >
        {orderedProducts.map(p => (
          <ProductCard
            product={p}
            key={p.id}
            enableHoverVideo
            allowScrollVideo={activeScrollVideoId === p.id}
            onScrollScore={handleScrollScore}
            previewOnly={!storeIds.has(p.id)}
            cardId={`ritual-card-${p.id}`}
          />
        ))}
      </div>

      {isDev && (
        <p className="sample-note">
          Preview catalog · Prices and packaging shown for local evaluation.
        </p>
      )}
    </section>
  );
}
