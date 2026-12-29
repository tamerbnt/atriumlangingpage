import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { scrollTelemetry } from '../lib/smoothScroll';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';

const easeInOutCubicFn = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubicFn = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Signature Atrium registration corner handles (Rayon-inspired crisp solid pixel squares).
 * Provides sharp architectural contrast against smooth rounded card corners without
 * wrapping cards in hollow 90-degree L-brackets.
 */
interface CropMarkFrameProps {
  children: ReactNode;
  color?: string;
  alwaysVisible?: boolean;
  offsetClass?: string;
  className?: string;
  tickSizeClass?: string;
  active?: boolean;
  variant?: 'all' | 'top';
}

export function CropMarkFrame({
  children,
  color = '#0D0D0D',
  alwaysVisible = true,
  offsetClass = '-top-1.5 -bottom-1.5 -start-1.5 -end-1.5',
  className = '',
  tickSizeClass = 'w-1.5 h-1.5',
  active = false,
  variant = 'all',
}: CropMarkFrameProps) {
  const showClass = alwaysVisible || active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100';
  const offset = offsetClass.includes('inset') ? offsetClass : '';
  const cornerBase = `pointer-events-none absolute ${tickSizeClass} transition-opacity duration-200 z-20 ${showClass}`;
  return (
    <div className={`relative ${className}`}>
      {children}
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className={`${cornerBase} ${offset ? 'top-0 start-0' : '-top-1.5 -start-1.5'}`}
      />
      <span
        aria-hidden="true"
        style={{ backgroundColor: color }}
        className={`${cornerBase} ${offset ? 'top-0 end-0' : '-top-1.5 -end-1.5'} opacity-45`}
      />
      {variant === 'all' && (
        <>
          <span
            aria-hidden="true"
            style={{ backgroundColor: color }}
            className={`${cornerBase} ${offset ? 'bottom-0 start-0' : '-bottom-1.5 -start-1.5'} opacity-45`}
          />
          <span
            aria-hidden="true"
            style={{ backgroundColor: color }}
            className={`${cornerBase} ${offset ? 'bottom-0 end-0' : '-bottom-1.5 -end-1.5'}`}
          />
        </>
      )}
    </div>
  );
}

/**
 * Full-width clean rounded architectural container aligned to HomePage's 1600px grid.
 */
interface PosterSlabProps {
  bgClass: string;
  markColor?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
  id?: string;
}

export function PosterSlab({
  bgClass,
  className = '',
  innerClassName = 'p-6 sm:p-10 lg:p-14',
  children,
  id,
}: PosterSlabProps) {
  return (
    <div id={id} className={`w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 ${className}`}>
      <div className={`relative w-full rounded-[16px] overflow-hidden ${bgClass} ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}

/**
 * Floating Hover-to-Reveal Field Stories Gallery (Rayon sticky-center scroll mechanic).
 * - Desktop: The centered headline stays pinned (sticky) in the viewport while
 *   staggered sharp-edged field portraits genuinely scroll past it with subtle parallax depth.
 *   Hovering or focusing a portrait softly blurs it in place to reveal "Read" while a smooth
 *   rounded quote card unfolds inward with 4 crisp solid square handles ONLY on the quote card.
 * - Mobile/Tablet: Clean spacious tap-to-reveal rounded grid.
 * - 100% honest: real documentary Atrium moments & scenarios (zero invented names/reviews).
 */
export interface FieldStoryItem {
  id: string;
  label: string;
  quote: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  cardBgClass: string;
  cardTextClass: string;
  markColor: string;
  desktopPosClass?: string;
  sizeClass: string;
  popSide: 'start' | 'end';
}

interface FloatingFieldStoriesProps {
  title: string;
  subtitle?: string;
  ctaLabel: string;
  onCtaClick: () => void;
  onSelectStory: (storyId: string) => void;
  readLabel: string;
  stories: FieldStoryItem[];
  isRtl?: boolean;
}

interface StoryTileProps {
  story: FieldStoryItem;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onSelect: () => void;
  readLabel: string;
  isRtl: boolean;
  prefersReduced: boolean | null;
}

function FloatingStoryTile({
  story,
  isActive,
  onActivate,
  onDeactivate,
  onSelect,
  readLabel,
  isRtl,
  prefersReduced,
}: StoryTileProps) {
  const unfoldsToEnd = story.popSide === 'end';

  return (
    <div
      className="pointer-events-auto relative inline-block"
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
    >
      {/* Fixed-footprint editorial portrait — never shifts sibling layout when quote opens */}
      <button
        type="button"
        aria-expanded={isActive}
        data-cursor-label={readLabel}
        onFocus={onActivate}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
            onDeactivate();
          }
        }}
        onClick={onSelect}
        className={`relative block overflow-hidden rounded-[12px] ${story.sizeClass} shrink-0 bg-[#FFFFFF] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D0D0D]`}
      >
        <ResilientImage
          src={story.imageSrc}
          alt={story.imageAlt}
          className={`w-full h-full object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isActive ? 'scale-[1.035]' : 'scale-100'
          }`}
          fallbackTitle={story.label}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[#0D0D0D]/42 transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <span
          className={`pointer-events-none absolute inset-0 flex items-center justify-center p-3 text-xs sm:text-[13px] font-semibold text-[#FAF8F4] tracking-[0.01em] transition-opacity duration-200 ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {readLabel}
        </span>
      </button>

      {/* Absolutely anchored quote card (CLS = 0) with monochrome corner ticks */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.94,
                    x: unfoldsToEnd ? (isRtl ? 12 : -12) : isRtl ? -12 : 12,
                  }
            }
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.95,
                    x: unfoldsToEnd ? (isRtl ? 8 : -8) : isRtl ? -8 : 8,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { duration: 0.24, delay: 0.04, ease: EDITORIAL_EASE }
            }
            className={`absolute top-0 z-40 ${
              unfoldsToEnd ? 'start-[calc(100%+14px)]' : 'end-[calc(100%+14px)]'
            }`}
          >
            <div className="relative w-[272px] min-h-[212px] rounded-[14px] p-6 flex flex-col justify-between bg-[#0E0E0E] text-[#FFFFFF] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.4)]">
              <p className="font-display text-[17px] font-medium leading-[1.3] rtl:leading-[1.5] tracking-[-0.018em] text-start">
                “{story.quote}”
              </p>
              <div className="mt-5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-white/65">{story.label}</span>
                <button
                  type="button"
                  onClick={onSelect}
                  className="inline-flex items-center gap-1 text-[12px] font-medium underline underline-offset-4 text-white/95 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <span>{story.ctaLabel}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FloatingFieldStories({
  title,
  subtitle,
  ctaLabel,
  onCtaClick,
  onSelectStory,
  readLabel,
  stories,
  isRtl = false,
}: FloatingFieldStoriesProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const laneStreamRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // Single-source Lenis scroll inertia (zero double-damping useSpring)
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const colFastY = useTransform(scrollYProgress, [0, 1], [68, -92]);
  const colSlowY = useTransform(scrollYProgress, [0, 1], [-12, -120]);
  const pullDir = isRtl ? -1 : 1;
  const startLaneX = useTransform(scrollYProgress, [0.68, 0.94], [0, -148 * pullDir], { ease: easeInOutCubicFn });
  const endLaneX = useTransform(scrollYProgress, [0.68, 0.94], [0, 148 * pullDir], { ease: easeInOutCubicFn });
  const startLaneRot = useTransform(scrollYProgress, [0.68, 0.94], [0, -4.2 * pullDir], { ease: easeInOutCubicFn });
  const endLaneRot = useTransform(scrollYProgress, [0.68, 0.94], [0, 4.2 * pullDir], { ease: easeInOutCubicFn });
  const headlineEnterOpacity = useTransform(scrollYProgress, [0.06, 0.2, 0.85, 0.9], [0, 1, 1, 0]);
  const headlineMaskY = useTransform(scrollYProgress, [0.06, 0.2, 0.72, 0.87], ['28%', '0%', '0%', '-114%'], { ease: easeInOutCubicFn });
  const headlineCtaOpacity = useTransform(scrollYProgress, [0.08, 0.22, 0.7, 0.81], [0, 1, 1, 0]);
  const headlineCtaY = useTransform(scrollYProgress, [0.08, 0.22, 0.7, 0.81], [18, 0, 0, -20], { ease: easeInOutCubicFn });
  const streamOpacity = useTransform(scrollYProgress, [0.02, 0.12, 0.91, 0.99], [0.22, 1, 1, 0.55]);

  // Subtle velocity-reactive skew coupling on scrolling portrait stream (zero React re-renders)
  useEffect(() => {
    if (prefersReduced) return;
    const el = laneStreamRef.current;
    if (!el) return;
    let rafId = 0;
    let smoothSkew = 0;
    let inView = false;

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '140px 0px' }
    );
    io.observe(el);

    const tick = () => {
      if (inView) {
        const target = Math.max(-2.1, Math.min(2.1, scrollTelemetry.velocity * 0.085));
        smoothSkew += (target - smoothSkew) * 0.14;
        if (Math.abs(smoothSkew) > 0.01) {
          el.style.transform = `skewY(${smoothSkew.toFixed(2)}deg)`;
        } else {
          el.style.transform = 'skewY(0deg)';
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [prefersReduced]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Split stories into alternating staggered rows so left & right photos scroll past the pinned headline
  const staggeredRows: Array<{ story: FieldStoryItem; side: 'start' | 'end'; offsetClass: string; depth: 'fast' | 'slow' }> =
    stories.map((story, idx) => {
      const isStart = story.popSide === 'end';
      const startOffsets = [
        'ps-[1%] lg:ps-[2%]',
        'ps-[2%] lg:ps-[5%]',
        'ps-[1%] lg:ps-[3%]',
      ];
      const endOffsets = [
        'pe-[1%] lg:pe-[3%]',
        'pe-[1%] lg:pe-[2%]',
        'pe-[2%] lg:pe-[5%]',
      ];
      return {
        story,
        side: isStart ? 'start' : 'end',
        offsetClass: isStart
          ? startOffsets[Math.floor(idx / 2) % startOffsets.length]
          : endOffsets[Math.floor(idx / 2) % endOffsets.length],
        depth: idx % 2 === 0 ? 'fast' : 'slow',
      };
    });

  return (
    <div ref={stageRef} className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
      {/* Desktop: Sticky Centered Headline + Scrolling Portrait Field */}
      <div className="hidden lg:block relative">
        {/* Sticky Anchor Headline enters crisp and exits via a hard baseline mask-wipe upward */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: headlineEnterOpacity }}
          className="sticky top-0 h-[84vh] flex flex-col items-center justify-center text-center max-w-2xl mx-auto z-10 pointer-events-none will-change-opacity"
        >
          <div className="overflow-hidden pb-[0.12em]">
            <motion.h2
              style={prefersReduced ? undefined : { y: headlineMaskY }}
              className="font-display font-medium text-[clamp(2.6rem,4.8vw,4.5rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance will-change-transform"
            >
              {title}
            </motion.h2>
          </div>
          {subtitle && (
            <motion.p
              style={prefersReduced ? undefined : { opacity: headlineCtaOpacity, y: headlineCtaY }}
              className="mt-5 text-[15.5px] font-medium tracking-[-0.014em] text-[#0D0D0D]/62 max-w-md leading-[1.42] will-change-[transform,opacity]"
            >
              {subtitle}
            </motion.p>
          )}
          <motion.button
            type="button"
            onClick={onCtaClick}
            style={prefersReduced ? undefined : { opacity: headlineCtaOpacity, y: headlineCtaY }}
            className="pointer-events-auto group mt-8 inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-6 py-2.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap will-change-[transform,opacity]"
          >
            <span>{ctaLabel}</span>
            <ArrowIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" strokeWidth={1.75} />
          </motion.button>
        </motion.div>

        {/* Scrolling Portrait Lanes — flank centered sticky headline cleanly with subtle velocity tilt */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: streamOpacity }}
          className={`relative -mt-[68vh] pb-24 pointer-events-none will-change-opacity overflow-x-clip ${
            activeId ? 'z-40' : 'z-20'
          }`}
        >
          <div ref={laneStreamRef} className="flex flex-col gap-24 xl:gap-32 will-change-transform">
          {staggeredRows.map(({ story, side, offsetClass, depth }) => {
            const isActive = activeId === story.id;
            const tileStyle = prefersReduced
              ? undefined
              : {
                  y: depth === 'fast' ? colFastY : colSlowY,
                  x: side === 'start' ? startLaneX : endLaneX,
                  rotate: side === 'start' ? startLaneRot : endLaneRot,
                };

            return (
              <motion.div
                key={story.id}
                style={tileStyle}
                className={`flex w-full ${
                  side === 'start' ? 'justify-start' : 'justify-end'
                } ${offsetClass} ${isActive ? 'z-30' : 'z-20'} will-change-transform`}
              >
                <FloatingStoryTile
                  story={story}
                  isActive={isActive}
                  onActivate={() => setActiveId(story.id)}
                  onDeactivate={() => setActiveId((prev) => (prev === story.id ? null : prev))}
                  onSelect={() => onSelectStory(story.id)}
                  readLabel={readLabel}
                  isRtl={isRtl}
                  prefersReduced={prefersReduced}
                />
              </motion.div>
            );
          })}
          </div>
        </motion.div>
      </div>

      {/* Mobile & Tablet Clean Monochrome Grid */}
      <div className="lg:hidden py-16">
        <div className="text-center max-w-lg mx-auto mb-10">
          <h2 className="font-display font-medium text-[clamp(2rem,6vw,3rem)] leading-[0.98] rtl:leading-[1.2] tracking-[-0.04em] text-[#0D0D0D] text-balance">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-3 text-sm sm:text-base font-medium text-[#0D0D0D]/62 leading-relaxed">
              {subtitle}
            </p>
          )}
          <button
            type="button"
            onClick={onCtaClick}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] text-[#FFFFFF] px-5 py-2.5 text-[13px] font-medium cursor-pointer"
          >
            <span>{ctaLabel}</span>
            <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stories.map((story) => {
            const isOpen = activeId === story.id;
            return (
              <div
                key={story.id}
                className="rounded-[14px] overflow-hidden bg-[#FFFFFF] text-[#0D0D0D]"
              >
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? null : story.id)}
                  className="relative block w-full aspect-[4/3] overflow-hidden cursor-pointer"
                >
                  <ResilientImage
                    src={story.imageSrc}
                    alt={story.imageAlt}
                    className="w-full h-full object-cover"
                    fallbackTitle={story.label}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent"
                  />
                  <span className="absolute bottom-3.5 inset-x-4 text-start font-display text-base font-medium text-[#FFFFFF]">
                    {story.label}
                  </span>
                </button>
                <div className="p-4 text-start">
                  <p className="font-display text-sm sm:text-[15px] font-medium leading-snug text-[#0D0D0D]">
                    “{story.quote}”
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectStory(story.id)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 decoration-[#0D0D0D]/30 hover:decoration-[#0D0D0D] cursor-pointer"
                  >
                    <span>{story.ctaLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Stepped 3-Arch Showcase Band (Rayon Community Trio inspiration).
 * Literally 2–3 words per arch card, crisp contrast scrim, and GPU-safe smooth rounded corners
 * that never snap sharp on hover.
 */
export interface ArchCardItem {
  id: string;
  title: string;
  actionLabel: string;
  imageSrc: string;
  imageAlt: string;
  accentBgClass: string;
  markColor?: string;
}

interface ArchTrioBandProps {
  title: string;
  subtitle?: string;
  items: ArchCardItem[];
  onSelect: (id: string) => void;
}

export function ArchTrioBand({
  title,
  subtitle,
  items,
  onSelect,
}: ArchTrioBandProps) {
  const prefersReduced = useReducedMotion();
  const bandRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });

  const headerOpacity = useTransform(scrollYProgress, [0.05, 0.24, 0.72, 0.9], [0, 1, 1, 0.15]);
  const headerY = useTransform(scrollYProgress, [0.05, 0.24, 0.72, 0.9], [24, 0, 0, -28], { ease: easeOutCubicFn });
  const sideCardY = useTransform(scrollYProgress, [0.08, 0.34, 0.72, 0.95], [52, 0, 0, -10], { ease: easeInOutCubicFn });
  const centerCardY = useTransform(scrollYProgress, [0.04, 0.32, 0.72, 0.95], [24, 0, 0, -32], { ease: easeInOutCubicFn });
  const leftCardX = useTransform(scrollYProgress, [0.68, 0.94], [0, -64], { ease: easeInOutCubicFn });
  const rightCardX = useTransform(scrollYProgress, [0.68, 0.94], [0, 64], { ease: easeInOutCubicFn });
  const leftCardRot = useTransform(scrollYProgress, [0.68, 0.94], [0, -2.6], { ease: easeInOutCubicFn });
  const rightCardRot = useTransform(scrollYProgress, [0.68, 0.94], [0, 2.6], { ease: easeInOutCubicFn });
  const sideCardScale = useTransform(scrollYProgress, [0.06, 0.32, 0.72, 0.95], [0.96, 1, 1, 0.97], { ease: easeInOutCubicFn });
  const centerCardScale = useTransform(scrollYProgress, [0.06, 0.32, 0.7, 0.95], [0.96, 1, 1, 0.88], { ease: easeInOutCubicFn });
  const sideCardOpacity = useTransform(scrollYProgress, [0.04, 0.24, 0.74, 0.96], [0.18, 1, 1, 0.65]);
  const centerCardOpacity = useTransform(scrollYProgress, [0.04, 0.24, 0.7, 0.94], [0.18, 1, 1, 0.38]);

  return (
    <div ref={bandRef} className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 overflow-x-clip">
      <motion.div
        style={prefersReduced ? undefined : { opacity: headerOpacity, y: headerY }}
        className="text-center max-w-2xl mx-auto mb-14 sm:mb-20 will-change-[transform,opacity]"
      >
        <h2 className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 text-[15px] sm:text-[16px] font-medium tracking-[-0.014em] text-[#0D0D0D]/62 leading-[1.42]">
            {subtitle}
          </p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7 items-end">
        {items.map((item, idx) => {
          const isCenter = idx === 1;
          const isFirst = idx === 0;
          return (
            <motion.div
              key={item.id}
              style={
                prefersReduced
                  ? undefined
                  : isCenter
                    ? {
                        y: centerCardY,
                        scale: centerCardScale,
                        opacity: centerCardOpacity,
                      }
                    : {
                        y: sideCardY,
                        x: isFirst ? leftCardX : rightCardX,
                        rotate: isFirst ? leftCardRot : rightCardRot,
                        scale: sideCardScale,
                        opacity: sideCardOpacity,
                      }
              }
              className="will-change-[transform,opacity]"
            >
              <button
                type="button"
                data-cursor-label={item.actionLabel}
                onClick={() => onSelect(item.id)}
                className={`group relative block w-full rounded-[14px] overflow-hidden bg-[#141414] ${
                  isCenter
                    ? 'aspect-[4/5] md:aspect-[3/4] md:-translate-y-5'
                    : 'aspect-[4/5] md:aspect-[4/4.6]'
                } text-center cursor-pointer transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D0D0D]`}
              >
                <ResilientImage
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  fallbackTitle={item.title}
                />
                {/* Top & bottom measured scrims so white title stays crisp on any bright photo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/62 via-black/14 to-black/65"
                />

                <div className="relative z-10 h-full flex flex-col items-center justify-between p-7 sm:p-9">
                  <h3 className="font-display font-medium text-[clamp(1.8rem,2.6vw,2.5rem)] leading-[1.0] rtl:leading-[1.22] tracking-[-0.036em] text-[#FFFFFF] text-balance">
                    {item.title}
                  </h3>

                  <span className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FFFFFF] text-[#0D0D0D] text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200 group-hover:bg-[#0D0D0D] group-hover:text-[#FFFFFF] whitespace-nowrap">
                    {item.actionLabel}
                  </span>
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Borderless Flat Feature Card (Rayon 2-column feature anatomy).
 * Zero 1px border, zero drop shadow, locked horizontal link baseline, and GPU-safe rounded clipping.
 */
interface FlatFeatureCardProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  imageSrc: string;
  imageAlt: string;
  bgClass?: string;
  iconBgClass?: string;
  icon?: ReactNode;
  markColor?: string;
  isRtl?: boolean;
}

export function FlatFeatureCard({
  title,
  description,
  actionLabel,
  onAction,
  imageSrc,
  imageAlt,
  bgClass = 'bg-[#F5F5F7]',
  iconBgClass = 'bg-[#1C1C1C] text-[#FFFFFF]',
  icon,
  isRtl = false,
}: FlatFeatureCardProps) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div
      className={`group h-full rounded-[16px] overflow-hidden flex flex-col justify-between ${bgClass}`}
    >
      <div className="p-7 sm:p-10 flex flex-col flex-1">
        {icon && (
          <div
            className={`w-10 h-10 rounded-[10px] inline-flex items-center justify-center shrink-0 mb-6 ${iconBgClass}`}
          >
            {icon}
          </div>
        )}

        <h3 className="font-display font-medium text-2xl sm:text-[28px] leading-[1.06] rtl:leading-[1.24] tracking-[-0.03em] text-[#0D0D0D] text-balance">
          {title}
        </h3>

        <p className="mt-3 text-[15px] font-medium text-[#0D0D0D]/64 leading-relaxed max-w-md">
          {description}
        </p>

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={onAction}
            className="group/link inline-flex items-center gap-2 text-[14px] font-medium text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/28 hover:decoration-[#0D0D0D] transition-colors cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowIcon
              strokeWidth={1.75}
              className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-0.5 rtl:group-hover/link:-translate-x-0.5"
            />
          </button>
        </div>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECECEF]">
        <ResilientImage
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          fallbackTitle={title}
        />
      </div>
    </div>
  );
}
