import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { AboutFilmFrame, FilmRevealMode } from '../data/aboutContent';
import { t } from '../data/content';
import { Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface AboutFilmReelProps {
  frames: AboutFilmFrame[];
  lang: Language;
  sectionId?: string;
  dissolveTo?: string;
}

function getApertureClip(mode: FilmRevealMode, reveal: number, isRtl: boolean): string {
  const clamped = Math.max(0, Math.min(1, reveal));
  const e = 1 - Math.pow(1 - clamped, 3);

  switch (mode) {
    case 'slit': {
      const y = (1 - e) * 48;
      return `inset(${y.toFixed(2)}% 0% ${y.toFixed(2)}% 0%)`;
    }
    case 'iris': {
      const r = e * 82;
      return `circle(${r.toFixed(2)}% at 50% 50%)`;
    }
    case 'curtain': {
      const edge = (1 - e) * 100;
      return isRtl
        ? `inset(0% 0% 0% ${edge.toFixed(2)}%)`
        : `inset(0% ${edge.toFixed(2)}% 0% 0%)`;
    }
    case 'wide': {
      const y = (1 - e) * 12;
      const x = (1 - e) * 8;
      return `inset(${y.toFixed(2)}% ${x.toFixed(2)}% ${y.toFixed(2)}% ${x.toFixed(2)}%)`;
    }
  }
}

function tokenizeForTyping(text: string, isRtl: boolean): string[] {
  if (isRtl) {
    return text.split(/(\s+)/).filter((part) => part.length > 0);
  }
  return Array.from(text);
}

const FILM_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

/**
 * Full-bleed centered documentary film reel matching the Method page's
 * typography, monumental scale, centering, and spacing (`ApproachFocusStage`).
 *
 * - Pure photography + pure centered typography (zero eyebrows, zero subtitles,
 *   zero dividing lines, zero scroll indicator).
 * - Each photo fills 100% of the viewport edge-to-edge, fades/dims as you scroll,
 *   and types the centered statement live directly over the darkened frame.
 */
export function AboutFilmReel({
  frames,
  lang,
  sectionId = 'story-reel',
  dissolveTo = '#FFFFFF',
}: AboutFilmReelProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const runwayRef = useRef<HTMLElement>(null);

  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imgClipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imgInnerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imgVeilRefs = useRef<Array<HTMLDivElement | null>>([]);
  const textWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tokenRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const dissolveRef = useRef<HTMLDivElement | null>(null);

  const count = frames.length;
  const runwayHeightSvhs = count * 112 + 54;

  const tokenized = useMemo(
    () => frames.map((f) => tokenizeForTyping(t(f.statement, lang), isRtl)),
    [frames, isRtl, lang]
  );

  useEffect(() => {
    tokenRefs.current = frames.map((_, idx) =>
      (tokenRefs.current[idx] ?? []).slice(0, tokenized[idx]?.length ?? 0)
    );
  }, [frames, tokenized]);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 145,
    damping: 26,
    mass: 0.34,
  });

  const applyFilmState = useCallback(
    (progress: number) => {
      const beatZone = 0.92;
      const bp = Math.max(0, Math.min(1, progress / beatZone));
      const floatBeat = bp * count;

      if (dissolveRef.current) {
        const exitT = Math.max(0, Math.min(1, (progress - beatZone) / (1 - beatZone)));
        const eased = exitT * exitT * (3 - 2 * exitT);
        dissolveRef.current.style.opacity = eased.toFixed(3);
      }

      for (let i = 0; i < count; i++) {
        const layerEl = layerRefs.current[i];
        const clipEl = imgClipRefs.current[i];
        const innerEl = imgInnerRefs.current[i];
        const veilEl = imgVeilRefs.current[i];
        const textWrap = textWrapRefs.current[i];
        const spans = tokenRefs.current[i] ?? [];
        if (!layerEl || !clipEl || !innerEl || !veilEl || !textWrap) continue;

        const localT = floatBeat - i;
        const isVisible = localT > -0.25 && localT < 1.25;

        layerEl.style.visibility = isVisible ? 'visible' : 'hidden';
        layerEl.style.zIndex = localT >= 0 && localT <= 1 ? '20' : localT < 0 ? '15' : '10';
        layerEl.style.pointerEvents = localT >= 0.05 && localT <= 0.95 ? 'auto' : 'none';

        if (!isVisible) continue;

        const frame = frames[i];

        const openT =
          i === 0
            ? Math.max(0, Math.min(1, (localT + 0.12) / 0.24))
            : Math.max(0, Math.min(1, (localT + 0.14) / 0.3));
        clipEl.style.clipPath = getApertureClip(frame.reveal, openT, isRtl);

        const fadeT = Math.max(0, Math.min(1, (localT - 0.18) / 0.36));
        const fadeEase = fadeT * fadeT * (3 - 2 * fadeT);
        const exitDim = localT > 0.86 ? Math.max(0, Math.min(1, (localT - 0.86) / 0.2)) : 0;

        const driftX = (isRtl ? -1 : 1) * frame.driftDir * localT * 1.4;
        const imgScale = 1.02 + Math.max(0, localT) * 0.085;
        const imgBlur = fadeEase * 3.2 + exitDim * 5.0;

        innerEl.style.transform = `translate3d(${driftX.toFixed(2)}%, 0, 0) scale(${imgScale.toFixed(4)})`;
        innerEl.style.filter = imgBlur > 0.15 ? `blur(${imgBlur.toFixed(2)}px)` : 'none';

        const veilOpacity = 0.14 + fadeEase * 0.56 + exitDim * 0.26;
        veilEl.style.opacity = Math.min(0.95, veilOpacity).toFixed(3);

        const textExit = localT > 0.84 ? Math.max(0, Math.min(1, (localT - 0.84) / 0.16)) : 0;
        const textOpacity = Math.max(0, 1 - textExit);
        const textDriftY = (0.5 - Math.max(0, Math.min(1, localT))) * 16 - textExit * 22;
        textWrap.style.opacity = textOpacity.toFixed(3);
        textWrap.style.transform = `translate3d(0, ${textDriftY.toFixed(1)}px, 0)`;

        // Live scroll-driven typing after a brief pure-photo breath
        const typeStart = 0.2;
        const typeEnd = 0.7;
        const typeT = Math.max(0, Math.min(1, (localT - typeStart) / (typeEnd - typeStart)));
        const totalTokens = spans.length;
        const exactFloat = typeT * totalTokens;
        const revealedCount = Math.floor(exactFloat);
        const caretVisible = typeT > 0.005 && typeT < 0.995;

        for (let k = 0; k < totalTokens; k++) {
          const sp = spans[k];
          if (!sp) continue;

          if (k < revealedCount) {
            sp.style.opacity = '1';
          } else if (k === revealedCount && typeT > 0 && typeT < 1) {
            const partial = exactFloat - revealedCount;
            sp.style.opacity = Math.min(1, 0.25 + partial * 0.75).toFixed(2);
          } else {
            sp.style.opacity = '0';
          }

          const isCaretTarget =
            caretVisible && k === Math.min(totalTokens - 1, Math.max(0, revealedCount - 1));
          if (isCaretTarget) {
            sp.setAttribute('data-caret', 'true');
          } else if (sp.hasAttribute('data-caret')) {
            sp.removeAttribute('data-caret');
          }
        }
      }
    },
    [count, frames, isRtl]
  );

  useEffect(() => {
    if (prefersReduced) return;
    applyFilmState(smoothProgress.get());
  }, [applyFilmState, prefersReduced, smoothProgress]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (prefersReduced) return;
    applyFilmState(latest);
  });

  if (prefersReduced) {
    return (
      <section
        id={sectionId}
        data-zone-tone="dark"
        className="relative z-0 bg-[#000000] text-[#FFFFFF]"
      >
        {frames.map((frame) => (
          <article
            key={frame.id}
            className="relative min-h-[100svh] w-full flex items-center justify-center overflow-hidden px-6 sm:px-10 lg:px-14"
          >
            <ResilientImage
              src={frame.image}
              alt={t(frame.imageAlt, lang)}
              style={{ objectPosition: frame.objectPosition }}
              className="absolute inset-0 w-full h-full object-cover"
              fallbackTitle="Atrium"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-black/62" />
            <p
              className={`relative z-10 font-display font-normal text-center text-balance text-[#FFFFFF] ${
                frame.isLong
                  ? isRtl
                    ? 'max-w-4xl text-[clamp(1.6rem,3.4vw,2.9rem)] leading-[1.32]'
                    : 'max-w-4xl text-[clamp(1.65rem,3.5vw,3.1rem)] leading-[1.1] tracking-[-0.022em]'
                  : isRtl
                    ? 'max-w-5xl text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.18]'
                    : 'max-w-5xl text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.03] tracking-[-0.024em]'
              }`}
            >
              {t(frame.statement, lang)}
            </p>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      id={sectionId}
      data-zone-tone="dark"
      style={{ height: `${runwayHeightSvhs}svh` }}
      className="relative z-0 isolate bg-[#000000] text-[#FFFFFF]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#000000]">
        {frames.map((frame, i) => {
          const tokens = tokenized[i] ?? [];
          return (
            <div
              key={frame.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              style={{
                visibility: i === 0 ? 'visible' : 'hidden',
                zIndex: i === 0 ? 20 : 10,
              }}
              className="absolute inset-0 w-full h-full overflow-hidden"
            >
              {/* FULL-BLEED EDGE-TO-EDGE PHOTOGRAPH */}
              <div
                ref={(el) => {
                  imgClipRefs.current[i] = el;
                }}
                style={{
                  clipPath:
                    i === 0
                      ? 'inset(48% 0% 48% 0%)'
                      : getApertureClip(frame.reveal, 0, isRtl),
                }}
                className="absolute inset-0 w-full h-full will-change-[clip-path]"
              >
                <div
                  ref={(el) => {
                    imgInnerRefs.current[i] = el;
                  }}
                  className="w-full h-full will-change-[transform,filter]"
                >
                  <ResilientImage
                    src={frame.image}
                    alt={t(frame.imageAlt, lang)}
                    priority={i < 2}
                    style={{ objectPosition: frame.objectPosition }}
                    className="w-full h-full object-cover"
                    fallbackTitle="Atrium"
                  />
                </div>
              </div>

              {/* Dynamic darkroom fade veil */}
              <div
                ref={(el) => {
                  imgVeilRefs.current[i] = el;
                }}
                aria-hidden="true"
                style={{ opacity: i === 0 ? 0.2 : 0.6 }}
                className="pointer-events-none absolute inset-0 bg-[#000000] will-change-[opacity]"
              />

              {/* Centered monumental typography matching Method page */}
              <div
                ref={(el) => {
                  textWrapRefs.current[i] = el;
                }}
                className="relative z-10 w-full h-full flex items-center justify-center text-center px-6 sm:px-10 lg:px-14 will-change-[transform,opacity]"
              >
                <p
                  className={`font-display font-normal text-center text-balance text-[#FFFFFF] ${
                    frame.isLong
                      ? isRtl
                        ? 'max-w-4xl text-[clamp(1.6rem,3.4vw,2.9rem)] leading-[1.32]'
                        : 'max-w-4xl text-[clamp(1.65rem,3.5vw,3.1rem)] leading-[1.1] tracking-[-0.022em]'
                      : isRtl
                        ? 'max-w-5xl text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.18]'
                        : 'max-w-5xl text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.03] tracking-[-0.024em]'
                  }`}
                >
                  <span className="sr-only">{t(frame.statement, lang)}</span>
                  {tokens.map((tok, k) => (
                    <span
                      key={k}
                      aria-hidden="true"
                      ref={(el) => {
                        if (!tokenRefs.current[i]) tokenRefs.current[i] = [];
                        tokenRefs.current[i][k] = el;
                      }}
                      style={{ opacity: 0 }}
                      className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.1em] data-[caret=true]:after:bottom-[0.06em] data-[caret=true]:after:end-[-4px] data-[caret=true]:after:w-[2.5px] data-[caret=true]:after:bg-[#B8471E]"
                    >
                      {tok}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          );
        })}

        {/* Subtle top scrim guaranteeing crisp white header brand logo over every flash highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 z-30"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0) 100%)',
          }}
        />

        {/* Ambient 35mm film grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.04] mix-blend-screen"
          style={{ backgroundImage: FILM_GRAIN_BG }}
        />

        {/* Smooth dissolve curtain bridging cleanly into the next section color */}
        <div
          ref={dissolveRef}
          aria-hidden="true"
          style={{ opacity: 0, backgroundColor: dissolveTo }}
          className="pointer-events-none absolute inset-0 z-40 will-change-[opacity]"
        />
      </div>
    </section>
  );
}
