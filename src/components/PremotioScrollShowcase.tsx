import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language, PageRoute } from '../types';
import { HERO_ROTATING_LINES } from '../data/content';
import { AtriumButton } from './InteractiveButton';
import { SmoothPhraseCycler } from './MotionPrimitives';
import { PremotioHeroCanvas, PortalMetrics } from './PremotioHeroCanvas';
import { usePageReveal } from '../lib/pageReveal';

interface PremotioScrollShowcaseProps {
  lang: Language;
  onNavigate?: (route: PageRoute, sourceLabel?: string) => void;
}

const HERO_COPY = {
  left: {
    fr: ['Ça tourne', 'déjà'],
    en: ['Already', 'running'],
    ar: ['عملك يدور', 'يومياً'],
  },
  right: {
    fr: ['Voyez où', 'ça (fuit)'],
    en: ['Now see', 'what (leaks)'],
    ar: ['الآن، ترى', 'أين (تضيع)'],
  },
} as const;

const GRID_COPY = {
  headline: {
    fr: ['Voyez ce qui', 'bloque', 'vraiment'],
    en: ['Start with', 'the real', 'bottleneck'],
    ar: ['ابدأ بما', 'يعيقك', 'فعلاً'],
  },
  cta: {
    fr: 'Faire le diagnostic',
    en: 'Start diagnostic',
    ar: 'ابدأ التشخيص',
  },
} as const;

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function PremotioScrollShowcase({ lang, onNavigate }: PremotioScrollShowcaseProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { heroReady } = usePageReveal();
  const isRtl = lang === 'ar';

  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const leftPoleRef = useRef<HTMLDivElement>(null);
  const rightPoleRef = useRef<HTMLDivElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const gridPanelRef = useRef<HTMLDivElement>(null);
  const gridLineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const gridCtaRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const exitProgressRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const renderFrameRef = useRef<((now: number, dt: number) => void) | null>(null);
  const portalRef = useRef<PortalMetrics>({
    uvX: 0.5,
    uvY: 0.55,
    ndcX: 0,
    ndcY: 0.1,
    radiusX: 0.185,
    radiusY: 0.185,
  });

  const leftLines = HERO_COPY.left[lang];
  const rightLines = HERO_COPY.right[lang];
  const rotatingPrefix = HERO_ROTATING_LINES.prefix[lang];
  const rotatingPhrases = HERO_ROTATING_LINES.phrases[lang];
  const gridHeadline = GRID_COPY.headline[lang];

  // Optical refraction: pure #FFFFFF text in difference blend renders crisp #000000 on
  // the #FFFFFF gallery canvas and refracts into electric cyan/silver/amber inside crossing cards.
  const blendClass = prefersReduced
    ? 'text-[#0D0D0D]'
    : 'text-[#FFFFFF] mix-blend-difference';

  useEffect(() => {
    if (prefersReduced) {
      progressRef.current = 0;
      velocityRef.current = 0;
      return;
    }

    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let smoothedP = 0;
    let lastP = 0;
    let lastTime = performance.now();
    let inViewport = true;
    let isDisposed = false;

    let stableViewportW = window.innerWidth;
    let stableViewportH = window.innerHeight;

    const handleStableResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (Math.abs(nextW - stableViewportW) > 1 || Math.abs(nextH - stableViewportH) >= 140) {
        stableViewportW = nextW;
        stableViewportH = nextH;
      }
    };
    window.addEventListener('resize', handleStableResize, { passive: true });

    const measureTargetProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const scrollSpan = Math.max(1, rect.height - stableViewportH);
      return clamp01(-rect.top / scrollSpan);
    };

    const applyDomLayers = (p: number) => {
      // Unbroken 3-beat choreography on 355vh runway (~255vh scroll span):
      //   0.00..0.54  Long liquid hero -> tilted 5-column mosaic glide (~138vh)
      //   0.54..0.68  Calm living diagonal drift (readable, clickable CTA, ~36vh — never frozen dead)
      //   0.68..1.00  Seamless acceleration upward along the same column rails (~82vh)
      const morphP = clamp01(p / 0.54);
      const exitLinear = clamp01((p - 0.68) / 0.32);
      progressRef.current = morphP;
      exitProgressRef.current = exitLinear;

      // Hero typography lifts & dissolves cleanly early so zero grey mix-blend remnants linger behind incoming cards
      if (heroOverlayRef.current) {
        const fadeOut = 1 - smoothstep(0.02, 0.22, morphP);
        const liftY = -smoothstep(0.02, 0.26, morphP) * 44;
        heroOverlayRef.current.style.opacity = fadeOut.toFixed(3);
        heroOverlayRef.current.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0)`;
        heroOverlayRef.current.style.visibility = fadeOut < 0.01 ? 'hidden' : 'visible';
      }

      // Section 2 panel enters smoothly into the living hold, stays crisp & clickable,
      // then lifts upward line-by-line along the exact same vector as the ascending film strips.
      if (gridPanelRef.current) {
        const panelEnter = smoothstep(0.44, 0.88, morphP);
        const panelExitAll = clamp01((p - 0.70) / 0.26);
        const panelVis = panelEnter * (1 - smoothstep(0.0, 1.0, panelExitAll));
        gridPanelRef.current.style.visibility = panelEnter > 0.01 && panelExitAll < 0.99 ? 'visible' : 'hidden';
        gridPanelRef.current.style.pointerEvents = panelEnter > 0.72 && panelExitAll < 0.16 ? 'auto' : 'none';
        gridPanelRef.current.style.opacity = panelVis > 0.005 ? '1' : '0';

        // Per-line upward mask stagger (3 headline lines + CTA) echoing the column wave
        for (let idx = 0; idx < gridLineRefs.current.length; idx++) {
          const lineEl = gridLineRefs.current[idx];
          if (!lineEl) continue;
          const enterStart = 0.46 + idx * 0.06;
          const lineIn = smoothstep(enterStart, enterStart + 0.34, morphP);
          const exitStart = 0.71 + idx * 0.024;
          const exitT = clamp01((p - exitStart) / 0.18);
          const exitEased = exitT * exitT * (1.85 - 0.85 * exitT);
          const yPct = (1 - lineIn) * 108 - exitEased * 112;
          const lineOpacity = lineIn * (1 - smoothstep(0.15, 0.96, exitT));
          lineEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
          lineEl.style.opacity = lineOpacity.toFixed(3);
        }

        if (gridCtaRef.current) {
          const ctaIn = smoothstep(0.60, 0.94, morphP);
          const ctaExitT = clamp01((p - 0.78) / 0.17);
          const ctaExitEased = ctaExitT * ctaExitT * (1.85 - 0.85 * ctaExitT);
          const ctaY = (1 - ctaIn) * 26 - ctaExitEased * 44;
          const ctaOpacity = ctaIn * (1 - smoothstep(0.08, 0.9, ctaExitT));
          gridCtaRef.current.style.transform = `translate3d(0, ${ctaY.toFixed(2)}px, 0)`;
          gridCtaRef.current.style.opacity = ctaOpacity.toFixed(3);
        }
      }
    };

    const startLoop = () => {
      if (rafId || isDisposed) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inViewport = Boolean(entry?.isIntersecting);
        pausedRef.current = !inViewport;
        if (inViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '120px 0px 120px 0px' }
    );
    io.observe(runway);

    // Initialize exact positions immediately on mount
    const initP = measureTargetProgress();
    smoothedP = initP;
    lastP = initP;
    applyDomLayers(initP);

    const loop = (now: number) => {
      rafId = 0;
      if (isDisposed || !inViewport) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const targetP = measureTargetProgress();
      // Gentle liquid chase-damping (scrub feel across mouse wheel & native touch flicks);
      // snap immediately only on large jumps (e.g. anchor navigation or back-forward restore).
      if (Math.abs(targetP - smoothedP) > 0.35) {
        smoothedP = targetP;
      } else {
        const chaseAlpha = 1 - Math.exp(-dt * 9.5);
        smoothedP += (targetP - smoothedP) * chaseAlpha;
      }
      const instantVel = (smoothedP - lastP) / dt;
      lastP = smoothedP;
      velocityRef.current = velocityRef.current * Math.exp(-dt * 10) + instantVel * 0.28;

      applyDomLayers(smoothedP);
      // Same-frame synchronous WebGL draw eliminates 1-frame phase drift between cards & headlines
      renderFrameRef.current?.(now, dt);

      rafId = requestAnimationFrame(loop);
    };

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', handleStableResize);
    };
  }, [prefersReduced, isRtl]);

  // Measure a true 1:1 circular portal whose upper rim nests between the two Option B headlines
  // while its center drops slightly into the open chest so cards radiate gracefully in 360°.
  useEffect(() => {
    let lastStageW = 0;
    let lastStageH = 0;
    let hasMeasured = false;

    const measurePortal = () => {
      const stage = stickyRef.current;
      const poleA = leftPoleRef.current;
      const poleB = rightPoleRef.current;
      if (!stage || !poleA || !poleB) return;

      const sRect = stage.getBoundingClientRect();
      if (sRect.width <= 0 || sRect.height <= 0) return;
      if (
        hasMeasured &&
        Math.abs(sRect.width - lastStageW) < 1 &&
        Math.abs(sRect.height - lastStageH) < 120
      ) {
        return;
      }
      hasMeasured = true;
      lastStageW = sRect.width;
      lastStageH = sRect.height;
      const rA = poleA.getBoundingClientRect();
      const rB = poleB.getBoundingClientRect();

      const isStacked = Math.abs(rA.top - rB.top) > Math.max(rA.height, rB.height) * 0.45;
      let cx: number;
      let cy: number;
      let radiusPx: number;

      if (isStacked) {
        const botR = rA.top < rB.top ? rB : rA;
        cx = sRect.left + sRect.width * 0.5;
        radiusPx = Math.max(
          sRect.width * 0.19,
          Math.min(sRect.height * 0.145, sRect.width * 0.25)
        );
        // Seat cleanly inside the open gallery area beneath the stacked mobile headlines
        const desiredCy = sRect.top + sRect.height * 0.58;
        const minCy = botR.bottom + radiusPx * 0.92;
        const maxCy = sRect.top + sRect.height * 0.66;
        cy = Math.max(minCy, Math.min(maxCy, desiredCy));
      } else {
        const startR = rA.left < rB.left ? rA : rB;
        const endR = rA.left < rB.left ? rB : rA;
        const gapLeft = startR.right;
        const gapRight = endR.left;
        const gapW = Math.max(160, gapRight - gapLeft);
        const headlineTop = Math.min(startR.top, endR.top);
        const headlineBottom = Math.max(startR.bottom, endR.bottom);
        const headlineMidY = (headlineTop + headlineBottom) * 0.5;

        cx = (gapLeft + gapRight) * 0.5;
        // True 1:1 circle sized generously while respecting the inner edges of both headlines
        const maxByGap = gapW * 0.46;
        const idealPx = sRect.height * 0.185;
        radiusPx = Math.max(sRect.height * 0.125, Math.min(sRect.height * 0.215, Math.min(idealPx, maxByGap)));

        // Nest the upper arc inside the headline gap, drop center calmly into open viewport space
        const desiredCy = headlineMidY + radiusPx * 0.95;
        const maxCy = sRect.top + sRect.height * 0.49;
        const minCy = sRect.top + sRect.height * 0.36;
        cy = Math.max(minCy, Math.min(maxCy, desiredCy));
      }

      const radiusNorm = radiusPx / sRect.height;
      const uvX = clamp01((cx - sRect.left) / sRect.width);
      const uvY = clamp01(1 - (cy - sRect.top) / sRect.height);
      portalRef.current = {
        uvX,
        uvY,
        ndcX: uvX * 2 - 1,
        ndcY: uvY * 2 - 1,
        radiusX: radiusNorm,
        radiusY: radiusNorm,
      };
    };

    measurePortal();
    const raf = requestAnimationFrame(measurePortal);
    window.addEventListener('resize', measurePortal, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stickyRef.current) {
      ro = new ResizeObserver(measurePortal);
      ro.observe(stickyRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measurePortal);
      ro?.disconnect();
    };
  }, [lang, isRtl]);

  if (prefersReduced) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className="relative w-full bg-[#FFFFFF] text-[#0D0D0D]">
        {/* Static calm hero */}
        <section className="relative w-full min-h-[100dvh] flex flex-col justify-between px-6 sm:px-10 lg:px-12 xl:px-14 pt-[112px] sm:pt-[124px] lg:pt-[132px] pb-10 sm:pb-14 lg:pb-14 overflow-hidden">
          <PremotioHeroCanvas reducedMotion={true} isRtl={isRtl} />

          <div className="relative w-full max-w-[1600px] mx-auto pointer-events-none">
            <h1 className="sr-only">{`${leftLines.join(' ')} ${rightLines.join(' ')}`}</h1>
            <div className="flex flex-col gap-10 sm:gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
              <div className="text-start font-display font-bold text-[#0D0D0D] text-[clamp(2.9rem,6.9vw,6.8rem)] leading-[1.0] rtl:leading-[1.18] tracking-[-0.028em] select-none">
                {leftLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </div>
              <div className="self-end lg:self-auto text-end font-display font-bold text-[#0D0D0D] text-[clamp(2.9rem,6.9vw,6.8rem)] leading-[1.0] rtl:leading-[1.18] tracking-[-0.028em] select-none">
                {rightLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </div>
            </div>
          </div>

          <div aria-hidden="true" className="relative flex-1 min-h-[12vh]" />

          <div className="relative w-full max-w-[1600px] mx-auto pb-1 sm:pb-2">
            <p className="text-center font-display font-normal text-[#0D0D0D]/82 text-[clamp(1.45rem,2.75vw,2.6rem)] leading-[1.15] rtl:leading-[1.35] tracking-[-0.02em] min-h-[1.35em]">
              <span>{`Atrium ${rotatingPrefix} `}</span>
              <SmoothPhraseCycler
                phrases={rotatingPhrases}
                isRtl={isRtl}
                lockedClassName="text-[#0D0D0D]"
                scrambleClassName="text-[#0D0D0D]/46"
              />
            </p>
          </div>
        </section>

        {/* Static calm Section 2 */}
        <section className="relative w-full bg-[#FFFFFF] px-6 sm:px-10 lg:px-12 xl:px-14 py-20 lg:py-28">
          <div className="max-w-[1600px] mx-auto lg:ms-[50%]">
            <h2 className="font-display font-bold text-[#0D0D0D] text-[clamp(2.8rem,5.4vw,5.2rem)] leading-[1.0] rtl:leading-[1.18] tracking-[-0.028em]">
              {gridHeadline.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </h2>
            <div className="mt-9">
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="md"
                onClick={() => onNavigate?.('scorecard', 'home_grid_diagnostic')}
              >
                {GRID_COPY.cta[lang]}
              </AtriumButton>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      ref={runwayRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      data-hero-root="true"
      className="relative w-full h-[355vh] bg-[#FFFFFF]"
    >
      {/* Single pinned viewport: 32 hero cards morph -> hold calmly -> cascade upward column by column */}
      <div ref={stickyRef} className="sticky top-0 w-full h-[100dvh] overflow-hidden bg-[#FFFFFF]">
        {/* Persistent 32-image WebGL field — NO z-index wrapper so mix-blend-difference reaches canvas directly */}
        <PremotioHeroCanvas
          reducedMotion={false}
          isRtl={isRtl}
          progressRef={progressRef}
          exitProgressRef={exitProgressRef}
          portalRef={portalRef}
          velocityRef={velocityRef}
          pausedRef={pausedRef}
          renderFrameRef={renderFrameRef}
        />

        {/* PHASE 1: Hero Split Headline + 3 Stepped Micro-Story Beats */}
        <div
          ref={heroOverlayRef}
          className={`relative w-full h-full flex flex-col justify-between px-6 sm:px-10 lg:px-12 xl:px-14 pt-[112px] sm:pt-[124px] lg:pt-[132px] pb-10 sm:pb-14 lg:pb-14 pointer-events-none ${blendClass}`}
        >
          <div className="w-full max-w-[1600px] mx-auto">
            <h1 className="sr-only">{`${leftLines.join(' ')} ${rightLines.join(' ')}`}</h1>

            <div className="flex flex-col gap-10 sm:gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
              <div
                ref={leftPoleRef}
                className="text-start font-display font-bold text-[clamp(2.9rem,6.9vw,6.8rem)] leading-[1.0] rtl:leading-[1.18] tracking-[-0.028em] select-none"
              >
                <motion.div
                  key={`hero-pole-1-${lang}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 22 }}
                  animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                  transition={{ duration: 0.72, delay: 0.04, ease: EDITORIAL_EASE }}
                >
                  {leftLines.map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </motion.div>
              </div>

              <div
                ref={rightPoleRef}
                className="self-end lg:self-auto text-end font-display font-bold text-[clamp(2.9rem,6.9vw,6.8rem)] leading-[1.0] rtl:leading-[1.18] tracking-[-0.028em] select-none"
              >
                <motion.div
                  key={`hero-pole-2-${lang}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 22 }}
                  animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                  transition={{ duration: 0.72, delay: 0.14, ease: EDITORIAL_EASE }}
                >
                  {rightLines.map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>

          <div aria-hidden="true" className="flex-1 min-h-[10vh] sm:min-h-[16vh] lg:min-h-[20vh]" />

          <div className="w-full max-w-[1600px] mx-auto pb-1 sm:pb-2">
            <motion.p
              key={`hero-cycler-${lang}`}
              initial={{ opacity: 0, y: 14 }}
              animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.65, delay: 0.24, ease: EDITORIAL_EASE }}
              className="text-center font-display font-normal text-[clamp(1.45rem,2.75vw,2.6rem)] leading-[1.15] rtl:leading-[1.35] tracking-[-0.02em] min-h-[1.35em] select-none"
            >
              <span>{`Atrium ${rotatingPrefix} `}</span>
              <SmoothPhraseCycler
                phrases={rotatingPhrases}
                isRtl={isRtl}
                lockedClassName="text-[#FFFFFF]"
                scrambleClassName="text-[#FFFFFF]/55"
              />
            </motion.p>
          </div>
        </div>

        {/* PHASE 2: Premotio-style split editorial panel alongside the settled tilted 3D grid */}
        <div
          ref={gridPanelRef}
          style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
          className="absolute inset-x-0 bottom-0 h-[50%] lg:inset-y-0 lg:inset-x-auto lg:end-0 lg:h-full lg:w-[50%] flex items-center px-6 sm:px-10 lg:px-16 xl:px-20 pb-12 sm:pb-16 lg:pb-0 lg:pt-14"
        >
          <div className="w-full max-w-[540px] text-start">
            <h2 className="font-display font-bold text-[#0D0D0D] text-[clamp(2.5rem,5.6vw,5.6rem)] leading-[1.0] rtl:leading-[1.16] tracking-[-0.028em]">
              {gridHeadline.map((line, idx) => (
                <span key={line} className="block overflow-hidden pt-[0.06em] -mt-[0.06em] pb-[0.22em] -mb-[0.22em]">
                  <span
                    ref={(el) => {
                      gridLineRefs.current[idx] = el;
                    }}
                    className="block will-change-transform"
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            <div
              ref={gridCtaRef}
              className="mt-8 sm:mt-10 lg:mt-11 will-change-transform"
            >
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="md"
                onClick={() => onNavigate?.('scorecard', 'home_grid_diagnostic')}
              >
                {GRID_COPY.cta[lang]}
              </AtriumButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
