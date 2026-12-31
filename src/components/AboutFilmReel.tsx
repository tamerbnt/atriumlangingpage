import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowDown, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  ABOUT_COPY,
  ABOUT_FILM_MEDIA,
  AboutFilmFrame,
  ATRIUM_MONTAGE_BEATS,
  FilmMontageBeat,
  MontageClipRef,
  MontageFilterPreset,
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

const FILM_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.58'/%3E%3C/svg%3E")`;

const FILTER_CSS: Record<MontageFilterPreset, string> = {
  none: 'none',
  archive: 'contrast(1.16) saturate(0.76) brightness(0.95)',
  'duotone-crema': 'url(#atrium-duotone-crema) contrast(1.22)',
  'duotone-rose': 'url(#atrium-duotone-rose) contrast(1.28)',
  'duotone-huddle': 'url(#atrium-duotone-huddle) contrast(1.18)',
  'negative-bw': 'grayscale(1) invert(1) contrast(1.42) brightness(0.96)',
  'thermal-rage': 'url(#atrium-thermal-rage) contrast(1.26)',
  'thermal-ember': 'url(#atrium-thermal-ember) contrast(1.28)',
  'mono-high': 'grayscale(1) contrast(1.48) brightness(0.92)',
  'oxblood-push': 'contrast(1.18) saturate(1.12) brightness(0.92)',
  'warm-glow': 'contrast(1.12) saturate(1.18) brightness(1.03) sepia(0.14)',
};

const PROOF_TILES = [
  { src: ABOUT_FILM_MEDIA.exhaustion.src1080, x: '4%', y: '6%', w: '17%', h: '28%', at: 0.0 },
  { src: ABOUT_FILM_MEDIA.copying.src1080, x: '25%', y: '4%', w: '12%', h: '22%', at: 0.08 },
  { src: ABOUT_FILM_MEDIA.challenge.src1080, x: '44%', y: '8%', w: '16%', h: '26%', at: 0.16 },
  { src: ABOUT_FILM_MEDIA.builders.src1080, x: '70%', y: '5%', w: '24%', h: '30%', at: 0.24 },
  { src: ABOUT_FILM_MEDIA.goal.src1080, x: '6%', y: '42%', w: '14%', h: '34%', at: 0.34 },
  { src: ABOUT_FILM_MEDIA.insideWalls.src1080, x: '23%', y: '58%', w: '21%', h: '32%', at: 0.42 },
  { src: ABOUT_FILM_MEDIA.groundTruth.src1080, x: '52%', y: '60%', w: '19%', h: '30%', at: 0.5 },
  { src: ABOUT_FILM_MEDIA.teams.src1080, x: '76%', y: '44%', w: '18%', h: '34%', at: 0.58 },
  { src: ABOUT_FILM_MEDIA.beyondDeal.src1080, x: '40%', y: '34%', w: '18%', h: '24%', at: 0.68 },
] as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function formatCounter(num: number): string {
  return String(num).padStart(2, '0');
}

const COUNTDOWN_ROUND_MS = 900;
const COUNTDOWN_ROUNDS = 3;
const FLASH_LEADER_BG =
  'radial-gradient(ellipse 92% 84% at 50% 50%, rgba(255,235,212,0.92) 0%, rgba(224,72,24,0.42) 52%, rgba(0,0,0,0) 100%)';

function notifyHeaderSurface(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('atrium-surface-change'));
}

function notifyHeaderHidden(hidden: boolean): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('atrium-header-hidden', { detail: { hidden } }));
}

function collectBeatClips(beat: FilmMontageBeat): MontageClipRef[] {
  const out: MontageClipRef[] = [];
  if (beat.clip) out.push(beat.clip);
  if (beat.clips) out.push(...beat.clips);
  return out;
}

/**
 * Zero-scroll 56-second video montage film reel aligned to the reference grammar:
 * - Preloaded shared `<video>` pool (zero stutter on 0.28s–0.9s cuts)
 * - Real diegetic clip audio routed directly from each active shot (zero flat noise drone)
 * - SVG duotone/thermal filters matching Atrium Terracotta (#B8471E), Cream (#F5F3EE), Ink (#0B0B0B)
 * - Nested frame stacking, marker strike-through, pupil marquee, proof collage, masked VIVANT. word
 */
export function AboutFilmReel({
  lang,
  initialUnlocked = false,
  onFilmComplete,
  onScrollToCapabilities,
  onReplayStart,
}: AboutFilmReelProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = Boolean(useReducedMotion());
  const startUnlocked = initialUnlocked;

  const beats = useMemo(() => ATRIUM_MONTAGE_BEATS, []);

  const uniqueVideoSrcs = useMemo(() => {
    const set = new Set<string>();
    beats.forEach((b) => {
      collectBeatClips(b).forEach((c) => set.add(c.src));
    });
    return Array.from(set);
  }, [beats]);

  const timeline = useMemo(() => {
    let acc = 0;
    const ranges = beats.map((b) => {
      const start = acc;
      acc += b.durationMs;
      return { start, end: acc, duration: b.durationMs };
    });
    return { ranges, totalMs: Math.max(1, acc) };
  }, [beats]);

  const [activeIdx, setActiveIdx] = useState<number>(() =>
    startUnlocked ? beats.length - 1 : 0
  );
  const [beatLocalMs, setBeatLocalMs] = useState<number>(() =>
    startUnlocked ? beats[beats.length - 1].durationMs : 0
  );
  const [playing, setPlaying] = useState<boolean>(() => !startUnlocked && !prefersReduced);
  const [finished, setFinished] = useState<boolean>(() => startUnlocked || prefersReduced);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [swipeHint, setSwipeHint] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);

  const audioRef = useRef<FilmAudioEngine | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const activeSrcKeysRef = useRef<Set<string>>(new Set());
  const elapsedRef = useRef<number>(startUnlocked ? timeline.totalMs : 0);
  const playingRef = useRef<boolean>(!startUnlocked && !prefersReduced);
  const finishedRef = useRef<boolean>(startUnlocked || prefersReduced);
  const activeIdxRef = useRef<number>(startUnlocked ? beats.length - 1 : 0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const lastStatePushRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const hudTimerRef = useRef<number | null>(null);
  const swipeHintTimerRef = useRef<number | null>(null);
  const lastGrainTickRef = useRef<number>(0);
  const lastTypeTickRef = useRef<number>(-1);
  const lastBurstIdxRef = useRef<number>(-1);
  const lastCountdownDigitRef = useRef<number>(-1);
  const lastTvTickRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const grainRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const tvCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  playingRef.current = playing;
  finishedRef.current = finished;

  const isInCountdown = beats[activeIdx]?.kind === 'countdown' && !finished;

  // Hide the top bar completely while the 35mm countdown leader is playing
  useEffect(() => {
    notifyHeaderHidden(isInCountdown);
    return () => {
      notifyHeaderHidden(false);
    };
  }, [isInCountdown]);

  useEffect(() => {
    let alive = true;
    const engine = new FilmAudioEngine();
    audioRef.current = engine;

    const tryUnlock = () => {
      void engine.unlock().then((ok) => {
        if (alive && ok) setAudioUnlocked(true);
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
      alive = false;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (prefersReduced && !finished && skipBtnRef.current) {
      skipBtnRef.current.focus();
    }
  }, [finished, prefersReduced]);

  // Helper: position & sync the pooled <video> elements purely via DOM refs for crisp 60fps cuts
  const syncVideoPool = useCallback(
    (idx: number, localMs: number, isPlaying: boolean, allowAudio: boolean) => {
      const beat = beats[idx];
      if (!beat) return;
      const localSec = localMs / 1000;

      // Determine which videos are visible right now + their box/layer styles
      type ActiveSlot = {
        ref: MontageClipRef;
        zIndex: number;
        left: string;
        top: string;
        width: string;
        height: string;
        borderRadius: string;
        opacity: number;
        localOffsetSec: number;
        clipAudioScale: number;
        blendMode?: string;
        boxShadow?: string;
      };

      const slots: ActiveSlot[] = [];
      const padBase = beat.fullBleed
        ? { left: '0%', top: '0%', width: '100%', height: '100%', radius: '0px' }
        : { left: '6%', top: '7%', width: '88%', height: '86%', radius: '12px' };

      if (beat.kind === 'entrance' || beat.kind === 'full-clip' || beat.kind === 'contained-clip' || beat.kind === 'duotone-crema' || beat.kind === 'negative-burn' || beat.kind === 'thermal-fight' || beat.kind === 'pupil-marquee' || beat.kind === 'heart-stack' || beat.kind === 'brain-slash' || beat.kind === 'thermal-embrace' || beat.kind === 'huddle-repeat') {
        if (beat.clip) {
          slots.push({
            ref: beat.clip,
            zIndex: 10,
            left: padBase.left,
            top: padBase.top,
            width: padBase.width,
            height: padBase.height,
            borderRadius: padBase.radius,
            opacity: 1,
            localOffsetSec: 0,
            clipAudioScale: 1,
          });
        }
      } else if (beat.kind === 'leader-bridge' && beat.clip) {
        // Scratch leader runs 0–800ms on black; orbital Earth sunrise emerges 800–4650ms with weightless forward push
        if (localMs >= 780) {
          const p = clamp01((localMs - 780) / Math.max(1, beat.durationMs - 780));
          const dynamicScale = (beat.clip.cropScale ?? 1.08) + p * 0.14;
          slots.push({
            ref: { ...beat.clip, cropScale: dynamicScale },
            zIndex: 12,
            left: '0%',
            top: '0%',
            width: '100%',
            height: '100%',
            borderRadius: '0px',
            opacity: clamp01((localMs - 780) / 360),
            localOffsetSec: 0.78,
            clipAudioScale: 1,
          });
        }
      } else if (beat.kind === 'terracotta-eye' && beat.clip) {
        // 1:1 eye slams centered between C'EST and RÉEL after 180ms on solid terracotta
        const show = localMs >= 160;
        if (show) {
          slots.push({
            ref: beat.clip,
            zIndex: 12,
            left: '28%',
            top: '8%',
            width: '44%',
            height: '84%',
            borderRadius: '0px',
            opacity: 1,
            localOffsetSec: 0.16,
            clipAudioScale: 0,
          });
        }
      } else if (beat.kind === 'sprocket-intro' && beat.clips?.length) {
        // Typing on black until 1250ms, then 5 rapid 300ms flash cuts inside 16mm gate
        if (localMs >= 1250) {
          const burstIdx = Math.min(
            beat.clips.length - 1,
            Math.floor((localMs - 1250) / 310)
          );
          slots.push({
            ref: beat.clips[burstIdx],
            zIndex: 12,
            left: '14%',
            top: '12%',
            width: '72%',
            height: '76%',
            borderRadius: '8px',
            opacity: 1,
            localOffsetSec: (burstIdx * 310) / 1000,
            clipAudioScale: 0,
          });
        }
      } else if (beat.kind === 'nested-stack' && beat.clip && beat.clips?.length === 3) {
        // Layer 1: Full runner plate always alive behind
        slots.push({
          ref: beat.clip,
          zIndex: 10,
          left: '4%',
          top: '6%',
          width: '92%',
          height: '88%',
          borderRadius: '10px',
          opacity: 1,
          localOffsetSec: 0,
          clipAudioScale: localMs < 1300 ? 0.65 : 0.25,
        });
        // Layer 2: Rose-duotone heart square (1150–1600ms)
        if (localMs >= 1150 && localMs < 1600) {
          slots.push({
            ref: beat.clips[0],
            zIndex: 14,
            left: '29%',
            top: '16%',
            width: '42%',
            height: '68%',
            borderRadius: '4px',
            opacity: 1,
            localOffsetSec: 1.15,
            clipAudioScale: 0,
            boxShadow: '0 20px 60px rgba(0,0,0,0.65)',
          });
        }
        // Layer 3: Forearm sweat macro horizontal strip (1600–2550ms)
        if (localMs >= 1600 && localMs < 2550) {
          slots.push({
            ref: beat.clips[1],
            zIndex: 15,
            left: '14%',
            top: '26%',
            width: '72%',
            height: '48%',
            borderRadius: '2px',
            opacity: 1,
            localOffsetSec: 1.6,
            clipAudioScale: 0,
            boxShadow: '0 24px 64px rgba(0,0,0,0.72)',
          });
        }
        // Layer 4: Smiling athlete slams over the track (2550–3600ms)
        if (localMs >= 2550) {
          slots.push({
            ref: beat.clips[2],
            zIndex: 16,
            left: '20%',
            top: '14%',
            width: '60%',
            height: '72%',
            borderRadius: '4px',
            opacity: 1,
            localOffsetSec: 2.55,
            clipAudioScale: 0.4,
            boxShadow: '0 24px 72px rgba(0,0,0,0.78)',
          });
        }
      } else if (beat.kind === 'masked-word' && beat.clips?.length) {
        const subIdx = Math.min(beat.clips.length - 1, Math.floor(localMs / 650));
        slots.push({
          ref: beat.clips[subIdx],
          zIndex: 10,
          left: '0%',
          top: '0%',
          width: '100%',
          height: '100%',
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: (subIdx * 650) / 1000,
          clipAudioScale: 0,
        });
      }

      // Upcoming preload window (next 5 beats preloaded to 'auto', others 'metadata')
      const preloadSrcs = new Set<string>();
      for (let ahead = idx; ahead <= Math.min(beats.length - 1, idx + 5); ahead++) {
        collectBeatClips(beats[ahead]).forEach((c) => preloadSrcs.add(c.src));
      }

      const activeMap = new Map<string, ActiveSlot>();
      slots.forEach((s) => activeMap.set(s.ref.src, s));
      const prevActive = activeSrcKeysRef.current;

      uniqueVideoSrcs.forEach((src) => {
        const vid = videoRefs.current[src];
        if (!vid) return;

        const desiredPreload = preloadSrcs.has(src) ? 'auto' : 'metadata';
        if (vid.preload !== desiredPreload) {
          vid.preload = desiredPreload;
        }

        const slot = activeMap.get(src);
        if (slot) {
          const justActivated = !prevActive.has(src);
          const targetSec = slot.ref.trimStart + Math.max(0, localSec - slot.localOffsetSec);

          vid.style.visibility = 'visible';
          vid.style.opacity = String(slot.opacity);
          vid.style.zIndex = String(slot.zIndex);
          vid.style.left = slot.left;
          vid.style.top = slot.top;
          vid.style.width = slot.width;
          vid.style.height = slot.height;
          vid.style.borderRadius = slot.borderRadius;
          vid.style.boxShadow = slot.boxShadow ?? 'none';
          vid.style.objectPosition = slot.ref.objectPosition ?? '50% 50%';
          vid.style.transform = `scale(${(slot.ref.cropScale ?? 1.02).toFixed(3)})`;
          vid.style.filter = FILTER_CSS[slot.ref.filter ?? 'none'];

          const wantsSound =
            allowAudio &&
            slot.ref.audioMode !== 'mute' &&
            slot.clipAudioScale > 0 &&
            (slot.ref.audioVolume ?? 0.6) > 0;
          vid.muted = !wantsSound;
          vid.volume = wantsSound
            ? Math.max(0, Math.min(1, (slot.ref.audioVolume ?? 0.6) * slot.clipAudioScale))
            : 0;

          if (justActivated || Math.abs(vid.currentTime - targetSec) > 0.36) {
            try {
              if (Number.isFinite(targetSec)) {
                vid.currentTime = Math.max(0, targetSec);
              }
            } catch {
              // Ignore seek before metadata ready
            }
          }

          if (isPlaying) {
            if (vid.paused) {
              const p = vid.play();
              if (p && typeof p.catch === 'function') p.catch(() => undefined);
            }
          } else if (!vid.paused) {
            vid.pause();
          }
        } else {
          if (vid.style.visibility !== 'hidden') {
            vid.style.visibility = 'hidden';
            vid.style.opacity = '0';
          }
          vid.muted = true;
          if (!vid.paused) vid.pause();

          // Pre-seek upcoming clips to trimStart so cuts land on frame 1 with zero black jump
          if (preloadSrcs.has(src)) {
            const nextBeatRef = beats
              .slice(idx + 1, idx + 4)
              .flatMap(collectBeatClips)
              .find((c) => c.src === src);
            if (nextBeatRef && Math.abs(vid.currentTime - nextBeatRef.trimStart) > 0.5) {
              try {
                vid.currentTime = nextBeatRef.trimStart;
              } catch {
                // Ignore before metadata
              }
            }
          }
        }
      });

      activeSrcKeysRef.current = new Set(activeMap.keys());
    },
    [beats, uniqueVideoSrcs]
  );

  // Sync TV static canvas cleanly during `tv-collapse`
  const drawTvCollapse = useCallback((localMs: number, durationMs: number) => {
    const canvas = tvCanvasRef.current;
    if (!canvas) return;
    const nowMs = performance.now();
    if (nowMs - lastTvTickRef.current < 26) return;
    lastTvTickRef.current = nowMs;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const p = clamp01(localMs / durationMs);

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    if (p > 0.72) {
      // Dead silence after CRT collapse line
      return;
    }

    const collapseY = p > 0.52 ? Math.max(0.02, 1 - (p - 0.52) / 0.2) : 1;
    const bandH = Math.max(2, Math.floor(h * collapseY));
    const yOff = Math.floor((h - bandH) / 2);

    const img = ctx.createImageData(w, bandH);
    const buf = new Uint32Array(img.data.buffer);
    for (let i = 0; i < buf.length; i++) {
      const r = Math.random();
      const v = r < 0.35 ? 20 : r > 0.65 ? 230 : Math.floor(r * 255);
      buf[i] = (255 << 24) | (v << 16) | (v << 8) | v;
    }
    ctx.putImageData(img, 0, yOff);
  }, []);

  const applyTimelineFrame = useCallback(
    (elapsed: number, forceReact = false) => {
      const { ranges, totalMs } = timeline;
      const clamped = Math.max(0, Math.min(totalMs, elapsed));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(clamped / totalMs).toFixed(4)})`;
      }

      let idx = beats.length - 1;
      for (let i = 0; i < ranges.length; i++) {
        if (clamped < ranges[i].end) {
          idx = i;
          break;
        }
      }

      const beat = beats[idx];
      const range = ranges[idx];
      const localMs = Math.max(0, clamped - range.start);
      const isNewBeat = idx !== activeIdxRef.current;

      if (isNewBeat) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
        setBeatLocalMs(localMs);
        lastStatePushRef.current = performance.now();
        window.requestAnimationFrame(notifyHeaderSurface);
      } else if (forceReact || performance.now() - lastStatePushRef.current > 40) {
        lastStatePushRef.current = performance.now();
        setBeatLocalMs(localMs);
      }

      // Trigger one-shot audio cues safely
      const engine = audioRef.current;
      if (engine && playingRef.current && !finishedRef.current) {
        const isCountdown = beat.kind === 'countdown';
        engine.setProjectorActive(isCountdown);

        if (isCountdown) {
          const roundIdx = Math.min(COUNTDOWN_ROUNDS - 1, Math.floor(localMs / COUNTDOWN_ROUND_MS));
          const digit = COUNTDOWN_ROUNDS - roundIdx;
          if (digit !== lastCountdownDigitRef.current) {
            lastCountdownDigitRef.current = digit;
            engine.playLeaderTick(digit);
          }
        } else if (lastCountdownDigitRef.current !== -1) {
          lastCountdownDigitRef.current = -1;
          if (isNewBeat && beat.id === 'e1-library') {
            engine.playLeaderEnd();
          }
        }

        if (isNewBeat) {
          if (beat.kind === 'tv-collapse') {
            engine.fireOnce(`tv-${beat.id}`, () => engine.playTvCollapse());
          } else if (beat.kind === 'marker-strike') {
            engine.fireOnce(`marker-${beat.id}`, () => engine.playMarkerSlash());
          } else if (beat.kind === 'leader-bridge') {
            engine.fireOnce(`leader-${beat.id}`, () => engine.playLeaderScratch());
          } else if (beat.burnFlash) {
            engine.fireOnce(`burn-${beat.id}`, () => engine.playBurnWhoosh());
          }
          if (beat.impact === 'soft' || beat.impact === 'hard') {
            const impactKind = beat.impact;
            engine.fireOnce(`imp-${beat.id}`, () => engine.playImpact(impactKind));
          }
        }

        // Cold open typewriter ticks & 0.31s shutter clicks
        if (beat.kind === 'sprocket-intro') {
          if (localMs < 1180) {
            const fullText = beat.text ? t(beat.text, lang) : '';
            const count = Math.floor((localMs / 1050) * fullText.length);
            if (count > lastTypeTickRef.current) {
              lastTypeTickRef.current = count;
              const ch = fullText[Math.max(0, count - 1)] ?? '';
              if (ch.trim()) engine.playKeyTick();
            }
          } else {
            const burstIdx = Math.floor((localMs - 1250) / 310);
            if (burstIdx !== lastBurstIdxRef.current && burstIdx >= 0 && burstIdx < 5) {
              lastBurstIdxRef.current = burstIdx;
              engine.playShutterClick();
            }
          }
        } else {
          lastTypeTickRef.current = -1;
          lastBurstIdxRef.current = -1;
        }

        engine.updatePulse(Boolean(beat.pulse), clamped);
      } else {
        engine?.setProjectorActive(false);
        engine?.updatePulse(false, clamped);
      }

      // Film burn / leader hit flash / cyan edge flash overlay on marked entries
      if (flashRef.current) {
        if (beat.kind === 'countdown' && !prefersReduced) {
          const roundElapsed = localMs % COUNTDOWN_ROUND_MS;
          if (roundElapsed < 140) {
            const p = 1 - roundElapsed / 140;
            flashRef.current.style.opacity = (p * p * 0.68).toFixed(3);
            flashRef.current.style.background = FLASH_LEADER_BG;
          } else {
            flashRef.current.style.opacity = '0';
          }
        } else if (beat.burnFlash && localMs < 320 && !prefersReduced) {
          const p = 1 - localMs / 320;
          flashRef.current.style.opacity = (p * p * 0.9).toFixed(3);
          flashRef.current.style.background =
            'radial-gradient(ellipse 96% 84% at 50% 42%, rgba(255,244,234,0.95) 0%, rgba(184,71,30,0.72) 55%, rgba(0,0,0,0) 100%)';
        } else if (beat.kind === 'thermal-embrace' && localMs < 140 && !prefersReduced) {
          const p = 1 - localMs / 140;
          flashRef.current.style.opacity = (p * 0.36).toFixed(3);
          flashRef.current.style.background =
            'linear-gradient(90deg, rgba(84,225,255,0.45) 0%, rgba(0,0,0,0) 60%)';
        } else {
          flashRef.current.style.opacity = '0';
        }
      }

      if (beat.kind === 'tv-collapse') {
        drawTvCollapse(localMs, range.duration);
      }

      syncVideoPool(
        idx,
        localMs,
        playingRef.current && !finishedRef.current,
        audioUnlocked && !soundMuted && playingRef.current && !finishedRef.current
      );
    },
    [audioUnlocked, beats, drawTvCollapse, lang, prefersReduced, soundMuted, syncVideoPool, timeline]
  );

  // Sync immediate visual frame on mount/audio/play changes
  useEffect(() => {
    applyTimelineFrame(elapsedRef.current, true);
  }, [applyTimelineFrame, audioUnlocked, finished, playing, soundMuted]);

  // Master rAF clock
  useEffect(() => {
    if (prefersReduced) return;

    const tick = (now: number) => {
      if (playingRef.current && !finishedRef.current) {
        if (lastFrameTimeRef.current === null) lastFrameTimeRef.current = now;
        const dt = Math.min(80, Math.max(0, now - lastFrameTimeRef.current));
        lastFrameTimeRef.current = now;

        if (grainRef.current && now - lastGrainTickRef.current >= 78) {
          lastGrainTickRef.current = now;
          grainRef.current.style.backgroundPosition = `${Math.floor(Math.random() * 140)}px ${Math.floor(Math.random() * 140)}px`;
        }

        const next = elapsedRef.current + dt;
        if (next >= timeline.totalMs) {
          elapsedRef.current = timeline.totalMs;
          applyTimelineFrame(timeline.totalMs, true);
          playingRef.current = false;
          finishedRef.current = true;
          setPlaying(false);
          setFinished(true);
          setHudVisible(true);
          audioRef.current?.updatePulse(false, timeline.totalMs);
          onFilmComplete();
          return;
        }

        elapsedRef.current = next;
        applyTimelineFrame(next);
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
  }, [applyTimelineFrame, finished, onFilmComplete, playing, prefersReduced, timeline.totalMs]);

  const wakeHud = useCallback(() => {
    setHudVisible(true);
    if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current);
    if (playingRef.current && !finishedRef.current) {
      hudTimerRef.current = window.setTimeout(() => setHudVisible(false), 2600);
    }
  }, []);

  useEffect(() => {
    if (!playing || finished) {
      setHudVisible(true);
      if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current);
      return;
    }
    wakeHud();
    return () => {
      if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current);
    };
  }, [finished, playing, wakeHud]);

  const flashSwipeHint = useCallback(() => {
    setSwipeHint(true);
    wakeHud();
    if (swipeHintTimerRef.current !== null) window.clearTimeout(swipeHintTimerRef.current);
    swipeHintTimerRef.current = window.setTimeout(() => setSwipeHint(false), 2200);
  }, [wakeHud]);

  useEffect(() => {
    return () => {
      if (swipeHintTimerRef.current !== null) window.clearTimeout(swipeHintTimerRef.current);
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    const engine = audioRef.current;
    if (!engine) return;
    if (soundMuted || !audioUnlocked) {
      void engine.unlock().then((ok) => {
        if (ok) {
          setAudioUnlocked(true);
          if (playingRef.current && beats[activeIdxRef.current]?.kind === 'countdown') {
            engine.setProjectorActive(true);
          }
        }
      });
      engine.setMuted(false);
      setSoundMuted(false);
    } else {
      engine.setMuted(true);
      setSoundMuted(true);
      engine.setProjectorActive(false);
      engine.updatePulse(false, elapsedRef.current);
    }
    wakeHud();
  }, [audioUnlocked, beats, soundMuted, wakeHud]);

  const seekToBeat = useCallback(
    (targetIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(beats.length - 1, targetIdx));
      const startMs = timeline.ranges[clampedIdx]?.start ?? 0;
      lastCountdownDigitRef.current = -1;
      audioRef.current?.resetTimeline();
      elapsedRef.current = startMs + 10;
      lastFrameTimeRef.current = null;
      if (finishedRef.current && clampedIdx < beats.length - 1) {
        finishedRef.current = false;
        setFinished(false);
      }
      applyTimelineFrame(elapsedRef.current, true);
      wakeHud();
    },
    [applyTimelineFrame, beats.length, timeline.ranges, wakeHud]
  );

  const handleTogglePlay = useCallback(() => {
    void audioRef.current?.unlock().then((ok) => {
      if (ok) setAudioUnlocked(true);
    });
    if (finishedRef.current) {
      audioRef.current?.resetTimeline();
      elapsedRef.current = 0;
      finishedRef.current = false;
      playingRef.current = true;
      setFinished(false);
      setPlaying(true);
      onReplayStart();
      applyTimelineFrame(0, true);
      return;
    }
    setPlaying((prev) => !prev);
    wakeHud();
  }, [applyTimelineFrame, onReplayStart, wakeHud]);

  const handleSkip = useCallback(() => {
    elapsedRef.current = timeline.totalMs;
    playingRef.current = false;
    finishedRef.current = true;
    setPlaying(false);
    setFinished(true);
    setHudVisible(true);
    audioRef.current?.updatePulse(false, timeline.totalMs);
    applyTimelineFrame(timeline.totalMs, true);
    onFilmComplete();
  }, [applyTimelineFrame, onFilmComplete, timeline.totalMs]);

  const handleReplay = useCallback(() => {
    void audioRef.current?.unlock().then((ok) => {
      if (ok) setAudioUnlocked(true);
    });
    lastCountdownDigitRef.current = -1;
    audioRef.current?.resetTimeline();
    elapsedRef.current = 0;
    lastFrameTimeRef.current = null;
    finishedRef.current = false;
    playingRef.current = true;
    setFinished(false);
    setPlaying(true);
    setHudVisible(true);
    onReplayStart();
    applyTimelineFrame(0, true);
  }, [applyTimelineFrame, onReplayStart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (window.scrollY > window.innerHeight * 0.4) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        seekToBeat(activeIdxRef.current + (isRtl ? -1 : 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        seekToBeat(activeIdxRef.current + (isRtl ? 1 : -1));
      } else if (e.code === 'Escape' && !finishedRef.current) {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip, handleTogglePlay, isRtl, seekToBeat]);

  useEffect(() => {
    if (finished) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 12) flashSwipeHint();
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
    audioRef.current?.resetTimeline();
    elapsedRef.current = targetMs;
    lastFrameTimeRef.current = null;
    if (finishedRef.current && ratio < 0.99) {
      finishedRef.current = false;
      setFinished(false);
    }
    applyTimelineFrame(targetMs, true);
    wakeHud();
  };

  const beat = beats[activeIdx] ?? beats[0];
  const isTerracottaBg =
    beat.kind === 'terracotta-eye' || beat.kind === 'end-card';
  const isWhiteBg = beat.kind === 'marker-strike';

  const serifClass = isRtl
    ? 'font-display font-normal'
    : '[font-family:var(--font-film-serif)] italic font-normal';
  const condensedClass = isRtl
    ? 'font-display font-bold'
    : '[font-family:var(--font-film-condensed)] uppercase tracking-[0.015em] font-normal';
  const scriptClass = isRtl
    ? 'font-display font-normal'
    : '[font-family:var(--font-film-script)] font-normal';

  const beatProgress = clamp01(beatLocalMs / Math.max(1, beat.durationMs));

  return (
    <section
      aria-label={isRtl ? 'فيلم من نحن' : lang === 'fr' ? 'Film Qui sommes-nous' : 'Who We Are film'}
      data-zone-tone={isWhiteBg ? 'light' : 'dark'}
      onPointerMove={wakeHud}
      className={`relative w-full h-[100dvh] overflow-hidden select-none transition-colors duration-75 ${
        isTerracottaBg ? 'bg-[#B8471E] text-[#FFFFFF]' : isWhiteBg ? 'bg-[#F5F3EE] text-[#0B0B0B]' : 'bg-[#000000] text-[#FFFFFF]'
      }`}
    >
      {/* Inline SVG Filter Matrix Definitions (zero runtime cost, authentic film duotones & thermal maps) */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          {/* Solarized terracotta/cream cellular duotone (replaces reference pink macro) */}
          <filter id="atrium-duotone-crema" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.16 0.58 0.78 0.94 0.97" />
              <feFuncG type="table" tableValues="0.03 0.14 0.28 0.52 0.88" />
              <feFuncB type="table" tableValues="0.04 0.09 0.14 0.30 0.74" />
            </feComponentTransfer>
          </filter>

          {/* Rose/crimson X-ray duotone for stacked heart beat */}
          <filter id="atrium-duotone-rose" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.10 0.48 0.78 0.94" />
              <feFuncG type="table" tableValues="0.02 0.09 0.26 0.72" />
              <feFuncB type="table" tableValues="0.04 0.12 0.30 0.74" />
            </feComponentTransfer>
          </filter>

          {/* Warm terracotta/stone duotone for football huddle ENSEMBLE */}
          <filter id="atrium-duotone-huddle" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.08 0.42 0.72 0.92" />
              <feFuncG type="table" tableValues="0.05 0.18 0.34 0.78" />
              <feFuncB type="table" tableValues="0.04 0.12 0.24 0.68" />
            </feComponentTransfer>
          </filter>

          {/* Deep indigo -> terracotta -> electric amber thermal gradient map (OR A BIT / OF FIGHT) */}
          <filter id="atrium-thermal-rage" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.08 0.26 0.76 0.96 1.0" />
              <feFuncG type="table" tableValues="0.04 0.05 0.14 0.48 0.90" />
              <feFuncB type="table" tableValues="0.24 0.44 0.14 0.06 0.22" />
            </feComponentTransfer>
          </filter>

          {/* Fiery ember silhouette (DU BRUIT -> À LA VIE) */}
          <filter id="atrium-thermal-ember" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.03 0.34 0.78 0.98 1.0" />
              <feFuncG type="table" tableValues="0.01 0.04 0.18 0.56 0.88" />
              <feFuncB type="table" tableValues="0.01 0.02 0.04 0.12 0.35" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      {/* Shared Preloaded Video Pool (single element per clip URL, positioned directly by rAF) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {uniqueVideoSrcs.map((src) => (
          <video
            key={src}
            ref={(el) => {
              videoRefs.current[src] = el;
            }}
            src={src}
            playsInline
            muted
            preload="metadata"
            className="absolute object-cover will-change-[transform,opacity,filter]"
            style={{ visibility: 'hidden', opacity: 0 }}
          />
        ))}
      </div>

      {/* Subtle left-chest logo vignette specifically on `a08-nested-stack` runner plate */}
      {beat.kind === 'nested-stack' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6%] z-[11] rounded-[10px]"
          style={{
            background:
              'radial-gradient(ellipse 30% 40% at 38% 42%, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0) 72%)',
          }}
        />
      )}

      {/* 16mm Sprocket Edge Frame during Part A cold-open burst */}
      {beat.kind === 'sprocket-intro' && beatLocalMs >= 1250 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-[12%] left-[7%] right-[7%] z-[18] flex justify-between"
        >
          {[0, 1].map((side) => (
            <div key={side} className="flex flex-col justify-around w-[3.2%] opacity-65">
              {[0, 1, 2, 3].map((hole) => (
                <div
                  key={hole}
                  className="w-full aspect-[1.2/1] rounded-[3px] border border-[#F5F3EE]/45"
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* ── Beat-Specific Graphic & Typography Layers ─────────────────────── */}

      {/* 35mm Academy Cinema Countdown Leader (3 -> 2 -> 1) */}
      {beat.kind === 'countdown' &&
        (() => {
          const roundIdx = Math.min(COUNTDOWN_ROUNDS - 1, Math.floor(beatLocalMs / COUNTDOWN_ROUND_MS));
          const roundElapsed = beatLocalMs - roundIdx * COUNTDOWN_ROUND_MS;
          const deg = Math.min(360, (roundElapsed / COUNTDOWN_ROUND_MS) * 360);
          const digit = COUNTDOWN_ROUNDS - roundIdx;
          return (
            <div className="pointer-events-none absolute inset-0 z-25 bg-[#0B0B0B] flex items-center justify-center overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `conic-gradient(from 0deg, #E02800 0deg ${deg.toFixed(1)}deg, transparent ${deg.toFixed(1)}deg 360deg)`,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 right-0 h-[4px] sm:h-[5px] -translate-y-1/2 bg-[#0B0B0B]"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 600 600"
                className="relative z-10 w-[min(74vmin,560px)] h-[min(74vmin,560px)]"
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
              <span
                aria-hidden="true"
                dir="ltr"
                className="absolute z-20 font-sans font-normal text-[#FFFFFF] leading-none tabular-nums text-[min(36vmin,275px)]"
              >
                {digit}
              </span>
            </div>
          );
        })()}

      {/* TV Collapse Canvas */}
      {beat.kind === 'tv-collapse' && (
        <canvas
          ref={tvCanvasRef}
          width={320}
          height={180}
          aria-hidden="true"
          className="absolute inset-0 z-20 w-full h-full object-cover [image-rendering:pixelated]"
        />
      )}

      {/* Cold-open typing on pitch black */}
      {beat.kind === 'sprocket-intro' && beatLocalMs < 1250 && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <p
            className={`${serifClass} text-[#F5F3EE] text-[clamp(1.25rem,2.4vw,2rem)] tracking-[0.01em]`}
          >
            {(() => {
              const full = t(beat.text, lang);
              const count = Math.min(full.length, Math.floor((beatLocalMs / 1050) * full.length));
              return (
                <>
                  <span>{full.slice(0, count)}</span>
                  <span className="inline-block w-[1.5px] h-[0.95em] bg-[#B8471E] align-middle ms-0.5 animate-pulse" />
                </>
              );
            })()}
          </p>
        </div>
      )}

      {/* Cellular Espresso Duotone */}
      {beat.kind === 'duotone-crema' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-[11%] sm:px-[13%]">
          {beat.textLeft && (
            <span
              className={`${isRtl ? 'font-display' : 'font-mono text-[11px] sm:text-[12px] tracking-[0.14em] uppercase'} text-[#F5F3EE]/92 [text-shadow:0_1px_12px_rgba(0,0,0,0.65)]`}
            >
              {t(beat.textLeft, lang)}
            </span>
          )}
          {beat.textRight && (
            <span
              className={`${serifClass} text-[#F5F3EE] text-[clamp(1.5rem,3vw,2.6rem)] [text-shadow:0_2px_18px_rgba(0,0,0,0.6)]`}
            >
              {t(beat.textRight, lang)}
            </span>
          )}
        </div>
      )}

      {/* Stark White Flash Card + Looping Black Marker Slash */}
      {beat.kind === 'marker-strike' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#F5F3EE]">
          <div className="relative inline-block px-8 py-4">
            <span
              className={`${serifClass} relative z-10 text-[#0B0B0B] text-[clamp(2rem,4.5vw,3.8rem)]`}
            >
              {t(beat.text, lang)}
            </span>
            {/* Hand-drawn looping SVG marker strokes drawn progressively */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 110"
              className="absolute -inset-x-6 -inset-y-3 w-[calc(100%+3rem)] h-[calc(100%+1.5rem)] z-20 pointer-events-none"
              fill="none"
              stroke="#0B0B0B"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {[
                { d: 'M18 58 C 110 42, 230 68, 344 50', start: 0.25, span: 0.18 },
                { d: 'M338 66 C 225 46, 108 76, 20 52', start: 0.42, span: 0.18 },
                { d: 'M12 44 C 130 78, 250 38, 348 60', start: 0.58, span: 0.2 },
              ].map((s, idx) => {
                const draw = clamp01((beatProgress - s.start) / s.span);
                return (
                  <path
                    key={idx}
                    d={s.d}
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - draw}
                    opacity={draw > 0 ? 1 : 0}
                  />
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Terracotta Split + 1:1 Eye Blink + Iris Micro-Text */}
      {beat.kind === 'terracotta-eye' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-[6%] sm:px-[9%]">
          <span
            className={`${condensedClass} text-[#F5F3EE] text-[clamp(2.4rem,5.4vw,5rem)]`}
          >
            {beat.textLeft ? t(beat.textLeft, lang) : ''}
          </span>
          {beatLocalMs >= 420 && beat.textSub && (
            <span
              className={`${serifClass} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#F5F3EE]/92 text-[clamp(0.85rem,1.35vw,1.1rem)] [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]`}
            >
              {t(beat.textSub, lang)}
            </span>
          )}
          <span
            className={`${condensedClass} text-[#F5F3EE] text-[clamp(2.4rem,5.4vw,5rem)]`}
          >
            {beat.textRight ? t(beat.textRight, lang) : ''}
          </span>
        </div>
      )}

      {/* Contained Frame Pinned Side Words (`BRUT` / `PROPRE`) */}
      {beat.kind === 'contained-clip' && (beat.textLeft || beat.textRight) && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-[3.5%]">
          <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#F5F3EE]/90">
            {beat.textLeft ? t(beat.textLeft, lang) : ''}
          </span>
          <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#F5F3EE]/90">
            {beat.textRight ? t(beat.textRight, lang) : ''}
          </span>
        </div>
      )}

      {/* Inverted B&W Concrete Negative (`DE TRAVERS`) */}
      {beat.kind === 'negative-burn' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center">
          {beat.textSub && (
            <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.18em] uppercase text-[#0B0B0B] bg-[#F5F3EE]/75 px-3 py-1">
              {t(beat.textSub, lang)}
            </span>
          )}
          {beatLocalMs >= 460 && beat.text && (
            <span
              className={`${condensedClass} text-[#B8471E] text-[clamp(4.4rem,13vw,11.5rem)] leading-[0.88] [text-shadow:0_8px_36px_rgba(0,0,0,0.45)]`}
            >
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Nested Stack (`PARFOIS ÇA TOURNE` / `SOUFFLE` / `vraie délivrance`) */}
      {beat.kind === 'nested-stack' && (
        <div className="pointer-events-none absolute inset-0 z-25">
          {beatLocalMs < 2550 && (
            <div className="absolute inset-x-[6%] top-1/2 -translate-y-1/2 flex items-center justify-between">
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#F5F3EE]/92 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
                {beat.textLeft ? t(beat.textLeft, lang) : ''}
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#F5F3EE]/92 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
                {beat.textRight ? t(beat.textRight, lang) : ''}
              </span>
            </div>
          )}

          {beatLocalMs >= 1600 && beatLocalMs < 2550 && beat.text && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className={`${condensedClass} text-[#B8471E] text-[clamp(4.2rem,12vw,10.5rem)] leading-none [text-shadow:0_4px_24px_rgba(0,0,0,0.6)]`}
              >
                {t(beat.text, lang)}
              </span>
            </div>
          )}

          {beatLocalMs >= 2550 && beat.textSub && (
            <div className="absolute inset-x-[14%] top-1/2 -translate-y-1/2 flex items-center justify-between">
              {(() => {
                const [leftW = '', rightW = ''] = t(beat.textSub, lang).split('|');
                return (
                  <>
                    <span
                      className={`${serifClass} text-[#F5F3EE] text-[clamp(2rem,4.4vw,3.6rem)] [text-shadow:0_2px_18px_rgba(0,0,0,0.75)]`}
                    >
                      {leftW}
                    </span>
                    <span
                      className={`${serifClass} text-[#CBE8EE] text-[clamp(2rem,4.4vw,3.6rem)] [text-shadow:2px_0_0_rgba(184,71,30,0.7),0_2px_18px_rgba(0,0,0,0.75)]`}
                    >
                      {rightW}
                    </span>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {/* Bridge: Scratch Leader -> Orbital Earth Sunrise & Calligraphic Script (`Ça compte.`) */}
      {beat.kind === 'leader-bridge' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-start pt-[16vh] sm:pt-[18vh] overflow-hidden">
          {beatLocalMs < 820 && (
            <div className="absolute inset-0 bg-[#000000]">
              {/* Thin left terracotta film-edge leak */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[10%]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(184,71,30,0.85) 0%, rgba(184,71,30,0.25) 45%, rgba(0,0,0,0) 100%)',
                }}
              />
              {/* Subtle vertical film scratch lines */}
              {[18, 39, 64, 82].map((pos, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="absolute inset-y-0 w-[1px] bg-[#F5F3EE]/35"
                  style={{
                    left: `${(pos + (beatLocalMs * (idx % 2 ? 0.02 : -0.015))) % 96}%`,
                  }}
                />
              ))}
            </div>
          )}

          {beatLocalMs >= 950 && beatLocalMs < 1950 && beat.textSub && (
            <span className="relative z-10 font-mono text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#F5F3EE]/90 [text-shadow:0_2px_18px_rgba(0,0,0,0.8)]">
              ▲ {t(beat.textSub, lang)}
            </span>
          )}

          {beatLocalMs >= 1950 && beat.text && (
            <div className="relative z-10 overflow-hidden px-8 py-2">
              <span
                className={`${scriptClass} inline-block text-[#F5F3EE] text-[clamp(3.6rem,9.2vw,7.8rem)] leading-[1.1] [text-shadow:0_4px_28px_rgba(0,0,0,0.85)]`}
                style={{
                  clipPath: `inset(0 ${(1 - clamp01((beatLocalMs - 1950) / 1200)) * 100}% 0 0)`,
                }}
              >
                {t(beat.text, lang)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Full-Bleed Daylight Micro-Copy (Dancing L / C / R + Dual Split) */}
      {beat.kind === 'full-clip' && (beat.text || beat.textSub) && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-center px-[8%] sm:px-[10%] ${
            beat.textAlign === 'left'
              ? 'items-start text-start'
              : beat.textAlign === 'right'
                ? 'items-end text-end'
                : 'items-center text-center'
          }`}
        >
          {beat.textStyle === 'split-dual' ? (
            <div className="flex flex-col items-center gap-1 [text-shadow:0_2px_20px_rgba(0,0,0,0.68)]">
              {beat.textSub && (
                <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#F5F3EE]/88">
                  {t(beat.textSub, lang)}
                </span>
              )}
              {beat.text && (
                <span
                  className={`${serifClass} text-[#F5F3EE] text-[clamp(1.7rem,3.4vw,2.9rem)]`}
                >
                  {t(beat.text, lang)}
                </span>
              )}
            </div>
          ) : (
            beat.text && (
              <span
                className={`${serifClass} text-[#F5F3EE] text-[clamp(1.75rem,3.4vw,3rem)] [text-shadow:0_2px_18px_rgba(0,0,0,0.65)]`}
              >
                {t(beat.text, lang)}
              </span>
            )
          )}
        </div>
      )}

      {/* Thermal Forge Slam (`OU UN PEU` / `DE RAGE.`) */}
      {beat.kind === 'thermal-fight' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center leading-[0.86]">
          {beat.textLeft && (
            <span
              className={`${condensedClass} text-[#E02800] text-[clamp(4rem,13vw,11.5rem)] [text-shadow:0_4px_26px_rgba(0,0,0,0.55)]`}
            >
              {t(beat.textLeft, lang)}
            </span>
          )}
          {beatLocalMs >= 260 && beat.textRight && (
            <span
              className={`${condensedClass} text-[#E02800] text-[clamp(4rem,13vw,11.5rem)] [text-shadow:0_4px_26px_rgba(0,0,0,0.55)]`}
            >
              {t(beat.textRight, lang)}
            </span>
          )}
        </div>
      )}

      {/* Edge-Bleed Pupil Marquee (`PARCE QUE | TIENT | QUAND ÇA`) */}
      {beat.kind === 'pupil-marquee' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
          <div
            className="flex items-center gap-[9vw] whitespace-nowrap will-change-transform"
            style={{
              transform: `translate3d(${((beatProgress - 0.5) * -8).toFixed(2)}%, 0, 0)`,
            }}
          >
            <span
              className={`${condensedClass} text-[#F5F3EE] text-[clamp(3.2rem,8.5vw,7.4rem)] opacity-90 [text-shadow:0_2px_18px_rgba(0,0,0,0.65)]`}
            >
              {beat.textLeft ? t(beat.textLeft, lang) : ''}
            </span>
            <span
              className={`${condensedClass} text-[#F5F3EE] text-[clamp(3.2rem,8.5vw,7.4rem)] [text-shadow:0_2px_20px_rgba(0,0,0,0.9)]`}
            >
              {beat.text ? t(beat.text, lang) : ''}
            </span>
            <span
              className={`${condensedClass} text-[#F5F3EE] text-[clamp(3.2rem,8.5vw,7.4rem)] opacity-90 [text-shadow:0_2px_18px_rgba(0,0,0,0.65)]`}
            >
              {beat.textRight ? t(beat.textRight, lang) : ''}
            </span>
          </div>
        </div>
      )}

      {/* Heart MRI Stack (`VOUS LE SENTEZ × 4`) */}
      {beat.kind === 'heart-stack' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center leading-[0.86]">
          {[0, 1, 2, 3].map((row) => (
            <span
              key={row}
              className={`${condensedClass} text-[#E02800] text-[clamp(2.8rem,7.2vw,6.2rem)] transition-opacity duration-75`}
              style={{ opacity: beatLocalMs >= row * 210 ? 1 : 0 }}
            >
              {t(beat.text!, lang)}
            </span>
          ))}
        </div>
      )}

      {/* Brain Thermal Scan + Horizontal Redaction Bar Slicing `23H40` */}
      {beat.kind === 'brain-slash' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            <span
              className={`${condensedClass} text-[#F5F3EE] text-[clamp(3.4rem,8.8vw,7.5rem)] tracking-[0.04em] [text-shadow:0_2px_20px_rgba(0,0,0,0.85)]`}
            >
              {t(beat.text, lang)}
            </span>
            <div
              aria-hidden="true"
              className="absolute h-[5px] sm:h-[7px] bg-[#E8FBFF] shadow-[0_0_24px_rgba(120,230,255,0.9)]"
              style={{
                width: `${clamp01((beatProgress - 0.16) / 0.36) * 145}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Rapid Staggered Proof Collage on Black */}
      {beat.kind === 'proof-collage' && (
        <div className="pointer-events-none absolute inset-0 z-20 bg-[#000000] overflow-hidden">
          {PROOF_TILES.map((tile, idx) => (
            <img
              key={idx}
              src={tile.src}
              alt=""
              loading="eager"
              className="absolute object-cover"
              style={{
                left: tile.x,
                top: tile.y,
                width: tile.w,
                height: tile.h,
                opacity: beatProgress >= tile.at ? 1 : 0,
                filter: idx % 3 === 0 ? 'contrast(1.18) saturate(0.85)' : 'contrast(1.1)',
              }}
            />
          ))}
          {beat.text && (
            <div className="absolute inset-0 z-30 flex items-center justify-center px-6">
              <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.2em] uppercase text-[#F5F3EE] bg-[#000000]/80 px-4 py-1.5">
                {t(beat.text, lang)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Fiery Embrace (`DU BRUIT` -> `À LA VIE`) */}
      {beat.kind === 'thermal-embrace' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 text-center">
          {beatLocalMs < 760 && beat.textSub ? (
            <span className="font-mono text-[12px] tracking-[0.2em] uppercase text-[#F5F3EE]/92 [text-shadow:0_2px_16px_rgba(0,0,0,0.8)]">
              {t(beat.textSub, lang)}
            </span>
          ) : (
            beat.text && (
              <span
                className={`${condensedClass} text-[#F5F3EE] text-[clamp(3.8rem,11vw,9.5rem)] [text-shadow:0_4px_28px_rgba(0,0,0,0.6)]`}
              >
                {t(beat.text, lang)}
              </span>
            )
          )}
        </div>
      )}

      {/* Football Huddle Terracotta Duotone (`ENSEMBLE × 3`) */}
      {beat.kind === 'huddle-repeat' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-around px-4">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className="font-mono text-[11px] sm:text-[13px] tracking-[0.22em] uppercase text-[#F5F3EE] [text-shadow:0_1px_12px_rgba(0,0,0,0.75)]"
              style={{ opacity: beatLocalMs >= idx * 240 ? 1 : 0 }}
            >
              {t(beat.text!, lang)}
            </span>
          ))}
        </div>
      )}

      {/* Repeating Vertically Stacked Cutout Mask (`VIVANT. / VIVANT. / VIVANT.`) over live video */}
      {beat.kind === 'masked-word' && beat.text && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[#000000] text-[#FFFFFF] flex flex-col items-center justify-center overflow-hidden mix-blend-multiply"
        >
          {[0, 1, 2].map((row) => (
            <span
              key={row}
              className={`${condensedClass} block whitespace-nowrap leading-[0.80] text-[clamp(5.8rem,26vh,16rem)]`}
              style={{
                transform: `translate3d(${((beatProgress - 0.5) * (row === 1 ? -4 : 4)).toFixed(2)}%, 0, 0)`,
              }}
            >
              {t(beat.text!, lang)}
            </span>
          ))}
        </div>
      )}

      {/* Sunlit Desk Finale Push (existing high-res still + gentle CSS dust motes) */}
      {beat.kind === 'sunlit-still' && beat.image && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-[#0B0B0B]">
          <img
            src={beat.image}
            alt=""
            className="w-full h-full object-cover will-change-transform"
            style={{
              transform: `scale(${(1.0 + beatProgress * 0.055).toFixed(4)})`,
              filter: 'contrast(1.06) saturate(0.98) brightness(1.02)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 60% at 62% 38%, rgba(255,238,205,0.22) 0%, rgba(0,0,0,0) 70%)',
            }}
          />
        </div>
      )}

      {/* Solid Terracotta End Card (`À nous de bâtir.` -> *`À vous de garder.`*) */}
      {beat.kind === 'end-card' && (
        <div className="pointer-events-none absolute inset-0 z-20 bg-[#B8471E] flex flex-col items-center justify-center px-6 text-center">
          {beatLocalMs < 1350 && beat.textSub && (
            <span className="font-mono text-[12px] sm:text-[13px] tracking-[0.18em] uppercase text-[#F5F3EE]/92">
              {t(beat.textSub, lang)}
            </span>
          )}
          {beatLocalMs >= 1350 && beat.text && (
            <span
              className={`${scriptClass} text-[#FFFFFF] text-[clamp(3.6rem,9.8vw,8.2rem)] leading-[1.08]`}
            >
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Hard Cut to Pure Black */}
      {beat.kind === 'black-out' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[#000000]" />
      )}

      {/* Exposure Burn / Cyan Edge Flash Overlay */}
      <div
        ref={flashRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-[32] mix-blend-screen"
      />

      {/* 12fps Analog Film Grain */}
      <div
        ref={grainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[35] opacity-[0.06] mix-blend-soft-light"
        style={{ backgroundImage: FILM_GRAIN_BG }}
      />

      {/* Swipe Hint while Locked */}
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

      {/* Scroll Unlock Cue after finish / skip */}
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

      {/* Screening Room Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-40 transition-opacity duration-300 ${
          hudVisible || finished || isTerracottaBg ? 'opacity-100' : 'opacity-0'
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
                className={`inline-flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isWhiteBg
                    ? 'text-[#0B0B0B]/80 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                    : 'text-white/82 hover:text-white focus-visible:outline-white'
                }`}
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
              className={`inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isWhiteBg
                  ? 'text-[#0B0B0B]/80 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : 'text-white/82 hover:text-white focus-visible:outline-white'
              }`}
            >
              {soundMuted || !audioUnlocked ? (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <span
              dir="ltr"
              className={`text-[11px] font-mono-tabular tracking-[0.12em] ${
                isWhiteBg ? 'text-[#0B0B0B]/60' : 'text-white/60'
              }`}
            >
              {formatCounter(activeIdx + 1)} / {formatCounter(beats.length)}
            </span>
          </div>

          {!finished && (
            <button
              ref={skipBtnRef}
              type="button"
              onClick={handleSkip}
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.14em] transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isWhiteBg
                  ? 'text-[#0B0B0B]/80 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : 'text-white/82 hover:text-white focus-visible:outline-white'
              }`}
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
          aria-valuemax={beats.length}
          aria-valuenow={activeIdx + 1}
          tabIndex={0}
          onClick={handleRailClick}
          className="group relative w-full h-3 flex items-end cursor-pointer"
        >
          <div
            className={`relative w-full h-[1.5px] group-hover:h-[2.5px] transition-[height] duration-150 overflow-hidden ${
              isWhiteBg ? 'bg-[#0B0B0B]/18' : 'bg-white/18'
            }`}
          >
            <div
              ref={progressBarRef}
              style={{
                transformOrigin: isRtl ? 'right center' : 'left center',
                transform: `scaleX(${startUnlocked ? 1 : 0})`,
              }}
              className={`absolute inset-0 ${isWhiteBg ? 'bg-[#0B0B0B]/85' : 'bg-white/85'}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
