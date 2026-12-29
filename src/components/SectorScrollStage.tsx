import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';
import { t } from '../data/content';
import type { ManagementSector } from '../data/managementAppData';
import type { Language } from '../types';

interface SectorScrollStageProps {
  sectors: ManagementSector[];
  lang: Language;
  isRtl: boolean;
  title: string;
  openDetailsLabel: string;
  onSelectSector: (sectorId: string) => void;
  onPreloadImage: (src: string) => void;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge0 ? 1 : 0;
  const u = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return u * u * (3 - 2 * u);
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

/** Subtle vertical odometer counter matching Home page's SectorOrbitCarousel (01 / 16). */
function RollingCounter({ value, total }: { value: number; total: number }) {
  const formatted = String(value + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  return (
    <span
      dir="ltr"
      className="inline-flex items-center gap-1 font-mono-tabular text-[12.5px] font-medium tabular-nums text-[#0D0D0D]/42 shrink-0 select-none"
    >
      <span className="relative inline-flex h-[1.25em] w-[1.55em] overflow-hidden justify-end">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="inline-block text-[#0D0D0D]"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-hidden="true">/</span>
      <span>{totalStr}</span>
    </span>
  );
}

/**
 * Pure-white Continuous Horizontal Filmstrip Carousel for all 16 management sectors.
 * - Distinct from Home page's orbital ring -> 4x4 grid, sharing the exact same silky rAF
 *   exponential smoothing, eager image decode, IntersectionObserver pause, and odometer counter.
 * - Desktop: pinned horizontal track with gentle scale focus, matte-veiled neighbors, and
 *   inner window counter-parallax on pure GPU transforms (zero overlays, zero borders).
 * - Mobile / Tablet: touch-native snap-scroll horizontal gallery synced to the live readout.
 */
export function SectorScrollStage({
  sectors,
  lang,
  isRtl,
  title,
  openDetailsLabel,
  onSelectSector,
  onPreloadImage,
}: SectorScrollStageProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const count = sectors.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);

  const activeIdxRef = useRef(0);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);

  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const veilRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  // Eagerly decode all 16 sector photos once so horizontal gliding is completely flash-free
  const onPreloadRef = useRef(onPreloadImage);
  onPreloadRef.current = onPreloadImage;

  useEffect(() => {
    const preloads: HTMLImageElement[] = [];
    for (const s of sectors) {
      onPreloadRef.current(s.image);
      const img = new Image();
      img.decoding = 'async';
      img.src = s.image;
      preloads.push(img);
    }
    return () => {
      preloads.length = 0;
    };
  }, [sectors]);

  // Smooth continuous rAF horizontal track controller (desktop lg+ only, paused off-screen)
  useEffect(() => {
    if (prefersReduced || count === 0) return;
    const runway = runwayRef.current;
    const viewport = viewportRef.current;
    if (!runway || !viewport) return;

    let rafId = 0;
    let smoothedP = 0;
    let lastTime = performance.now();
    let inViewport = true;

    let vw = viewport.clientWidth;
    let vh = viewport.clientHeight;
    let cardW = 500;
    let cardH = 380;
    let step = 528;

    const measureLayout = () => {
      if (!viewport) return;
      vw = viewport.clientWidth;
      vh = viewport.clientHeight;
      if (vw <= 0 || vh <= 0) return;

      // Wide editorial frame tuned so 3–4 sectors remain comfortably visible simultaneously
      cardW = Math.round(clamp(Math.min(vw * 0.44, vh * 1.18), 320, 620));
      cardH = Math.round(clamp(Math.min(vh * 0.90, cardW * 0.78), 240, 480));
      const gap = Math.round(clamp(vw * 0.024, 20, 38));
      step = cardW + gap;

      for (let i = 0; i < count; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        card.style.width = `${cardW}px`;
        card.style.height = `${cardH}px`;
        card.style.top = `${Math.round((vh - cardH) * 0.5)}px`;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '260px 0px 260px 0px' }
    );
    io.observe(runway);

    const measureTarget = (): number => {
      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      return clamp(-rect.top / span, 0, 1);
    };

    const applyFrame = (p: number) => {
      if (vw <= 0 || vh <= 0) return;
      const dir = isRtl ? -1 : 1;
      const halfW = vw * 0.5;
      const halfCardW = cardW * 0.5;
      const floatIdx = p * (count - 1);

      // Hysteresis prevents label/counter flicker when resting near midpoint
      let nearest = activeIdxRef.current;
      if (floatIdx > nearest + 0.54) {
        nearest = Math.min(count - 1, Math.round(floatIdx));
      } else if (floatIdx < nearest - 0.54) {
        nearest = Math.max(0, Math.round(floatIdx));
      } else if (Math.abs(floatIdx - nearest) > 1.2) {
        nearest = clamp(Math.round(floatIdx), 0, count - 1);
      }

      if (nearest !== activeIdxRef.current) {
        setSlideDir(nearest >= activeIdxRef.current ? 1 : -1);
        activeIdxRef.current = nearest;
        setActiveIdx(nearest);
      }

      // Thin scroll-synced hairline progress indicator
      if (progressBarRef.current) {
        const minFill = count > 1 ? 1 / count : 1;
        const fill = lerp(minFill, 1, p);
        progressBarRef.current.style.transform = `scaleX(${fill.toFixed(4)})`;
      }

      for (let i = 0; i < count; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const dist = i - floatIdx;
        const absD = Math.abs(dist);
        const offsetPx = dist * step * dir;

        // Cull far off-screen slides so compositor stays razor-fast
        if (Math.abs(offsetPx) > halfW + cardW * 1.25) {
          card.style.visibility = 'hidden';
          continue;
        }

        const focus = smoothstep(1.12, 0.0, absD);
        const tx = halfW + offsetPx - halfCardW;
        const ty = (1 - focus) * 12;
        const scale = lerp(0.90, 1.0, focus);

        card.style.visibility = 'visible';
        card.style.zIndex = String(focus > 0.5 ? 20 : Math.max(1, 10 - Math.round(absD)));
        card.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

        // Window counter-parallax inside each rounded frame
        const inner = innerRefs.current[i];
        if (inner) {
          const parallaxX = clamp(dist * 0.58, -1, 1) * -dir * 24;
          inner.style.transform = `translate3d(${parallaxX.toFixed(2)}px, 0, 0) scale(1.12)`;
        }

        // Whisper-quiet matte veil softens neighboring photos against the pure white ground
        const veil = veilRefs.current[i];
        if (veil) {
          const veilOp = (1 - focus) * 0.56;
          veil.style.opacity = veilOp.toFixed(3);
        }
      }
    };

    measureLayout();
    smoothedP = measureTarget();
    applyFrame(smoothedP);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (inViewport) {
        const targetP = measureTarget();
        const follow = 1 - Math.exp(-dt * 10.5);
        smoothedP += (targetP - smoothedP) * follow;
        if (Math.abs(targetP - smoothedP) < 0.0002) smoothedP = targetP;
        applyFrame(smoothedP);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      measureLayout();
      applyFrame(smoothedP);
    });
    ro.observe(viewport);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      io.disconnect();
      ro.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [count, isRtl, prefersReduced]);

  const scrollToSectorIndex = useCallback(
    (targetIdx: number) => {
      const clampedIdx = clamp(targetIdx, 0, count - 1);
      if (prefersReduced) {
        setSlideDir(clampedIdx >= activeIdxRef.current ? 1 : -1);
        activeIdxRef.current = clampedIdx;
        setActiveIdx(clampedIdx);
        return;
      }

      const runway = runwayRef.current;
      if (!runway || count <= 1) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const span = Math.max(1, rect.height - window.innerHeight);
      const ratio = clampedIdx / (count - 1);
      window.scrollTo({
        top: runwayTop + ratio * span,
        behavior: 'smooth',
      });
    },
    [count, prefersReduced]
  );

  // Mobile native horizontal swipe listener synced cleanly to readout counter & name
  const handleMobileScroll = useCallback(() => {
    const track = mobileTrackRef.current;
    if (!track || count === 0) return;
    const children = track.children;
    if (!children.length) return;

    const trackRect = track.getBoundingClientRect();
    const center = trackRect.left + trackRect.width * 0.5;
    let bestIdx = activeIdxRef.current;
    let bestDist = Infinity;

    for (let i = 0; i < children.length; i++) {
      const rect = (children[i] as HTMLElement).getBoundingClientRect();
      const cardCenter = rect.left + rect.width * 0.5;
      const d = Math.abs(cardCenter - center);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== activeIdxRef.current) {
      setSlideDir(bestIdx >= activeIdxRef.current ? 1 : -1);
      activeIdxRef.current = bestIdx;
      setActiveIdx(bestIdx);
    }
  }, [count]);

  const scrollMobileTo = (targetIdx: number) => {
    const clampedIdx = clamp(targetIdx, 0, count - 1);
    const track = mobileTrackRef.current;
    const card = track?.children[clampedIdx] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
    setSlideDir(clampedIdx >= activeIdxRef.current ? 1 : -1);
    activeIdxRef.current = clampedIdx;
    setActiveIdx(clampedIdx);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === nextKey) {
      e.preventDefault();
      scrollToSectorIndex(activeIdxRef.current + 1);
    } else if (e.key === prevKey) {
      e.preventDefault();
      scrollToSectorIndex(activeIdxRef.current - 1);
    }
  };

  const activeSector = sectors[activeIdx] || sectors[0];
  if (!activeSector) return null;

  const prevLabel = lang === 'fr' ? 'Secteur précédent' : lang === 'ar' ? 'القطاع السابق' : 'Previous sector';
  const nextLabel = lang === 'fr' ? 'Secteur suivant' : lang === 'ar' ? 'القطاع التالي' : 'Next sector';

  return (
    <section
      id="platform-verticals"
      dir={isRtl ? 'rtl' : 'ltr'}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      aria-label={title}
      className="scroll-mt-20 bg-[#FFFFFF] text-[#0D0D0D]"
    >
      {/* ── DESKTOP PINNED HORIZONTAL FILMSTRIP CAROUSEL ─────────────────── */}
      <div
        ref={runwayRef}
        className={`hidden lg:block relative ${prefersReduced ? 'py-24' : 'h-[560vh]'}`}
      >
        <div
          className={
            prefersReduced
              ? 'max-w-[1600px] mx-auto px-10 lg:px-12 xl:px-14'
              : 'sticky top-0 h-[100dvh] w-full flex flex-col justify-between overflow-hidden bg-[#FFFFFF] pt-24 pb-10'
          }
        >
          {/* Top Monumental Display Headline (zero eyebrow, zero subtitle) */}
          <div className="w-full max-w-[1600px] mx-auto px-10 lg:px-12 xl:px-14 shrink-0">
            <motion.h2
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: prefersReduced ? 0.01 : 0.65, ease: EDITORIAL_EASE }}
              className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] max-w-4xl text-balance"
            >
              {title}
            </motion.h2>
          </div>

          {/* Center Horizontal Filmstrip Stage */}
          {prefersReduced ? (
            <div className="mt-12 grid grid-cols-4 gap-4">
              {sectors.map((sector, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      onSelectSector(sector.id);
                    }}
                    className={`group relative aspect-[4/3] rounded-[14px] overflow-hidden bg-[#F5F3EF] cursor-pointer ${
                      isActive ? 'ring-2 ring-[#0D0D0D]' : ''
                    }`}
                  >
                    <ResilientImage
                      src={sector.image}
                      alt={t(sector.name, lang)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={t(sector.name, lang)}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              ref={viewportRef}
              className="relative flex-1 min-h-[290px] max-h-[540px] w-full my-6 overflow-hidden select-none"
            >
              {sectors.map((sector, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={sector.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-label={t(sector.name, lang)}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => {
                      if (isActive) {
                        onSelectSector(sector.id);
                      } else {
                        scrollToSectorIndex(idx);
                      }
                    }}
                    style={{
                      transformOrigin: 'center center',
                      visibility: idx <= 3 ? 'visible' : 'hidden',
                    }}
                    className="group absolute left-0 rounded-[16px] overflow-hidden bg-[#F5F3EF] cursor-pointer will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D0D0D]"
                  >
                    <div
                      ref={(el) => {
                        innerRefs.current[idx] = el;
                      }}
                      className="w-full h-full will-change-transform"
                    >
                      <ResilientImage
                        src={sector.image}
                        alt={t(sector.name, lang)}
                        priority={idx < 4}
                        className={`w-full h-full object-cover pointer-events-none transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isActive ? 'group-hover:scale-[1.035]' : ''
                        }`}
                        fallbackTitle={t(sector.name, lang)}
                      />
                    </div>
                    <span
                      ref={(el) => {
                        veilRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      style={{ opacity: idx === 0 ? 0 : 0.56 }}
                      className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Minimal Bottom Gallery Readout (active name + counter + controls + action) */}
          <div className="w-full max-w-[1600px] mx-auto px-10 lg:px-12 xl:px-14 shrink-0">
            <div className="relative h-px w-full bg-[#0D0D0D]/10 mb-6 overflow-hidden">
              <span
                ref={progressBarRef}
                aria-hidden="true"
                style={{
                  transform: `scaleX(${count > 1 ? 1 / count : 1})`,
                  transformOrigin: isRtl ? 'right center' : 'left center',
                }}
                className="block h-full w-full bg-[#0D0D0D] will-change-transform"
              />
            </div>

            <div className="flex items-center justify-between gap-8">
              {/* Active Sector Display Title + Odometer */}
              <div className="flex items-baseline gap-5 min-w-0">
                <RollingCounter value={activeIdx} total={count} />

                <div className="overflow-hidden min-w-0">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.h3
                      key={activeSector.id}
                      initial={
                        prefersReduced
                          ? false
                          : { opacity: 0, y: slideDir >= 0 ? '100%' : '-100%' }
                      }
                      animate={{ opacity: 1, y: '0%' }}
                      exit={
                        prefersReduced
                          ? undefined
                          : { opacity: 0, y: slideDir >= 0 ? '-100%' : '100%' }
                      }
                      transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
                      className="font-display font-medium text-[clamp(1.65rem,2.7vw,2.5rem)] leading-[1.08] rtl:leading-[1.24] tracking-[-0.038em] text-[#0D0D0D] truncate will-change-transform"
                    >
                      {t(activeSector.name, lang)}
                    </motion.h3>
                  </AnimatePresence>
                </div>
              </div>

              {/* Clean Prev / Next Controls + Open Details Link */}
              <div className="flex items-center gap-6 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={prevLabel}
                    disabled={activeIdx === 0}
                    onClick={() => scrollToSectorIndex(activeIdx - 1)}
                    className="w-10 h-10 rounded-full border border-[#0D0D0D]/14 inline-flex items-center justify-center text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF] hover:border-[#0D0D0D] disabled:opacity-28 disabled:hover:bg-transparent disabled:hover:text-[#0D0D0D] disabled:hover:border-[#0D0D0D]/14 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    <PrevIcon className="w-4 h-4" strokeWidth={1.65} />
                  </button>
                  <button
                    type="button"
                    aria-label={nextLabel}
                    disabled={activeIdx === count - 1}
                    onClick={() => scrollToSectorIndex(activeIdx + 1)}
                    className="w-10 h-10 rounded-full border border-[#0D0D0D]/14 inline-flex items-center justify-center text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF] hover:border-[#0D0D0D] disabled:opacity-28 disabled:hover:bg-transparent disabled:hover:text-[#0D0D0D] disabled:hover:border-[#0D0D0D]/14 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    <NextIcon className="w-4 h-4" strokeWidth={1.65} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSector(activeSector.id)}
                  className="group/cta inline-flex items-center gap-2 pb-1 text-sm font-medium text-[#0D0D0D] border-b border-[#0D0D0D]/28 hover:border-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{openDetailsLabel}</span>
                  <ArrowIcon
                    className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1 rtl:group-hover/cta:-translate-x-1"
                    strokeWidth={1.65}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE / TABLET NATIVE HORIZONTAL SWIPE CAROUSEL ─────────────── */}
      <div className="lg:hidden py-20 sm:py-24">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 mb-8">
          <h2 className="font-display font-medium text-[clamp(2.25rem,6vw,3.6rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {title}
          </h2>
        </div>

        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-6 sm:px-10 pb-2"
        >
          {sectors.map((sector) => (
            <button
              key={sector.id}
              type="button"
              onClick={() => onSelectSector(sector.id)}
              className="snap-center shrink-0 w-[82vw] sm:w-[62vw] aspect-[4/3] rounded-[14px] overflow-hidden bg-[#F5F3EF] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D0D0D]"
            >
              <ResilientImage
                src={sector.thumb}
                alt={t(sector.name, lang)}
                className="w-full h-full object-cover"
                fallbackTitle={t(sector.name, lang)}
              />
            </button>
          ))}
        </div>

        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 mt-6">
          <div className="h-px w-full bg-[#0D0D0D]/10 mb-4 overflow-hidden">
            <span
              aria-hidden="true"
              style={{
                transform: `scaleX(${count > 1 ? (activeIdx + 1) / count : 1})`,
                transformOrigin: isRtl ? 'right center' : 'left center',
              }}
              className="block h-full w-full bg-[#0D0D0D] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3 min-w-0">
              <RollingCounter value={activeIdx} total={count} />
              <h3 className="font-display font-medium text-xl sm:text-2xl tracking-[-0.03em] leading-snug text-[#0D0D0D] truncate">
                {t(activeSector.name, lang)}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={prevLabel}
                disabled={activeIdx === 0}
                onClick={() => scrollMobileTo(activeIdx - 1)}
                className="w-9 h-9 rounded-full border border-[#0D0D0D]/14 inline-flex items-center justify-center text-[#0D0D0D] disabled:opacity-28 cursor-pointer disabled:cursor-default"
              >
                <PrevIcon className="w-4 h-4" strokeWidth={1.65} />
              </button>
              <button
                type="button"
                aria-label={nextLabel}
                disabled={activeIdx === count - 1}
                onClick={() => scrollMobileTo(activeIdx + 1)}
                className="w-9 h-9 rounded-full border border-[#0D0D0D]/14 inline-flex items-center justify-center text-[#0D0D0D] disabled:opacity-28 cursor-pointer disabled:cursor-default"
              >
                <NextIcon className="w-4 h-4" strokeWidth={1.65} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectSector(activeSector.id)}
            className="mt-4 inline-flex items-center gap-2 pb-0.5 text-sm font-medium text-[#0D0D0D] border-b border-[#0D0D0D]/28 cursor-pointer"
          >
            <span>{openDetailsLabel}</span>
            <ArrowIcon className="w-3.5 h-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>
    </section>
  );
}
