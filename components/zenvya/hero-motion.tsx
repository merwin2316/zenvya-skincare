'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';
import {useSafeReducedMotion} from './use-reduced-motion';

export const HERO_BACKDROP_VIDEO_SRC = '/media/hero-botanical-ritual.mp4?v=2';

export function HeroMediaMotion({
  src,
  alt,
  videoSrc = HERO_BACKDROP_VIDEO_SRC,
}: {
  src: string;
  alt: string;
  videoSrc?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useSafeReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const resolvedVideoSrc =
    videoSrc?.trim() || process.env.NEXT_PUBLIC_HERO_VIDEO_SRC || '';
  const showBackdropVideo = !!resolvedVideoSrc && !reduced && !videoError;
  const isActivelyPlaying = showBackdropVideo && playing;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showBackdropVideo) return;
    if (playing) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [playing, showBackdropVideo]);

  return (
    <div className="hero-media-wrap">
      <div className="hero-media-stage">
        <img
          className="hero-photo"
          src={src}
          alt={alt}
          width={1920}
          height={1080}
          fetchPriority="high"
        />
        {showBackdropVideo && (
          <video
            ref={videoRef}
            className={`hero-video${videoReady ? ' is-ready' : ''}`}
            src={resolvedVideoSrc}
            poster={src}
            muted
            loop
            playsInline
            autoPlay={playing}
            preload="metadata"
            aria-hidden="true"
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoError(true)}
          />
        )}
      </div>
      <button
        type="button"
        className="hero-motion-control"
        disabled={!showBackdropVideo}
        aria-label={
          reduced
            ? 'Reduced motion active: static botanical collection image'
            : videoError
              ? 'Static botanical collection image'
              : playing
                ? 'Pause ambient hero video'
                : 'Play ambient hero video'
        }
        onClick={() => setPlaying(prev => !prev)}
      >
        {isActivelyPlaying ? (
          <Pause size={14} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Play size={14} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>
          {reduced
            ? 'Reduced motion'
            : videoError
              ? 'Static view'
              : playing
                ? 'Pause motion'
                : 'Play motion'}
        </span>
      </button>
    </div>
  );
}

export function HeroShowcase({videoSrc}: {videoSrc?: string}) {
  return (
    <section className="hero" aria-label="Featured botanical collection">
      <div className="wrap hero-grid">
        <div className="hero-editorial">
          <span className="hero-eyebrow hero-stagger hero-stagger-1">
            SMALL-BATCH INDIAN APOTHECARY
          </span>
          <span
            className="hero-eyebrow-rule hero-stagger hero-stagger-1"
            aria-hidden="true"
          />
          <h1 className="hero-stagger hero-stagger-2">
            Where Beauty
            <br />
            Meets <em>Balance.</em>
          </h1>
          <p className="hero-stagger hero-stagger-3">
            Thoughtful skincare and haircare rituals rooted in Indian botanicals.
          </p>
          <div className="hero-actions hero-stagger hero-stagger-4">
            <Link className="btn hero-primary-cta" href="/shop">
              Explore Collection <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <HeroMediaMotion
          src="/images/hero.webp"
          alt="ZENVYA skincare and haircare botanical collection on sunlit travertine"
          videoSrc={videoSrc}
        />
      </div>
    </section>
  );
}
