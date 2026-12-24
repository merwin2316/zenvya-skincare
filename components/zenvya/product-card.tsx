'use client';
import Link from 'next/link';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Heart} from 'lucide-react';
import {toast} from 'sonner';
import {useReducedMotion} from 'motion/react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useStore} from './store-provider';
import {canonicalProductKey} from './product-slugs';
import {money,type Product} from '@/lib/zenvya/catalog';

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

export const RITUAL_VIDEOS: Record<'balm' | 'ubtan' | 'serum', RitualVideoConfig> = {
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
};

export const RITUAL_VIDEO_SRC = RITUAL_VIDEOS.balm.src;

const RITUAL_VIDEO_KEYS: Record<string, keyof typeof RITUAL_VIDEOS> = {
  balm: 'balm',
  'lip-balm': 'balm',
  ubtan: 'ubtan',
  serum: 'serum',
  'hair-serum': 'serum',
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
  showDescription = false,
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
  showDescription?: boolean;
  enableHoverVideo?: boolean;
  allowScrollVideo?: boolean;
  onScrollScore?: (productId: string, score: number) => void;
  cardId?: string;
  onInspect?: () => void;
}) {
  const store = useStore();
  const reduced = useReducedMotion();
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
  const displayCopy = lipBalm
    ? LIP_BALM_EDITORIAL.shortDescription
    : p.description;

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
    (activeMode === 'scroll' || (activeMode === 'hover' && hoverActive));
  const isVideoVisible =
    videoReady &&
    (activeMode === 'scroll'
      ? shouldPlayScroll
      : activeMode === 'hover' && hoverActive);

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
        {previewOnly ? (
          <button
            type="button"
            className="visual-preview-trigger"
            aria-label={`Preview ${displayName}`}
            onClick={() => setQuick(true)}
          >
            <img
              src={imgSrc}
              alt={`${displayName} — ZENVYA botanical packaging`}
              width={editorial ? 1200 : 397}
              height={editorial ? 1600 : 793}
              loading="lazy"
            />
          </button>
        ) : (
          <Link href={'/products/' + p.slug}>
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
                preload={activeMode === 'scroll' ? 'metadata' : 'auto'}
                aria-hidden="true"
                onLoadedData={() => setVideoReady(true)}
                onCanPlay={() => setVideoReady(true)}
                onPlaying={() => setVideoReady(true)}
                onError={() => {
                  setVideoError(true);
                  stopHoverPreview();
                }}
              />
            )}
          </Link>
        )}
        <span className="sample-badge">{p.family}</span>
        <button
          className={`icon-btn wishlist-pill${saved ? ' is-saved' : ''}`}
          aria-label={`${saved ? 'Remove' : 'Save'} ${displayName} ${saved ? 'from' : 'to'} wishlist`}
          aria-pressed={saved}
          onClick={handleWish}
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
            {lipBalm ? 'Skincare · Licorice Extract' : `${p.family} · ${p.category}`}
          </div>
          <span className="price">{money(activeVariant.pricePaise)}</span>
        </div>

        {previewOnly ? (
          <button
            type="button"
            className="card-title-trigger"
            onClick={() => setQuick(true)}
          >
            <h3>{displayName}</h3>
          </button>
        ) : (
          <Link href={'/products/' + p.slug}>
            <h3>{displayName}</h3>
          </Link>
        )}

        {showDescription && <p className="product-card-desc">{displayCopy}</p>}

        {showDescription && lipBalm && (
          <div className="benefit-pills" aria-label="Lip balm highlights">
            {LIP_BALM_EDITORIAL.shortTags.map(tag => (
              <span className="benefit-pill" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        )}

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
              className="add-button"
              disabled={!previewOnly && !store.ready}
              onClick={handleQuickAdd}
            >
              QUICK ADD +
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
                handleQuickAdd();
              }}
            >
              QUICK ADD +
            </button>
            {previewOnly ? (
              <Link
                className="text-link"
                href="/shop"
                onClick={() => setQuick(false)}
              >
                Explore full collection
              </Link>
            ) : (
              <Link
                className="text-link"
                href={'/products/' + p.slug}
                onClick={() => setQuick(false)}
              >
                Discover this product
              </Link>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function DailyBotanicalRituals() {
  const {products} = useStore();
  const hasMoisturizer = products.some(
    p => p.id === 'moisturizer' || p.slug === 'moisturizer',
  );
  const storeIds = new Set(products.map(p => p.id));
  const combinedProducts = hasMoisturizer
    ? products
    : [...products, MOISTURIZER_PREVIEW];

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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scrollScores, setScrollScores] = useState<Record<string, number>>({});
  const handleScrollScore = useCallback((id: string, score: number) => {
    setScrollScores(prev =>
      (prev[id] ?? 0) === score ? prev : {...prev, [id]: score},
    );
  }, []);

  if (!combinedProducts.length || !leadProduct) return null;

  const orderedProducts = [leadProduct, ...secondaryProducts];
  const activeId =
    selectedId && orderedProducts.some(p => p.id === selectedId)
      ? selectedId
      : leadProduct.id;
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
      <div className="section-head gallery-head">
        <div>
          <span className="eyebrow">01 / SECTION 01 · THE RITUALS</span>
          <h2 className="section-display">
            Daily Botanical <em>Rituals.</em>
          </h2>
        </div>
        <div className="gallery-head-meta">
          <span>{orderedProducts.length} FORMULATIONS</span>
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

      <div
        className={`rituals-grid${orderedProducts.length >= 6 ? ' has-six-plus' : ''}`}
      >
        {orderedProducts.map(p => (
          <ProductCard
            product={p}
            key={p.id}
            showDescription
            enableHoverVideo
            allowScrollVideo={activeScrollVideoId === p.id}
            onScrollScore={handleScrollScore}
            previewOnly={!storeIds.has(p.id)}
            cardId={`ritual-card-${p.id}`}
            active={activeId === p.id}
            onInspect={() => setSelectedId(p.id)}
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
