'use client';
import {useEffect,useRef,useState} from 'react';

export function BrandLogo({variant = 'header'}: {variant?: 'header' | 'footer'}) {
  const [missing, setMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth > 0) return;
    const frame = requestAnimationFrame(() => setMissing(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (missing) {
    if (variant === 'footer') {
      return (
        <>
          <span className="footer-serif-mark">ZENVYA</span>
          <span className="footer-serif-tagline">
            WHERE BEAUTY MEETS BALANCE
          </span>
        </>
      );
    }
    return <span className="brand-wordmark-fallback">ZENVYA</span>;
  }

  return (
    <img
      ref={imgRef}
      src="/images/zenvya-logo-transparent.webp"
      alt="ZENVYA — Where Beauty Meets Balance"
      className={
        variant === 'footer' ? 'footer-brand-logo' : 'header-brand-logo'
      }
      width={variant === 'footer' ? 176 : 96}
      height={variant === 'footer' ? 96 : 44}
      onError={() => setMissing(true)}
    />
  );
}
