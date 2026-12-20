'use client';
import {useRef} from 'react';
import {motion,useScroll,useTransform} from 'motion/react';

export function HeroMediaMotion({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '3.5%']);

  return (
    <div ref={containerRef} className="hero-media hero-pedestal-reveal">
      <motion.img
        className="hero-photo"
        src={src}
        alt={alt}
        width={1790}
        height={2041}
        fetchPriority="high"
        style={{scale, y}}
      />
      <span className="hero-caption">{caption}</span>
    </div>
  );
}
