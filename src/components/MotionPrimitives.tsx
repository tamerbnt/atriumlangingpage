import { MouseEvent, ReactNode, RefObject, TransitionEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { Language } from '../types';
import { usePageReveal } from '../lib/pageReveal';

// Silky expo-out editorial deceleration curve
export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;
const EDITORIAL_CSS_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

// Shared reduced-motion watcher (avoids instantiating 100+ Framer hooks)
let cachedReducedMotion =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
const reducedMotionListeners = new Set<(val: boolean) => void>();
let reducedMotionMediaBound = false;

function ensureReducedMotionListener() {
  if (reducedMotionMediaBound || typeof window === 'undefined' || !window.matchMedia) return;
  reducedMotionMediaBound = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  cachedReducedMotion = mq.matches;
  const onChange = (e: MediaQueryListEvent) => {
    cachedReducedMotion = e.matches;
    reducedMotionListeners.forEach((cb) => cb(cachedReducedMotion));
  };
  mq.addEventListener?.('change', onChange);
}

function useReducedMotionFlag(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    ensureReducedMotionListener();
    return cachedReducedMotion;
  });

  useEffect(() => {
    ensureReducedMotionListener();
    setReduced(cachedReducedMotion);
    reducedMotionListeners.add(setReduced);
    return () => {
      reducedMotionListeners.delete(setReduced);
    };
  }, []);

  return reduced;
}

// Single shared IntersectionObserver for all one-shot scroll reveals
const onceCallbacks = new WeakMap<Element, () => void>();
let sharedOnceObserver: IntersectionObserver | null = null;

function getSharedOnceObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  if (!sharedOnceObserver) {
    sharedOnceObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting || entry.intersectionRatio >= 0.06) {
            const cb = onceCallbacks.get(entry.target);
            if (cb) {
              onceCallbacks.delete(entry.target);
              sharedOnceObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { threshold: 0.06 }
    );
  }
  return sharedOnceObserver;
}

function observeInViewOnce(el: Element, onEnter: () => void): () => void {
  const io = getSharedOnceObserver();
  if (!io) {
    onEnter();
    return () => {};
  }
  onceCallbacks.set(el, onEnter);
  io.observe(el);
  return () => {
    onceCallbacks.delete(el);
    io.unobserve(el);
  };
}

// Single shared continuous IntersectionObserver (used by live status tickers)
const continuousCallbacks = new WeakMap<Element, (visible: boolean) => void>();
let sharedContinuousObserver: IntersectionObserver | null = null;

function getSharedContinuousObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  if (!sharedContinuousObserver) {
    sharedContinuousObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const cb = continuousCallbacks.get(entry.target);
          cb?.(entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );
  }
  return sharedContinuousObserver;
}

function useInViewOnce(ref: RefObject<Element | null>, skip: boolean): boolean {
  const [inView, setInView] = useState(skip);

  useEffect(() => {
    if (skip) {
      setInView(true);
      return;
    }
    if (inView) return;
    const el = ref.current;
    if (!el) return;
    return observeInViewOnce(el, () => setInView(true));
  }, [ref, skip, inView]);

  return inView;
}

function useCssReveal(
  ref: RefObject<Element | null>,
  immediate: boolean,
  maxDurationMs: number
) {
  const prefersReduced = useReducedMotionFlag();
  const { revealReady } = usePageReveal();
  const [paintReady, setPaintReady] = useState(false);
  const inView = useInViewOnce(ref, prefersReduced || immediate);
  const [settled, setSettled] = useState(prefersReduced);

  // Two animation frames ensure the hidden initial CSS state paints before transitioning.
  // Only arm below-the-fold reveals once they enter the viewport to avoid mount-time rAF storms.
  useEffect(() => {
    if (prefersReduced) {
      setPaintReady(true);
      return;
    }
    if (!immediate && !inView) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPaintReady(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [prefersReduced, immediate, inView]);

  const shouldReveal = prefersReduced || (paintReady && revealReady && (immediate || inView));
  const isAnimating = shouldReveal && !settled && !prefersReduced;

  useEffect(() => {
    if (prefersReduced) {
      setSettled(true);
      return;
    }
    if (!shouldReveal || settled) return;
    const timer = window.setTimeout(() => setSettled(true), maxDurationMs + 90);
    return () => window.clearTimeout(timer);
  }, [shouldReveal, settled, maxDurationMs, prefersReduced]);

  const markSettled = useCallback(() => {
    setSettled(true);
  }, []);

  return { prefersReduced, shouldReveal, settled, isAnimating, markSettled };
}

interface MaskedTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  highlight?: string;
  highlightClassName?: string;
  isRtl?: boolean;
  immediate?: boolean;
  delay?: number;
  wordStagger?: number;
}

export function MaskedText({
  text,
  as = 'h2',
  className = '',
  highlight,
  highlightClassName = 'text-[#0D0D0D]',
  isRtl = false,
  immediate = false,
  delay = 0,
  wordStagger = 0.024,
}: MaskedTextProps) {
  const containerRef = useRef<HTMLHeadingElement & HTMLParagraphElement & HTMLSpanElement>(null);
  const matchStart = highlight ? text.indexOf(highlight) : -1;
  const hasMatch = Boolean(highlight) && matchStart !== -1;
  const matchEnd = hasMatch && highlight ? matchStart + highlight.length : -1;

  const wordMatches = isRtl ? [] : Array.from(text.matchAll(/\S+/g));
  const cappedStagger = isRtl ? 0 : Math.min(wordStagger, 0.22 / Math.max(1, wordMatches.length));
  const lastWordIdx = Math.max(0, wordMatches.length - 1);
  const totalDurationMs = Math.round((delay + lastWordIdx * cappedStagger + 0.66) * 1000);

  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    containerRef,
    immediate,
    totalDurationMs
  );
  const Tag = as;

  const renderHighlightedInline = () => {
    if (!hasMatch || !highlight) return text;
    return (
      <>
        {text.slice(0, matchStart)}
        <span className={highlightClassName}>{text.slice(matchStart, matchEnd)}</span>
        {text.slice(matchEnd)}
      </>
    );
  };

  if (prefersReduced) {
    return <Tag className={className}>{renderHighlightedInline()}</Tag>;
  }

  if (isRtl) {
    return (
      <Tag ref={containerRef} className={className}>
        <span className="block overflow-hidden pt-[0.06em] -mt-[0.06em] pb-[0.24em] -mb-[0.24em]">
          <span
            onTransitionEnd={(e: TransitionEvent<HTMLSpanElement>) => {
              if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
                markSettled();
              }
            }}
            style={{
              transform: shouldReveal ? 'translate3d(0, 0%, 0)' : 'translate3d(0, 125%, 0)',
              opacity: shouldReveal ? 1 : 0,
              transitionProperty: settled ? 'none' : 'transform, opacity',
              transitionDuration: '380ms, 280ms',
              transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ease-out`,
              transitionDelay: `${delay}s`,
            }}
            className={`block ${isAnimating ? 'will-change-transform' : ''}`}
          >
            {renderHighlightedInline()}
          </span>
        </span>
      </Tag>
    );
  }

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {wordMatches.map((match, idx) => {
        const word = match[0];
        const wStart = match.index ?? 0;
        const wEnd = wStart + word.length;
        const isHighlighted = hasMatch && wEnd > matchStart && wStart < matchEnd;
        const itemDelay = delay + idx * cappedStagger;
        return (
          <span key={`${idx}-${word}`}>
            <span
              className="inline-block overflow-hidden align-bottom pt-[0.06em] -mt-[0.06em] pb-[0.24em] -mb-[0.24em]"
              aria-hidden="true"
            >
              <span
                onTransitionEnd={
                  idx === lastWordIdx
                    ? (e: TransitionEvent<HTMLSpanElement>) => {
                        if (
                          shouldReveal &&
                          e.target === e.currentTarget &&
                          e.propertyName === 'transform'
                        ) {
                          markSettled();
                        }
                      }
                    : undefined
                }
                style={{
                  transform: shouldReveal ? 'translate3d(0, 0%, 0)' : 'translate3d(0, 125%, 0)',
                  opacity: shouldReveal ? 1 : 0,
                  transitionProperty: settled ? 'none' : 'transform, opacity',
                  transitionDuration: '360ms, 260ms',
                  transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ease-out`,
                  transitionDelay: `${itemDelay}s`,
                }}
                className={`inline-block ${isHighlighted ? highlightClassName : ''} ${
                  isAnimating ? 'will-change-transform' : ''
                }`}
              >
                {word}
              </span>
            </span>
            {idx < wordMatches.length - 1 ? ' ' : null}
          </span>
        );
      })}
    </Tag>
  );
}

interface MaskedBlockProps {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
  delay?: number;
}

export function MaskedBlock({
  children,
  className = '',
  immediate = false,
  delay = 0,
}: MaskedBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    containerRef,
    immediate,
    Math.round((delay + 0.38) * 1000)
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      className={`${settled ? 'overflow-visible' : 'overflow-hidden'} ${className}`}
    >
      <div
        onTransitionEnd={(e: TransitionEvent<HTMLDivElement>) => {
          if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
            markSettled();
          }
        }}
        style={{
          transform: shouldReveal ? 'translate3d(0, 0px, 0)' : 'translate3d(0, 16px, 0)',
          opacity: shouldReveal ? 1 : 0,
          transitionProperty: settled ? 'none' : 'transform, opacity',
          transitionDuration: '380ms, 280ms',
          transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ease-out`,
          transitionDelay: `${delay}s`,
        }}
        className={isAnimating ? 'will-change-transform' : undefined}
      >
        {children}
      </div>
    </div>
  );
}

interface StaggerRevealProps {
  children: ReactNode;
  id?: string;
  className?: string;
  index?: number;
  baseDelay?: number;
  immediate?: boolean;
}

export function StaggerReveal({
  children,
  id,
  className = '',
  index = 0,
  baseDelay = 0,
  immediate = false,
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const staggerDelay = baseDelay + Math.min(index * 0.04, 0.16);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    ref,
    immediate,
    Math.round((staggerDelay + 0.38) * 1000)
  );

  if (prefersReduced) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      id={id}
      onTransitionEnd={(e: TransitionEvent<HTMLDivElement>) => {
        if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
          markSettled();
        }
      }}
      style={
        settled
          ? undefined
          : {
              transform: shouldReveal
                ? 'translate3d(0, 0px, 0) scale(1)'
                : 'translate3d(0, 16px, 0) scale(0.99)',
              opacity: shouldReveal ? 1 : 0,
              transitionProperty: 'transform, opacity',
              transitionDuration: '380ms, 280ms',
              transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ease-out`,
              transitionDelay: `${staggerDelay}s`,
            }
      }
      className={`${isAnimating ? 'will-change-transform' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function SpotlightCard({
  children,
  className = '',
  index = 0,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const staggerDelay = Math.min(index * 0.04, 0.14);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    cardRef,
    false,
    Math.round((staggerDelay + 0.38) * 1000)
  );
  const rectCacheRef = useRef<{ rect: DOMRect; scrollY: number; vw: number } | null>(null);

  const getFreshRect = (el: HTMLDivElement): DOMRect => {
    const scrollY = window.scrollY || 0;
    const vw = window.innerWidth || 0;
    const cached = rectCacheRef.current;
    if (cached && cached.scrollY === scrollY && cached.vw === vw) {
      return cached.rect;
    }
    const rect = el.getBoundingClientRect();
    rectCacheRef.current = { rect, scrollY, vw };
    return rect;
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = getFreshRect(e.currentTarget);
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--spotlight-x', `${x.toFixed(1)}px`);
    e.currentTarget.style.setProperty('--spotlight-y', `${y.toFixed(1)}px`);
  };

  const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    rectCacheRef.current = {
      rect: e.currentTarget.getBoundingClientRect(),
      scrollY: window.scrollY || 0,
      vw: window.innerWidth || 0,
    };
    e.currentTarget.style.setProperty('--spotlight-opacity', '1');
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    rectCacheRef.current = null;
    e.currentTarget.style.setProperty('--spotlight-opacity', '0');
  };

  if (prefersReduced) {
    return (
      <div ref={cardRef} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTransitionEnd={(e: TransitionEvent<HTMLDivElement>) => {
        if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
          markSettled();
        }
      }}
      style={
        settled
          ? undefined
          : {
              transform: shouldReveal
                ? 'translate3d(0, 0px, 0) scale(1)'
                : 'translate3d(0, 16px, 0) scale(0.99)',
              opacity: shouldReveal ? 1 : 0,
              transitionProperty: 'transform, opacity',
              transitionDuration: '380ms, 280ms',
              transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ease-out`,
              transitionDelay: `${staggerDelay}s`,
            }
      }
      className={`spotlight-card ${isAnimating ? 'will-change-transform' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface ClipRevealMediaProps {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
  delay?: number;
}

export function ClipRevealMedia({
  children,
  className = '',
  immediate = false,
  delay = 0,
}: ClipRevealMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    containerRef,
    immediate,
    Math.round((delay + 0.44) * 1000)
  );

  if (prefersReduced) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  return (
    <div ref={containerRef} className={`group relative overflow-hidden ${className}`}>
      <div
        onTransitionEnd={(e: TransitionEvent<HTMLDivElement>) => {
          if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
            markSettled();
          }
        }}
        style={
          settled
            ? undefined
            : {
                clipPath: shouldReveal ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                transform: shouldReveal
                  ? 'translate3d(0, 0px, 0) scale(1)'
                  : 'translate3d(0, 10px, 0) scale(1.06)',
                opacity: shouldReveal ? 1 : 0,
                transitionProperty: 'clip-path, transform, opacity',
                transitionDuration: '400ms, 440ms, 300ms',
                transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ${EDITORIAL_CSS_EASE}, ease-out`,
                transitionDelay: `${delay}s`,
              }
        }
        className={`w-full h-full min-h-[inherit] ${isAnimating ? 'will-change-transform' : ''}`}
      >
        <div className="w-full h-full min-h-[inherit] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
          {children}
        </div>
      </div>
    </div>
  );
}

interface ParallaxApertureProps {
  children: ReactNode;
  className?: string;
  wipe?: 'bottom' | 'center' | 'left';
  delay?: number;
  immediate?: boolean;
}

export function ParallaxAperture({
  children,
  className = '',
  wipe = 'bottom',
  delay = 0,
  immediate = false,
}: ParallaxApertureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    containerRef,
    immediate,
    Math.round((delay + 0.76) * 1000)
  );

  const initialClip =
    wipe === 'center'
      ? 'inset(10% 8% 10% 8%)'
      : wipe === 'left'
        ? 'inset(0% 100% 0% 0%)'
        : 'inset(100% 0% 0% 0%)';

  if (prefersReduced) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  return (
    <div ref={containerRef} className={`group relative overflow-hidden ${className}`}>
      <div
        onTransitionEnd={(e: TransitionEvent<HTMLDivElement>) => {
          if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
            markSettled();
          }
        }}
        style={
          settled
            ? undefined
            : {
                clipPath: shouldReveal ? 'inset(0% 0% 0% 0%)' : initialClip,
                transform: shouldReveal
                  ? 'translate3d(0, 0, 0) scale(1)'
                  : 'translate3d(0, 0, 0) scale(1.08)',
                opacity: shouldReveal ? 1 : 0,
                transitionProperty: 'clip-path, transform, opacity',
                transitionDuration: '380ms, 420ms, 280ms',
                transitionTimingFunction: `${EDITORIAL_CSS_EASE}, ${EDITORIAL_CSS_EASE}, ease-out`,
                transitionDelay: `${delay}s`,
              }
        }
        className={`w-full h-full min-h-[inherit] ${isAnimating ? 'will-change-transform' : ''}`}
      >
        <div className="w-full h-full min-h-[inherit] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
          {children}
        </div>
      </div>
    </div>
  );
}

// Single shared lightweight scroll controller for ParallaxDriftColumn (replaces 3 Framer useScroll + useSpring trees)
interface DriftEntry {
  el: HTMLDivElement;
  startY: number;
  endY: number;
  docTop: number;
  height: number;
  currY: number;
}

const driftEntries = new Set<DriftEntry>();
let driftRaf = 0;
let driftBoundsDirty = true;
let driftListenersBound = false;

function measureDriftBounds() {
  const scrollY = window.scrollY || window.pageYOffset || 0;
  driftEntries.forEach((entry) => {
    const rect = entry.el.getBoundingClientRect();
    entry.docTop = rect.top + scrollY;
    entry.height = Math.max(1, rect.height);
  });
  driftBoundsDirty = false;
}

function stepDrift() {
  driftRaf = 0;
  if (driftEntries.size === 0) return;

  if (driftBoundsDirty) {
    measureDriftBounds();
  }

  const scrollY = window.scrollY || window.pageYOffset || 0;
  const vh = window.innerHeight || 900;

  driftEntries.forEach((entry) => {
    // Sleep offscreen entries beyond a generous margin
    if (entry.docTop + entry.height < scrollY - 280 || entry.docTop > scrollY + vh + 280) {
      return;
    }

    const totalRange = vh + entry.height;
    const progress = totalRange > 0 ? Math.max(0, Math.min(1, (scrollY + vh - entry.docTop) / totalRange)) : 0;
    const targetY = entry.startY + (entry.endY - entry.startY) * progress;
    if (Math.abs(targetY - entry.currY) > 0.05) {
      entry.currY = targetY;
      entry.el.style.transform = `translate3d(0, ${targetY.toFixed(2)}px, 0)`;
    }
  });
}

function scheduleDriftTick() {
  if (driftRaf !== 0 || driftEntries.size === 0) return;
  driftRaf = window.requestAnimationFrame(stepDrift);
}

function invalidateDriftBounds() {
  driftBoundsDirty = true;
  scheduleDriftTick();
}

function ensureDriftListeners() {
  if (driftListenersBound || typeof window === 'undefined') return;
  driftListenersBound = true;
  window.addEventListener('scroll', scheduleDriftTick, { passive: true });
  window.addEventListener('resize', invalidateDriftBounds, { passive: true });
  document.fonts?.ready?.then(invalidateDriftBounds).catch(() => {});
}

const DRIFT_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [6, -6],
  [12, -10],
  [18, -14],
];

interface ParallaxDriftColumnProps {
  children: ReactNode;
  columnIndex: number;
  className?: string;
}

export function ParallaxDriftColumn({
  children,
  columnIndex,
  className = '',
}: ParallaxDriftColumnProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotionFlag();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced || !isDesktop) {
      if (el) el.style.transform = '';
      return;
    }

    ensureDriftListeners();
    const [startY, endY] = DRIFT_OFFSETS[columnIndex % DRIFT_OFFSETS.length];
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 900;
    const rect = el.getBoundingClientRect();
    const docTop = rect.top + scrollY;
    const height = Math.max(1, rect.height);
    const totalRange = vh + height;
    const progress = totalRange > 0 ? Math.max(0, Math.min(1, (scrollY + vh - docTop) / totalRange)) : 0;
    const initialY = startY + (endY - startY) * progress;

    const entry: DriftEntry = {
      el,
      startY,
      endY,
      docTop,
      height,
      currY: initialY,
    };

    el.style.transform = `translate3d(0, ${initialY.toFixed(2)}px, 0)`;
    driftEntries.add(entry);
    driftBoundsDirty = true;
    scheduleDriftTick();

    return () => {
      driftEntries.delete(entry);
      el.style.transform = '';
    };
  }, [prefersReduced, isDesktop, columnIndex]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface SmoothPhraseCyclerProps {
  phrases: readonly string[];
  isRtl?: boolean;
  holdMs?: number;
  initialDelayMs?: number;
  className?: string;
  lockedClassName?: string;
  scrambleClassName?: string;
}

const SCRAMBLE_LTR = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
const SCRAMBLE_RTL = '0123456789ابتجحخدذرزسشصضطظعغفقكلمنهوي';

/**
 * Editorial déchiffrage (decipher) phrase cycler:
 * Scrambles through numbers and characters and progressively locks into the final phrase (~520ms).
 * Respects prefers-reduced-motion and pauses when off-screen or tab is hidden.
 */
export function SmoothPhraseCycler({
  phrases,
  isRtl = false,
  holdMs = 2600,
  initialDelayMs = 1100,
  className = '',
  lockedClassName = 'text-[#0D0D0D]',
  scrambleClassName = 'text-[#0D0D0D]/42',
}: SmoothPhraseCyclerProps) {
  const prefersReduced = useReducedMotionFlag();
  const rootRef = useRef<HTMLSpanElement>(null);
  const lockedRef = useRef<HTMLSpanElement>(null);
  const scrambleRef = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const idxRef = useRef(0);

  const initialPhrase = phrases[0] ?? '';

  useEffect(() => {
    const el = rootRef.current;
    const io = getSharedContinuousObserver();
    if (!el || !io) return;
    continuousCallbacks.set(el, setInView);
    io.observe(el);
    return () => {
      continuousCallbacks.delete(el);
      io.unobserve(el);
    };
  }, []);

  useEffect(() => {
    const syncVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', syncVis);
    return () => document.removeEventListener('visibilitychange', syncVis);
  }, []);

  useEffect(() => {
    idxRef.current = 0;
    const target = phrases[0] ?? '';
    if (rootRef.current) rootRef.current.setAttribute('aria-label', target);
    if (lockedRef.current) lockedRef.current.textContent = target;
    if (scrambleRef.current) scrambleRef.current.textContent = '';
  }, [phrases]);

  // Cycle & decipher via direct DOM text mutations (zero React re-renders per frame)
  useEffect(() => {
    if (prefersReduced || phrases.length <= 1 || !inView || !tabVisible) {
      const current = phrases[idxRef.current] ?? phrases[0] ?? '';
      if (lockedRef.current) lockedRef.current.textContent = current;
      if (scrambleRef.current) scrambleRef.current.textContent = '';
      return;
    }

    const pool = isRtl ? SCRAMBLE_RTL : SCRAMBLE_LTR;
    const durationMs = 520;
    const tickMs = 34;
    let timerId: number | undefined;
    let rafId = 0;
    let disposed = false;

    const runScramble = (target: string) => {
      if (disposed || !target) return;
      if (rootRef.current) rootRef.current.setAttribute('aria-label', target);
      const startTime = performance.now();
      let lastTickStep = -1;

      const frame = (now: number) => {
        if (disposed) return;
        const elapsed = now - startTime;
        const rawProgress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - rawProgress, 1.6);
        const lockedCount = Math.floor(eased * target.length);
        const step = Math.floor(elapsed / tickMs);

        if (rawProgress >= 1) {
          if (lockedRef.current) lockedRef.current.textContent = target;
          if (scrambleRef.current) scrambleRef.current.textContent = '';
          rafId = 0;
          return;
        }

        if (step !== lastTickStep) {
          lastTickStep = step;
          const locked = target.slice(0, lockedCount);
          let tail = '';
          for (let i = lockedCount; i < target.length; i++) {
            const ch = target[i];
            if (ch === ' ' || ch === '·' || ch === '-' || ch === '\u2019' || ch === "'") {
              tail += ch;
            } else {
              tail += pool[(Math.random() * pool.length) | 0];
            }
          }
          if (lockedRef.current) lockedRef.current.textContent = locked;
          if (scrambleRef.current) scrambleRef.current.textContent = tail;
        }

        rafId = window.requestAnimationFrame(frame);
      };

      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(frame);
    };

    const schedule = (delay: number) => {
      timerId = window.setTimeout(() => {
        if (disposed) return;
        idxRef.current = (idxRef.current + 1) % phrases.length;
        runScramble(phrases[idxRef.current] ?? phrases[0] ?? '');
        schedule(holdMs);
      }, delay);
    };

    runScramble(phrases[idxRef.current] ?? phrases[0] ?? '');
    schedule(initialDelayMs);

    return () => {
      disposed = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [phrases, isRtl, holdMs, initialDelayMs, prefersReduced, inView, tabVisible]);

  if (prefersReduced) {
    return (
      <span ref={rootRef} className={`inline-block ${lockedClassName} ${className}`} aria-live="off">
        {initialPhrase}
      </span>
    );
  }

  return (
    <span
      ref={rootRef}
      aria-label={initialPhrase}
      aria-live="off"
      className={`inline-block tabular-nums ${className}`}
    >
      <span ref={lockedRef} className={lockedClassName}>
        {initialPhrase}
      </span>
      <span
        ref={scrambleRef}
        aria-hidden="true"
        className={`${scrambleClassName} tabular-nums`}
      />
    </span>
  );
}

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export function CountUpNumber({
  value,
  durationMs = 520,
  suffix = '',
  prefix = '',
  className = '',
}: CountUpNumberProps) {
  const prefersReduced = useReducedMotionFlag();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInViewOnce(ref, prefersReduced);
  const [display, setDisplay] = useState(prefersReduced ? value : 0);
  const currentRef = useRef(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const fromValue = currentRef.current;
    const delta = value - fromValue;
    if (delta === 0) {
      setDisplay(value);
      return;
    }

    const clampedDuration = Math.min(durationMs, 580);
    const start = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / clampedDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(fromValue + delta * eased);
      currentRef.current = nextVal;
      setDisplay(nextVal);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        currentRef.current = value;
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, durationMs, inView, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

interface AnimatedCheckDrawProps {
  className?: string;
  strokeWidth?: number;
  delay?: number;
}

/**
 * Architectural stroke-drawn checkmark for validation confirmations and signed steps.
 */
export function AnimatedCheckDraw({
  className = 'w-4 h-4 text-[#0D0D0D]',
  strokeWidth = 2.4,
  delay = 0.04,
}: AnimatedCheckDrawProps) {
  const prefersReduced = useReducedMotionFlag();

  if (prefersReduced) {
    return <Check className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { duration: 0.34, delay, ease: EDITORIAL_EASE },
          opacity: { duration: 0.16, delay },
        }}
      />
    </svg>
  );
}

interface DetentSealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle contract-seal detent settle when a guarantee or sign-off gate enters view.
 */
export function DetentSeal({ children, className = '', delay = 0.1 }: DetentSealProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { prefersReduced, shouldReveal, settled, isAnimating, markSettled } = useCssReveal(
    ref,
    false,
    Math.round((delay + 0.48) * 1000)
  );

  if (prefersReduced) {
    return <span className={`inline-flex ${className}`}>{children}</span>;
  }

  return (
    <span
      ref={ref}
      onTransitionEnd={(e: TransitionEvent<HTMLSpanElement>) => {
        if (shouldReveal && e.target === e.currentTarget && e.propertyName === 'transform') {
          markSettled();
        }
      }}
      style={
        settled
          ? undefined
          : {
              transform: shouldReveal
                ? 'translate3d(0, 0, 0) scale(1) rotate(0deg)'
                : 'translate3d(0, 0, 0) scale(0.78) rotate(-10deg)',
              opacity: shouldReveal ? 1 : 0,
              transitionProperty: 'transform, opacity',
              transitionDuration: '480ms, 300ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1.28, 0.36, 1), ease-out',
              transitionDelay: `${delay}s`,
            }
      }
      className={`inline-flex ${isAnimating ? 'will-change-transform' : ''} ${className}`}
    >
      {children}
    </span>
  );
}

interface CopyChipProps {
  textToCopy: string;
  displayText?: string;
  lang: Language;
  onDark?: boolean;
  dir?: 'ltr' | 'rtl';
  className?: string;
}

/**
 * Inline click-to-copy chip with icon morph (Copy -> stroke-drawn Check) and zero alert popups.
 */
export function CopyChip({
  textToCopy,
  displayText,
  lang,
  onDark = false,
  dir,
  className = '',
}: CopyChipProps) {
  const [copied, setCopied] = useState(false);
  const prefersReduced = useReducedMotionFlag();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const copiedLabel = lang === 'fr' ? 'Copié' : lang === 'ar' ? 'تم النسخ' : 'Copied';

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? copiedLabel : textToCopy}
      className={`group inline-flex items-center gap-2 rounded-[8px] px-2 py-1 -mx-2 -my-1 transition-colors duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D0D0D] ${
        onDark
          ? 'hover:bg-white/[0.08] text-[#FFFFFF]'
          : 'hover:bg-[#0D0D0D]/[0.05] text-[#0D0D0D]'
      } ${className}`}
    >
      <span dir={dir} className="truncate">
        {displayText ?? textToCopy}
      </span>
      <span
        className={`inline-flex items-center gap-1 font-mono-tabular text-[10px] font-medium px-2 py-0.5 rounded-full transition-colors duration-150 shrink-0 ${
          copied
            ? onDark
              ? 'bg-[#FFFFFF] text-[#0D0D0D]'
              : 'bg-[#1C1C1C] text-[#FFFFFF]'
            : onDark
              ? 'bg-white/[0.1] text-white/70 group-hover:text-[#FFFFFF]'
              : 'bg-[#0D0D0D]/[0.06] text-[#0D0D0D]/56 group-hover:text-[#0D0D0D]'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center gap-1"
            >
              <Check className="w-3 h-3" strokeWidth={2.5} />
              <span>{copiedLabel}</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center"
            >
              <Copy className="w-3 h-3" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}

interface ProximityGlyphProps {
  char: string;
  targetProx: MotionValue<number>;
  setGlyphRef: (node: HTMLSpanElement | null) => void;
}

function ProximityGlyph({
  char,
  targetProx,
  setGlyphRef,
}: ProximityGlyphProps) {
  const prox = useSpring(targetProx, { stiffness: 300, damping: 18, mass: 0.45 });
  const scaleX = useTransform(prox, [0, 1], [1, 1.15]);
  const scaleY = useTransform(prox, [0, 1], [1, 1.04]);
  const y = useTransform(prox, [0, 1], [0, -2.5]);

  return (
    <motion.span
      ref={setGlyphRef}
      aria-hidden="true"
      style={{
        scaleX,
        scaleY,
        y,
        transformOrigin: '50% 68%',
      }}
      className="inline-block will-change-transform"
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

interface ProximityStretchWordProps {
  word: string;
  containerRef?: RefObject<HTMLElement | null>;
  radius?: number;
  className?: string;
}

/**
 * Option C: Cursor-proximity kinetic typography on the Atrium wordmark using GPU transforms
 * with cached glyph coordinates (zero layout recalculation or font re-rasterization on hover).
 */
export function ProximityStretchWord({
  word,
  containerRef,
  radius = 150,
  className = '',
}: ProximityStretchWordProps) {
  const prefersReduced = useReducedMotionFlag();
  const selfRef = useRef<HTMLSpanElement>(null);
  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [canHover, setCanHover] = useState(false);

  const chars = Array.from(word);
  // Fixed-size hook pool per glyph count (word is static e.g. "Atrium")
  const prox0 = useMotionValue(0);
  const prox1 = useMotionValue(0);
  const prox2 = useMotionValue(0);
  const prox3 = useMotionValue(0);
  const prox4 = useMotionValue(0);
  const prox5 = useMotionValue(0);
  const prox6 = useMotionValue(0);
  const prox7 = useMotionValue(0);

  const proxPool = useRef([prox0, prox1, prox2, prox3, prox4, prox5, prox6, prox7]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (prefersReduced || !canHover) return;
    const listenTarget = containerRef?.current ?? selfRef.current;
    if (!listenTarget) return;

    let cachedWordRect: DOMRect | null = null;
    let cachedCenters: Array<{ cx: number; cy: number }> = [];
    let cachedScrollY = -1;
    let cachedVw = -1;
    let fontsReadyDirty = false;

    const markFontsReadyDirty = () => {
      fontsReadyDirty = true;
    };

    const ensureCachedCoords = () => {
      const scrollY = window.scrollY || 0;
      const vw = window.innerWidth || 0;
      if (!fontsReadyDirty && cachedWordRect && cachedScrollY === scrollY && cachedVw === vw) {
        return;
      }
      const wordEl = selfRef.current;
      if (!wordEl) return;
      cachedWordRect = wordEl.getBoundingClientRect();
      cachedCenters = chars.map((_, i) => {
        const gEl = glyphRefs.current[i];
        if (!gEl) return { cx: -9999, cy: -9999 };
        const r = gEl.getBoundingClientRect();
        return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      });
      cachedScrollY = scrollY;
      cachedVw = vw;
      fontsReadyDirty = false;
    };

    const resetAll = () => {
      for (let i = 0; i < chars.length; i++) {
        proxPool.current[i]?.set(0);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      ensureCachedCoords();
      if (!cachedWordRect) return;

      if (
        e.clientX < cachedWordRect.left - radius ||
        e.clientX > cachedWordRect.right + radius ||
        e.clientY < cachedWordRect.top - radius ||
        e.clientY > cachedWordRect.bottom + radius
      ) {
        resetAll();
        return;
      }

      for (let i = 0; i < cachedCenters.length; i++) {
        const { cx, cy } = cachedCenters[i];
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

        if (dist >= radius) {
          proxPool.current[i]?.set(0);
        } else {
          // Smooth raised-cosine falloff
          const prox = (1 + Math.cos((Math.PI * dist) / radius)) * 0.5;
          proxPool.current[i]?.set(prox);
        }
      }
    };

    document.fonts?.ready?.then(markFontsReadyDirty).catch(() => {});
    listenTarget.addEventListener('pointermove', handlePointerMove, { passive: true });
    listenTarget.addEventListener('pointerleave', resetAll, { passive: true });
    return () => {
      listenTarget.removeEventListener('pointermove', handlePointerMove);
      listenTarget.removeEventListener('pointerleave', resetAll);
    };
  }, [prefersReduced, canHover, containerRef, radius, chars.length]);

  if (prefersReduced || !canHover || chars.length > 8) {
    return (
      <span dir="ltr" className={`inline-block font-brand-wordmark ${className}`}>
        {word}
      </span>
    );
  }

  return (
    <span
      ref={selfRef}
      dir="ltr"
      aria-label={word}
      className={`inline-flex items-baseline select-none cursor-default font-brand-wordmark ${className}`}
    >
      {chars.map((char, idx) => (
        <ProximityGlyph
          key={idx}
          char={char}
          targetProx={proxPool.current[idx]}
          setGlyphRef={(node) => {
            glyphRefs.current[idx] = node;
          }}
        />
      ))}
    </span>
  );
}

interface ElasticStretchPhraseProps {
  children: ReactNode;
  isHovered: boolean;
  isRtl?: boolean;
  className?: string;
}

/**
 * Option B: Pure GPU elastic horizontal stretch + subtle kinetic slant on hover.
 * Triggers zero main-thread layout recalculations in both LTR and RTL.
 */
export function ElasticStretchPhrase({
  children,
  isHovered,
  isRtl = false,
  className = '',
}: ElasticStretchPhraseProps) {
  const prefersReduced = useReducedMotionFlag();

  if (prefersReduced) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }

  return (
    <motion.span
      initial={false}
      animate={
        isHovered
          ? {
              scaleX: isRtl ? 1.06 : 1.065,
              scaleY: 0.965,
              skewX: isRtl ? 2.5 : -3.5,
              y: -1.5,
            }
          : {
              scaleX: 1,
              scaleY: 1,
              skewX: 0,
              y: 0,
            }
      }
      transition={{
        type: 'spring',
        stiffness: 310,
        damping: 14,
        mass: 0.56,
      }}
      style={{ transformOrigin: isRtl ? '100% 62%' : '0% 62%' }}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.span>
  );
}
