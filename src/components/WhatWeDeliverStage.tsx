import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { t } from '../data/content';
import { WWD_IMAGES } from '../data/verbsCatalog';
import { scrollToYSmooth } from '../lib/smoothScroll';
import { Language, LocalizedText, PageRoute } from '../types';

interface DeliverPillar {
  id: 'clarity' | 'control' | 'autonomy';
  number: string;
  word: LocalizedText;
  description: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  objectPosition: string;
  scenarioId: string;
}

const ANCHOR_LABEL: Record<Language, string> = {
  fr: 'Ce qu’on livre',
  en: 'What we deliver',
  ar: 'ما نُسلّمه',
};

const ACTION_SCENARIO: Record<Language, string> = {
  fr: 'Voir un scénario',
  en: 'View scenario',
  ar: 'شاهد سيناريو',
};

const ACTION_SCORECARD: Record<Language, string> = {
  fr: 'Faire le scorecard',
  en: 'Take scorecard',
  ar: 'ابدأ التقييم',
};

const DELIVER_PILLARS: DeliverPillar[] = [
  {
    id: 'clarity',
    number: '01.',
    word: {
      fr: 'CLARTÉ',
      en: 'CLARITY',
      ar: 'الوضوح',
    },
    description: {
      fr: 'Savoir enfin où chaque dinar entre et sort.',
      en: 'See where every dinar enters, stays, and leaks.',
      ar: 'اعرف أين يدخل كل دينار وأين يتسرب.',
    },
    image: WWD_IMAGES.money,
    imageAlt: {
      fr: 'Deux responsables vérifiant caisse, reçus et registre le soir',
      en: 'Two managers checking a steel cashbox, receipts, and ledger at night',
      ar: 'مسؤولان يراجعان صندوق المال والإيصالات والسجل ليلاً',
    },
    objectPosition: '55% 55%',
    scenarioId: 'scenario-dist',
  },
  {
    id: 'control',
    number: '02.',
    word: {
      fr: 'CONTRÔLE',
      en: 'CONTROL',
      ar: 'التحكم',
    },
    description: {
      fr: 'Un seul chiffre juste entre stock, caisse et agences.',
      en: 'One true number across stock, cash, and branches.',
      ar: 'رقم واحد صحيح بين المخزون والصندوق والفروع.',
    },
    image: WWD_IMAGES.systemsGrowth,
    imageAlt: {
      fr: 'Responsable des opérations organisant classeurs et tablette de suivi',
      en: 'Operations manager organizing binders beside a matte tracking tablet',
      ar: 'مدير عمليات يرتب الملفات بجانب جهاز لوحي للمتابعة',
    },
    objectPosition: '54% 26%',
    scenarioId: 'scenario-industry',
  },
  {
    id: 'autonomy',
    number: '03.',
    word: {
      fr: 'AUTONOMIE',
      en: 'AUTONOMY',
      ar: 'الاستقلالية',
    },
    description: {
      fr: 'Une équipe qui tourne sans vous appeler.',
      en: 'A team that runs without calling you.',
      ar: 'فريق يعمل بانتظام دون انتظار مكالمتك.',
    },
    image: WWD_IMAGES.ownerPeople,
    imageAlt: {
      fr: 'Équipe réunie autour des procédures et plans de travail en atelier',
      en: 'Team gathered around written plans in a workshop at dusk',
      ar: 'فريق مجتمع حول خطط العمل داخل الورشة مساءً',
    },
    objectPosition: '58% 20%',
    scenarioId: 'scenario-health',
  },
];

const TOTAL_CARDS = DELIVER_PILLARS.length;
const SLIT_EASE = [0.65, 0, 0.35, 1] as const;
const OUT_EASE = [0.16, 1, 0.3, 1] as const;

// Scroll-stepped runway positions for clicking a card directly
const SCROLL_TARGETS = [0.12, 0.5, 0.86] as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

interface WhatWeDeliverStageProps {
  lang: Language;
  onNavigate: (route: PageRoute, sourceLabel?: string, sectionId?: string) => void;
}

/**
 * Exact architectural match to Kiss Branding's `/what-we-do/` (`#services-deliver`):
 *
 * - Full-bleed solid terracotta `#B8471E` canvas with stark vertical-center start anchor
 *   ("What we deliver") floating above a tight 4-column (`gap-x-4`) `1:1` shutter grid
 *   nudged down (`lg:mt-20`) so the label straddles the optical slit horizon.
 * - Timed cinematic `show()` sequence on entry (NO muddy black->brown scroll drag):
 *   staggered `inset(50% -100%) -> inset(30% -100%)` slits open immediately, titles fade
 *   in, and Card 01 blooms open to `inset(0% -100%)`.
 * - Horizontal `-100%` clip-path bleed + right-aligned oversized display typography
 *   that slides past the card's edge across the gutter onto its neighbor.
 * - Scroll-stepped active card progression across the pinned `240svh` runway with
 *   instant hover/focus override, plus Kiss Branding's chevron-fade link hover.
 * - Mobile / tablet: native horizontal snap-scroll track with center-card activation.
 */
export function WhatWeDeliverStage({ lang, onNavigate }: WhatWeDeliverStageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  const runwayRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const mobileCardRefs = useRef<Array<HTMLElement | null>>([]);

  // Entrance phase: 'hidden' -> 'slits' (50%->30% staggered) -> 'ready' (Card 01 blooms open & interactive)
  const [stagePhase, setStagePhase] = useState<'hidden' | 'slits' | 'ready'>(
    prefersReduced ? 'ready' : 'hidden'
  );
  const stagePhaseRef = useRef<'hidden' | 'slits' | 'ready'>(
    prefersReduced ? 'ready' : 'hidden'
  );

  // Active card driven smoothly by scroll OR instant hover/focus override
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverIdxRef = useRef<number | null>(null);
  const scrollIdxRef = useRef(0);
  const lastScrollYRef = useRef(0);

  // Mobile horizontal snap center index
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  const commitActive = useCallback((idx: number) => {
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  }, []);

  // Trigger Kiss Branding's timed cinematic `show()` timeline the instant the stage enters view
  useEffect(() => {
    if (prefersReduced) {
      stagePhaseRef.current = 'ready';
      setStagePhase('ready');
      return;
    }

    const runway = runwayRef.current;
    if (!runway) return;

    let openTimer = 0;

    const triggerShow = () => {
      if (stagePhaseRef.current !== 'hidden') return;
      stagePhaseRef.current = 'slits';
      setStagePhase('slits');
      // After staggered 50%->30% slits settle, auto-open active card to 0%
      openTimer = window.setTimeout(() => {
        stagePhaseRef.current = 'ready';
        setStagePhase('ready');
      }, 920);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerShow();
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(runway);

    // Fallback check in case user landed mid-section or already scrolled past
    const r = runway.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.85 && r.bottom > 0) {
      triggerShow();
      io.disconnect();
    }

    return () => {
      io.disconnect();
      if (openTimer) window.clearTimeout(openTimer);
    };
  }, [prefersReduced]);

  // Single lightweight rAF loop mapping desktop pinned runway scroll -> active pillar (0, 1, 2)
  useEffect(() => {
    if (prefersReduced) return;
    const runway = runwayRef.current;
    if (!runway) return;

    const desktopMq = window.matchMedia('(min-width: 1024px)');
    let rafId = 0;
    let isVisible = true;
    let isDisposed = false;

    const startLoop = () => {
      if (rafId || isDisposed || !desktopMq.matches) return;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const tick = () => {
      rafId = 0;
      if (isDisposed || !isVisible || !desktopMq.matches) return;

      const curY = window.scrollY;
      // Clear manual hover override once user actively scrolls again
      if (Math.abs(curY - lastScrollYRef.current) > 12 && hoverIdxRef.current !== null) {
        hoverIdxRef.current = null;
        commitActive(scrollIdxRef.current);
      }
      lastScrollYRef.current = curY;

      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = clamp01(-rect.top / span);

      const stepIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      scrollIdxRef.current = stepIdx;

      if (stagePhaseRef.current === 'ready' && hoverIdxRef.current === null) {
        commitActive(stepIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && desktopMq.matches) startLoop();
        else stopLoop();
      },
      { rootMargin: '160px 0px 160px 0px' }
    );
    io.observe(runway);

    const onMqChange = () => {
      if (desktopMq.matches && isVisible) startLoop();
      else stopLoop();
    };
    desktopMq.addEventListener('change', onMqChange);

    lastScrollYRef.current = window.scrollY;
    if (desktopMq.matches) startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      io.disconnect();
      desktopMq.removeEventListener('change', onMqChange);
    };
  }, [prefersReduced, commitActive]);

  // Mobile horizontal snap-scroll center activation (`onScrollSnap`)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || prefersReduced) return;

    let raf = 0;
    const syncCenterCard = () => {
      raf = 0;
      const centerX = scroller.getBoundingClientRect().left + scroller.clientWidth / 2;
      let closestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < mobileCardRefs.current.length; i++) {
        const el = mobileCardRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - centerX);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = i;
        }
      }
      setMobileActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(syncCenterCard);
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    syncCenterCard();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [prefersReduced]);

  const handleHoverEnter = (idx: number) => {
    if (stagePhase !== 'ready') return;
    hoverIdxRef.current = idx;
    commitActive(idx);
  };

  const handleHoverLeave = () => {
    if (stagePhase !== 'ready') return;
    hoverIdxRef.current = null;
    commitActive(scrollIdxRef.current);
  };

  const jumpToDesktopCard = (idx: number) => {
    if (stagePhase !== 'ready') return;
    const runway = runwayRef.current;
    if (!runway) {
      hoverIdxRef.current = idx;
      commitActive(idx);
      return;
    }
    const rect = runway.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const span = Math.max(1, rect.height - window.innerHeight);
    hoverIdxRef.current = null;
    scrollIdxRef.current = idx;
    commitActive(idx);
    scrollToYSmooth(docTop + span * (SCROLL_TARGETS[idx] ?? 0.12));
  };

  const jumpToMobileCard = (idx: number) => {
    const el = mobileCardRefs.current[idx];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    setMobileActiveIdx(idx);
  };

  // Reduced motion: calm full-open terracotta showcase
  if (prefersReduced) {
    return (
      <section
        id="wwd-deliver"
        dir={isRtl ? 'rtl' : 'ltr'}
        aria-label={ANCHOR_LABEL[lang]}
        data-zone-tone="dark"
        className="relative bg-[#B8471E] text-[#FFFFFF] py-24 sm:py-28 px-6 sm:px-10 xl:px-14"
      >
        <div className="max-w-[1600px] mx-auto w-full">
          <div className="flex items-center gap-3.5 mb-12 sm:mb-16">
            <img
              src="/brand/mark-on-orange.svg"
              alt=""
              aria-hidden="true"
              className="w-8 h-8 xl:w-9 xl:h-9 object-contain shrink-0 select-none"
            />
            <h2
              className={`font-display font-normal text-[#FFFFFF] ${
                isRtl
                  ? 'text-[30px] sm:text-[34px] leading-[1.18]'
                  : 'text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.018em]'
              }`}
            >
              {ANCHOR_LABEL[lang]}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-4">
            {DELIVER_PILLARS.map((pillar) => (
              <article key={pillar.id} className="flex flex-col">
                <div className="relative aspect-square w-full bg-[#141414] overflow-hidden">
                  <ResilientImage
                    src={pillar.image}
                    alt={t(pillar.imageAlt, lang)}
                    style={{ objectPosition: pillar.objectPosition }}
                    fallbackTitle={t(pillar.word, lang)}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/42"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-end px-4">
                    <div className="flex items-baseline gap-2.5 drop-shadow-[0_2px_20px_rgba(0,0,0,0.4)]">
                      <span className="font-mono-tabular text-[13px] font-medium text-white/90 tabular-nums">
                        {pillar.number}
                      </span>
                      <h3
                        className={`font-display font-bold text-[#FFFFFF] ${
                          isRtl
                            ? 'text-[clamp(2rem,4vw,2.75rem)] leading-[1.06]'
                            : 'uppercase tracking-[-0.02em] text-[clamp(2.2rem,3.6vw,3rem)] leading-[1.0]'
                        }`}
                      >
                        {t(pillar.word, lang)}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="mt-7 text-[15px] font-normal leading-[1.48] text-[#FFFFFF] indent-12 max-w-[30ch]">
                  {t(pillar.description, lang)}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('proof', `wwd_deliver_scenario_${pillar.id}`, pillar.scenarioId)
                    }
                    className={`group min-h-[38px] inline-flex items-center gap-2 text-[12px] font-medium text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                      isRtl ? '' : 'tracking-[0.02em]'
                    }`}
                  >
                    <ChevronIcon className="w-3.5 h-3.5 shrink-0 transition-opacity duration-300 group-hover:opacity-0" />
                    <span className="transition-transform duration-300 group-hover:-translate-x-5 rtl:group-hover:translate-x-5">
                      {ACTION_SCENARIO[lang]}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('scorecard', `wwd_deliver_scorecard_${pillar.id}`)}
                    className={`group min-h-[38px] inline-flex items-center gap-2 text-[12px] font-medium text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                      isRtl ? '' : 'tracking-[0.02em]'
                    }`}
                  >
                    <ChevronIcon className="w-3.5 h-3.5 shrink-0 transition-opacity duration-300 group-hover:opacity-0" />
                    <span className="transition-transform duration-300 group-hover:-translate-x-5 rtl:group-hover:translate-x-5">
                      {ACTION_SCORECARD[lang]}
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="wwd-deliver"
      ref={runwayRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      aria-label={ANCHOR_LABEL[lang]}
      data-zone-tone="dark"
      className="relative z-10 bg-[#B8471E] text-[#FFFFFF] lg:h-[240svh]"
    >
      {/* Desktop: Exact Kiss Branding `#services-deliver` sticky 4-column stage */}
      <div className="hidden lg:block sticky top-0 h-[100dvh] w-full overflow-x-clip">
        {/* Stark pinned start anchor centered vertically at viewport midline (Kiss Branding `z-2` layer) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center">
          <div className="w-full max-w-[1600px] mx-auto px-10 xl:px-14">
            <motion.div
              initial={false}
              animate={{
                opacity: stagePhase === 'hidden' ? 0 : 1,
                y: stagePhase === 'hidden' ? 14 : 0,
              }}
              transition={{ duration: 0.6, ease: OUT_EASE }}
              className="flex items-center gap-2.5 xl:gap-3.5 max-w-[23%] pt-1.5"
            >
              <img
                src="/brand/mark-on-orange.svg"
                alt=""
                aria-hidden="true"
                className="w-7 h-7 xl:w-8 xl:h-8 object-contain shrink-0 select-none"
              />
              <h2
                className={`font-display font-normal text-[#FFFFFF] whitespace-nowrap truncate ${
                  isRtl
                    ? 'text-[clamp(1.35rem,1.9vw,2rem)] leading-[1.15]'
                    : 'text-[clamp(1.25rem,1.75vw,1.95rem)] leading-[1.1] tracking-[-0.015em]'
                }`}
              >
                {ANCHOR_LABEL[lang]}
              </h2>
            </motion.div>
          </div>
        </div>

        {/* Exact 4-column equal `1:1` shutter grid with tight `gap-x-4` (`--spacing-grid: 1rem`) + `lg:mt-20` horizon offset */}
        <div className="relative z-10 h-full w-full flex flex-col justify-center">
          <div
            className="w-full max-w-[1600px] mx-auto px-10 xl:px-14 grid grid-cols-4 gap-x-4 mt-20"
            onMouseLeave={handleHoverLeave}
          >
            {/* Empty column 1 reserved strictly for the floating horizon anchor */}
            <div aria-hidden="true" />

            {DELIVER_PILLARS.map((pillar, idx) => {
              const isActive = stagePhase === 'ready' && idx === activeIndex;
              const isLast = idx === TOTAL_CARDS - 1;
              const entryDelay = stagePhase === 'slits' ? idx * 0.1 : 0;

              // Kiss Branding signature `inset(Y% -100% Y% -100%)` clip-path:
              // Razor-crops TOP/BOTTOM by the shutter while letting giant type BLEED horizontally across the card edge!
              const targetClip =
                stagePhase === 'hidden'
                  ? 'inset(50% -100% 50% -100%)'
                  : isActive
                    ? 'inset(0% -100% 0% -100%)'
                    : 'inset(30% -100% 30% -100%)';

              // Oversized title slides decisively past the frame border onto the neighboring card
              // (Kiss Branding uses `8rem` on cards 1–2 and `3rem` on card 3)
              const activeShiftX = isLast
                ? isRtl
                  ? '-2.5rem'
                  : '2.5rem'
                : isRtl
                  ? '-6.2rem'
                  : '6.2rem';

              const showLabels = stagePhase !== 'hidden';
              const labelDelay = stagePhase === 'slits' ? 0.28 + idx * 0.1 : 0;

              return (
                <div
                  key={pillar.id}
                  onMouseEnter={() => handleHoverEnter(idx)}
                  style={{
                    // Active card rises cleanly above its neighbor so its overhanging title is NEVER occluded
                    zIndex: isActive ? 30 : TOTAL_CARDS - idx,
                  }}
                  className="relative min-w-0"
                >
                  <button
                    type="button"
                    onClick={() => jumpToDesktopCard(idx)}
                    onFocus={() => handleHoverEnter(idx)}
                    onBlur={handleHoverLeave}
                    aria-expanded={isActive}
                    aria-label={`${pillar.number} ${t(pillar.word, lang)}`}
                    className={`group relative block w-full aspect-square text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                      stagePhase === 'ready' ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    {/* Shutter wrapper with vertical-only clip (`-100%` horizontal bleed for overhanging headline!) */}
                    <motion.div
                      initial={false}
                      animate={{ clipPath: targetClip }}
                      transition={{
                        duration: stagePhase === 'slits' ? 0.92 : isActive ? 0.72 : 0.52,
                        delay: entryDelay,
                        ease: stagePhase === 'slits' ? SLIT_EASE : OUT_EASE,
                      }}
                      className="absolute inset-0 will-change-[clip-path]"
                    >
                      {/* Photo layer strictly clipped to the square bounds */}
                      <div className="absolute inset-0 bg-[#141414] overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ scale: isActive ? 1.05 : 1 }}
                          transition={{
                            duration: isActive ? 0.75 : 0.5,
                            ease: OUT_EASE,
                          }}
                          className="w-full h-full will-change-transform"
                        >
                          <ResilientImage
                            src={pillar.image}
                            alt={t(pillar.imageAlt, lang)}
                            className="w-full h-full object-cover"
                            style={{ objectPosition: pillar.objectPosition }}
                            fallbackTitle={t(pillar.word, lang)}
                          />
                        </motion.div>

                        {/* Kiss Branding dark scrim: 0.70 resting -> 0.40 active */}
                        <motion.div
                          aria-hidden="true"
                          initial={false}
                          animate={{ opacity: isActive ? 0.38 : 0.7 }}
                          transition={{
                            duration: isActive ? 0.65 : 0.35,
                            ease: OUT_EASE,
                          }}
                          className="absolute inset-0 bg-[#0D0D0D]"
                        />
                      </div>

                      {/* Right-aligned oversized title inside vertical clip, bleeding cleanly outside horizontally */}
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-end">
                        <motion.div
                          initial={false}
                          animate={{
                            opacity: showLabels ? 1 : 0,
                            x: isActive ? activeShiftX : '0rem',
                            scale: isActive ? 1 : 0.62,
                          }}
                          transition={{
                            opacity: { duration: 0.48, delay: labelDelay, ease: OUT_EASE },
                            x: { duration: 0.56, ease: OUT_EASE },
                            scale: { duration: 0.48, ease: OUT_EASE },
                          }}
                          style={{
                            transformOrigin: isRtl ? 'left center' : 'right center',
                          }}
                          className="flex items-start gap-2.5 pe-2 whitespace-nowrap will-change-transform drop-shadow-[0_2px_22px_rgba(0,0,0,0.34)]"
                        >
                          <span className="font-mono-tabular text-[14px] xl:text-[15px] font-medium text-[#FFFFFF]/92 tabular-nums pt-2 xl:pt-3">
                            {pillar.number}
                          </span>
                          <span
                            className={`font-display font-bold text-[#FFFFFF] ${
                              isRtl
                                ? 'text-[clamp(2.35rem,4.1vw,4.7rem)] leading-[1.0]'
                                : 'uppercase tracking-[0.02em] text-[clamp(2.55rem,4.35vw,5.15rem)] leading-[0.96]'
                            }`}
                          >
                            {t(pillar.word, lang)}
                          </span>
                        </motion.div>
                      </div>
                    </motion.div>
                  </button>

                  {/* Indented editorial caption + Kiss Branding chevron-fade buttons (positioned cleanly below square) */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive ? 0 : 8,
                    }}
                    transition={{
                      duration: isActive ? 0.46 : 0.24,
                      delay: isActive ? 0.14 : 0,
                      ease: OUT_EASE,
                    }}
                    aria-hidden={!isActive}
                    className={`absolute inset-x-0 top-full pt-8 xl:pt-10 flex flex-col gap-y-7 xl:gap-y-8 ${
                      isActive ? 'pointer-events-auto' : 'pointer-events-none select-none'
                    }`}
                  >
                    <p className="text-[14px] xl:text-[15px] font-normal leading-[1.45] text-[#FFFFFF] indent-10 xl:indent-16 max-w-[30ch] text-pretty">
                      {t(pillar.description, lang)}
                    </p>

                    <div className="flex max-xl:flex-col items-start gap-x-7 gap-y-2.5">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() =>
                          onNavigate('proof', `wwd_deliver_scenario_${pillar.id}`, pillar.scenarioId)
                        }
                        className="group min-h-[32px] inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.015em] text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        <ChevronIcon
                          className="w-3 h-3 shrink-0 transition-opacity duration-300 ease-out group-hover:opacity-0"
                          strokeWidth={2.2}
                        />
                        <span className="transition-transform duration-300 ease-out group-hover:-translate-x-4 rtl:group-hover:translate-x-4">
                          {ACTION_SCENARIO[lang]}
                        </span>
                      </button>

                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onNavigate('scorecard', `wwd_deliver_scorecard_${pillar.id}`)}
                        className="group min-h-[32px] inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.015em] text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        <ChevronIcon
                          className="w-3 h-3 shrink-0 transition-opacity duration-300 ease-out group-hover:opacity-0"
                          strokeWidth={2.2}
                        />
                        <span className="transition-transform duration-300 ease-out group-hover:-translate-x-4 rtl:group-hover:translate-x-4">
                          {ACTION_SCORECARD[lang]}
                        </span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet: Exact Kiss Branding horizontal snap-scroll carousel */}
      <div className="lg:hidden py-20 sm:py-24">
        <div className="px-6 sm:px-10 flex items-center justify-between gap-4 mb-9 sm:mb-12">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/brand/mark-on-orange.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain shrink-0 select-none"
            />
            <h2
              className={`font-display font-normal text-[#FFFFFF] truncate ${
                isRtl
                  ? 'text-[28px] sm:text-[32px] leading-[1.16]'
                  : 'text-[28px] sm:text-[32px] leading-[1.08] tracking-[-0.018em]'
              }`}
            >
              {ANCHOR_LABEL[lang]}
            </h2>
          </div>
          <span className="font-mono-tabular text-[12px] text-white/75 tabular-nums shrink-0">
            {String(mobileActiveIdx + 1).padStart(2, '0')} / {String(TOTAL_CARDS).padStart(2, '0')}
          </span>
        </div>

        <div
          ref={scrollerRef}
          className="flex gap-5 px-6 sm:px-10 overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain pb-2"
        >
          {DELIVER_PILLARS.map((pillar, idx) => {
            const isActive = idx === mobileActiveIdx;
            return (
              <article
                key={pillar.id}
                ref={(el) => {
                  mobileCardRefs.current[idx] = el;
                }}
                onClick={() => jumpToMobileCard(idx)}
                className="w-[82vw] sm:w-[58vw] max-w-[360px] shrink-0 snap-center flex flex-col cursor-pointer"
              >
                <div className="relative aspect-square w-full bg-[#141414] overflow-hidden">
                  <ResilientImage
                    src={pillar.image}
                    alt={t(pillar.imageAlt, lang)}
                    style={{ objectPosition: pillar.objectPosition }}
                    fallbackTitle={t(pillar.word, lang)}
                    className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive ? 'scale-[1.05]' : 'scale-100'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-[#0D0D0D] transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive ? 'opacity-40' : 'opacity-70'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-end pe-4">
                    <div className="flex items-start gap-2 drop-shadow-[0_2px_18px_rgba(0,0,0,0.42)]">
                      <span className="font-mono-tabular text-[13px] font-medium text-white/90 tabular-nums pt-1.5">
                        {pillar.number}
                      </span>
                      <h3
                        className={`font-display font-bold text-[#FFFFFF] ${
                          isRtl
                            ? 'text-[clamp(2.2rem,7vw,2.9rem)] leading-[1.06]'
                            : 'uppercase tracking-[-0.02em] text-[clamp(2.4rem,7.2vw,3.1rem)] leading-[0.98]'
                        }`}
                      >
                        {t(pillar.word, lang)}
                      </h3>
                    </div>
                  </div>
                </div>

                <div
                  className={`pt-6 transition-opacity duration-400 ${
                    isActive ? 'opacity-100' : 'opacity-50'
                  }`}
                >
                  <p className="text-[14.5px] font-normal leading-[1.48] text-[#FFFFFF] indent-8 max-w-[28ch]">
                    {t(pillar.description, lang)}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('proof', `wwd_deliver_scenario_${pillar.id}`, pillar.scenarioId);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1.5 text-[12px] font-medium text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{ACTION_SCENARIO[lang]}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('scorecard', `wwd_deliver_scorecard_${pillar.id}`);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1.5 text-[12px] font-medium text-[#FFFFFF] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{ACTION_SCORECARD[lang]}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
