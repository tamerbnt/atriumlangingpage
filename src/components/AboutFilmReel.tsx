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

function getTokenPauseWeight(token: string, isRtl: boolean): number {
  const trimmed = token.trim();
  if (!trimmed) return isRtl ? 0.45 : 0.6;
  const lastChar = trimmed[trimmed.length - 1] ?? '';
  if (lastChar === '.' || lastChar === '!' || lastChar === '?' || lastChar === '؟' || lastChar === '—') {
    return isRtl ? 3.2 : 6.4;
  }
  if (lastChar === ':' || lastChar === ';' || lastChar === '؛') {
    return isRtl ? 2.5 : 4.8;
  }
  if (lastChar === ',' || lastChar === '،') {
    return isRtl ? 1.9 : 3.5;
  }
  return isRtl ? 1.3 : 1.0;
}

const FILM_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

interface TokenMeta {
  token: string;
  startAt: number;
}

/**
 * Full-bleed centered whisper cinema reel.
 *
 * - All copy sits cleanly centered in the middle of the photograph (zero far-left/right splits).
 * - Smoothly dims the entire frame with a uniform black veil as typing starts, keeping
 *   photographs vivid on entry and crisp white copy legible with zero spots or bars.
 * - Live punctuation-weighted scroll typing with variable beat pacing, L-cut exits,
 *   subtle warm splice flash, and exposure-bloom dissolve into the next band.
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
  const scrimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const exitScrimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const flashRefs = useRef<Array<HTMLDivElement | null>>([]);
  const textWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tokenRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const dissolveRef = useRef<HTMLDivElement | null>(null);

  const beatData = useMemo(() => {
    const entries = frames.map((f) => {
      const fullText = t(f.statement, lang);
      const isMicro = Boolean(f.midlineParts);
      const tokens = tokenizeForTyping(fullText, isRtl);

      const weights = tokens.map((tok) => getTokenPauseWeight(tok, isRtl));
      const totalWeight = Math.max(1, weights.reduce((sum, w) => sum + w, 0));
      let running = 0;
      const flatTokens: TokenMeta[] = tokens.map((token, idx) => {
        const startAt = running / totalWeight;
        running += weights[idx];
        return { token, startAt };
      });

      const words = fullText.trim().split(/\s+/).filter(Boolean).length;
      const svh = Math.round(Math.max(82, Math.min(138, 70 + words * 2.8)));
      return { fullText, isMicro, flatTokens, svh };
    });

    const totalBeatsSvh = entries.reduce((sum, e) => sum + e.svh, 0);
    const tailSvh = 56;
    const totalRunwaySvh = totalBeatsSvh + tailSvh;
    const beatZone = totalBeatsSvh / totalRunwaySvh;

    let accP = 0;
    const ranges = entries.map((e) => {
      const start = accP;
      const span = (e.svh / totalBeatsSvh) * beatZone;
      accP += span;
      return { start, end: accP, span };
    });

    return { entries, ranges, beatZone, totalRunwaySvh };
  }, [frames, isRtl, lang]);

  useEffect(() => {
    tokenRefs.current = frames.map((_, idx) =>
      (tokenRefs.current[idx] ?? []).slice(0, beatData.entries[idx]?.flatTokens.length ?? 0)
    );
  }, [frames, beatData.entries]);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.32,
  });

  const applyFilmState = useCallback(
    (progress: number) => {
      const { entries, ranges, beatZone } = beatData;
      const count = frames.length;

      if (dissolveRef.current) {
        const exitT = Math.max(0, Math.min(1, (progress - beatZone) / (1 - beatZone)));
        const eased = exitT * exitT * (3 - 2 * exitT);
        dissolveRef.current.style.opacity = eased.toFixed(3);
        dissolveRef.current.style.transform = `scale(${(1.03 - eased * 0.03).toFixed(4)})`;
      }

      for (let i = 0; i < count; i++) {
        const layerEl = layerRefs.current[i];
        const clipEl = imgClipRefs.current[i];
        const innerEl = imgInnerRefs.current[i];
        const scrimEl = scrimRefs.current[i];
        const exitScrimEl = exitScrimRefs.current[i];
        const flashEl = flashRefs.current[i];
        const textWrap = textWrapRefs.current[i];
        const spans = tokenRefs.current[i] ?? [];
        const range = ranges[i];
        const entry = entries[i];
        if (!layerEl || !clipEl || !innerEl || !scrimEl || !exitScrimEl || !textWrap || !range || !entry) {
          continue;
        }

        const localT = (progress - range.start) / Math.max(0.0001, range.span);
        const isVisible = localT > -0.22 && localT < 1.24;

        layerEl.style.visibility = isVisible ? 'visible' : 'hidden';
        layerEl.style.zIndex = localT >= 0 && localT <= 1 ? '20' : localT < 0 ? '15' : '10';
        layerEl.style.pointerEvents = localT >= 0.05 && localT <= 0.95 ? 'auto' : 'none';

        if (!isVisible) continue;

        const frame = frames[i];

        const openT =
          i === 0
            ? Math.max(0, Math.min(1, (localT + 0.14) / 0.24))
            : Math.max(0, Math.min(1, (localT + 0.12) / 0.26));
        clipEl.style.clipPath = getApertureClip(frame.reveal, openT, isRtl);

        if (flashEl) {
          const flashDist = Math.abs(localT - 0.01);
          const flashOpacity = i === 0 ? 0 : Math.max(0, 1 - flashDist / 0.08) * 0.085;
          flashEl.style.opacity = flashOpacity.toFixed(3);
        }

        // Photo stays vivid and razor sharp during reading; dims softly only on L-cut exit
        const lCutDim = localT > 0.82 ? Math.max(0, Math.min(1, (localT - 0.82) / 0.2)) : 0;
        const driftX = (isRtl ? -1 : 1) * frame.driftDir * localT * 1.25;
        const imgScale = 1.015 + Math.max(0, localT) * 0.068;
        const imgBlur = lCutDim * 4.0;

        innerEl.style.transform = `translate3d(${driftX.toFixed(2)}%, 0, 0) scale(${imgScale.toFixed(4)})`;
        innerEl.style.filter = imgBlur > 0.15 ? `blur(${imgBlur.toFixed(2)}px)` : 'none';

        // Even full-screen dark veil fades in as text starts typing
        const scrimT = Math.max(0, Math.min(1, (localT - 0.12) / 0.22));
        scrimEl.style.opacity = (scrimT * 0.62).toFixed(3);
        exitScrimEl.style.opacity = (lCutDim * 0.72).toFixed(3);

        const textExit = localT > 0.84 ? Math.max(0, Math.min(1, (localT - 0.84) / 0.15)) : 0;
        textWrap.style.opacity = Math.max(0, 1 - textExit).toFixed(3);
        textWrap.style.transform = `translate3d(0, ${(-textExit * 14).toFixed(1)}px, 0)`;

        const typeStart = 0.16;
        const typeEnd = 0.66;
        const typeT = Math.max(0, Math.min(1, (localT - typeStart) / (typeEnd - typeStart)));
        const softWindow = isRtl ? 0.08 : 0.045;
        let lastVisibleIdx = -1;

        for (let k = 0; k < spans.length; k++) {
          const sp = spans[k];
          if (!sp) continue;
          const startAt = entry.flatTokens[k]?.startAt ?? 0;

          if (typeT <= startAt) {
            sp.style.opacity = '0';
          } else {
            lastVisibleIdx = k;
            const localP = Math.min(1, (typeT - startAt) / softWindow);
            const easedTok = 1 - Math.pow(1 - localP, 2);
            sp.style.opacity = easedTok.toFixed(2);
          }

          if (sp.hasAttribute('data-caret')) {
            sp.removeAttribute('data-caret');
          }
        }

        if (typeT > 0.008 && typeT < 0.992 && lastVisibleIdx >= 0) {
          spans[lastVisibleIdx]?.setAttribute('data-caret', 'true');
        }
      }
    },
    [beatData, frames, isRtl]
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
        {frames.map((frame, i) => {
          const entry = beatData.entries[i];
          const isMicro = Boolean(entry?.isMicro);
          return (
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
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#000000]/60"
              />
              <p
                className={`relative z-10 text-center text-balance text-[#FFFFFF] [text-shadow:0_1px_16px_rgba(0,0,0,0.92),0_0_2px_rgba(0,0,0,0.8)] ${
                  isMicro
                    ? isRtl
                      ? 'font-display max-w-[38ch] text-[17.5px] sm:text-[19.5px] font-medium leading-[1.6]'
                      : 'font-mono-tabular uppercase max-w-[56ch] text-[14px] sm:text-[15.5px] font-medium tracking-[0.13em] leading-[1.65]'
                    : isRtl
                      ? 'font-display font-normal max-w-[38ch] text-[clamp(1.28rem,2.1vw,1.65rem)] leading-[1.65]'
                      : 'font-display font-normal max-w-[46ch] text-[clamp(1.22rem,1.95vw,1.58rem)] leading-[1.5] tracking-[-0.01em]'
                }`}
              >
                {t(frame.statement, lang)}
              </p>
            </article>
          );
        })}
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      id={sectionId}
      data-zone-tone="dark"
      style={{ height: `${beatData.totalRunwaySvh}svh` }}
      className="relative z-0 isolate bg-[#000000] text-[#FFFFFF]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#000000]">
        {frames.map((frame, i) => {
          const entry = beatData.entries[i];
          const isMicro = Boolean(entry?.isMicro);
          const flatTokens = entry?.flatTokens ?? [];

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
              {/* Razor-sharp unobstructed full-bleed photograph */}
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

              {/* Uniform full-screen dark veil fading in smoothly as typing begins */}
              <div
                ref={(el) => {
                  scrimRefs.current[i] = el;
                }}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 bg-[#000000] will-change-[opacity]"
              />

              {/* Darkroom L-cut fade exclusively on the outgoing handoff */}
              <div
                ref={(el) => {
                  exitScrimRefs.current[i] = el;
                }}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 bg-[#000000] will-change-[opacity]"
              />

              {/* Subtle warm 35mm film splice flash */}
              <div
                ref={(el) => {
                  flashRefs.current[i] = el;
                }}
                aria-hidden="true"
                style={{
                  opacity: 0,
                  background:
                    'radial-gradient(ellipse 90% 80% at 50% 50%, rgba(184,71,30,0.5) 0%, rgba(184,71,30,0) 72%)',
                }}
                className="pointer-events-none absolute inset-0 mix-blend-screen will-change-[opacity]"
              />

              {/* Centered whisper typography sitting cleanly in the middle of the frame */}
              <div
                ref={(el) => {
                  textWrapRefs.current[i] = el;
                }}
                className="pointer-events-none relative z-10 w-full h-full flex items-center justify-center text-center px-6 sm:px-10 lg:px-14 will-change-[transform,opacity]"
              >
                <p
                  className={`text-center text-balance text-[#FFFFFF] [text-shadow:0_1px_16px_rgba(0,0,0,0.92),0_0_2px_rgba(0,0,0,0.82)] ${
                    isMicro
                      ? isRtl
                        ? 'font-display max-w-[38ch] text-[17.5px] sm:text-[19.5px] font-medium leading-[1.6]'
                        : 'font-mono-tabular uppercase max-w-[56ch] text-[14px] sm:text-[15.5px] font-medium tracking-[0.13em] leading-[1.65]'
                      : isRtl
                        ? 'font-display font-normal max-w-[38ch] text-[clamp(1.28rem,2.1vw,1.65rem)] leading-[1.65]'
                        : 'font-display font-normal max-w-[46ch] text-[clamp(1.22rem,1.95vw,1.58rem)] leading-[1.5] tracking-[-0.01em]'
                  }`}
                >
                  <span className="sr-only">{t(frame.statement, lang)}</span>
                  {flatTokens.map((item, k) => (
                    <span
                      key={k}
                      aria-hidden="true"
                      ref={(el) => {
                        if (!tokenRefs.current[i]) tokenRefs.current[i] = [];
                        tokenRefs.current[i][k] = el;
                      }}
                      style={{ opacity: 0 }}
                      className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.12em] data-[caret=true]:after:bottom-[0.08em] data-[caret=true]:after:end-[-3px] data-[caret=true]:after:w-[1.5px] data-[caret=true]:after:bg-[#B8471E]"
                    >
                      {item.token}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          );
        })}

        {/* Soft top edge scrim keeping the white Atrium brand logo crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 z-30"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.12) 60%, rgba(0,0,0,0) 100%)',
          }}
        />

        {/* Ambient 35mm film grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 opacity-[0.035] mix-blend-screen"
          style={{ backgroundImage: FILM_GRAIN_BG }}
        />

        {/* Soft exposure-bloom dissolve curtain into next section */}
        <div
          ref={dissolveRef}
          aria-hidden="true"
          style={{ opacity: 0, backgroundColor: dissolveTo }}
          className="pointer-events-none absolute inset-0 z-40 will-change-[opacity,transform]"
        />
      </div>
    </section>
  );
}
