import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { AboutFilmReel } from '../components/AboutFilmReel';
import { AtriumButton } from '../components/InteractiveButton';
import { ScopePrefillPayload } from '../components/ScopeCheck';
import {
  ABOUT_COPY,
  ABOUT_FILM_FRAMES,
  ABOUT_PROMISE_FRAMES,
  CAPABILITY_COLUMNS,
} from '../data/aboutContent';
import { t } from '../data/content';
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
  scrollToElement,
  scrollToYInstant,
} from '../lib/smoothScroll';
import { Language, PageRoute } from '../types';

interface WhoWeArePageProps {
  lang: Language;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;
const FILM_SEEN_KEY = 'atrium_about_film_seen';

function getInitialUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('skip') === '1') return true;
    return window.sessionStorage.getItem(FILM_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Who We Are (`/qui-sommes-nous`)
 *
 * Zero-scroll atmospheric screening-room film followed by a clean daylight unlock:
 * - While playing: viewport is locked to 100dvh with Lenis paused. Plays the 11-scene cut:
 *   Cold Open -> Pressure & Turn -> Terracotta Pivot -> Inside the Room.
 * - Reduced-motion visitors start on Scene 01 with static camera/grain, instant text,
 *   cross-fade only, and Skip focused first.
 * - On finish (or Skip): unlocks scrolling immediately, stores session state so
 *   returning visitors aren't trapped, and reveals a calm `Scroll` cue into
 *   Our Capabilities (#FFFFFF) -> Closing CTA (#B8471E) -> Footer.
 */
export function WhoWeArePage({ lang, onNavigate }: WhoWeArePageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const [hoveredColIdx, setHoveredColIdx] = useState<number | null>(null);
  const [filmUnlocked, setFilmUnlocked] = useState<boolean>(() => getInitialUnlocked());
  const initialUnlockedRef = useRef<boolean>(filmUnlocked);

  const lockScroll = useCallback(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    pauseSmoothScroll(0);
  }, []);

  const unlockScroll = useCallback(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    resumeSmoothScroll();
  }, []);

  useEffect(() => {
    if (filmUnlocked) {
      unlockScroll();
    } else {
      lockScroll();
    }
    return () => {
      unlockScroll();
    };
  }, [filmUnlocked, lockScroll, unlockScroll]);

  const handleFilmComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(FILM_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setFilmUnlocked(true);
    unlockScroll();
  }, [unlockScroll]);

  const handleReplayStart = useCallback(() => {
    scrollToYInstant(0);
    setFilmUnlocked(false);
    lockScroll();
  }, [lockScroll]);

  const handleScrollToCapabilities = useCallback(() => {
    if (!filmUnlocked) {
      handleFilmComplete();
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById('capabilities');
      if (target) {
        scrollToElement(target, { offset: 0 });
      }
    });
  }, [filmUnlocked, handleFilmComplete]);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#000000] text-[#FFFFFF]">
      {/* Locked Zero-Scroll Cinema Screening Room */}
      <AboutFilmReel
        manifestoFrames={ABOUT_FILM_FRAMES}
        promiseFrames={ABOUT_PROMISE_FRAMES}
        lang={lang}
        initialUnlocked={initialUnlockedRef.current}
        onFilmComplete={handleFilmComplete}
        onScrollToCapabilities={handleScrollToCapabilities}
        onReplayStart={handleReplayStart}
      />

      {/* Daylight Capabilities Index — unlocked outside the film */}
      <section
        id="capabilities"
        data-zone-tone="light"
        className="relative z-0 bg-[#FFFFFF] text-[#0D0D0D] py-24 sm:py-32 lg:py-40 px-6 sm:px-10 lg:px-14"
      >
        <div className="w-full max-w-[1600px] mx-auto">
          <motion.h2
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.72, ease: EDITORIAL_EASE }}
            className={`font-display font-normal text-center text-[#0D0D0D] mb-16 sm:mb-24 text-balance ${
              isRtl
                ? 'text-[clamp(2.1rem,5vw,4.2rem)] leading-[1.18]'
                : 'text-[clamp(2.35rem,5.4vw,4.8rem)] leading-[1.02] tracking-[-0.024em]'
            }`}
          >
            {t(ABOUT_COPY.capabilitiesHeading, lang)}
          </motion.h2>

          <div
            onMouseLeave={() => setHoveredColIdx(null)}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-10 xl:gap-x-14 gap-y-16"
          >
            {CAPABILITY_COLUMNS.map((col, colIdx) => {
              const isDimmed = hoveredColIdx !== null && hoveredColIdx !== colIdx;
              const isFocused = hoveredColIdx === colIdx;
              return (
                <motion.div
                  key={col.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.62,
                    delay: prefersReduced ? 0 : colIdx * 0.07,
                    ease: EDITORIAL_EASE,
                  }}
                  onMouseEnter={() => setHoveredColIdx(colIdx)}
                  className={`transition-opacity duration-300 ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                >
                  <h3
                    className={`font-display font-normal mb-6 transition-colors duration-300 ${
                      isFocused ? 'text-[#B8471E]' : 'text-[#0D0D0D]'
                    } ${
                      isRtl
                        ? 'text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.2]'
                        : 'text-[clamp(1.55rem,2.3vw,2.05rem)] leading-[1.04] tracking-[-0.022em]'
                    }`}
                  >
                    {t(col.title, lang)}
                  </h3>

                  <ul className="space-y-2.5">
                    {col.items.map((item, idx) => {
                      const itemLabel = t(item, lang);
                      const colLabel = t(col.title, lang);
                      const packageId = col.id === 'strategy' ? 'restructure' : 'diagnostic';
                      const challengeSummary =
                        lang === 'fr'
                          ? `${itemLabel} (${colLabel}) — Je souhaite en discuter avec Atrium.`
                          : lang === 'ar'
                            ? `${itemLabel} (${colLabel}) — أرغب في مناقشة هذا الموضوع مع أتريوم.`
                            : `${itemLabel} (${colLabel}) — I would like to discuss this with Atrium.`;

                      return (
                        <li key={idx}>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate('profile', `capability_${col.id}_${idx}`, 'profile-inquiry', {
                                packageId,
                                topic: itemLabel,
                                category: colLabel,
                                challengeSummary,
                              })
                            }
                            className="group w-full text-start inline-flex items-center justify-between gap-2 py-0.5 text-[15px] font-normal leading-[1.42] text-[#0D0D0D]/80 transition-[padding,color] duration-200 hover:ps-1.5 hover:text-[#B8471E] focus-visible:outline-none focus-visible:text-[#B8471E] focus-visible:underline underline-offset-4 cursor-pointer"
                          >
                            <span>{itemLabel}</span>
                            <ArrowUpRight
                              aria-hidden="true"
                              className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 rtl:translate-x-1 rtl:-scale-x-100 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Centered Closing CTA — Terracotta finale */}
      <section
        data-zone-tone="dark"
        className="relative z-0 bg-[#B8471E] text-[#FFFFFF] py-28 sm:py-36 px-6 sm:px-10 lg:px-14"
      >
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center text-center gap-10">
          <h2
            className={`font-display font-normal text-[#FFFFFF] text-balance ${
              isRtl
                ? 'text-[clamp(2.1rem,5vw,4.2rem)] leading-[1.18]'
                : 'text-[clamp(2.35rem,5.4vw,4.8rem)] leading-[1.02] tracking-[-0.024em]'
            }`}
          >
            {t(ABOUT_COPY.closingLine, lang)}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <AtriumButton
              variant="primary"
              onDark
              size="lg"
              isRtl={isRtl}
              onClick={() => onNavigate('contact', 'about_closing_cta')}
            >
              {t(ABOUT_COPY.closingPrimary, lang)}
            </AtriumButton>
            <button
              type="button"
              onClick={() => onNavigate('scorecard', 'about_closing_scorecard')}
              className="px-6 py-3.5 text-[14px] font-medium text-white/85 hover:text-white transition-colors duration-200 underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {t(ABOUT_COPY.closingSecondary, lang)}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
