'use client';
import {useRef} from 'react';
import {motion,useReducedMotion,useScroll,useTransform} from 'motion/react';

export function HeroMediaMotion({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  return (
    <div ref={containerRef} className="hero-backdrop" aria-hidden="true">
      <motion.img
        className="hero-photo"
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        fetchPriority="high"
        style={reduced ? undefined : {scale, y}}
      />
      <div className="hero-scrim" />
    </div>
  );
}
