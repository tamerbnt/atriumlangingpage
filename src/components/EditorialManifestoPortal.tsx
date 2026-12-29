import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Language, PageRoute } from '../types';
import { AtriumButton, AtriumTextButton } from './InteractiveButton';
import { ResilientImage } from './ResilientImage';

interface EditorialManifestoPortalProps {
  lang: Language;
  imageSrc: string;
  imageAlt: string;
  onNavigate?: (route: PageRoute, sourceLabel?: string) => void;
}

const PORTAL_COPY = {
  headline: {
    fr: ['Un rapport', 'ne change rien.'],
    en: ['A slide deck', 'fixes nothing.'],
    ar: ['التقرير وحده', 'لا يغيّر شيئاً.'],
  },
  lead: {
    fr: 'Nous venons installer le système directement avec votre équipe.',
    en: 'We come on site to install the working system with your team.',
    ar: 'نحضر ميدانياً لنركّب النظام مباشرة مع فريقك.',
  },
  sub: {
    fr: 'Sur le terrain, pas dans une présentation.',
    en: 'Built on your floor, not left inside a deck.',
    ar: 'في قلب العمل، لا داخل عرض تقديمي.',
  },
  captionTitle: {
    fr: ['Moins d’urgences.', 'Plus de clarté.'],
    en: ['Fewer emergencies.', 'Clearer mornings.'],
    ar: ['طوارئ أقل.', 'ووضوح أكبر.'],
  },
  captionSub: {
    fr: 'Le diagnostic écrit reste 100 % à votre nom.',
    en: 'Your written diagnostic stays 100% yours.',
    ar: 'التقرير المكتوب ملكك بالكامل دون أي التزام مسبق.',
  },
  cta: {
    fr: 'Voir la méthode',
    en: 'See our method',
    ar: 'تعرّف على منهجيتنا',
  },
  bookCta: {
    fr: 'Réserver un diagnostic',
    en: 'Book a diagnostic',
    ar: 'احجز تشخيصاً',
  },
} as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Unified Premotio-aligned editorial beat merging the manifesto statement
 * and the optical zoom-through photograph into one continuous pinned scroll sequence.
 *
 * Uses line-level masked clip reveals (preserving Arabic RTL ligatures intact)
 * and direct DOM updates via rAF exponential smoothing to match PremotioScrollShowcase.
 */
export function EditorialManifestoPortal({
  lang,
  imageSrc,
  imageAlt,
  onNavigate,
}: EditorialManifestoPortalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isRtl = lang === 'ar';

  const runwayRef = useRef<HTMLDivElement>(null);
  const statementLayerRef = useRef<HTMLDivElement>(null);
  const statementCtaRef = useRef<HTMLDivElement>(null);
  const headlineLineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const subcopyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const duskCurtainRef = useRef<HTMLDivElement>(null);
  const captionLayerRef = useRef<HTMLDivElement>(null);
  const captionLineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const captionMetaRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);

  const headlineLines = PORTAL_COPY.headline[lang];
  const captionLines = PORTAL_COPY.captionTitle[lang];

  useEffect(() => {
    if (prefersReduced) return;

    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let smoothedP = 0;
    let lastTime = performance.now();
    let inViewport = true;
    let isDisposed = false;
    let isDesktop = window.innerWidth >= 1024;

    const onResize = () => {
      isDesktop = window.innerWidth >= 1024;
      applyFrame(smoothedP);
    };
    window.addEventListener('resize', onResize, { passive: true });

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
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '160px 0px 160px 0px' }
    );
    io.observe(runway);

    const measureTargetProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const scrollSpan = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / scrollSpan);
    };

    const applyFrame = (p: number) => {
      // Core Beat A -> B -> C occupies 0..0.70 (~147vh), folio plate-lock spans 0.70..0.94 (~50vh),
      // leaving a 6% settled lock plateau (0.94..1.00) so brisk scrolls never cut off mid-hinge.
      const coreP = clamp01(p / 0.7);
      const exitLinear = clamp01((p - 0.7) / 0.24);
      const exitT = easeInOutCubic(exitLinear);

      // Beat A -> B: Manifesto lifts, fades cleanly, and yields to the expanding obsidian aperture
      const stmtExit = smoothstep(0.18, 0.5, coreP);
      if (statementLayerRef.current) {
        const y = -stmtExit * 52;
        const opacity = 1 - stmtExit;
        statementLayerRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${lerp(1, 0.985, stmtExit).toFixed(4)})`;
        statementLayerRef.current.style.opacity = opacity.toFixed(3);
        statementLayerRef.current.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      }

      // Subtle line-by-line vertical settle on entry (kept legible at p=0 for zero-latency access)
      headlineLineRefs.current.forEach((el, idx) => {
        if (!el) return;
        const settle = smoothstep(idx * 0.04, 0.14 + idx * 0.04, coreP);
        const shiftY = (1 - settle) * 14 - stmtExit * (14 + idx * 6);
        el.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        el.style.opacity = lerp(idx === 0 ? 0.92 : 0.65, 1, settle).toFixed(3);
      });

      if (subcopyRef.current) {
        const subSettle = smoothstep(0.04, 0.18, coreP);
        const subOpacity = lerp(0.72, 1, subSettle);
        const subY = (1 - subSettle) * 12;
        subcopyRef.current.style.transform = `translate3d(0, ${subY.toFixed(2)}px, 0)`;
        subcopyRef.current.style.opacity = subOpacity.toFixed(3);
      }

      if (statementCtaRef.current) {
        const ctaActive = stmtExit < 0.35;
        statementCtaRef.current.style.pointerEvents = ctaActive ? 'auto' : 'none';
      }

      // Beat B -> Full-bleed -> Match-cut exit into the 4:3 start-column plate below
      const expandT = smoothstep(0.16, 0.72, coreP);
      const enterTop = lerp(isDesktop ? 44 : 52, 0, expandT);
      const enterBottom = lerp(isDesktop ? 7 : 5, 0, expandT);
      const enterStartInset = isDesktop ? 44 : 5;
      const enterEndInset = isDesktop ? 4.5 : 5;
      const enterLeft = lerp(isRtl ? enterEndInset : enterStartInset, 0, expandT);
      const enterRight = lerp(isRtl ? enterStartInset : enterEndInset, 0, expandT);
      const enterRadius = lerp(14, 0, expandT);

      const exitTargetTop = isDesktop ? 15 : 14;
      const exitTargetBottom = isDesktop ? 15 : 22;
      const exitTargetStart = isDesktop ? 4.5 : 5;
      const exitTargetEnd = isDesktop ? 42 : 5;
      const exitLeftGoal = isRtl ? exitTargetEnd : exitTargetStart;
      const exitRightGoal = isRtl ? exitTargetStart : exitTargetEnd;

      const top = lerp(enterTop, exitTargetTop, exitT);
      const bottom = lerp(enterBottom, exitTargetBottom, exitT);
      const left = lerp(enterLeft, exitLeftGoal, exitT);
      const right = lerp(enterRight, exitRightGoal, exitT);
      const radius = lerp(enterRadius, 16, exitT);
      const hingeArc = Math.sin(exitLinear * Math.PI);
      const tiltDir = isRtl ? -1 : 1;
      const rotateY = hingeArc * 6.0 * tiltDir;

      if (frameRef.current) {
        frameRef.current.style.clipPath = `inset(${top.toFixed(2)}% ${right.toFixed(2)}% ${bottom.toFixed(2)}% ${left.toFixed(2)}% round ${radius.toFixed(2)}px)`;
        frameRef.current.style.opacity = '1';
        frameRef.current.style.transform = `perspective(1500px) rotateY(${rotateY.toFixed(2)}deg)`;
      }

      // Pure GPU-composited lens scale & opacity settle (zero per-frame CSS blur repaints!)
      const focusT = smoothstep(0.16, 0.78, coreP);
      if (mediaRef.current) {
        const scale = lerp(1.13, 1.0, focusT) + exitT * 0.04;
        mediaRef.current.style.transform = `translate3d(0, ${(-exitT * 8).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        mediaRef.current.style.opacity = lerp(0.84, 1.0, focusT).toFixed(3);
      }

      // Pure GPU-composited directional dusk shutter overlay (handles exposure settle cleanly)
      if (duskCurtainRef.current) {
        const wipeStart = clamp01((exitT - 0.06) / 0.94);
        const fromX = isRtl ? lerp(-100, 0, wipeStart) : lerp(100, 0, wipeStart);
        duskCurtainRef.current.style.opacity = (wipeStart * 0.62).toFixed(3);
        duskCurtainRef.current.style.transform = `translate3d(${fromX.toFixed(2)}%, 0, 0)`;
      }

      // Measured bottom scrim eases up as photo fills the frame, then clears cleanly on exit
      if (scrimRef.current) {
        const scrimOpacity = smoothstep(0.38, 0.76, coreP) * (1 - exitT * 0.52);
        scrimRef.current.style.opacity = scrimOpacity.toFixed(3);
      }

      // Beat C: Monochrome caption lines reveal via vertical masked slide & reverse-slide out on exit
      const capOut = smoothstep(0.68, 0.82, p);
      const capVisible = coreP > 0.52 && capOut < 0.99;
      if (captionLayerRef.current) {
        captionLayerRef.current.style.visibility = capVisible ? 'visible' : 'hidden';
        captionLayerRef.current.style.pointerEvents = coreP > 0.7 && capOut < 0.3 ? 'auto' : 'none';
      }

      captionLineRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = 0.56 + idx * 0.07;
        const lineIn = smoothstep(start, start + 0.2, coreP);
        const yPct = (1 - lineIn) * 105 - capOut * 105;
        const op = lineIn * (1 - capOut);
        el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
        el.style.opacity = op.toFixed(3);
      });

      if (captionMetaRef.current) {
        const metaIn = smoothstep(0.68, 0.88, coreP);
        const metaY = (1 - metaIn) * 18 - capOut * 16;
        captionMetaRef.current.style.transform = `translate3d(0, ${metaY.toFixed(2)}px, 0)`;
        captionMetaRef.current.style.opacity = (metaIn * (1 - capOut)).toFixed(3);
      }

      if (ctaWrapRef.current) {
        const ctaIn = smoothstep(0.74, 0.92, coreP);
        const ctaY = (1 - ctaIn) * 14 - capOut * 14;
        ctaWrapRef.current.style.transform = `translate3d(0, ${ctaY.toFixed(2)}px, 0)`;
        ctaWrapRef.current.style.opacity = (ctaIn * (1 - capOut)).toFixed(3);
      }
    };

    const initP = measureTargetProgress();
    smoothedP = initP;
    applyFrame(initP);

    const loop = (now: number) => {
      rafId = 0;
      if (isDisposed || !inViewport) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const targetP = measureTargetProgress();
      // Single-source Lenis scroll inertia (zero double-damping lag)
      if (Math.abs(targetP - smoothedP) > 0.0002) {
        smoothedP = targetP;
        applyFrame(smoothedP);
      }

      rafId = requestAnimationFrame(loop);
    };

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [prefersReduced, isRtl, lang]);

  if (prefersReduced) {
    return (
      <section
        dir={isRtl ? 'rtl' : 'ltr'}
        className="relative w-full bg-[#FFFFFF] text-[#0D0D0D]"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 pt-20 pb-16 lg:pt-28 lg:pb-24">
          <div className="max-w-[780px] text-start">
            <h2 className="font-display font-medium text-[#0D0D0D] text-[clamp(2.4rem,5.4vw,5.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-balance">
              {headlineLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <div className="mt-7 lg:mt-8 max-w-[44ch] space-y-2">
              <p className="text-[16px] sm:text-[17.5px] lg:text-[19px] font-medium leading-[1.42] rtl:leading-[1.68] tracking-[-0.018em] text-[#0D0D0D]">
                {PORTAL_COPY.lead[lang]}
              </p>
              <p className="text-[15px] sm:text-[16px] lg:text-[17px] font-medium leading-[1.45] rtl:leading-[1.68] tracking-[-0.015em] text-[#0D0D0D]/54">
                {PORTAL_COPY.sub[lang]}
              </p>
            </div>
            {onNavigate && (
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <AtriumButton
                  isRtl={isRtl}
                  variant="obsidian"
                  size="md"
                  onClick={() => onNavigate('method', 'home_manifesto_top_method')}
                >
                  {PORTAL_COPY.cta[lang]}
                </AtriumButton>
                <AtriumTextButton
                  isRtl={isRtl}
                  underlined
                  onClick={() => onNavigate('contact', 'home_manifesto_top_contact')}
                >
                  {PORTAL_COPY.bookCta[lang]}
                </AtriumTextButton>
              </div>
            )}
          </div>
        </div>

        <div className="relative w-full h-[72vh] min-h-[460px] overflow-hidden bg-[#141414]">
          <ResilientImage
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover object-center"
            fallbackTitle={captionLines.join(' ')}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/28 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 pb-12 sm:pb-16">
            <div className="max-w-[680px] text-start">
              <h3 className="font-display font-medium text-[#FFFFFF] text-[clamp(2.2rem,5vw,4.8rem)] leading-[0.95] rtl:leading-[1.18] tracking-[-0.042em] text-balance">
                {captionLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h3>
              <p className="mt-5 max-w-[42ch] text-[15.5px] sm:text-[16.5px] lg:text-[18px] font-medium leading-[1.45] rtl:leading-[1.68] tracking-[-0.015em] text-[#FFFFFF]/82">
                {PORTAL_COPY.captionSub[lang]}
              </p>
              {onNavigate && (
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    onDark
                    size="md"
                    onClick={() => onNavigate('method', 'home_manifesto_method')}
                  >
                    {PORTAL_COPY.cta[lang]}
                  </AtriumButton>
                  <AtriumTextButton
                    isRtl={isRtl}
                    tone="light"
                    underlined
                    onClick={() => onNavigate('contact', 'home_manifesto_contact')}
                  >
                    {PORTAL_COPY.bookCta[lang]}
                  </AtriumTextButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      data-color-zone="manifesto-portal"
      className="relative w-full h-[250vh] bg-[#FFFFFF]"
    >
      <div className="sticky top-0 w-full h-[100dvh] overflow-hidden bg-[#FFFFFF]">
        {/* BEAT A: Asymmetric manifesto typography matching PremotioScrollShowcase grammar */}
        <div
          ref={statementLayerRef}
          className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-start px-6 sm:px-10 lg:px-12 xl:px-14 pt-[92px] sm:pt-[108px] lg:pt-[116px] will-change-[transform,opacity]"
        >
          <div className="w-full max-w-[1600px] mx-auto">
            <div className="max-w-[780px] text-start">
              <h2 className="font-display font-medium text-[#0D0D0D] text-[clamp(2.25rem,5.4vw,5.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-balance">
                {headlineLines.map((line, idx) => (
                  <span key={`${lang}-h-${idx}`} className="block overflow-hidden pb-[0.06em]">
                    <span
                      ref={(el) => {
                        headlineLineRefs.current[idx] = el;
                      }}
                      className="block will-change-transform"
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h2>

              <div
                ref={subcopyRef}
                className="mt-6 sm:mt-7 lg:mt-8 max-w-[44ch] space-y-2 will-change-transform"
              >
                <p className="text-[16px] sm:text-[17.5px] lg:text-[19px] font-medium leading-[1.42] rtl:leading-[1.68] tracking-[-0.018em] text-[#0D0D0D]">
                  {PORTAL_COPY.lead[lang]}
                </p>
                <p className="text-[15px] sm:text-[16px] lg:text-[17px] font-medium leading-[1.45] rtl:leading-[1.68] tracking-[-0.015em] text-[#0D0D0D]/54">
                  {PORTAL_COPY.sub[lang]}
                </p>
                {onNavigate && (
                  <div
                    ref={statementCtaRef}
                    className="pt-5 flex flex-wrap items-center gap-5 pointer-events-auto"
                  >
                    <AtriumButton
                      isRtl={isRtl}
                      variant="obsidian"
                      size="md"
                      onClick={() => onNavigate('method', 'home_manifesto_top_method')}
                    >
                      {PORTAL_COPY.cta[lang]}
                    </AtriumButton>
                    <AtriumTextButton
                      isRtl={isRtl}
                      underlined
                      onClick={() => onNavigate('contact', 'home_manifesto_top_contact')}
                    >
                      {PORTAL_COPY.bookCta[lang]}
                    </AtriumTextButton>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BEAT B: Expanding optical aperture transitioning from soft focus to razor-sharp full-bleed */}
        <div
          ref={frameRef}
          style={{
            clipPath: isRtl
              ? 'inset(44% 44% 7% 4.5% round 14px)'
              : 'inset(44% 4.5% 7% 44% round 14px)',
          }}
          className="absolute inset-0 z-20 bg-[#0E0E0E] overflow-hidden will-change-[clip-path,transform]"
        >
          <div
            ref={mediaRef}
            style={{
              transform: 'scale(1.13)',
              opacity: 0.84,
            }}
            className="w-full h-full will-change-[transform,opacity]"
          >
            <ResilientImage
              src={imageSrc}
              alt={imageAlt}
              className="w-full h-full object-cover object-center"
              fallbackTitle={captionLines.join(' ')}
            />
          </div>

          <div
            ref={duskCurtainRef}
            aria-hidden="true"
            style={{
              opacity: 0,
              transform: isRtl ? 'translate3d(-100%, 0, 0)' : 'translate3d(100%, 0, 0)',
              background: isRtl
                ? 'linear-gradient(90deg, rgba(16,14,13,0.92) 0%, rgba(16,14,13,0.4) 68%, rgba(16,14,13,0) 100%)'
                : 'linear-gradient(270deg, rgba(16,14,13,0.92) 0%, rgba(16,14,13,0.4) 68%, rgba(16,14,13,0) 100%)',
            }}
            className="pointer-events-none absolute inset-0 will-change-[transform,opacity]"
          />

          <div
            ref={scrimRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/78 via-black/26 to-black/8 will-change-opacity"
          />

          {/* BEAT C: Full-bleed monochrome editorial caption (masked line reveal, Arabic-safe) */}
          <div
            ref={captionLayerRef}
            style={{ visibility: 'hidden', pointerEvents: 'none' }}
            className="absolute inset-x-0 bottom-0 z-10 w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 pb-10 sm:pb-14 lg:pb-16"
          >
            <div className="max-w-[740px] text-start">
              <h3 className="font-display font-medium text-[#FFFFFF] text-[clamp(2.25rem,5.2vw,5rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-balance">
                {captionLines.map((line, idx) => (
                  <span key={`${lang}-c-${idx}`} className="block overflow-hidden pb-[0.06em]">
                    <span
                      ref={(el) => {
                        captionLineRefs.current[idx] = el;
                      }}
                      style={{ transform: 'translate3d(0, 105%, 0)', opacity: 0 }}
                      className="block will-change-[transform,opacity]"
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h3>

              <div
                ref={captionMetaRef}
                style={{ opacity: 0 }}
                className="mt-5 sm:mt-6 lg:mt-7 will-change-[transform,opacity]"
              >
                <p className="max-w-[42ch] text-[15.5px] sm:text-[16.5px] lg:text-[18px] font-medium leading-[1.45] rtl:leading-[1.68] tracking-[-0.015em] text-[#FFFFFF]/82">
                  {PORTAL_COPY.captionSub[lang]}
                </p>
              </div>

              {onNavigate && (
                <div
                  ref={ctaWrapRef}
                  style={{ opacity: 0 }}
                  className="mt-7 sm:mt-9 lg:mt-10 flex flex-wrap items-center gap-5 will-change-[transform,opacity]"
                >
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    onDark
                    size="md"
                    onClick={() => onNavigate('method', 'home_manifesto_method')}
                  >
                    {PORTAL_COPY.cta[lang]}
                  </AtriumButton>
                  <AtriumTextButton
                    isRtl={isRtl}
                    tone="light"
                    underlined
                    onClick={() => onNavigate('contact', 'home_manifesto_contact')}
                  >
                    {PORTAL_COPY.bookCta[lang]}
                  </AtriumTextButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
