import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowDown, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  ABOUT_COPY,
  AboutFilmFrame,
  FilmCameraMode,
  FilmTextZone,
  FilmTransitionMode,
} from '../data/aboutContent';
import { t } from '../data/content';
import { FilmAudioEngine } from '../lib/filmAudio';
import { Language } from '../types';

export interface AboutFilmReelProps {
  manifestoFrames: AboutFilmFrame[];
  promiseFrames: AboutFilmFrame[];
  lang: Language;
  initialUnlocked?: boolean;
  onFilmComplete: () => void;
  onScrollToCapabilities: () => void;
  onReplayStart: () => void;
}

type SceneEntry =
  | {
      kind: 'countdown';
      id: string;
      durationMs: number;
      transitionIn: FilmTransitionMode;
      transitionMs: number;
      surface: 'dark';
    }
  | {
      kind: 'tv-static';
      id: string;
      durationMs: number;
      transitionIn: FilmTransitionMode;
      transitionMs: number;
      surface: 'dark';
    }
  | {
      kind: 'title';
      id: string;
      lines: [string, string];
      durationMs: number;
      transitionIn: FilmTransitionMode;
      transitionMs: number;
      surface: 'dark';
    }
  | {
      kind: 'pivot';
      id: string;
      lines: [string, string];
      durationMs: number;
      transitionIn: FilmTransitionMode;
      transitionMs: number;
      surface: 'dark';
    }
  | {
      kind: 'frame';
      id: string;
      frame: AboutFilmFrame;
      text: string;
      words: string[];
      wordWeights: number[];
      totalWeight: number;
      durationMs: number;
      transitionIn: FilmTransitionMode;
      transitionMs: number;
      surface: 'dark';
    };

const FILM_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;
const TV_STATIC_DURATION_MS = 580;

const FLASH_LEADER_BG =
  'radial-gradient(ellipse 92% 84% at 50% 50%, rgba(255,235,212,0.92) 0%, rgba(224,72,24,0.42) 52%, rgba(0,0,0,0) 100%)';
const FLASH_COLD_STEEL_BG =
  'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(232,236,232,0.86) 0%, rgba(180,190,186,0.22) 58%, rgba(0,0,0,0) 100%)';
const FLASH_WARM_LEAKS = [
  'radial-gradient(ellipse 68% 92% at 96% 44%, rgba(255,228,194,0.78) 0%, rgba(184,71,30,0.22) 48%, rgba(0,0,0,0) 100%)',
  'radial-gradient(ellipse 68% 92% at 4% 52%, rgba(255,228,194,0.78) 0%, rgba(184,71,30,0.22) 48%, rgba(0,0,0,0) 100%)',
  'radial-gradient(ellipse 82% 62% at 22% 8%, rgba(255,230,200,0.74) 0%, rgba(184,71,30,0.18) 50%, rgba(0,0,0,0) 100%)',
] as const;
const FLASH_FINALE_HALATION_BG =
  'radial-gradient(ellipse 82% 72% at 50% 48%, rgba(255,232,204,0.72) 0%, rgba(184,71,30,0.20) 55%, rgba(0,0,0,0) 100%)';

const COUNTDOWN_ROUND_MS = 900;
const COUNTDOWN_ROUNDS = 3;
const COUNTDOWN_TOTAL_MS = COUNTDOWN_ROUND_MS * COUNTDOWN_ROUNDS;
const COLD_OPEN_PRE_BLACK_MS = 1000;
const COLD_OPEN_HOLD_MS = 1344;
const COLD_OPEN_BREATH_MS = 260;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutEditorial(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3.2);
}

function easeInOutSmooth(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function getWordPauseWeight(word: string, isRtl: boolean): number {
  const clean = word.trim();
  const last = clean[clean.length - 1] ?? '';
  if (last === '.' || last === '!' || last === '?' || last === '؟' || last === '—') {
    return isRtl ? 2.0 : 2.1;
  }
  if (last === ':' || last === ';' || last === '؛') {
    return 1.65;
  }
  if (last === ',' || last === '،') {
    return 1.4;
  }
  return 1.0;
}

/**
 * Constant linear velocity over the first 80% of the shot, followed by a 120ms
 * C¹ continuous ease-to-rest, dead still for the final 20%.
 */
function computeMechanicalProgress(elapsedMs: number, durationMs: number): number {
  const moveEndMs = Math.max(1, durationMs * 0.8);
  const clamped = Math.max(0, Math.min(moveEndMs, elapsedMs));
  const easeMs = Math.min(120, moveEndMs);
  const linearEndMs = moveEndMs - easeMs;
  const velocity = 1 / (linearEndMs + 0.5 * easeMs);

  if (clamped <= linearEndMs) {
    return clamped * velocity;
  }
  const u = clamp01((clamped - linearEndMs) / easeMs);
  return linearEndMs * velocity + velocity * easeMs * (u - 0.5 * u * u);
}

function computeCameraScale(
  mode: FilmCameraMode,
  elapsedMs: number,
  durationMs: number,
  reducedMotion: boolean
): number {
  if (reducedMotion || mode === 'locked') {
    return 1.006;
  }
  const p = computeMechanicalProgress(elapsedMs, durationMs);
  switch (mode) {
    case 'push-subtle':
      return 1.006 + p * 0.018;
    case 'push-slow':
      return 1.006 + p * 0.036;
    case 'pull-slow':
      return 1.042 - p * 0.036;
  }
}

function computeFrameDuration(frame: AboutFilmFrame, text: string): number {
  if (typeof frame.fixedDurationMs === 'number') {
    return frame.fixedDurationMs;
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const readingMs = 1100 + words * 280;
  return Math.round(Math.max(frame.minDurationMs, readingMs));
}

function notifyHeaderSurface(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('atrium-surface-change'));
}

function notifyHeaderHidden(hidden: boolean): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('atrium-header-hidden', { detail: { hidden } }));
}

function formatCounter(num: number): string {
  return String(num).padStart(2, '0');
}

interface PreloadCandidate {
  src: string;
  srcSet: string;
}

function decodeImageSrc(candidate: PreloadCandidate): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.sizes = '100vw';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.srcset = candidate.srcSet;
    img.src = candidate.src;
  });
}

function useIsPortrait(): boolean {
  const [isPortrait, setIsPortrait] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(orientation: portrait)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(orientation: portrait)');
    const onChange = (e: MediaQueryListEvent) => setIsPortrait(e.matches);
    setIsPortrait(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return isPortrait;
}

/**
 * Zero-scroll screening-room film player for Who We Are (11 scenes, Web Audio sound engine).
 *
 * - Locked 100dvh viewport while playing; unlocks scroll on finish or Skip.
 * - Single rAF master clock driving hard cuts, dead-black shutter slugs, and one earned dissolve.
 * - Max 5 motivated camera moves (constant velocity + 120ms ease-to-rest); all others dead locked.
 * - Negative-space text placement with local gradient only — no tonal wash, no middle scrim band.
 * - Staged decoding (scenes 01–03 first, remaining frames on idle) with WebP + 1080w srcset.
 * - Full prefers-reduced-motion support: static camera, static grain, instant text, cross-fade only,
 *   and Skip focused first.
 */
export function AboutFilmReel({
  manifestoFrames,
  promiseFrames,
  lang,
  initialUnlocked = false,
  onFilmComplete,
  onScrollToCapabilities,
  onReplayStart,
}: AboutFilmReelProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const isPortrait = useIsPortrait();
  const startUnlocked = initialUnlocked;

  const scenes = useMemo<SceneEntry[]>(() => {
    const buildFrame = (frame: AboutFilmFrame): SceneEntry => {
      const text = t(frame.statement, lang);
      const words = text.trim().split(/\s+/).filter(Boolean);
      const wordWeights = words.map((w) => getWordPauseWeight(w, isRtl));
      const totalWeight = Math.max(1, wordWeights.reduce((acc, w) => acc + w, 0));
      return {
        kind: 'frame',
        id: frame.id,
        frame,
        text,
        words,
        wordWeights,
        totalWeight,
        durationMs: computeFrameDuration(frame, text),
        transitionIn: frame.transitionIn,
        transitionMs: frame.transitionMs,
        surface: 'dark',
      };
    };

    const tokenizeTitle = (line: string): string[] =>
      isRtl ? line.split(/(\s+)/).filter((part) => part.length > 0) : Array.from(line);

    const [heroLine0, heroLine1] = ABOUT_COPY.heroLines[lang];
    const t0 = tokenizeTitle(heroLine0);
    const t1 = tokenizeTitle(heroLine1);
    const stepMs = isRtl ? 200 : 58;
    const typingTotalMs = (t0.length + t1.length) * stepMs + COLD_OPEN_BREATH_MS;

    const titleScene: SceneEntry = {
      kind: 'title',
      id: 'cold-open',
      lines: [heroLine0, heroLine1],
      durationMs: prefersReduced
        ? 2400
        : COLD_OPEN_PRE_BLACK_MS + typingTotalMs + COLD_OPEN_HOLD_MS,
      transitionIn: 'cut',
      transitionMs: 0,
      surface: 'dark',
    };

    const tvStaticScene: SceneEntry = {
      kind: 'tv-static',
      id: 'tv-static',
      durationMs: TV_STATIC_DURATION_MS,
      transitionIn: 'cut',
      transitionMs: 0,
      surface: 'dark',
    };

    const pivotScene: SceneEntry = {
      kind: 'pivot',
      id: 'pivot',
      lines: ABOUT_COPY.anchorLines[lang],
      durationMs: 1850,
      transitionIn: 'cut',
      transitionMs: 0,
      surface: 'dark',
    };

    const countdownScene: SceneEntry = {
      kind: 'countdown',
      id: 'leader-countdown',
      durationMs: COUNTDOWN_TOTAL_MS,
      transitionIn: 'cut',
      transitionMs: 0,
      surface: 'dark',
    };

    const list: SceneEntry[] = [
      titleScene,
      ...manifestoFrames.map(buildFrame),
      ...(prefersReduced ? [] : [tvStaticScene]),
      pivotScene,
      ...promiseFrames.map(buildFrame),
    ];

    return prefersReduced ? list : [countdownScene, ...list];
  }, [isRtl, lang, manifestoFrames, prefersReduced, promiseFrames]);

  const timeline = useMemo(() => {
    let acc = 0;
    const ranges = scenes.map((s) => {
      const start = acc;
      acc += s.durationMs;
      return { start, end: acc, duration: s.durationMs };
    });
    return { ranges, totalMs: Math.max(1, acc) };
  }, [scenes]);

  const [activeIdx, setActiveIdx] = useState<number>(() =>
    startUnlocked ? scenes.length - 1 : 0
  );
  const [playing, setPlaying] = useState<boolean>(() => !startUnlocked);
  const [finished, setFinished] = useState<boolean>(() => startUnlocked);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [swipeHint, setSwipeHint] = useState<boolean>(false);
  const [initialReady, setInitialReady] = useState<boolean>(() => startUnlocked);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);

  const audioRef = useRef<FilmAudioEngine | null>(null);
  const lastTitleTickRef = useRef<number>(-1);
  const lastTitleReturnRef = useRef<boolean>(false);
  const lastCountdownDigitRef = useRef<number>(-1);
  const elapsedRef = useRef<number>(startUnlocked ? timeline.totalMs : 0);
  const playingRef = useRef<boolean>(!startUnlocked);
  const finishedRef = useRef<boolean>(startUnlocked);
  const activeIdxRef = useRef<number>(startUnlocked ? scenes.length - 1 : 0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const hudTimerRef = useRef<number | null>(null);
  const swipeHintTimerRef = useRef<number | null>(null);
  const lastGrainTickRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const sceneRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imgWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const titleCharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const maskTextRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const wordRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const slugOverlayRef = useRef<HTMLDivElement | null>(null);
  const tvStaticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tvStaticImageRef = useRef<ImageData | null>(null);
  const tvStaticTickRef = useRef<number>(0);
  const flashOverlayRef = useRef<HTMLDivElement | null>(null);
  const countdownSweepRef = useRef<HTMLDivElement | null>(null);
  const countdownDigitRef = useRef<HTMLSpanElement | null>(null);
  const countdownDigitTextRef = useRef<number>(3);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const grainRef = useRef<HTMLDivElement | null>(null);
  const endScrimRef = useRef<HTMLDivElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  playingRef.current = playing;
  finishedRef.current = finished;

  const isInCountdown = scenes[activeIdx]?.kind === 'countdown' && !finished;

  // Hide the top bar completely while the film countdown leader is playing
  useEffect(() => {
    notifyHeaderHidden(isInCountdown);
    return () => {
      notifyHeaderHidden(false);
    };
  }, [isInCountdown]);

  // Initialize Web Audio engine and unlock cleanly (immediately if allowed, else on first gesture)
  useEffect(() => {
    let active = true;
    const engine = new FilmAudioEngine();
    audioRef.current = engine;

    const tryUnlock = () => {
      void engine.unlock().then((ok) => {
        if (active && ok) setAudioUnlocked(true);
      });
    };

    tryUnlock();

    const unlockOnGesture = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-sound-toggle]')) return;
      tryUnlock();
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      active = false;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  // Focus Skip first for keyboard/reduced-motion accessibility while playing
  useEffect(() => {
    if (prefersReduced && !finished && skipBtnRef.current) {
      skipBtnRef.current.focus();
    }
  }, [finished, prefersReduced]);

  // Staged decode: scenes 01–03 first, start as soon as ready, rest decoded on idle
  useEffect(() => {
    let cancelled = false;
    const toCandidate = (s: SceneEntry): PreloadCandidate | null =>
      s.kind === 'frame'
        ? {
            src: s.frame.image,
            srcSet: `${s.frame.image1080} 1080w, ${s.frame.image} ${s.frame.imageWidth}w`,
          }
        : null;

    const frameCandidates = scenes
      .map(toCandidate)
      .filter((c): c is PreloadCandidate => c !== null);

    const firstBatch = frameCandidates.slice(0, 2);
    const restBatch = frameCandidates.slice(2);

    const scheduleIdleDecode = () => {
      if (cancelled || restBatch.length === 0) return;
      const run = () => {
        if (cancelled) return;
        restBatch.forEach((candidate) => {
          void decodeImageSrc(candidate);
        });
      };
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        const idleId = win.requestIdleCallback(run, { timeout: 1500 });
        return () => win.cancelIdleCallback?.(idleId);
      }
      const timerId = window.setTimeout(run, 350);
      return () => window.clearTimeout(timerId);
    };

    let cancelIdle: (() => void) | undefined;
    let fallbackTimer: number | undefined;
    let started = false;

    const markReady = () => {
      if (cancelled || started) return;
      started = true;
      setInitialReady(true);
      cancelIdle = scheduleIdleDecode();
    };

    if (firstBatch.length === 0 || initialReady) {
      markReady();
    } else {
      fallbackTimer = window.setTimeout(markReady, 450);
      void Promise.all(firstBatch.map(decodeImageSrc)).finally(markReady);
    }

    return () => {
      cancelled = true;
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      cancelIdle?.();
    };
  }, [initialReady, scenes]);

  // Reset dynamic element refs when scenes change (language switch)
  useEffect(() => {
    wordRefs.current = scenes.map(() => []);
    titleCharRefs.current = [];
  }, [scenes]);

  const applyTimelineVisuals = useCallback(
    (elapsed: number) => {
      const { ranges, totalMs } = timeline;
      const clampedElapsed = Math.max(0, Math.min(totalMs, elapsed));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(clampedElapsed / totalMs).toFixed(4)})`;
      }

      let idx = scenes.length - 1;
      for (let i = 0; i < ranges.length; i++) {
        if (clampedElapsed < ranges[i].end) {
          idx = i;
          break;
        }
      }

      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
        window.requestAnimationFrame(notifyHeaderSurface);
      }

      const activeRange = ranges[idx];
      const activeScene = scenes[idx];
      const nextScene = scenes[idx + 1];
      const sceneElapsed = clampedElapsed - activeRange.start;
      const sceneP = clamp01(sceneElapsed / Math.max(1, activeRange.duration));
      const remainingMs = activeRange.end - clampedElapsed;

      // Atmospheric 35mm exposure burn & directional light leaks matched to each act
      let flashOpacity = 0;
      let flashBg = FLASH_COLD_STEEL_BG;
      if (!prefersReduced) {
        if (scenes[0]?.kind === 'countdown') {
          const countdownEnd = scenes[0].durationMs;
          for (let r = 1; r <= COUNTDOWN_ROUNDS; r++) {
            const hitMs = r * COUNTDOWN_ROUND_MS;
            const dist = clampedElapsed - hitMs;
            if (dist >= 0 && dist < 140 && hitMs <= countdownEnd) {
              const decay = 1 - dist / 140;
              flashOpacity = Math.max(flashOpacity, decay * decay * 0.68);
              flashBg = FLASH_LEADER_BG;
            }
          }
        }

        if (idx > 0 && activeScene.kind !== 'countdown' && activeScene.kind !== 'tv-static') {
          const prevScene = scenes[idx - 1];
          if (prevScene?.kind !== 'countdown' && prevScene?.kind !== 'tv-static') {
            const flashStart =
              activeScene.transitionIn === 'slug-black' && activeScene.transitionMs > 0
                ? activeScene.transitionMs * 0.56
                : 0;
            const dist = sceneElapsed - flashStart;

            if (activeScene.transitionIn === 'dissolve') {
              const dur = 240;
              if (dist >= 0 && dist < dur) {
                const decay = 1 - dist / dur;
                flashOpacity = Math.max(flashOpacity, decay * decay * 0.22);
                flashBg = FLASH_FINALE_HALATION_BG;
              }
            } else if (activeScene.kind === 'frame') {
              const pivotIdx = scenes.findIndex((s) => s.kind === 'pivot');
              const isActIV = pivotIdx !== -1 && idx > pivotIdx;
              const dur = isActIV ? 155 : 125;
              const peak = isActIV ? 0.30 : 0.34;
              if (dist >= 0 && dist < dur) {
                const decay = 1 - dist / dur;
                flashOpacity = Math.max(flashOpacity, decay * decay * peak);
                flashBg = isActIV
                  ? FLASH_WARM_LEAKS[(idx - pivotIdx) % FLASH_WARM_LEAKS.length]
                  : FLASH_COLD_STEEL_BG;
              }
            }
          }
        }
      }
      if (flashOverlayRef.current) {
        flashOverlayRef.current.style.opacity = flashOpacity.toFixed(3);
        if (flashOpacity > 0.005) {
          flashOverlayRef.current.style.background = flashBg;
        }
      }

      // Dead-black shutter slugs (88–123ms per side) strictly on act boundaries
      let slugActive = false;
      if (!prefersReduced) {
        if (activeScene.transitionIn === 'slug-black' && activeScene.transitionMs > 0) {
          if (sceneElapsed < activeScene.transitionMs * 0.56) {
            slugActive = true;
          }
        }
        if (nextScene && nextScene.transitionIn === 'slug-black' && nextScene.transitionMs > 0) {
          if (remainingMs < nextScene.transitionMs * 0.48) {
            slugActive = true;
          }
        }
      }
      if (slugOverlayRef.current) {
        slugOverlayRef.current.style.opacity = slugActive ? '1' : '0';
      }

      // Sync Web Audio beds, foley cues, and exact 5ms black-shutter silence ramps
      audioRef.current?.update({
        sceneId: activeScene.id,
        sceneElapsedMs: sceneElapsed,
        sceneDurationMs: activeRange.duration,
        remainingMs,
        slugActive,
        playing: playingRef.current,
        finished: finishedRef.current,
      });

      // Calm final settle veil on the last scene once it rests
      const isFinalFrame = idx === scenes.length - 1;
      if (endScrimRef.current) {
        const endFade = finishedRef.current
          ? 1
          : isFinalFrame
            ? clamp01((sceneP - 0.80) / 0.20)
            : 0;
        endScrimRef.current.style.opacity = (endFade * 0.24).toFixed(3);
      }

      for (let i = 0; i < scenes.length; i++) {
        const layer = sceneRefs.current[i];
        if (!layer) continue;
        const scene = scenes[i];
        const range = ranges[i];

        const activeDissolveMs = prefersReduced
          ? 320
          : activeScene.transitionIn === 'dissolve'
            ? activeScene.transitionMs
            : 0;

        const incomingDissolve =
          i === idx && activeDissolveMs > 0 && sceneElapsed < activeDissolveMs;
        const outgoingDissolve =
          i === idx - 1 && activeDissolveMs > 0 && sceneElapsed < activeDissolveMs;

        const isVisible = i === idx || outgoingDissolve;
        layer.style.visibility = isVisible ? 'visible' : 'hidden';
        if (!isVisible) continue;

        if (incomingDissolve) {
          const alpha = easeInOutSmooth(sceneElapsed / activeDissolveMs);
          layer.style.opacity = alpha.toFixed(3);
          layer.style.zIndex = '20';
        } else if (outgoingDissolve) {
          layer.style.opacity = '1';
          layer.style.zIndex = '15';
        } else {
          layer.style.opacity = '1';
          layer.style.zIndex = '20';
        }

        const localElapsed = Math.max(0, Math.min(range.duration, clampedElapsed - range.start));
        const localRemaining = Math.max(0, range.duration - localElapsed);

        if (scene.kind === 'countdown') {
          const roundIdx = Math.min(
            COUNTDOWN_ROUNDS - 1,
            Math.floor(localElapsed / COUNTDOWN_ROUND_MS)
          );
          const roundElapsed = localElapsed - roundIdx * COUNTDOWN_ROUND_MS;
          const deg = Math.min(360, (roundElapsed / COUNTDOWN_ROUND_MS) * 360);
          const digit = COUNTDOWN_ROUNDS - roundIdx;

          if (countdownSweepRef.current) {
            countdownSweepRef.current.style.background = `conic-gradient(from 0deg, #E02800 0deg ${deg.toFixed(1)}deg, transparent ${deg.toFixed(1)}deg 360deg)`;
          }
          if (countdownDigitRef.current && countdownDigitTextRef.current !== digit) {
            countdownDigitTextRef.current = digit;
            countdownDigitRef.current.textContent = String(digit);
          }
          if (i === idx && lastCountdownDigitRef.current !== digit) {
            lastCountdownDigitRef.current = digit;
            if (playingRef.current && !finishedRef.current) {
              audioRef.current?.playLeaderTick(digit);
            }
          }
          continue;
        }

        if (scene.kind === 'tv-static') {
          const canvas = tvStaticCanvasRef.current;
          const nowMs = performance.now();
          if (canvas && nowMs - tvStaticTickRef.current >= 28) {
            tvStaticTickRef.current = nowMs;
            const cCtx = canvas.getContext('2d', { alpha: false });
            if (cCtx) {
              const w = canvas.width;
              const h = canvas.height;
              if (!tvStaticImageRef.current || tvStaticImageRef.current.width !== w) {
                tvStaticImageRef.current = cCtx.createImageData(w, h);
              }
              const img = tvStaticImageRef.current;
              const buf = new Uint32Array(img.data.buffer);
              const rollY = Math.floor(((localElapsed * 0.24) % h + h) % h);
              for (let y = 0; y < h; y++) {
                // Faint analog rolling brightness band across the snow
                const dist = Math.abs(y - rollY);
                const bandBoost = dist < 14 ? (14 - dist) * 4 : 0;
                const rowShift = Math.random() < 0.04 ? Math.floor((Math.random() - 0.5) * 40) : 0;
                const rowOff = y * w;
                for (let x = 0; x < w; x++) {
                  const r = Math.random();
                  // High-contrast bimodal old-TV B&W snow distribution
                  let v = r < 0.36 ? Math.floor(r * 90) : r > 0.64 ? 195 + Math.floor((r - 0.64) * 166) : Math.floor(r * 255);
                  v = Math.max(0, Math.min(255, v + bandBoost + rowShift));
                  buf[rowOff + x] = (255 << 24) | (v << 16) | (v << 8) | v;
                }
              }
              cCtx.putImageData(img, 0, 0);
            }
          }
          continue;
        }

        if (scene.kind === 'title') {
          const chars = titleCharRefs.current;
          if (prefersReduced) {
            for (let c = 0; c < chars.length; c++) {
              const el = chars[c];
              if (!el) continue;
              el.style.opacity = '1';
              if (el.hasAttribute('data-caret')) el.removeAttribute('data-caret');
            }
            continue;
          }

          const tok0Len = isRtl
            ? scene.lines[0].split(/(\s+)/).filter((part) => part.length > 0).length
            : Array.from(scene.lines[0]).length;
          const stepMs = isRtl ? 200 : 58;
          const tElapsed = localElapsed - COLD_OPEN_PRE_BLACK_MS;

          if (tElapsed < 0) {
            lastTitleTickRef.current = -1;
            lastTitleReturnRef.current = false;
          }

          let lastShown = -1;
          for (let c = 0; c < chars.length; c++) {
            const el = chars[c];
            if (!el) continue;
            const threshold =
              c < tok0Len
                ? c * stepMs
                : tok0Len * stepMs + COLD_OPEN_BREATH_MS + (c - tok0Len) * stepMs;
            const visible = tElapsed >= threshold;
            el.style.opacity = visible ? '1' : '0';
            if (visible) lastShown = c;
            if (el.hasAttribute('data-caret')) {
              el.removeAttribute('data-caret');
            }
          }

          if (i === idx && playingRef.current && !finishedRef.current && lastShown > lastTitleTickRef.current) {
            const tokenText = chars[lastShown]?.textContent ?? '';
            if (tokenText.trim().length > 0) {
              audioRef.current?.playKeyTick();
            }
            lastTitleTickRef.current = lastShown;
          }

          if (
            i === idx &&
            playingRef.current &&
            !finishedRef.current &&
            lastShown === tok0Len - 1 &&
            !lastTitleReturnRef.current
          ) {
            lastTitleReturnRef.current = true;
            audioRef.current?.playTypeReturn();
          }

          const allDone = lastShown >= chars.length - 1;
          if (!allDone && lastShown >= 0) {
            chars[lastShown]?.setAttribute('data-caret', 'true');
          }
          continue;
        }

        // Scene 07 Pivot: zero scale bounce, hard cut onto terracotta at full opacity
        if (scene.kind === 'pivot') {
          continue;
        }

        const slugHead =
          !prefersReduced && scene.transitionIn === 'slug-black'
            ? scene.transitionMs * 0.56
            : 0;

        // Frame scene: dead-locked tripod or constant-velocity push/pull with 120ms ease-to-rest
        const imgWrap = imgWrapRefs.current[i];
        if (imgWrap) {
          const scale = computeCameraScale(
            scene.frame.camera,
            localElapsed,
            range.duration,
            prefersReduced
          );
          imgWrap.style.transform = `scale(${scale.toFixed(4)})`;

          // Real celluloid exposure pop on cut / shutter open (highlights catch light naturally)
          if (!prefersReduced && scene.transitionIn !== 'dissolve') {
            const expDist = localElapsed - slugHead;
            if (expDist >= 0 && expDist < 130) {
              const d = 1 - expDist / 130;
              const k = d * d;
              imgWrap.style.filter = `brightness(${(1 + k * 0.28).toFixed(3)}) contrast(${(1 + k * 0.08).toFixed(3)})`;
            } else if (imgWrap.style.filter) {
              imgWrap.style.filter = '';
            }
          } else if (imgWrap.style.filter) {
            imgWrap.style.filter = '';
          }
        }
        const isLast = i === scenes.length - 1;

        const textDelay = prefersReduced
          ? 0
          : scene.transitionIn === 'slug-black'
            ? slugHead + 75
            : scene.transitionIn === 'dissolve'
              ? 340
              : 65;

        let textExit = 0;
        if (!prefersReduced) {
          if (outgoingDissolve) {
            textExit = easeInOutSmooth(clamp01(sceneElapsed / 240));
          } else if (!isLast) {
            const earlyOut = scene.frame.earlyTextOutMs;
            if (earlyOut && earlyOut > 0) {
              if (localRemaining < earlyOut) {
                textExit = easeInOutSmooth(clamp01((earlyOut - localRemaining) / 180));
              }
            } else if (nextScene?.transitionIn === 'slug-black') {
              textExit = 0;
            } else if (localRemaining < 110) {
              textExit = easeInOutSmooth(1 - localRemaining / 110);
            }
          }
        }

        if (scene.frame.textReveal === 'mask' || prefersReduced) {
          const pEl = maskTextRefs.current[i];
          if (pEl) {
            if (prefersReduced) {
              pEl.style.opacity = '1';
              pEl.style.transform = 'translate3d(0, 0, 0)';
            } else {
              const enterDur = scene.transitionIn === 'cut' ? 210 : 320;
              const enterT = easeOutEditorial((localElapsed - textDelay) / enterDur);
              const yPx = (1 - enterT) * 12;
              pEl.style.opacity = (enterT * (1 - textExit)).toFixed(3);
              pEl.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0)`;
            }
          }
        } else {
          // Word-by-word optical focus ONLY on Scene 11 finale
          const pEl = maskTextRefs.current[i];
          if (pEl) {
            pEl.style.opacity = (1 - textExit).toFixed(3);
            pEl.style.transform = 'translate3d(0, 0, 0)';
          }
          const spans = wordRefs.current[i] ?? [];
          const tailReserve = 1200;
          const typeSpan = Math.max(
            900,
            Math.min(range.duration - textDelay - tailReserve, range.duration * 0.56)
          );
          const typeProgress = clamp01((localElapsed - textDelay) / typeSpan);

          let runningWeight = 0;
          for (let w = 0; w < spans.length; w++) {
            const sp = spans[w];
            if (!sp) continue;
            const wStart = runningWeight / scene.totalWeight;
            runningWeight += scene.wordWeights[w] ?? 1;
            const wordP = clamp01((typeProgress - wStart) / 0.11);
            sp.style.opacity = finishedRef.current && isLast ? '1' : easeOutEditorial(wordP).toFixed(3);
          }
        }
      }
    },
    [isRtl, prefersReduced, scenes, timeline]
  );

  // Initial visual paint and immediate sync on play/pause/finish changes
  useEffect(() => {
    applyTimelineVisuals(elapsedRef.current);
    notifyHeaderSurface();
  }, [applyTimelineVisuals, finished, playing]);

  // Master rAF clock loop (starts only once initial scenes 01–03 are ready)
  useEffect(() => {
    if (!initialReady) return;

    const tick = (now: number) => {
      if (playingRef.current && !finishedRef.current) {
        if (lastFrameTimeRef.current === null) {
          lastFrameTimeRef.current = now;
        }
        const dt = Math.min(100, Math.max(0, now - lastFrameTimeRef.current));
        lastFrameTimeRef.current = now;

        const nextElapsed = elapsedRef.current + dt;

        // 12fps analog grain jitter (disabled under prefers-reduced-motion)
        if (!prefersReduced && grainRef.current && now - lastGrainTickRef.current >= 83) {
          lastGrainTickRef.current = now;
          const gx = Math.floor(Math.random() * 160);
          const gy = Math.floor(Math.random() * 160);
          grainRef.current.style.backgroundPosition = `${gx}px ${gy}px`;
        }

        if (nextElapsed >= timeline.totalMs) {
          elapsedRef.current = timeline.totalMs;
          applyTimelineVisuals(timeline.totalMs);
          playingRef.current = false;
          finishedRef.current = true;
          setPlaying(false);
          setFinished(true);
          setHudVisible(true);
          onFilmComplete();
          return;
        }

        elapsedRef.current = nextElapsed;
        applyTimelineVisuals(nextElapsed);
      } else {
        lastFrameTimeRef.current = null;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    if (playing && !finished) {
      lastFrameTimeRef.current = null;
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyTimelineVisuals, finished, initialReady, onFilmComplete, playing, prefersReduced, timeline.totalMs]);

  const wakeHud = useCallback(() => {
    setHudVisible(true);
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    if (playingRef.current && !finishedRef.current) {
      hudTimerRef.current = window.setTimeout(() => {
        setHudVisible(false);
      }, 2600);
    }
  }, []);

  useEffect(() => {
    if (!playing || finished) {
      setHudVisible(true);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
        hudTimerRef.current = null;
      }
      return;
    }
    wakeHud();
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
        hudTimerRef.current = null;
      }
    };
  }, [finished, playing, wakeHud]);

  const flashSwipeHint = useCallback(() => {
    setSwipeHint(true);
    wakeHud();
    if (swipeHintTimerRef.current !== null) {
      window.clearTimeout(swipeHintTimerRef.current);
    }
    swipeHintTimerRef.current = window.setTimeout(() => {
      setSwipeHint(false);
    }, 2200);
  }, [wakeHud]);

  useEffect(() => {
    return () => {
      if (swipeHintTimerRef.current !== null) {
        window.clearTimeout(swipeHintTimerRef.current);
      }
    };
  }, []);

  const resetAudioCues = useCallback(() => {
    lastTitleTickRef.current = -1;
    lastTitleReturnRef.current = false;
    lastCountdownDigitRef.current = -1;
    audioRef.current?.resetTimeline();
  }, []);

  const handleToggleSound = useCallback(() => {
    const engine = audioRef.current;
    if (!engine) return;
    if (soundMuted || !audioUnlocked) {
      void engine.unlock().then((ok) => {
        if (ok) setAudioUnlocked(true);
      });
      engine.setMuted(false);
      setSoundMuted(false);
    } else {
      engine.setMuted(true);
      setSoundMuted(true);
    }
    wakeHud();
  }, [audioUnlocked, soundMuted, wakeHud]);

  const seekToScene = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(scenes.length - 1, targetIdx));
      const startMs = timeline.ranges[clamped]?.start ?? 0;
      resetAudioCues();
      elapsedRef.current = startMs + 20;
      lastFrameTimeRef.current = null;
      applyTimelineVisuals(elapsedRef.current);
      wakeHud();
    },
    [applyTimelineVisuals, resetAudioCues, scenes.length, timeline.ranges, wakeHud]
  );

  const handleTogglePlay = useCallback(() => {
    void audioRef.current?.unlock();
    if (finishedRef.current) {
      resetAudioCues();
      elapsedRef.current = 0;
      finishedRef.current = false;
      playingRef.current = true;
      setFinished(false);
      setPlaying(true);
      onReplayStart();
      applyTimelineVisuals(0);
      return;
    }
    setPlaying((prev) => !prev);
    wakeHud();
  }, [applyTimelineVisuals, onReplayStart, resetAudioCues, wakeHud]);

  const handleSkip = useCallback(() => {
    elapsedRef.current = timeline.totalMs;
    playingRef.current = false;
    finishedRef.current = true;
    setPlaying(false);
    setFinished(true);
    setHudVisible(true);
    applyTimelineVisuals(timeline.totalMs);
    onFilmComplete();
  }, [applyTimelineVisuals, onFilmComplete, timeline.totalMs]);

  const handleReplay = useCallback(() => {
    void audioRef.current?.unlock();
    resetAudioCues();
    elapsedRef.current = 0;
    lastFrameTimeRef.current = null;
    finishedRef.current = false;
    playingRef.current = true;
    setFinished(false);
    setPlaying(true);
    setHudVisible(true);
    onReplayStart();
    applyTimelineVisuals(0);
  }, [applyTimelineVisuals, onReplayStart, resetAudioCues]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (window.scrollY > window.innerHeight * 0.4) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        seekToScene(activeIdxRef.current + (isRtl ? -1 : 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        seekToScene(activeIdxRef.current + (isRtl ? 1 : -1));
      } else if (e.code === 'Escape' && !finishedRef.current) {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip, handleTogglePlay, isRtl, seekToScene]);

  useEffect(() => {
    if (finished) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 12) {
        flashSwipeHint();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const dy = touchStartYRef.current - (e.touches[0]?.clientY ?? 0);
      if (Math.abs(dy) > 24) {
        flashSwipeHint();
        touchStartYRef.current = null;
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [finished, flashSwipeHint]);

  const handleRailClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rawRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ratio = clamp01(isRtl ? 1 - rawRatio : rawRatio);
    const targetMs = ratio * timeline.totalMs;
    void audioRef.current?.unlock();
    resetAudioCues();
    elapsedRef.current = targetMs;
    lastFrameTimeRef.current = null;
    if (finishedRef.current && ratio < 0.99) {
      finishedRef.current = false;
      setFinished(false);
    }
    applyTimelineVisuals(targetMs);
    wakeHud();
  };

  const activeScene = scenes[activeIdx];
  const isOnTerracotta = activeScene?.kind === 'pivot';

  return (
    <section
      aria-label={isRtl ? 'فيلم من نحن' : lang === 'fr' ? 'Film Qui sommes-nous' : 'Who We Are film'}
      data-zone-tone="dark"
      onPointerMove={wakeHud}
      className="relative w-full h-[100dvh] overflow-hidden bg-[#000000] text-[#FFFFFF] select-none"
    >
      {/* Scene Stack */}
      {scenes.map((scene, i) => {
        if (scene.kind === 'countdown') {
          return (
            <div
              key={scene.id}
              ref={(el) => {
                sceneRefs.current[i] = el;
              }}
              data-zone-tone="dark"
              style={{
                visibility: i === activeIdx ? 'visible' : 'hidden',
                opacity: i === activeIdx ? 1 : 0,
                zIndex: i === activeIdx ? 25 : 10,
              }}
              className="absolute inset-0 w-full h-full overflow-hidden bg-[#0B0B0B] flex items-center justify-center"
            >
              {/* Clockwise full-bleed sweep wedge */}
              <div
                ref={countdownSweepRef}
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'conic-gradient(from 0deg, #E02800 0deg 0deg, transparent 0deg 360deg)',
                }}
              />

              {/* Horizontal 3 o'clock black crosshair ray extending right from center */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 right-0 h-[4px] sm:h-[5px] -translate-y-1/2 bg-[#0B0B0B]"
              />

              {/* Double concentric broken white ring target (transparent cardinal breaks via mask) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 600"
                className="pointer-events-none relative z-10 w-[min(74vmin,560px)] h-[min(74vmin,560px)]"
              >
                <defs>
                  <mask id="atrium-leader-ring-mask">
                    <rect width="600" height="600" fill="#FFFFFF" />
                    <rect x="293" y="0" width="14" height="600" fill="#000000" />
                    <rect x="0" y="293" width="600" height="14" fill="#000000" />
                  </mask>
                </defs>
                <g mask="url(#atrium-leader-ring-mask)" fill="none" stroke="#F0F0F0">
                  <circle cx="300" cy="300" r="252" strokeWidth="10" />
                  <circle cx="300" cy="300" r="212" strokeWidth="9" />
                </g>
              </svg>

              {/* Bold crisp white countdown numeral (3 -> 2 -> 1) */}
              <span
                ref={countdownDigitRef}
                aria-hidden="true"
                dir="ltr"
                className="pointer-events-none absolute z-20 font-sans font-normal text-[#FFFFFF] leading-none tabular-nums select-none text-[min(36vmin,275px)]"
              >
                3
              </span>
            </div>
          );
        }

        if (scene.kind === 'tv-static') {
          return (
            <div
              key={scene.id}
              ref={(el) => {
                sceneRefs.current[i] = el;
              }}
              data-zone-tone="dark"
              style={{
                visibility: i === activeIdx ? 'visible' : 'hidden',
                opacity: i === activeIdx ? 1 : 0,
                zIndex: i === activeIdx ? 25 : 10,
              }}
              className="absolute inset-0 w-full h-full overflow-hidden bg-[#000000]"
            >
              <canvas
                ref={tvStaticCanvasRef}
                width={320}
                height={180}
                aria-hidden="true"
                className="w-full h-full object-cover [image-rendering:pixelated]"
              />
              {/* Crisp analog CRT scanlines over the B&W snow */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 1px, rgba(255,255,255,0.03) 1px, rgba(255,255,255,0.03) 3px)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            </div>
          );
        }

        if (scene.kind === 'title' || scene.kind === 'pivot') {
          const isPivot = scene.kind === 'pivot';
          const tokens0 =
            !isPivot
              ? isRtl
                ? scene.lines[0].split(/(\s+)/).filter((part) => part.length > 0)
                : Array.from(scene.lines[0])
              : [];
          const tokens1 =
            !isPivot
              ? isRtl
                ? scene.lines[1].split(/(\s+)/).filter((part) => part.length > 0)
                : Array.from(scene.lines[1])
              : [];

          return (
            <div
              key={scene.id}
              ref={(el) => {
                sceneRefs.current[i] = el;
              }}
              data-zone-tone="dark"
              style={{
                visibility: i === activeIdx ? 'visible' : 'hidden',
                opacity: i === activeIdx ? 1 : 0,
                zIndex: i === activeIdx ? 20 : 10,
              }}
              className="absolute inset-0 w-full h-full flex items-center justify-center text-center px-6 sm:px-10 lg:px-14 bg-[#000000] text-[#FFFFFF]"
            >
              <h1 className="font-display font-normal text-center text-balance max-w-5xl">
                <span className="sr-only">
                  {scene.lines[0]} {scene.lines[1]}
                </span>
                <span className="block">
                  <span
                    aria-hidden="true"
                    className={`block ${
                      isRtl
                        ? 'text-[clamp(2.6rem,6.8vw,5.8rem)] leading-[1.16]'
                        : 'text-[clamp(2.9rem,7.4vw,6.4rem)] leading-[1.0] tracking-[-0.03em]'
                    }`}
                  >
                    {isPivot
                      ? scene.lines[0]
                      : tokens0.map((tok, idx) => (
                          <span
                            key={`t0-${idx}`}
                            ref={(el) => {
                              titleCharRefs.current[idx] = el;
                            }}
                            style={{ opacity: prefersReduced ? 1 : 0 }}
                            className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.1em] data-[caret=true]:after:bottom-[0.06em] data-[caret=true]:after:end-[-5px] data-[caret=true]:after:w-[3px] data-[caret=true]:after:bg-[#B8471E]"
                          >
                            {tok}
                          </span>
                        ))}
                  </span>
                </span>
                <span className="block">
                  <span
                    aria-hidden="true"
                    className={`block ${isPivot ? 'text-[#FFFFFF]' : 'text-[#B8471E]'} ${
                      isRtl
                        ? 'text-[clamp(2.8rem,7.4vw,6.2rem)] leading-[1.14]'
                        : 'text-[clamp(3.1rem,8vw,7rem)] leading-[0.98] tracking-[-0.032em]'
                    }`}
                  >
                    {isPivot
                      ? scene.lines[1]
                      : tokens1.map((tok, idx) => {
                          const globalIdx = tokens0.length + idx;
                          return (
                            <span
                              key={`t1-${idx}`}
                              ref={(el) => {
                                titleCharRefs.current[globalIdx] = el;
                              }}
                              style={{ opacity: prefersReduced ? 1 : 0 }}
                              className="inline data-[caret=true]:relative data-[caret=true]:after:content-[''] data-[caret=true]:after:absolute data-[caret=true]:after:top-[0.1em] data-[caret=true]:after:bottom-[0.06em] data-[caret=true]:after:end-[-5px] data-[caret=true]:after:w-[3px] data-[caret=true]:after:bg-[#FFFFFF]"
                            >
                              {tok}
                            </span>
                          );
                        })}
                  </span>
                </span>
              </h1>
            </div>
          );
        }

        const isIntimate = scene.frame.scale === 'intimate';
        const zone: FilmTextZone = isPortrait
          ? scene.frame.textZone.portrait
          : scene.frame.textZone.landscape;
        const isUpper = zone === 'upper';

        return (
          <div
            key={scene.id}
            ref={(el) => {
              sceneRefs.current[i] = el;
            }}
            data-zone-tone="dark"
            style={{
              visibility: i === activeIdx ? 'visible' : 'hidden',
              opacity: i === activeIdx ? 1 : 0,
              zIndex: i === activeIdx ? 20 : 10,
            }}
            className="absolute inset-0 w-full h-full overflow-hidden bg-[#000000]"
          >
            {/* Baked-grade WebP photograph with responsive 1080w srcset */}
            <div
              ref={(el) => {
                imgWrapRefs.current[i] = el;
              }}
              style={{
                transformOrigin: scene.frame.focalOrigin,
                transform: 'scale(1.006)',
              }}
              className="absolute inset-0 w-full h-full will-change-transform"
            >
              <img
                src={scene.frame.image}
                srcSet={`${scene.frame.image1080} 1080w, ${scene.frame.image} ${scene.frame.imageWidth}w`}
                sizes="100vw"
                alt={t(scene.frame.imageAlt, lang)}
                decoding="async"
                loading={i < 3 ? 'eager' : 'lazy'}
                style={{
                  objectPosition: scene.frame.objectPosition,
                  filter: scene.frame.grade,
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Single optical vignette (edge max 0.55 — no tonal wash, no middle scrim band) */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 86% 80% at 50% 48%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.16) 66%, rgba(0,0,0,0.55) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Local linear gradient strictly behind the negative-space text zone (0 -> 0.5) */}
            <div
              aria-hidden="true"
              style={{
                background: isUpper
                  ? 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)'
                  : 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)',
              }}
              className={`pointer-events-none absolute inset-x-0 h-[42%] ${
                isUpper ? 'top-0' : 'bottom-0'
              }`}
            />

            {/* Negative-space typography composed off the main subject */}
            <div
              className={`pointer-events-none relative z-10 w-full h-full flex justify-center text-center px-6 sm:px-10 lg:px-16 ${
                isUpper
                  ? 'items-start pt-24 sm:pt-28 lg:pt-28'
                  : 'items-end pb-20 sm:pb-24 lg:pb-24'
              }`}
            >
              <p
                ref={(el) => {
                  maskTextRefs.current[i] = el;
                }}
                style={{
                  opacity: prefersReduced || (finished && i === scenes.length - 1) ? 1 : 0,
                }}
                className={`font-display font-normal text-center text-balance text-[#FFFFFF] will-change-[transform,opacity] [text-shadow:0_1px_18px_rgba(0,0,0,0.68)] ${
                  isIntimate
                    ? isRtl
                      ? 'max-w-[34ch] text-[clamp(1.05rem,2.1vw,1.65rem)] leading-[1.62]'
                      : 'max-w-[42ch] text-[clamp(1.05rem,2vw,1.6rem)] leading-[1.48] tracking-[-0.012em]'
                    : isRtl
                      ? 'max-w-[28ch] text-[clamp(1.2rem,3.4vw,2.65rem)] leading-[1.34]'
                      : 'max-w-[28ch] text-[clamp(1.25rem,3.45vw,2.75rem)] leading-[1.18] tracking-[-0.022em]'
                }`}
              >
                {scene.frame.textReveal === 'mask' || prefersReduced ? (
                  scene.text
                ) : (
                  <>
                    <span className="sr-only">{scene.text}</span>
                    {scene.words.map((word, wIdx) => (
                      <span
                        key={wIdx}
                        aria-hidden="true"
                        ref={(el) => {
                          if (!wordRefs.current[i]) wordRefs.current[i] = [];
                          wordRefs.current[i][wIdx] = el;
                        }}
                        style={{ opacity: finished && i === scenes.length - 1 ? 1 : 0 }}
                        className="inline"
                      >
                        {word}
                        {wIdx < scene.words.length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </>
                )}
              </p>
            </div>
          </div>
        );
      })}

      {/* Calm final settle veil once the finale rests */}
      <div
        ref={endScrimRef}
        aria-hidden="true"
        style={{ opacity: finished ? 0.24 : 0 }}
        className="pointer-events-none absolute inset-0 z-25 bg-[#000000] transition-opacity duration-500"
      />

      {/* Dead-black shutter slug strictly on act boundaries */}
      <div
        ref={slugOverlayRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-30 bg-[#000000]"
      />

      {/* Atmospheric 35mm exposure burn / directional light leak (screen-blended, zero flat white strobe) */}
      <div
        ref={flashOverlayRef}
        aria-hidden="true"
        style={{ opacity: 0, background: FLASH_COLD_STEEL_BG }}
        className="pointer-events-none absolute inset-0 z-[32] mix-blend-screen"
      />

      {/* 12fps analog film grain (static under prefers-reduced-motion) */}
      <div
        ref={grainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-35 opacity-[0.058] mix-blend-soft-light"
        style={{ backgroundImage: FILM_GRAIN_BG }}
      />

      {/* Subtle hint when user tries to scroll while locked */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute bottom-16 inset-x-0 z-40 flex justify-center transition-opacity duration-300 ${
          swipeHint && !finished ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-white/75 rtl:normal-case rtl:tracking-normal">
          {t(ABOUT_COPY.filmControls.playingHint, lang)}
        </span>
      </div>

      {/* Scroll Unlock Cue — appears calmly only after the film ends or is skipped */}
      {finished && (
        <div className="absolute bottom-11 inset-x-0 z-40 flex justify-center">
          <button
            type="button"
            onClick={onScrollToCapabilities}
            className="group inline-flex flex-col items-center gap-2 text-white/88 hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="text-[11px] font-mono-tabular uppercase tracking-[0.16em] rtl:normal-case rtl:tracking-normal">
              {t(ABOUT_COPY.filmControls.scroll, lang)}
            </span>
            <ArrowDown
              aria-hidden="true"
              className={`w-4 h-4 opacity-80 ${
                prefersReduced ? '' : 'transition-transform duration-300 group-hover:translate-y-1'
              }`}
            />
          </button>
        </div>
      )}

      {/* Minimal Screening Room Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-40 transition-opacity duration-300 ${
          hudVisible || finished || isOnTerracotta ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            {!finished ? (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={
                  playing
                    ? t(ABOUT_COPY.filmControls.pause, lang)
                    : t(ABOUT_COPY.filmControls.play, lang)
                }
                className="inline-flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-white/82 hover:text-white transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {playing
                    ? t(ABOUT_COPY.filmControls.pause, lang)
                    : t(ABOUT_COPY.filmControls.play, lang)}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-white/82 hover:text-white transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(ABOUT_COPY.filmControls.replay, lang)}</span>
              </button>
            )}

            <button
              type="button"
              data-sound-toggle
              onClick={handleToggleSound}
              aria-pressed={audioUnlocked && !soundMuted}
              aria-label={
                soundMuted || !audioUnlocked
                  ? isRtl
                    ? 'تفعيل الصوت'
                    : lang === 'fr'
                      ? 'Activer le son'
                      : 'Enable sound'
                  : isRtl
                    ? 'كتم الصوت'
                    : lang === 'fr'
                      ? 'Couper le son'
                      : 'Mute sound'
              }
              className="inline-flex items-center justify-center text-white/82 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {soundMuted || !audioUnlocked ? (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <span
              dir="ltr"
              className={`text-[11px] font-mono-tabular tracking-[0.12em] text-white/60 ${
                isInCountdown || activeScene?.kind === 'tv-static' ? 'invisible' : ''
              }`}
            >
              {formatCounter(
                Math.max(
                  1,
                  scenes
                    .slice(0, activeIdx + 1)
                    .filter((s) => s.kind !== 'countdown' && s.kind !== 'tv-static').length
                )
              )}{' '}
              /{' '}
              {formatCounter(
                scenes.filter((s) => s.kind !== 'countdown' && s.kind !== 'tv-static').length
              )}
            </span>
          </div>

          {!finished && (
            <button
              ref={skipBtnRef}
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-white/82 hover:text-white transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span>{t(ABOUT_COPY.filmControls.skip, lang)}</span>
              <ArrowDown className="w-3 h-3 opacity-80" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Hairline clickable progress rail */}
        <div
          role="slider"
          aria-label={isRtl ? 'تقدم الفيلم' : lang === 'fr' ? 'Progression du film' : 'Film progress'}
          aria-valuemin={1}
          aria-valuemax={scenes.length}
          aria-valuenow={activeIdx + 1}
          tabIndex={0}
          onClick={handleRailClick}
          className="group relative w-full h-3 flex items-end cursor-pointer"
        >
          <div className="relative w-full h-[1.5px] group-hover:h-[2.5px] bg-white/18 transition-[height] duration-150 overflow-hidden">
            <div
              ref={progressBarRef}
              style={{
                transformOrigin: isRtl ? 'right center' : 'left center',
                transform: `scaleX(${startUnlocked ? 1 : 0})`,
              }}
              className="absolute inset-0 bg-white/85"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
