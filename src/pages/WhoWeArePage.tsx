import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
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
import { scrollToElement } from '../lib/smoothScroll';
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

function tokenizeLine(text: string, isRtl: boolean): string[] {
  if (isRtl) {
    return text.split(/(\s+)/).filter((part) => part.length > 0);
  }
  return Array.from(text);
}

/**
 * Who We Are (`/qui-sommes-nous`)
 *
 * Pure typography & full-bleed cinema matching the Method page's font, scale,
 * centering, and spacing — zero eyebrows, zero subtitles, zero separating lines:
 * - Pure-black centered live-typing opening title (`Nous sommes Atrium`) that
 *   auto-scrolls smoothly into the film reel once complete (cancels if user scrolls).
 * - Continuous 9-frame full-bleed documentary reel dissolving into pure white.
 * - Hairline-free Capabilities index on pure white with rack-focus column hover.
 * - Bold terracotta anchor cutting cleanly into the 4-frame full-bleed promises
 *   reel (pure darkroom photography, balanced 2–3 line scale, zero orange wash),
 *   dissolving seamlessly into the terracotta closing CTA.
 */
export function WhoWeArePage({ lang, onNavigate }: WhoWeArePageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const [hoveredColIdx, setHoveredColIdx] = useState<number | null>(null);
  const [heroTypedCount, setHeroTypedCount] = useState(prefersReduced ? 9999 : 0);
  const hasAutoScrolledRef = useRef(false);

  const heroLine0 = ABOUT_COPY.heroLines[lang][0];
  const heroLine1 = ABOUT_COPY.heroLines[lang][1];
  const heroTokens = useMemo(() => {
    const a = tokenizeLine(heroLine0, isRtl).map((tok) => ({ tok, line: 0 as const }));
    const b = tokenizeLine(heroLine1, isRtl).map((tok) => ({ tok, line: 1 as const }));
    return { a, b, total: a.length + b.length };
  }, [heroLine0, heroLine1, isRtl]);

  useEffect(() => {
    hasAutoScrolledRef.current = false;
    if (prefersReduced) {
      setHeroTypedCount(heroTokens.total);
      return;
    }

    const cancelAutoScroll = () => {
      hasAutoScrolledRef.current = true;
    };
    window.addEventListener('wheel', cancelAutoScroll, { passive: true, once: true });
    window.addEventListener('touchstart', cancelAutoScroll, { passive: true, once: true });

    setHeroTypedCount(0);
    let current = 0;
    let scrollTimer: number | null = null;
    let stepTimer: number | null = null;
    const baseStepMs = isRtl ? 210 : 58;

    const tick = () => {
      current += 1;
      setHeroTypedCount(current);
      if (current >= heroTokens.total) {
        scrollTimer = window.setTimeout(() => {
          if (hasAutoScrolledRef.current || window.scrollY > 90) return;
          const nextSection = document.getElementById('story-reel');
          if (nextSection) {
            hasAutoScrolledRef.current = true;
            scrollToElement(nextSection, { offset: 0 });
          }
        }, 820);
        return;
      }
      // Natural cinema breath between "Nous sommes" and "Atrium"
      const delay = current === heroTokens.a.length ? 300 : baseStepMs;
      stepTimer = window.setTimeout(tick, delay);
    };

    const startDelay = window.setTimeout(tick, 340);

    return () => {
      window.removeEventListener('wheel', cancelAutoScroll);
      window.removeEventListener('touchstart', cancelAutoScroll);
      window.clearTimeout(startDelay);
      if (stepTimer !== null) window.clearTimeout(stepTimer);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
    };
  }, [heroTokens.total, isRtl, prefersReduced]);

  const anchorRef = useRef<HTMLElement>(null);
  const { scrollYProgress: anchorProgress } = useScroll({
    target: anchorRef,
    offset: ['start end', 'end start'],
  });
  const anchorLineOneX = useTransform(anchorProgress, [0, 1], isRtl ? [22, -16] : [-22, 16]);
  const anchorLineTwoX = useTransform(anchorProgress, [0, 1], isRtl ? [-22, 16] : [22, -16]);

  const heroTypingDone = heroTypedCount >= heroTokens.total;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#000000] text-[#FFFFFF]">
      {/* ════════════════════════════════════════════════════════════════
          OPENING TITLE — PURE BLACK (#000000), CENTERED, NO IMAGE
          Types itself live, then smoothly scrolls straight into the film reel
      ════════════════════════════════════════════════════════════════ */}
      <section
        data-zone-tone="dark"
        className="relative z-0 min-h-[100svh] bg-[#000000] text-[#FFFFFF] flex items-center justify-center text-center px-6 sm:px-10 lg:px-14"
      >
        <h1 className="font-display font-normal text-center text-balance max-w-5xl">
          <span className="sr-only">
            {heroLine0} {heroLine1}
          </span>
          <span
            aria-hidden="true"
            className={`block text-[#FFFFFF] ${
              isRtl
                ? 'text-[clamp(2.8rem,7.2vw,6.2rem)] leading-[1.14]'
                : 'text-[clamp(3.1rem,7.8vw,6.8rem)] leading-[0.98] tracking-[-0.03em]'
            }`}
          >
            {heroTokens.a.map((item, idx) => {
              const revealed = idx < heroTypedCount;
              const isCaret =
                !heroTypingDone &&
                idx === heroTypedCount - 1 &&
                heroTypedCount <= heroTokens.a.length;
              return (
                <span
                  key={idx}
                  data-caret={isCaret ? 'true' : undefined}
                  style={{ opacity: revealed ? 1 : 0 }}
                  className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.1em] data-[caret=true]:after:bottom-[0.06em] data-[caret=true]:after:end-[-5px] data-[caret=true]:after:w-[3px] data-[caret=true]:after:bg-[#B8471E]"
                >
                  {item.tok}
                </span>
              );
            })}
          </span>
          <span
            aria-hidden="true"
            className={`block text-[#B8471E] ${
              isRtl
                ? 'text-[clamp(3rem,8vw,6.8rem)] leading-[1.12]'
                : 'text-[clamp(3.4rem,8.4vw,7.4rem)] leading-[0.96] tracking-[-0.032em]'
            }`}
          >
            {heroTokens.b.map((item, idx) => {
              const globalIdx = heroTokens.a.length + idx;
              const revealed = globalIdx < heroTypedCount;
              const isCaret =
                !heroTypingDone &&
                globalIdx === heroTypedCount - 1 &&
                heroTypedCount > heroTokens.a.length;
              return (
                <span
                  key={idx}
                  data-caret={isCaret ? 'true' : undefined}
                  style={{ opacity: revealed ? 1 : 0 }}
                  className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.1em] data-[caret=true]:after:bottom-[0.06em] data-[caret=true]:after:end-[-5px] data-[caret=true]:after:w-[3px] data-[caret=true]:after:bg-[#FFFFFF]"
                >
                  {item.tok}
                </span>
              );
            })}
          </span>
        </h1>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          CONTINUOUS 9-FRAME FULL-BLEED LIVE-TYPING DOCUMENTARY REEL
          Dissolves cleanly into pure white (#FFFFFF) Our Capabilities
      ════════════════════════════════════════════════════════════════ */}
      <AboutFilmReel
        frames={ABOUT_FILM_FRAMES}
        lang={lang}
        sectionId="story-reel"
        dissolveTo="#FFFFFF"
      />

      {/* ════════════════════════════════════════════════════════════════
          OUR CAPABILITIES — PURE WHITE (#FFFFFF), ZERO LINES, ZERO EYEBROWS
      ════════════════════════════════════════════════════════════════ */}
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
                      const packageId =
                        col.id === 'strategy'
                          ? 'restructure'
                          : 'diagnostic';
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

      {/* ════════════════════════════════════════════════════════════════
          TERRACOTTA ANCHOR (#B8471E) — BOLD, PURE, ZERO SUBTITLE
      ════════════════════════════════════════════════════════════════ */}
      <section
        ref={anchorRef}
        data-zone-tone="dark"
        className="relative z-0 bg-[#B8471E] text-[#FFFFFF] py-28 sm:py-36 lg:py-44 px-6 sm:px-10 lg:px-14 overflow-hidden flex items-center justify-center text-center"
      >
        <h2 className="font-display font-normal text-center text-[#FFFFFF] text-balance max-w-5xl">
          <motion.span
            style={prefersReduced ? undefined : { x: anchorLineOneX }}
            className={`block will-change-transform ${
              isRtl
                ? 'text-[clamp(2.4rem,6.4vw,5.4rem)] leading-[1.12]'
                : 'text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.98] tracking-[-0.028em]'
            }`}
          >
            {ABOUT_COPY.anchorLines[lang][0]}
          </motion.span>
          <motion.span
            style={prefersReduced ? undefined : { x: anchorLineTwoX }}
            className={`block text-[#FFFFFF]/90 will-change-transform ${
              isRtl
                ? 'text-[clamp(2.4rem,6.4vw,5.4rem)] leading-[1.12]'
                : 'text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.98] tracking-[-0.028em]'
            }`}
          >
            {ABOUT_COPY.anchorLines[lang][1]}
          </motion.span>
        </h2>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4-FRAME FULL-BLEED PROMISES REEL (PURE BLACK, ZERO ORANGE WASH,
          ZERO FLOATING TABS, DISSOLVES CLEANLY INTO TERRACOTTA CTA)
      ════════════════════════════════════════════════════════════════ */}
      <AboutFilmReel
        frames={ABOUT_PROMISE_FRAMES}
        lang={lang}
        sectionId="promises-reel"
        dissolveTo="#B8471E"
      />

      {/* Quiet Centered Closing CTA — Terracotta continuity, zero dividing lines */}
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

          <div className="flex items-center justify-center">
            <AtriumButton
              variant="primary"
              onDark
              size="lg"
              isRtl={isRtl}
              onClick={() => onNavigate('contact', 'about_closing_cta')}
            >
              {t(ABOUT_COPY.closingPrimary, lang)}
            </AtriumButton>
          </div>
        </div>
      </section>
    </div>
  );
}
