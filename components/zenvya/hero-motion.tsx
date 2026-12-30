'use client';
import Link from 'next/link';
import {useRef,useState} from 'react';
import {Droplets,FlaskConical,Leaf,Sprout} from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {useStore} from './store-provider';
import {findProductBySlug,withCatalogPreviews} from './product-slugs';
import {useSafeReducedMotion} from './use-reduced-motion';
import {money} from '@/lib/zenvya/catalog';

export const HERO_BACKDROP_VIDEO_SRC = '/media/hero-botanical-ritual.mp4?v=2';

const HERO_TRUST_ITEMS = [
  {id: 'botanical', label: 'Botanical Formulas', Icon: Leaf},
  {id: 'rituals', label: 'Indian Rituals', Icon: FlaskConical},
  {id: 'gentle', label: 'Gentle & Effective', Icon: Droplets},
  {id: 'batch', label: 'Small Batch', Icon: Sprout},
] as const;

const HERO_SHOWCASE_ITEMS = [
  {
    alias: 'the-hair-serum',
    fallbackSlug: 'hair-serum',
    shortLabel: 'Hair Serum',
    label: 'The Hair Serum',
    detail: 'Scalp & follicle balance',
  },
  {
    alias: 'the-shampoo',
    fallbackSlug: 'shampoo',
    shortLabel: 'Shampoo',
    label: 'The Shampoo',
    detail: 'Gentle botanical wash',
  },
  {
    alias: 'the-moisturizer',
    fallbackSlug: 'moisturizer',
    shortLabel: 'Moisturizer',
    label: 'The Moisturizer',
    detail: 'Dewy barrier cushion',
  },
  {
    alias: 'the-hair-oil',
    fallbackSlug: 'hair-oil',
    shortLabel: 'Hair Oil',
    label: 'The Hair Oil',
    detail: 'Warm root nourishment',
  },
] as const;

export function HeroMediaMotion({
  src,
  alt,
  videoSrc,
  scale: externalScale,
  y: externalY,
}: {
  src: string;
  alt: string;
  videoSrc?: string;
  scale?: MotionValue<number>;
  y?: MotionValue<string>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const ownScale = useTransform(scrollYProgress, [0, 1], [1.02, 1]);
  const ownY = useTransform(scrollYProgress, [0, 1], ['0%', '3%']);

  const resolvedVideoSrc =
    videoSrc?.trim() || process.env.NEXT_PUBLIC_HERO_VIDEO_SRC || '';
  const showBackdropVideo = !!resolvedVideoSrc && !reduced && !videoError;
  const mediaStyle = reduced
    ? undefined
    : {
        scale: externalScale ?? ownScale,
        y: externalY ?? ownY,
        transformOrigin: 'center top',
      };

  return (
    <div ref={containerRef} className="hero-backdrop" aria-hidden="true">
      <motion.img
        className="hero-photo"
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        fetchPriority="high"
        style={mediaStyle}
      />
      {showBackdropVideo && (
        <motion.video
          className={`hero-video${videoReady ? ' is-ready' : ''}`}
          src={resolvedVideoSrc}
          poster={src}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden="true"
          style={mediaStyle}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
        />
      )}
      <div className="hero-left-scrim" />
    </div>
  );
}

export function HeroShowcase({
  isDev = false,
  videoSrc,
}: {
  isDev?: boolean;
  videoSrc?: string;
}) {
  const store = useStore();
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useSafeReducedMotion();
  const [scrollIndex, setScrollIndex] = useState(0);
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const lastScrollIndex = useRef(0);

  const {scrollYProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '3%']);

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    if (reduced) return;
    const nextIdx = Math.min(
      HERO_SHOWCASE_ITEMS.length - 1,
      Math.max(0, Math.floor(latest * HERO_SHOWCASE_ITEMS.length)),
    );
    if (nextIdx !== lastScrollIndex.current) {
      lastScrollIndex.current = nextIdx;
      setScrollIndex(nextIdx);
      setManualIndex(null);
    }
  });

  const catalog = withCatalogPreviews(store.products);
  const items = HERO_SHOWCASE_ITEMS.map(item => {
    const matched = findProductBySlug(catalog, item.alias);
    return {
      ...item,
      href: '/products/' + (matched?.slug ?? item.fallbackSlug),
      name: matched?.name ?? item.label,
      price: matched ? money(matched.variants[0].pricePaise) : null,
    };
  });

  const activeIndex = manualIndex ?? scrollIndex;

  return (
    <section ref={heroRef} className="hero">
      <div className="hero-sticky-stage">
        <div className="hero-visual-stage">
          <HeroMediaMotion
            src="/images/hero.webp"
            alt="ZENVYA skincare and haircare botanical collection on sunlit travertine"
            videoSrc={videoSrc}
            scale={scale}
            y={y}
          />

          <div className="wrap hero-editorial-wrap">
            <div className="hero-editorial">
              <span className="hero-eyebrow hero-stagger hero-stagger-1">
                SMALL-BATCH INDIAN APOTHECARY
              </span>
              <span className="hero-eyebrow-rule hero-stagger hero-stagger-1" aria-hidden="true" />
              <h1 className="hero-stagger hero-stagger-2">
                Where Beauty
                <br />
                Meets <em>Balance</em>
              </h1>
              <p className="hero-stagger hero-stagger-3">
                Thoughtful skincare and haircare rituals rooted in Indian
                botanicals.
              </p>
              <div className="hero-actions hero-stagger hero-stagger-4">
                <Link className="btn-hero-primary" href="/shop">
                  Explore the Collection <span aria-hidden="true">→</span>
                </Link>
                <Link className="hero-story-link" href="/our-story">
                  Our Philosophy
                </Link>
              </div>
              {isDev && (
                <div className="hero-footnote hero-stagger hero-stagger-4">
                  <span>PRIVATE PREVIEW · SAMPLE COLLECTION</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="hero-baseline-dock">
          <div className="wrap hero-baseline-inner">
            <div className="hero-trust-row" role="list" aria-label="Brand commitments">
              {HERO_TRUST_ITEMS.map(({id, label, Icon}) => (
                <div className="hero-trust-item" role="listitem" key={id}>
                  <Icon size={17} strokeWidth={1.35} aria-hidden="true" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <nav
              className="hero-product-rail"
              aria-label="Featured botanical formulations"
            >
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <Link
                    key={item.alias}
                    href={item.href}
                    className={`hero-product-link${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                    onMouseEnter={() => setManualIndex(idx)}
                    onFocus={() => setManualIndex(idx)}
                  >
                    <span className="hero-product-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="hero-product-copy">
                      <span className="hero-product-name">{item.name}</span>
                      <span className="hero-product-meta">
                        {item.price ? `${item.price} · ` : ''}
                        {item.detail}
                      </span>
                    </span>
                    <span className="hero-product-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
