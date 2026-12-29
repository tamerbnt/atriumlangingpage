import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { t } from '../data/content';
import {
  ALL_VERBS,
  VERB_FAMILIES,
  VerbEntry,
  VerbFamilyId,
  VerbFamilyMeta,
} from '../data/verbsCatalog';
import { scrollToYSmooth } from '../lib/smoothScroll';
import { Language } from '../types';

export interface VerbScrollShowcaseHandle {
  scrollToFamily: (familyId: VerbFamilyId) => void;
  scrollToVerbIndex: (index: number) => void;
}

interface VerbScrollShowcaseProps {
  lang: Language;
  onSelectVerb: (verb: VerbEntry, family: VerbFamilyMeta) => void;
}

const TOTAL_VERBS = ALL_VERBS.length;
const VISIBLE_RADIUS = 3.35;
const STEP_PX_DESKTOP = 156;
const STEP_PX_MOBILE = 128;
const ROW_STEP_DESKTOP = 204;
const ROW_STEP_MOBILE = 162;

const ANCHOR_LABEL: Record<Language, string> = {
  en: 'When We Step In',
  fr: 'Quand on intervient',
  ar: 'متى نتدخل',
};

const OPEN_HINT: Record<Language, string> = {
  en: 'Read all symptoms',
  fr: 'Voir les symptômes',
  ar: 'عرض كل الأعراض',
};

function AtriumNativeMark({ className = '' }: { className?: string }) {
  return (
    <img
      src="/brand/mark-on-black.svg"
      alt=""
      aria-hidden="true"
      className={`object-contain select-none ${className}`}
    />
  );
}

function getFamilyById(familyId: VerbFamilyId): VerbFamilyMeta {
  return VERB_FAMILIES.find((f) => f.id === familyId) || VERB_FAMILIES[0];
}

export const VerbScrollShowcase = forwardRef<
  VerbScrollShowcaseHandle,
  VerbScrollShowcaseProps
>(function VerbScrollShowcase({ lang, onSelectVerb }, ref) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeFloatRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const scrollStepPx = isMobile ? STEP_PX_MOBILE : STEP_PX_DESKTOP;
  const rowStepPx = isMobile ? ROW_STEP_MOBILE : ROW_STEP_DESKTOP;

  const familyFirstIndex = useMemo(() => {
    const map: Record<VerbFamilyId, number> = {
      customers: 0,
      money: 0,
      'owner-people': 0,
      'systems-growth': 0,
    };
    VERB_FAMILIES.forEach((fam) => {
      const idx = ALL_VERBS.findIndex((v) => v.familyId === fam.id);
      if (idx >= 0) map[fam.id] = idx;
    });
    return map;
  }, []);

  const scrollToVerbIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_VERBS - 1, index));
      if (prefersReduced) {
        const el = rowRefs.current[clamped];
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
        return;
      }
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, container.offsetHeight - window.innerHeight);
      const targetY = sectionTop + (clamped / Math.max(1, TOTAL_VERBS - 1)) * scrollable;
      scrollToYSmooth(targetY);
    },
    [prefersReduced]
  );

  useImperativeHandle(
    ref,
    () => ({
      scrollToFamily: (familyId: VerbFamilyId) => {
        scrollToVerbIndex(familyFirstIndex[familyId]);
      },
      scrollToVerbIndex,
    }),
    [familyFirstIndex, scrollToVerbIndex]
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    mass: 0.34,
  });

  const applyDrumLayout = useCallback(
    (floatIdx: number) => {
      activeFloatRef.current = floatIdx;
      const step = rowStepPx;

      for (let i = 0; i < TOTAL_VERBS; i++) {
        const el = rowRefs.current[i];
        if (!el) continue;
        const delta = i - floatIdx;
        const abs = Math.abs(delta);

        if (abs > VISIBLE_RADIUS) {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const y = delta * step;
        const scale = Math.max(0.7, 1 - abs * 0.115);
        const opacity =
          abs < 0.2
            ? 1
            : abs < 1.05
              ? 1 - (abs - 0.2) * 0.56
              : Math.max(0, 0.52 - (abs - 1.05) * 0.22);
        const blurPx =
          abs < 0.14
            ? 0
            : Math.min(9.5, Math.pow(abs - 0.14, 1.18) * 2.55);

        el.style.visibility = 'visible';
        el.style.pointerEvents = abs <= 2.35 ? 'auto' : 'none';
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.filter = blurPx < 0.1 ? 'none' : `blur(${blurPx.toFixed(2)}px)`;
        el.style.zIndex = String(Math.round((4 - abs) * 10));
      }
    },
    [rowStepPx]
  );

  useMotionValueEvent(smoothProgress, 'change', (progress) => {
    if (prefersReduced) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const floatIdx = clamped * (TOTAL_VERBS - 1);
    applyDrumLayout(floatIdx);
    const nearest = Math.round(floatIdx);
    setActiveIndex((prev) => (prev === nearest ? prev : nearest));
  });

  useEffect(() => {
    if (prefersReduced) return;
    const initial = Math.max(0, Math.min(1, smoothProgress.get()));
    applyDrumLayout(initial * (TOTAL_VERBS - 1));
  }, [applyDrumLayout, prefersReduced, smoothProgress]);

  if (prefersReduced) {
    return (
      <section
        id="wwd-verbs"
        aria-label={ANCHOR_LABEL[lang]}
        data-zone-tone="dark"
        className="bg-[#000000] text-[#FFFFFF] py-20 sm:py-28 px-6 sm:px-10 lg:px-14"
      >
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-4">
              <AtriumNativeMark className="w-9 h-9 shrink-0" />
              <span
                className={`font-display font-normal text-[#FFFFFF] ${
                  isRtl
                    ? 'text-[30px] lg:text-[40px] leading-[1.18]'
                    : 'text-[28px] lg:text-[38px] leading-[1.04] tracking-[-0.02em]'
                }`}
              >
                {ANCHOR_LABEL[lang]}
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-10">
            {ALL_VERBS.map((verb, i) => {
              const fam = getFamilyById(verb.familyId);
              const isFamilyStart = i === familyFirstIndex[verb.familyId];
              const numLabel = `${String(i + 1).padStart(2, '0')}.`;
              return (
                <button
                  key={verb.id}
                  id={isFamilyStart ? `family-${verb.familyId}` : undefined}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => onSelectVerb(verb, fam)}
                  className="group w-full text-start flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-5 cursor-pointer pb-6 scroll-mt-24 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <div className="flex items-start gap-3 shrink-0">
                    <span className="font-mono-tabular text-xs font-normal text-white/55 tabular-nums pt-2.5">
                      {numLabel}
                    </span>
                    <span
                      className={`font-display font-normal text-[#FFFFFF] whitespace-nowrap ${
                        isRtl
                          ? 'text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.14]'
                          : 'text-[clamp(2.6rem,5.6vw,4.9rem)] leading-[1.02] tracking-[-0.024em]'
                      }`}
                    >
                      {t(verb.verb, lang)}
                    </span>
                  </div>
                  <p className="text-[14px] sm:text-[15px] font-normal text-white/80 leading-[1.48] tracking-[-0.008em] rtl:tracking-normal max-w-[23rem] pb-1.5">
                    {t(verb.questions[0], lang)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="wwd-verbs"
      ref={containerRef}
      aria-label={ANCHOR_LABEL[lang]}
      data-zone-tone="dark"
      className="relative bg-[#000000] text-[#FFFFFF]"
      style={{ height: `calc(100svh + ${(TOTAL_VERBS - 1) * scrollStepPx}px)` }}
    >
      {/* Invisible scroll-position anchors so header dropdown links jump straight into each family */}
      {VERB_FAMILIES.map((fam) => {
        const idx = familyFirstIndex[fam.id];
        return (
          <span
            key={fam.id}
            id={`family-${fam.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 w-px h-px"
            style={{ top: `${idx * scrollStepPx}px` }}
          />
        );
      })}

      {/* Full-viewport sticky optical stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col lg:block">
        <div className="max-w-[1600px] mx-auto w-full h-full px-6 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 lg:gap-12 items-center">
          {/* Pinned Left Anchor — Native Atrium Mark + Editorial Serif Label */}
          <div className="lg:col-span-4 z-20 pt-20 pb-2 lg:py-0 flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <AtriumNativeMark className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 shrink-0" />
              <div
                className={`font-display font-normal text-[#FFFFFF] whitespace-nowrap ${
                  isRtl
                    ? 'text-[22px] sm:text-[26px] lg:text-[clamp(1.65rem,2.2vw,2.45rem)] leading-[1.18]'
                    : 'text-[22px] sm:text-[26px] lg:text-[clamp(1.7rem,2.3vw,2.55rem)] leading-[1.04] tracking-[-0.02em]'
                }`}
              >
                {ANCHOR_LABEL[lang]}
              </div>
            </div>

            <div className="lg:hidden text-[12px] font-mono-tabular tabular-nums text-white/50 whitespace-nowrap">
              {String(activeIndex + 1).padStart(2, '0')} / {TOTAL_VERBS}
            </div>
          </div>

          {/* Right Optical Focus Drum — All 32 Verbs, Zero Tabs or Filters */}
          <div className="lg:col-span-8 relative flex-1 lg:flex-none h-full w-full select-none">
            {ALL_VERBS.map((verb, i) => {
              const fam = getFamilyById(verb.familyId);
              const numLabel = `${String(i + 1).padStart(2, '0')}.`;
              const isFocused = i === activeIndex;

              return (
                <button
                  key={verb.id}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => {
                    const dist = Math.abs(i - activeFloatRef.current);
                    if (dist <= 0.45) {
                      onSelectVerb(verb, fam);
                    } else {
                      scrollToVerbIndex(i);
                    }
                  }}
                  aria-label={`${numLabel} ${t(verb.verb, lang)} — ${t(verb.questions[0], lang)}`}
                  style={{
                    transformOrigin: isRtl ? 'right center' : 'left center',
                    visibility: i <= 3 ? 'visible' : 'hidden',
                    opacity: i === 0 ? 1 : 0,
                  }}
                  className="group absolute top-1/2 inset-x-0 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-6 lg:gap-7 text-start cursor-pointer will-change-[transform,opacity,filter] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white"
                >
                  <div className="flex items-start gap-2.5 sm:gap-3.5 shrink-0">
                    <span className="font-mono-tabular text-[12px] sm:text-[12.5px] font-normal text-white/55 tabular-nums pt-1.5 sm:pt-3.5 lg:pt-5 shrink-0">
                      {numLabel}
                    </span>
                    <span
                      className={`font-display font-normal text-[#FFFFFF] whitespace-nowrap transition-opacity duration-200 ${
                        isRtl
                          ? 'text-[clamp(2.45rem,5.6vw,4.7rem)] leading-[1.14]'
                          : 'text-[clamp(2.7rem,6vw,5.4rem)] leading-[1.02] tracking-[-0.024em]'
                      }`}
                    >
                      {t(verb.verb, lang)}
                    </span>
                  </div>

                  <div className="sm:max-w-[21rem] lg:max-w-[23rem] ps-7 sm:ps-0 sm:pt-4 lg:pt-6">
                    <p className="text-[13px] sm:text-[14.5px] lg:text-[15px] font-normal text-white/80 leading-[1.48] tracking-[-0.008em] rtl:tracking-normal text-pretty">
                      {t(verb.questions[0], lang)}
                    </p>
                    {isFocused && (
                      <span className="inline-block mt-2 text-[12px] font-normal text-white/62 underline underline-offset-[5px] decoration-white/30 group-hover:text-white group-hover:decoration-white transition-colors">
                        {OPEN_HINT[lang]}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});
