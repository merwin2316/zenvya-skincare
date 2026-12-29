'use client';
import Link from 'next/link';
import {useRef,useState} from 'react';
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

const HERO_SHOWCASE_ITEMS = [
  {
    alias: 'the-hair-serum',
    fallbackSlug: 'hair-serum',
    shortLabel: 'Hair Serum',
    label: 'The Hair Serum',
    detail: 'Scalp & follicle balance',
    image: '/images/hair-serum.webp',
  },
  {
    alias: 'the-shampoo',
    fallbackSlug: 'shampoo',
    shortLabel: 'Shampoo',
    label: 'The Shampoo',
    detail: 'Gentle botanical wash',
    image: '/images/shampoo.webp',
  },
  {
    alias: 'the-moisturizer',
    fallbackSlug: 'moisturizer',
    shortLabel: 'Moisturizer',
    label: 'The Moisturizer',
    detail: 'Dewy barrier cushion',
    image: '/images/moisturizer.webp',
  },
  {
    alias: 'the-hair-oil',
    fallbackSlug: 'hair-oil',
    shortLabel: 'Hair Oil',
    label: 'The Hair Oil',
    detail: 'Warm root nourishment',
    image: '/images/hair-oil.webp',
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
  const ownScale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);
  const ownY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  const resolvedVideoSrc =
    videoSrc?.trim() || process.env.NEXT_PUBLIC_HERO_VIDEO_SRC || '';
  const showBackdropVideo = !!resolvedVideoSrc && !reduced && !videoError;

  return (
    <div ref={containerRef} className="hero-backdrop" aria-hidden="true">
      <motion.img
        className="hero-photo"
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        fetchPriority="high"
        style={
          reduced
            ? undefined
            : {scale: externalScale ?? ownScale, y: externalY ?? ownY}
        }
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
          style={
            reduced
              ? undefined
              : {scale: externalScale ?? ownScale, y: externalY ?? ownY}
          }
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
        />
      )}
      <div className="hero-scrim" />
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
  const [hasScrolled, setHasScrolled] = useState(false);
  const lastScrollIndex = useRef(0);

  const {scrollYProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    const nextScrolled = latest > 0.03;
    setHasScrolled(prev => (prev === nextScrolled ? prev : nextScrolled));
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
      thumb: matched?.image || item.image,
    };
  });

  const activeIndex = manualIndex ?? scrollIndex;
  const activeItem = items[activeIndex] ?? items[0];

  return (
    <section ref={heroRef} className="hero">
      <div className="hero-sticky-stage">
        <HeroMediaMotion
          src="/images/hero.webp"
          alt="ZENVYA emerald botanical formulations resting on sunlit travertine"
          videoSrc={videoSrc}
          scale={scale}
          y={y}
        />

        <div className="wrap hero-content">
          <div className={`hero-card${hasScrolled ? ' is-scrolled-stage' : ''}`}>
            <span className="eyebrow hero-stagger hero-stagger-1">
              SMALL-BATCH INDIAN APOTHECARY
            </span>
            <h1 className="hero-stagger hero-stagger-2">
              Where Beauty
              <br />
              Meets <em>Balance.</em>
            </h1>
            <p className="hero-stagger hero-stagger-3">
              Thoughtful skincare and haircare rituals rooted in Indian
              botanicals—composed for calm, unhurried daily care.
            </p>
            <div className="hero-actions hero-stagger hero-stagger-4">
              <Link className="btn" href="/shop">
                EXPLORE THE COLLECTION <span aria-hidden="true">→</span>
              </Link>
              <Link className="btn-frosted-pill" href="/our-story">
                OUR PHILOSOPHY
              </Link>
            </div>
            {isDev && (
              <div className="hero-footnote hero-stagger hero-stagger-4">
                <span>PRIVATE PREVIEW · SAMPLE COLLECTION</span>
              </div>
            )}
          </div>

          <div className="hero-showcase-dock hero-stagger hero-stagger-4">
            <Link
              className="hero-caption-pill"
              href={activeItem.href}
            >
              <img
                src={activeItem.thumb}
                alt=""
                width={42}
                height={42}
                className="hero-caption-thumb"
              />
              <span className="hero-caption-copy">
                <span className="hero-caption-meta">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')} · {activeItem.detail}
                </span>
                <span className="hero-caption-title">
                  {activeItem.name}
                  {activeItem.price ? ` · ${activeItem.price}` : ''}
                </span>
              </span>
              <span className="hero-caption-arrow" aria-hidden="true">
                →
              </span>
            </Link>

            <div
              className="hero-indicator-tabs"
              role="group"
              aria-label="Scroll-linked hero formulations"
            >
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.alias}
                    type="button"
                    className={`hero-indicator-tab${isActive ? ' active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setManualIndex(idx)}
                  >
                    <span className="hero-indicator-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="hero-indicator-name">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
