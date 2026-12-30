import { type ReactNode, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

// Crisp spring export kept for backward compatibility (Lenis owns global wheel inertia)
export const HOME_SCROLL_SPRING = {
  stiffness: 420,
  damping: 44,
  mass: 0.2,
} as const;

export const easeOutCubic = (v: number): number => 1 - Math.pow(1 - v, 3);

interface ScrollMaskHeadingProps {
  children: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  offsetStart?: string;
  offsetEnd?: string;
}

/**
 * Masked baseline headline wipe synced to scroll progress.
 * Moves the whole heading intact inside overflow-hidden so Arabic RTL cursive shaping never breaks.
 */
export function ScrollMaskHeading({
  children,
  className = '',
  as = 'h2',
  offsetStart = 'start end',
  offsetEnd = 'center 62%',
}: ScrollMaskHeadingProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: [offsetStart as 'start end', offsetEnd as 'center center'],
  });
  const y = useTransform(progress, [0.06, 0.88], ['120%', '0%'], { ease: easeOutCubic });

  const Tag = motion[as];

  return (
    <div ref={ref} className="overflow-hidden pt-2 -mt-2 pb-5 -mb-5">
      <Tag
        style={prefersReduced ? undefined : { y }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </Tag>
    </div>
  );
}

interface ScrollFloatProps {
  children: ReactNode;
  className?: string;
  yFrom?: number;
  yTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  opacityFrom?: number;
}

/**
 * Compositor-only scroll-linked settle / parallax container (transform + opacity only).
 */
export function ScrollFloat({
  children,
  className = '',
  yFrom = 26,
  yTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  opacityFrom = 1,
}: ScrollFloatProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(progress, [0.02, 0.44, 0.92], [yFrom, yTo, yTo], {
    ease: easeOutCubic,
  });
  const scale = useTransform(progress, [0.02, 0.44], [scaleFrom, scaleTo], {
    ease: easeOutCubic,
  });
  const opacity = useTransform(progress, [0.02, 0.24], [opacityFrom, 1]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{
          y,
          scale: scaleFrom === scaleTo ? undefined : scale,
          opacity: opacityFrom === 1 ? undefined : opacity,
        }}
        className="will-change-transform h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollHairlineProps {
  isRtl: boolean;
  className?: string;
  toneClass?: string;
}

/**
 * Minimal architectural horizontal rule that draws across cleanly as the user scrolls past.
 */
export function ScrollHairline({
  isRtl,
  className = '',
  toneClass = 'bg-[#0D0D0D]/12',
}: ScrollHairlineProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: ['start 92%', 'start 55%'],
  });
  const scaleX = useTransform(progress, [0, 1], [0, 1], { ease: easeOutCubic });

  return (
    <div ref={ref} aria-hidden="true" className={`h-px w-full overflow-hidden ${className}`}>
      <motion.span
        style={
          prefersReduced
            ? undefined
            : {
                scaleX,
                transformOrigin: isRtl ? 'right center' : 'left center',
              }
        }
        className={`block h-full w-full will-change-transform ${toneClass}`}
      />
    </div>
  );
}

interface ScrollClosingBandProps {
  title: ReactNode;
  actions: ReactNode;
}

/**
 * Pure-white monumental closing band mirroring HomePage's exact scroll-rising finale.
 */
export function ScrollClosingBand({ title, actions }: ScrollClosingBandProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const titleY = useTransform(progress, [0.08, 0.82], ['120%', '0%'], {
    ease: easeOutCubic,
  });
  const ctaY = useTransform(progress, [0.22, 0.9], [22, 0], {
    ease: easeOutCubic,
  });
  const ctaOpacity = useTransform(progress, [0.22, 0.78], [0, 1]);

  return (
    <section
      ref={ref}
      className="relative bg-[#FFFFFF] text-[#0D0D0D] py-28 sm:py-36 lg:py-44"
    >
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 text-center">
        <div className="overflow-hidden pt-2 -mt-2 pb-5 -mb-5">
          <motion.h2
            style={prefersReduced ? undefined : { y: titleY }}
            className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] max-w-4xl mx-auto text-balance will-change-transform"
          >
            {title}
          </motion.h2>
        </div>

        <motion.div
          style={prefersReduced ? undefined : { y: ctaY, opacity: ctaOpacity }}
          className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 will-change-[transform,opacity]"
        >
          {actions}
        </motion.div>
      </div>
    </section>
  );
}
