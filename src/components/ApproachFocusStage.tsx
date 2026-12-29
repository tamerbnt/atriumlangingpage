import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { NAV_COPY, t } from '../data/content';
import { scrollToElement } from '../lib/smoothScroll';
import { Language, LocalizedText, PageRoute } from '../types';
import { AtriumButton, AtriumTextButton } from './InteractiveButton';

interface ApproachBeat {
  id: string;
  eyebrow: LocalizedText;
  statement: LocalizedText;
  accent?: boolean;
}

const APPROACH_BEATS: ApproachBeat[] = [
  {
    id: 'report',
    eyebrow: {
      fr: '01 · Le rapport',
      ar: '01 · التقرير',
      en: '01 · The report',
    },
    statement: {
      fr: 'Un rapport ne voit jamais la caisse.',
      ar: 'التقرير لا يرى الصندوق أبداً.',
      en: 'A deck never sees the register.',
    },
  },
  {
    id: 'software',
    eyebrow: {
      fr: '02 · Le logiciel',
      ar: '02 · البرنامج',
      en: '02 · The software',
    },
    statement: {
      fr: 'Un logiciel ne change pas une habitude.',
      ar: 'البرنامج لا يغيّر العادات وحده.',
      en: 'Software never breaks a habit.',
    },
  },
  {
    id: 'floor',
    eyebrow: {
      fr: '03 · Le terrain',
      ar: '03 · الميدان',
      en: '03 · On the floor',
    },
    statement: {
      fr: 'On reste jusqu’à ce que ça tourne sans nous.',
      ar: 'نبقى حتى يدور العمل بدوننا.',
      en: 'We stay until it runs without us.',
    },
    accent: true,
  },
];

const TOTAL_BEATS = APPROACH_BEATS.length;

interface ApproachFocusStageProps {
  lang: Language;
  onNavigate?: (route: PageRoute, sourceLabel?: string, sectionId?: string) => void;
}

export function ApproachFocusStage({ lang, onNavigate }: ApproachFocusStageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 155,
    damping: 26,
    mass: 0.38,
  });

  const yOffsetStep = isMobile ? 96 : 132;

  const applyFocusLayout = useCallback(
    (progress: number) => {
      // Hold Beat 3 crisp around 0.72..0.86, then apply a calm blurred exit dissolve (0.86..1.0)
      const beatProgress = Math.min(1, progress / 0.78);
      const floatIdx = beatProgress * (TOTAL_BEATS - 1);
      const exitT = Math.max(0, Math.min(1, (progress - 0.85) / 0.15));
      const exitEase = exitT * exitT * (3 - 2 * exitT);

      for (let i = 0; i < TOTAL_BEATS; i++) {
        const el = beatRefs.current[i];
        if (!el) continue;
        const delta = i - floatIdx;
        const abs = Math.abs(delta);
        const isLast = i === TOTAL_BEATS - 1;

        const y = delta * yOffsetStep - (isLast ? exitEase * 24 : 0);
        const scale = Math.max(0.8, 1 - abs * 0.11) * (isLast ? 1 - exitEase * 0.045 : 1);
        const baseOpacity =
          abs < 0.16
            ? 1
            : abs < 0.85
              ? Math.max(0, 1 - (abs - 0.16) * 1.15)
              : Math.max(0, 0.21 - (abs - 0.85) * 0.24);
        const opacity = isLast ? baseOpacity * (1 - exitEase * 0.88) : baseOpacity;
        const baseBlurPx =
          abs < 0.14
            ? 0
            : Math.min(9.5, Math.pow(abs - 0.14, 1.12) * 5.2);
        const blurPx = isLast ? Math.max(baseBlurPx, exitEase * 16) : baseBlurPx;

        el.style.transform = `translate3d(0, calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx < 0.1 ? 'none' : `blur(${blurPx.toFixed(2)}px)`;
        el.style.pointerEvents = abs < 0.45 && (!isLast || exitT < 0.4) ? 'auto' : 'none';
        el.style.zIndex = String(Math.round((3 - abs) * 10));
      }
    },
    [yOffsetStep]
  );

  useMotionValueEvent(smoothProgress, 'change', (progress) => {
    if (prefersReduced) return;
    const clamped = Math.max(0, Math.min(1, progress));
    applyFocusLayout(clamped);
  });

  useEffect(() => {
    if (prefersReduced) return;
    const initial = Math.max(0, Math.min(1, smoothProgress.get()));
    applyFocusLayout(initial);
  }, [applyFocusLayout, prefersReduced, smoothProgress]);

  if (prefersReduced) {
    return (
      <section
        aria-label={lang === 'fr' ? 'Pourquoi cette approche' : lang === 'ar' ? 'لماذا هذه الطريقة' : 'Why this works'}
        data-zone-tone="dark"
        className="bg-[#000000] text-[#FFFFFF] py-24 sm:py-32 px-6 sm:px-10 lg:px-14"
      >
        <div className="max-w-4xl mx-auto space-y-20 text-center">
          {APPROACH_BEATS.map((beat) => (
            <div key={beat.id}>
              <div
                className={`text-[12px] font-medium ${
                  beat.accent ? 'text-white/85' : 'text-white/52'
                } ${isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.1em]'}`}
              >
                {t(beat.eyebrow, lang)}
              </div>
              <h2
                className={`mt-4 font-display font-normal text-balance text-[#FFFFFF] ${
                  isRtl
                    ? 'text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.18]'
                    : 'text-[clamp(2.2rem,5vw,4.4rem)] leading-[1.02] tracking-[-0.024em]'
                }`}
              >
                {t(beat.statement, lang)}
              </h2>
              {beat.accent && onNavigate && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    onDark
                    size="md"
                    onClick={() => onNavigate('contact', 'wwd_approach_cta')}
                  >
                    {t(NAV_COPY.primaryCta, lang)}
                  </AtriumButton>
                  <AtriumTextButton
                    isRtl={isRtl}
                    tone="light"
                    underlined
                    onClick={() => {
                      const el = document.getElementById('wwd-deliver');
                      if (el) scrollToElement(el, { offset: -72 });
                    }}
                  >
                    {lang === 'fr'
                      ? 'Voir nos livrables'
                      : lang === 'ar'
                        ? 'شاهد المخرجات'
                        : 'See deliverables'}
                  </AtriumTextButton>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label={lang === 'fr' ? 'Pourquoi cette approche' : lang === 'ar' ? 'لماذا هذه الطريقة' : 'Why this works'}
      data-zone-tone="dark"
      className="relative bg-[#000000] text-[#FFFFFF] h-[275svh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center px-6 sm:px-10 lg:px-14">
        <div className="relative w-full max-w-5xl h-full">
          {APPROACH_BEATS.map((beat, i) => (
            <div
              key={beat.id}
              ref={(el) => {
                beatRefs.current[i] = el;
              }}
              style={{
                opacity: i === 0 ? 1 : 0,
              }}
              className="absolute inset-x-0 top-1/2 flex flex-col items-center text-center will-change-[transform,opacity,filter]"
            >
              <span
                className={`text-[12px] font-medium ${
                  beat.accent ? 'text-white/85' : 'text-white/50'
                } ${isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.1em]'}`}
              >
                {t(beat.eyebrow, lang)}
              </span>

              <h2
                className={`mt-5 font-display font-normal text-balance max-w-4xl text-[#FFFFFF] ${
                  isRtl
                    ? 'text-[clamp(2.1rem,5vw,4.2rem)] leading-[1.18]'
                    : 'text-[clamp(2.35rem,5.4vw,4.8rem)] leading-[1.02] tracking-[-0.024em]'
                }`}
              >
                {t(beat.statement, lang)}
              </h2>

              {beat.accent && onNavigate && (
                <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    onDark
                    size="md"
                    onClick={() => onNavigate('contact', 'wwd_approach_cta')}
                  >
                    {t(NAV_COPY.primaryCta, lang)}
                  </AtriumButton>
                  <AtriumTextButton
                    isRtl={isRtl}
                    tone="light"
                    underlined
                    onClick={() => {
                      const el = document.getElementById('wwd-deliver');
                      if (el) scrollToElement(el, { offset: 0 });
                    }}
                  >
                    {lang === 'fr'
                      ? 'Voir nos livrables'
                      : lang === 'ar'
                        ? 'شاهد المخرجات'
                        : 'See deliverables'}
                  </AtriumTextButton>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
