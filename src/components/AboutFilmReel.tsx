import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  Captions,
  ChevronDown,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ABOUT_COPY,
  AboutFilmFrame,
  ATRIUM_MONTAGE_BEATS,
  FILM_PARTS,
  FilmMontageBeat,
  FilmPartId,
  MontageClipRef,
  MontageFilterPreset,
  PROOF_COLLAGE_IMAGES,
  SCRIPT_VO_CUES,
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

const FILM_GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.82'/%3E%3C/svg%3E")`;

const FILTER_CSS: Record<MontageFilterPreset, string> = {
  none: 'none',
  archive: 'contrast(1.08) saturate(0.72) brightness(0.97) sepia(0.18)',
  'memory-8mm': 'url(#atrium-memory-8mm) contrast(1.04) saturate(1.08) brightness(1.02)',
  'memorial-16mm': 'url(#atrium-memorial-16mm) contrast(0.95) saturate(1.04) brightness(1.02) blur(0.45px)',
  'sage-archive': 'url(#atrium-sage-archive) contrast(1.08) saturate(0.92)',
  daylight: 'contrast(1.1) saturate(1.08) brightness(1.01)',
  'duotone-crema': 'url(#atrium-duotone-crema) contrast(1.26) saturate(1.12)',
  'duotone-rose': 'url(#atrium-duotone-rose) contrast(1.2)',
  'duotone-huddle': 'url(#atrium-duotone-huddle) contrast(1.22)',
  'negative-bw': 'url(#atrium-infrared-neg) contrast(1.18)',
  'infrared-wash': 'url(#atrium-infrared-wash) contrast(0.92) brightness(1.08)',
  'thermal-rage': 'url(#atrium-thermal-rage) contrast(1.38) brightness(1.08) saturate(1.16)',
  'thermal-ember': 'url(#atrium-thermal-ember) contrast(1.34) brightness(1.06) saturate(1.14)',
  'mono-high': 'grayscale(1) contrast(1.22) brightness(1.02)',
  'oxblood-push': 'url(#atrium-oxblood-eye) contrast(1.28) saturate(1.18)',
  'warm-glow': 'contrast(1.08) saturate(1.14) brightness(1.04) sepia(0.16)',
};

// Centered cinematic reference stage (S22–S27, ~2.06:1) with smooth motion per layer (1.55s across 4 layers)
const REF_STAGE_RATIO = 2.06;
const REF_STACK_TIMINGS_MS = [0, 1550, 3100, 4650] as const;
const REF_STACK_BOXES = [
  { left: 23.0, top: 9.0, width: 54.0, height: 82.0, zIndex: 10 }, // L1 anchor frame (center 50/50)
  { left: 17.0, top: 8.0, width: 66.0, height: 84.0, zIndex: 12 }, // L2 cold coffee archival (center 50/50)
  { left: 21.0, top: 16.0, width: 58.0, height: 68.0, zIndex: 14 }, // L3 sage receipt inset (center 50/50)
  { left: 16.0, top: 16.0, width: 68.0, height: 68.0, zIndex: 16 }, // L4 wide silent car bar (center 50/50)
] as const;
const REF_RESET_BOX = { left: 6.8, top: 13.2, width: 86.2, height: 75.8 } as const;
const REF_BLEED_STILL = '/film/a06_bleed.jpg';

// Exact 5-layer centered alternating-aspect live P2 stack matching Kiss Screenshots 72-76:
// L0 (locked Super-8 base) -> L1 (wide/tall) -> L2 (wide/short letterbox) -> L3 (narrow/tall cross) -> L4 (widest tight macro strip)
const P2_STACK_CONFIG: ReadonlyArray<{
  id: string;
  left: string;
  top: string;
  width: string;
  height: string;
  zIndex: number;
  cropScale: number;
  objectPosition: string;
}> = [
  { id: 'p2-second-cup', left: '23.0%', top: '9.0%', width: '55.0%', height: '82.0%', zIndex: 10, cropScale: 1.14, objectPosition: '56% 42%' },
  { id: 'p2-missed-dinner', left: '18.0%', top: '8.2%', width: '63.0%', height: '84.0%', zIndex: 16, cropScale: 1.2, objectPosition: '50% 38%' },
  { id: 'p2-late-again', left: '19.5%', top: '16.5%', width: '60.5%', height: '67.5%', zIndex: 17, cropScale: 1.1, objectPosition: '50% 42%' },
  { id: 'p2-silent-drive', left: '22.0%', top: '8.2%', width: '55.0%', height: '84.0%', zIndex: 18, cropScale: 1.12, objectPosition: '50% 44%' },
  { id: 'p2-every-night', left: '17.0%', top: '14.0%', width: '66.0%', height: '72.0%', zIndex: 19, cropScale: 1.17, objectPosition: '44% 36%' },
];
const P2_STACK_IDS = P2_STACK_CONFIG.map((c) => c.id);

const LEADER_DUST_FLECKS = [
  { x: 68, y: 22, s: 12, o: 0.55, phase: 0.1 },
  { x: 74, y: 54, s: 18, o: 0.42, phase: 0.35 },
  { x: 61, y: 78, s: 8, o: 0.6, phase: 0.52 },
  { x: 26, y: 31, s: 6, o: 0.48, phase: 0.68 },
  { x: 83, y: 36, s: 10, o: 0.35, phase: 0.82 },
  { x: 14, y: 66, s: 7, o: 0.5, phase: 0.2 },
] as const;

const EMBER_SPARKS = [
  { x: 12, y: 68, s: 3, d: 0.0 },
  { x: 24, y: 76, s: 2, d: 0.15 },
  { x: 37, y: 62, s: 4, d: 0.32 },
  { x: 49, y: 74, s: 2.5, d: 0.48 },
  { x: 63, y: 66, s: 3.5, d: 0.2 },
  { x: 77, y: 72, s: 2.5, d: 0.58 },
  { x: 88, y: 64, s: 3, d: 0.4 },
  { x: 44, y: 82, s: 2, d: 0.66 },
  { x: 56, y: 58, s: 2.5, d: 0.72 },
  { x: 71, y: 80, s: 3, d: 0.28 },
  { x: 19, y: 58, s: 2, d: 0.52 },
  { x: 82, y: 56, s: 2, d: 0.1 },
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
  'radial-gradient(ellipse 92% 84% at 50% 50%, rgba(255,235,212,0.92) 0%, rgba(207,90,46,0.46) 52%, rgba(0,0,0,0) 100%)';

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
  if (beat.echoClip) out.push(beat.echoClip);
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

  const timeline = useMemo(() => {
    let acc = 0;
    const ranges = beats.map((b) => {
      const start = acc;
      acc += b.durationMs;
      return { start, end: acc, duration: b.durationMs };
    });
    const stressIndices = beats
      .map((b, i) => (b.stress ? i : -1))
      .filter((i) => i >= 0);
    const stressStartMs = stressIndices.length > 0 ? ranges[stressIndices[0]].start : 0;
    const stressEndMs =
      stressIndices.length > 0 ? ranges[stressIndices[stressIndices.length - 1]].end : 1;
    return {
      ranges,
      totalMs: Math.max(1, acc),
      stressStartMs,
      stressSpanMs: Math.max(1, stressEndMs - stressStartMs),
    };
  }, [beats]);

  const firstVideoSrc = useMemo(
    () => beats.find((b) => b.clip?.src)?.clip?.src ?? null,
    [beats]
  );

  const [activeIdx, setActiveIdx] = useState<number>(() =>
    startUnlocked ? beats.length - 1 : 0
  );
  const [beatLocalMs, setBeatLocalMs] = useState<number>(() =>
    startUnlocked ? beats[beats.length - 1].durationMs : 0
  );
  const [playing, setPlaying] = useState<boolean>(() => !startUnlocked && !prefersReduced);
  const [finished, setFinished] = useState<boolean>(() => startUnlocked || prefersReduced);

  const p2StackIndices = useMemo(
    () => P2_STACK_IDS.map((id) => beats.findIndex((b) => b.id === id)),
    [beats]
  );

  // Sliding-window mounted video pool: keeps ONLY ~4-8 <video> decoders alive at once
  // so Chromium never hits its hardware WebMediaPlayer cap and stalls late scenes.
  // During the 5-layer P2 memory stack, keep all 5 stack clips mounted simultaneously so none freeze or drop.
  const mountedWindowSrcs = useMemo(() => {
    const set = new Set<string>();
    const current = beats[activeIdx];
    const isOpeningBufferWindow =
      current?.kind === 'countdown' ||
      current?.id === 'e1-library' ||
      current?.id === 'open-book-breath' ||
      current?.kind === 'ref-question' ||
      current?.id === 'question-pause';
    const startIdx = Math.max(0, activeIdx - 1);
    const endIdx = Math.min(beats.length - 1, activeIdx + (isOpeningBufferWindow ? 4 : 3));
    for (let i = startIdx; i <= endIdx; i++) {
      collectBeatClips(beats[i]).forEach((c) => set.add(c.src));
    }
    if (current && P2_STACK_IDS.includes(current.id)) {
      p2StackIndices.forEach((bi) => {
        if (bi >= 0) collectBeatClips(beats[bi]).forEach((c) => set.add(c.src));
      });
    }
    return Array.from(set);
  }, [activeIdx, beats, p2StackIndices]);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [swipeHint, setSwipeHint] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [showScript, setShowScript] = useState<boolean>(true);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [inspectedRulePart, setInspectedRulePart] = useState<FilmPartId>('p1');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [centerFlash, setCenterFlash] = useState<{
    kind: 'play' | 'pause';
    seq: number;
  } | null>(null);
  const [scrubHover, setScrubHover] = useState<{
    ratio: number;
    timeMs: number;
    partLabel: string;
  } | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const rulesOpenRef = useRef<boolean>(false);
  const rulesNavRef = useRef<HTMLElement | null>(null);
  rulesOpenRef.current = rulesOpen;
  const audioRef = useRef<FilmAudioEngine | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const videoSlotRefs = useRef<Record<string, HTMLDivElement | null>>({});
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
  const centerFlashTimerRef = useRef<number | null>(null);
  const isScrubbingRef = useRef<boolean>(false);
  const lastGrainTickRef = useRef<number>(0);
  const grainIntervalRef = useRef<number>(78);
  const lastTypeTickRef = useRef<number>(-1);
  const lastStackLayerRef = useRef<number>(-1);
  const lastCountdownDigitRef = useRef<number>(-1);
  const countdownHoldMsRef = useRef<number>(0);
  const lastPixelTickRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressThumbRef = useRef<HTMLDivElement | null>(null);
  const grainRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const gateLeakRef = useRef<HTMLDivElement | null>(null);
  const pixelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const s8TopCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const s8BotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const s8TopWrapRef = useRef<HTMLDivElement | null>(null);
  const s8BotWrapRef = useRef<HTMLDivElement | null>(null);
  const s8DivTopRef = useRef<HTMLDivElement | null>(null);
  const s8DivBotRef = useRef<HTMLDivElement | null>(null);
  const s8VignetteRef = useRef<HTMLDivElement | null>(null);
  const s8FlareRef = useRef<HTMLDivElement | null>(null);
  const s8SprocketRef = useRef<HTMLDivElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  playingRef.current = playing;
  finishedRef.current = finished;

  const shouldHideHeader = !finished;

  // Hide the top bar completely throughout the active film so it never overlaps the frame
  useEffect(() => {
    notifyHeaderHidden(shouldHideHeader);
    return () => {
      notifyHeaderHidden(false);
    };
  }, [shouldHideHeader]);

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

      // Determine which videos are visible right now + their razor-sharp 0px print box/layer styles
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
        extraFilter?: string;
        boxShadow?: string;
        clipPath?: string;
        feathered?: boolean;
        isS8Base?: boolean;
        loopInStack?: boolean;
        stackElapsedSec?: number;
      };

      const slots: ActiveSlot[] = [];

      const getStageRect = () => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
        const w = Math.min(vw, vh * REF_STAGE_RATIO);
        const h = w / REF_STAGE_RATIO;
        return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
      };

      const getFrameGeometry = (shape: FilmMontageBeat['frameShape'], isFullBleed?: boolean) => {
        if (isFullBleed) {
          return { left: '0%', top: '0%', width: '100%', height: '100%' };
        }
        switch (shape) {
          case 'soft-box':
            return { left: '26%', top: '16%', width: '48%', height: '68%' };
          case 'tall-pillar':
            return { left: '21%', top: '0%', width: '58%', height: '100%' };
          case 'wide-strip':
            return { left: '4%', top: '18%', width: '92%', height: '64%' };
          case 'archival-4-3':
            return { left: '16%', top: '9%', width: '68%', height: '82%' };
          case 'tight-box':
            return { left: '20%', top: '14%', width: '60%', height: '72%' };
          case 'tiny-center':
            return { left: '28%', top: '26%', width: '44%', height: '48%' };
          case 'nostalgic-8mm':
            return { left: '23.0%', top: '9.0%', width: '55.0%', height: '82.0%' };
          case 'echo-sandwich':
            return { left: '20%', top: '18%', width: '60%', height: '64%' };
          case 'wide-banner':
            return { left: '0%', top: '13%', width: '100%', height: '74%' };
          default:
            return { left: '7%', top: '11%', width: '86%', height: '78%' };
        }
      };

      const padBase = getFrameGeometry(beat.frameShape, beat.fullBleed);

      const p2StackPos = P2_STACK_IDS.indexOf(beat.id);

      if (p2StackPos >= 0) {
        // Persistent centered 5-layer live stack matching Kiss Screenshots 72-76:
        // All landed videos stay mounted, hard-edged (0px), and running continuously at 1.0× (looping if needed).
        const curAbsMs = timeline.ranges[idx].start + localMs;
        for (let li = 0; li <= p2StackPos; li++) {
          const cfg = P2_STACK_CONFIG[li];
          const layerBeatIdx = p2StackIndices[li];
          const layerBeat = layerBeatIdx >= 0 ? beats[layerBeatIdx] : undefined;
          const layerClip = layerBeat?.clip;
          if (!layerBeat || !layerClip) continue;
          const layerStartMs = timeline.ranges[layerBeatIdx]?.start ?? 0;
          const stackElapsedSec = Math.max(0, (curAbsMs - layerStartMs) / 1000);
          const isBase = li === 0;
          slots.push({
            ref: {
              ...layerClip,
              cropScale: cfg.cropScale,
              objectPosition: cfg.objectPosition,
            },
            zIndex: cfg.zIndex,
            left: cfg.left,
            top: cfg.top,
            width: cfg.width,
            height: cfg.height,
            borderRadius: '0px',
            opacity: 1,
            localOffsetSec: 0,
            clipAudioScale: 0,
            clipPath: isBase ? 'url(#atrium-s8-gate)' : undefined,
            extraFilter: isBase ? 'blur(0.42px) saturate(1.04) brightness(1.02)' : undefined,
            boxShadow: undefined,
            feathered: false,
            isS8Base: isBase,
            loopInStack: true,
            stackElapsedSec,
          });
        }
      } else if (
        beat.kind === 'entrance' ||
        beat.kind === 'leader-bridge' ||
        beat.kind === 'full-clip' ||
        beat.kind === 'contained-clip' ||
        beat.kind === 'infrared-bleach' ||
        beat.kind === 'duotone-crema' ||
        beat.kind === 'negative-burn' ||
        beat.kind === 'thermal-fight' ||
        beat.kind === 'pupil-marquee' ||
        beat.kind === 'heart-stack' ||
        beat.kind === 'brain-slash' ||
        beat.kind === 'huddle-repeat'
      ) {
        // Optional dimmed/blurred echo frame underneath sharp foreground print
        if (beat.echoClip) {
          const isSandwich = beat.frameShape === 'echo-sandwich';
          slots.push({
            ref: beat.echoClip,
            zIndex: 8,
            left: '0%',
            top: '0%',
            width: '100%',
            height: '100%',
            borderRadius: '0px',
            opacity: isSandwich ? 0.58 : 0.34,
            localOffsetSec: 0,
            clipAudioScale: 0,
            extraFilter: isSandwich ? 'blur(1.5px) brightness(0.62)' : 'blur(10px) brightness(0.55)',
          });
        }
        if (beat.clip) {
          const isNostalgic = beat.frameShape === 'nostalgic-8mm';
          const isNeg = beat.kind === 'negative-burn';
          const isIrWash = beat.kind === 'infrared-bleach';
          const isSandwich = beat.frameShape === 'echo-sandwich';
          const isHardFrame =
            beat.frameShape === 'tall-pillar' ||
            beat.frameShape === 'wide-banner' ||
            beat.frameShape === 'archival-4-3' ||
            isSandwich ||
            isNeg ||
            isIrWash;
          const shouldFeather = !beat.fullBleed && !isHardFrame && !isNostalgic;
          slots.push({
            ref: beat.clip,
            zIndex: 10,
            left: isIrWash ? '0%' : isNeg ? '0%' : padBase.left,
            top: isIrWash ? '10%' : isNeg ? '13%' : padBase.top,
            width: isIrWash ? '100%' : isNeg ? '100%' : padBase.width,
            height: isIrWash ? '80%' : isNeg ? '74%' : padBase.height,
            borderRadius: '0px',
            opacity: isIrWash ? 0.92 : 1,
            localOffsetSec: 0,
            clipAudioScale: 1,
            clipPath: isNostalgic ? 'url(#atrium-s8-gate)' : undefined,
            extraFilter: isIrWash
              ? 'blur(0.8px) saturate(1.12)'
              : isNostalgic
                ? 'blur(0.42px) saturate(1.04) brightness(1.02)'
                : undefined,
            boxShadow: beat.echoClip ? '0 22px 68px rgba(0,0,0,0.82)' : undefined,
            feathered: shouldFeather,
            isS8Base: isNostalgic,
          });
        }
      } else if (beat.kind === 'thermal-embrace' && beat.clip) {
        // GPU-friendly brightness dip on transition flip (avoids heavy live blur over SVG filter)
        const pDefocus = clamp01((localMs - 960) / 380);
        const dim = 1 - pDefocus * 0.42;
        slots.push({
          ref: beat.clip,
          zIndex: 10,
          left: padBase.left,
          top: padBase.top,
          width: padBase.width,
          height: padBase.height,
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: 0,
          clipAudioScale: 1,
          extraFilter: pDefocus > 0.01 ? `brightness(${dim.toFixed(2)})` : undefined,
          feathered: !beat.fullBleed && beat.frameShape === 'soft-box',
        });
      } else if (beat.kind === 'pixel-bridge' && beat.clip) {
        // Soft emerging daylight behind the RGB sub-pixel phosphor canvas
        const p = clamp01(localMs / Math.max(1, beat.durationMs));
        slots.push({
          ref: { ...beat.clip, cropScale: 1.18 - p * 0.08 },
          zIndex: 10,
          left: '0%',
          top: '0%',
          width: '100%',
          height: '100%',
          borderRadius: '0px',
          opacity: 0.3 + p * 0.7,
          localOffsetSec: 0,
          clipAudioScale: 0,
          extraFilter: `blur(${((1 - p) * 14).toFixed(1)}px) saturate(1.18)`,
        });
      } else if (beat.kind === 'terracotta-eye' && beat.clip) {
        // 3-stage Screenshot 36-38 vertical slit reveal splitting IT'S and TRUTH outward
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
        if (localMs >= 320) {
          const tOpen = clamp01((localMs - 320) / 720);
          const eased = 1 - Math.pow(1 - tOpen, 3);
          const targetW = Math.min(vw * 0.56, vh * 0.9);
          const curW = Math.max(4, Math.round(targetW * eased));
          const leftPx = Math.round((vw - curW) / 2);
          slots.push({
            ref: beat.clip,
            zIndex: 12,
            left: `${leftPx}px`,
            top: '0px',
            width: `${curW}px`,
            height: `${vh}px`,
            borderRadius: '0px',
            opacity: 1,
            localOffsetSec: 0.32,
            clipAudioScale: 0,
          });
        }
      } else if (beat.kind === 'ref-stack' && beat.clips?.length) {
        // Exact S22–S26 persistent 5-layer stack mapped inside centered 2.06:1 stage
        const stage = getStageRect();
        beat.clips.forEach((clipRef, layerIdx) => {
          const entryMs = REF_STACK_TIMINGS_MS[layerIdx];
          const box = REF_STACK_BOXES[layerIdx];
          if (entryMs === undefined || !box || localMs < entryMs) return;
          slots.push({
            ref: clipRef,
            zIndex: box.zIndex,
            left: `${Math.round(stage.x + (box.left / 100) * stage.w)}px`,
            top: `${Math.round(stage.y + (box.top / 100) * stage.h)}px`,
            width: `${Math.round((box.width / 100) * stage.w)}px`,
            height: `${Math.round((box.height / 100) * stage.h)}px`,
            borderRadius: '0px',
            opacity: 1,
            localOffsetSec: entryMs / 1000,
            clipAudioScale: 0,
            clipPath: layerIdx === 0 ? 'url(#atrium-film-torn-edge)' : undefined,
            boxShadow: layerIdx >= 2 ? '0 8px 32px rgba(0,0,0,0.45)' : undefined,
          });
        });
      } else if (beat.kind === 'ref-reset' && beat.clip) {
        // Exact S27 clean wide layout reset (`a02_espresso` Atrium Terracotta duotone)
        const stage = getStageRect();
        slots.push({
          ref: beat.clip,
          zIndex: 10,
          left: `${Math.round(stage.x + (REF_RESET_BOX.left / 100) * stage.w)}px`,
          top: `${Math.round(stage.y + (REF_RESET_BOX.top / 100) * stage.h)}px`,
          width: `${Math.round((REF_RESET_BOX.width / 100) * stage.w)}px`,
          height: `${Math.round((REF_RESET_BOX.height / 100) * stage.h)}px`,
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: 0,
          clipAudioScale: 1,
        });
      } else if (beat.kind === 'sprocket-intro' && beat.clip) {
        // Solo protagonist opening beat (`a01-manager`) — full moving clip with quiet typed question overlay
        slots.push({
          ref: beat.clip,
          zIndex: 10,
          left: padBase.left,
          top: padBase.top,
          width: padBase.width,
          height: padBase.height,
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: 0,
          clipAudioScale: 1,
        });
      } else if (beat.kind === 'nested-stack' && beat.clip) {
        // Focused 2-layer stress stack (`a08_runner` + `a09_sweat` strip — zero Part B spoilers)
        slots.push({
          ref: beat.clip,
          zIndex: 10,
          left: '4%',
          top: '6%',
          width: '92%',
          height: '88%',
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: 0,
          clipAudioScale: localMs < 1600 ? 1 : 0.45,
        });
        if (beat.clips?.[0] && localMs >= 1500) {
          slots.push({
            ref: beat.clips[0],
            zIndex: 14,
            left: '14%',
            top: '26%',
            width: '72%',
            height: '48%',
            borderRadius: '0px',
            opacity: 1,
            localOffsetSec: 1.5,
            clipAudioScale: 0,
            boxShadow: '0 22px 62px rgba(0,0,0,0.82)',
          });
        }
      } else if (beat.kind === 'masked-word' && beat.clips?.length) {
        const subIdx = Math.min(beat.clips.length - 1, Math.floor(localMs / 780));
        slots.push({
          ref: beat.clips[subIdx],
          zIndex: 10,
          left: '0%',
          top: '0%',
          width: '100%',
          height: '100%',
          borderRadius: '0px',
          opacity: 1,
          localOffsetSec: (subIdx * 780) / 1000,
          clipAudioScale: 0,
        });
      }

      // Focused preload window:
      // - During countdown: only e1_library so frame 1 opens immediately.
      // - During e1-library / breath / question / pause: look ahead 3 beats so P2 frames buffer cleanly before cutting in.
      // - Otherwise: active + next 2 beats (prevents HTTP stampede).
      const preloadSrcs = new Set<string>();
      const isOpeningBufferWindow =
        beat.id === 'e1-library' ||
        beat.id === 'open-book-breath' ||
        beat.kind === 'ref-question' ||
        beat.id === 'question-pause';
      const aheadLimit = beat.kind === 'countdown' ? 2 : isOpeningBufferWindow ? 3 : 2;
      for (let ahead = idx; ahead <= Math.min(beats.length - 1, idx + aheadLimit); ahead++) {
        collectBeatClips(beats[ahead]).forEach((c) => {
          if (beat.kind !== 'countdown' || preloadSrcs.size < 1) {
            preloadSrcs.add(c.src);
          }
        });
      }
      if (p2StackPos >= 0) {
        p2StackIndices.forEach((bi) => {
          if (bi >= 0) collectBeatClips(beats[bi]).forEach((c) => preloadSrcs.add(c.src));
        });
      }

      const activeMap = new Map<string, ActiveSlot>();
      slots.forEach((s) => activeMap.set(s.ref.src, s));
      const prevActive = activeSrcKeysRef.current;

      // Only operate on currently mounted sliding-window video elements
      mountedWindowSrcs.forEach((src) => {
        const vid = videoRefs.current[src];
        const slotEl = videoSlotRefs.current[src];
        if (!vid || !slotEl) return;

        const desiredPreload = preloadSrcs.has(src) ? 'auto' : 'metadata';
        if (vid.preload !== desiredPreload) {
          vid.preload = desiredPreload;
        }

        const slot = activeMap.get(src);
        if (slot) {
          const justActivated = !prevActive.has(src);
          const rate = slot.ref.playbackRate ?? 1;
          const rawElapsedSec =
            slot.stackElapsedSec !== undefined
              ? slot.stackElapsedSec
              : Math.max(0, localSec - slot.localOffsetSec);
          const targetSec = slot.ref.trimStart + rawElapsedSec * rate;
          if (vid.playbackRate !== rate) {
            vid.playbackRate = rate;
          }
          const wantLoop = Boolean(slot.loopInStack);
          if (vid.loop !== wantLoop) {
            vid.loop = wantLoop;
          }

          slotEl.style.visibility = 'visible';
          slotEl.style.opacity = String(slot.opacity);
          slotEl.style.zIndex = String(slot.zIndex);
          slotEl.style.left = slot.left;
          slotEl.style.top = slot.top;
          slotEl.style.width = slot.width;
          slotEl.style.height = slot.height;
          slotEl.style.borderRadius = slot.borderRadius;
          slotEl.style.clipPath = slot.clipPath ?? 'none';
          slotEl.style.boxShadow = slot.boxShadow ?? 'none';
          // Stepped ~10fps analog gate weave strictly on the Super-8 base layer (Layers 1-4 sit crisp & dead-center on top)
          if (slot.isS8Base && !prefersReduced) {
            const weaveMs = slot.stackElapsedSec !== undefined ? slot.stackElapsedSec * 1000 : localMs;
            const weaveTick = Math.floor(weaveMs / 100);
            const wx = (((weaveTick * 37) % 5) - 2) * 0.65;
            const wy = (((weaveTick * 17) % 5) - 2) * 0.8;
            const settle = p2StackPos <= 0 && weaveMs < 85 ? (1 - weaveMs / 85) * (1 - weaveMs / 85) * 4.5 : 0;
            const weaveTransform = `translate3d(${wx.toFixed(2)}px, calc(${wy.toFixed(2)}px + ${settle.toFixed(2)}%), 0)`;
            slotEl.style.transform = weaveTransform;
            // Keep mirror strips, dividers, vignette, flare & sprocket locked to the exact same physical gate weave
            const stripRefs = [
              s8TopWrapRef.current,
              s8BotWrapRef.current,
              s8DivTopRef.current,
              s8DivBotRef.current,
              s8VignetteRef.current,
              s8FlareRef.current,
              s8SprocketRef.current,
            ];
            for (let ri = 0; ri < stripRefs.length; ri++) {
              const node = stripRefs[ri];
              if (node) node.style.transform = weaveTransform;
            }
          } else {
            slotEl.style.transform = 'none';
          }
          if (slot.feathered) {
            const mask =
              'linear-gradient(to right, transparent 0%, #000 10%, #000 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 11%, #000 89%, transparent 100%)';
            slotEl.style.maskImage = mask;
            slotEl.style.webkitMaskImage = mask;
            slotEl.style.maskComposite = 'intersect';
            slotEl.style.webkitMaskComposite = 'source-in';
          } else {
            slotEl.style.maskImage = 'none';
            slotEl.style.webkitMaskImage = 'none';
          }

          vid.style.objectPosition = slot.ref.objectPosition ?? '50% 50%';
          vid.style.transform = `scale(${(slot.ref.cropScale ?? 1.0).toFixed(3)})`;
          const baseFilter = FILTER_CSS[slot.ref.filter ?? 'none'];
          const combinedFilter =
            slot.extraFilter && baseFilter !== 'none'
              ? `${baseFilter} ${slot.extraFilter}`
              : slot.extraFilter || baseFilter;
          vid.style.filter = combinedFilter;

          const wantsSound =
            allowAudio &&
            slot.ref.audioMode !== 'mute' &&
            slot.clipAudioScale > 0 &&
            (slot.ref.audioVolume ?? 0.6) > 0;
          vid.muted = !wantsSound;
          vid.volume = wantsSound
            ? Math.max(0, Math.min(1, (slot.ref.audioVolume ?? 0.6) * slot.clipAudioScale))
            : 0;

          // Only seek on cut entry (when > 0.15s away) or if drift exceeds 1.2s and not mid-seek.
          // Inside the looping P2 live stack, wrap target time modulo duration and measure circular drift so loops run seamlessly.
          const hasDur = Number.isFinite(vid.duration) && vid.duration > 0.2;
          const maxSec = hasDur ? Math.max(0, vid.duration - 0.05) : targetSec;
          const clampedTargetSec =
            slot.loopInStack && hasDur
              ? ((targetSec % vid.duration) + vid.duration) % vid.duration
              : Math.min(Math.max(0, targetSec), maxSec);
          const rawDrift = Math.abs(vid.currentTime - clampedTargetSec);
          const drift =
            slot.loopInStack && hasDur ? Math.min(rawDrift, vid.duration - rawDrift) : rawDrift;
          if (
            (justActivated && drift > 0.15 && vid.readyState >= 1) ||
            (!justActivated && drift > 1.2 && !vid.seeking && vid.readyState >= 2)
          ) {
            try {
              if (Number.isFinite(clampedTargetSec)) {
                vid.currentTime = clampedTargetSec;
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
          if (slotEl.style.visibility !== 'hidden') {
            slotEl.style.visibility = 'hidden';
            slotEl.style.opacity = '0';
          }
          if (vid.loop) vid.loop = false;
          vid.muted = true;
          if (!vid.paused) vid.pause();

          // Pre-seek upcoming clips once metadata is ready so cuts land cleanly on frame 1
          if (preloadSrcs.has(src) && vid.readyState >= 1 && !vid.seeking) {
            const nextBeatRef = beats
              .slice(idx + 1, idx + 4)
              .flatMap(collectBeatClips)
              .find((c) => c.src === src);
            if (nextBeatRef && Math.abs(vid.currentTime - nextBeatRef.trimStart) > 0.25) {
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
    [beats, mountedWindowSrcs, p2StackIndices, prefersReduced, timeline.ranges]
  );

  // Tactile RGB CRT sub-pixel phosphor zoom dissolving digital noise straight into sunlit reality
  const drawPixelBridge = useCallback((localMs: number, durationMs: number) => {
    const canvas = pixelCanvasRef.current;
    if (!canvas) return;
    const nowMs = performance.now();
    if (nowMs - lastPixelTickRef.current < 14) return;
    lastPixelTickRef.current = nowMs;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const p = clamp01(localMs / Math.max(1, durationMs));
    const fadeOut = clamp01(1 - (p - 0.55) / 0.45);

    ctx.clearRect(0, 0, w, h);

    // Base dark monitor glass warming into sunlit daylight bloom
    ctx.fillStyle = `rgba(10, 14, 12, ${(0.88 * fadeOut).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Zooming RGB sub-pixel phosphor grid (reference 00:14–00:16)
    const pitch = Math.round(5 + p * 12);
    const subW = Math.max(1, Math.floor(pitch / 3));
    const dotH = Math.max(2, pitch - 2);
    const offsetX = -Math.floor(((w / 2) * p * 0.45) % pitch);
    const offsetY = -Math.floor(((h / 2) * p * 0.45) % pitch);
    const alpha = Math.max(0.08, 0.85 * fadeOut);

    for (let y = offsetY; y < h; y += pitch) {
      const waveY = Math.sin((y / h) * Math.PI);
      for (let x = offsetX; x < w; x += pitch) {
        const wave = 0.42 + 0.58 * waveY * Math.sin((x / w) * Math.PI + p * 3.2);
        const a = (alpha * wave).toFixed(3);
        ctx.fillStyle = `rgba(218, 96, 52, ${a})`;
        ctx.fillRect(x, y, subW, dotH);
        ctx.fillStyle = `rgba(128, 224, 152, ${a})`;
        ctx.fillRect(x + subW, y, subW, dotH);
        ctx.fillStyle = `rgba(148, 206, 240, ${(alpha * wave * 0.78).toFixed(3)})`;
        ctx.fillRect(x + subW * 2, y, subW, dotH);
      }
    }

    // Center white/amber optical bloom clearing the pixels at the end
    const bloom = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * (0.28 + p * 0.72));
    bloom.addColorStop(0, `rgba(255, 248, 232, ${(0.22 + p * 0.62).toFixed(3)})`);
    bloom.addColorStop(0.55, `rgba(207, 90, 46, ${(0.24 * (1 - p * 0.6)).toFixed(3)})`);
    bloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
  }, []);

  // Paint live vertically-tiled Super-8 mirror strips (top = bottom slice, bottom = top slice) directly from the active <video>
  const drawS8MirrorStrips = useCallback((clipRef?: MontageClipRef) => {
    const topCanvas = s8TopCanvasRef.current;
    const botCanvas = s8BotCanvasRef.current;
    if (!topCanvas || !botCanvas || !clipRef) return;
    const vid = videoRefs.current[clipRef.src];
    if (!vid || vid.readyState < 2 || vid.videoWidth <= 0 || vid.videoHeight <= 0) return;

    const topCtx = topCanvas.getContext('2d');
    const botCtx = botCanvas.getContext('2d');
    if (!topCtx || !botCtx) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
    const wGate = vw * 0.55;
    const hGate = vh * 0.82;
    const hStrip = vh * 0.0835;
    const cw = 480;
    const ch = Math.max(32, Math.round(cw * (hStrip / Math.max(1, wGate))));
    if (topCanvas.width !== cw || topCanvas.height !== ch) {
      topCanvas.width = cw;
      topCanvas.height = ch;
      botCanvas.width = cw;
      botCanvas.height = ch;
    }

    const svw = vid.videoWidth;
    const svh = vid.videoHeight;
    const gateAspect = wGate / Math.max(1, hGate);
    const srcAspect = svw / Math.max(1, svh);

    let posX = 0.5;
    let posY = 0.5;
    if (clipRef.objectPosition) {
      const parts = clipRef.objectPosition.trim().split(/\s+/);
      if (parts[0]?.endsWith('%')) posX = clamp01(parseFloat(parts[0]) / 100);
      if (parts[1]?.endsWith('%')) posY = clamp01(parseFloat(parts[1]) / 100);
    }

    let cropW: number;
    let cropH: number;
    let sx0: number;
    let sy0: number;
    if (srcAspect > gateAspect) {
      cropH = svh;
      cropW = svh * gateAspect;
      sx0 = (svw - cropW) * posX;
      sy0 = 0;
    } else {
      cropW = svw;
      cropH = svw / gateAspect;
      sx0 = 0;
      sy0 = (svh - cropH) * posY;
    }

    const scale = Math.max(1, clipRef.cropScale ?? 1.0);
    const visW = cropW / scale;
    const visH = cropH / scale;
    const vx0 = sx0 + (cropW - visW) * posX;
    const vy0 = sy0 + (cropH - visH) * posY;

    const stripRatio = hStrip / Math.max(1, hGate);
    const sliceH = Math.max(1, visH * stripRatio);

    // Top peeking strip shows the lower portion of the same shot continuing upward
    topCtx.drawImage(vid, vx0, Math.max(0, vy0 + visH - sliceH), visW, sliceH, 0, 0, cw, ch);
    // Bottom peeking strip shows the upper portion of the same shot continuing downward
    botCtx.drawImage(vid, vx0, Math.max(0, vy0), visW, sliceH, 0, 0, cw, ch);
  }, []);

  const applyTimelineFrame = useCallback(
    (elapsed: number, forceReact = false) => {
      const { ranges, totalMs } = timeline;
      const clamped = Math.max(0, Math.min(totalMs, elapsed));

      const progressRatio = clamped / totalMs;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progressRatio.toFixed(4)})`;
      }
      if (progressThumbRef.current) {
        const pct = (isRtl ? 1 - progressRatio : progressRatio) * 100;
        progressThumbRef.current.style.left = `${pct.toFixed(3)}%`;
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
          // Opening library walk is intentionally raw & 100% dead silent — no leader clunk
        }

        if (isNewBeat) {
          if (beat.kind === 'marker-strike') {
            engine.fireOnce(`marker-${beat.id}`, () => engine.playMarkerSlash());
          } else if (beat.kind === 'leader-bridge') {
            engine.fireOnce(`leader-${beat.id}`, () => {
              if (beat.clip) {
                engine.playSpaceBreath();
              } else {
                engine.playLeaderScratch();
              }
            });
          } else if (beat.kind === 'ref-reset') {
            engine.fireOnce(`reset-${beat.id}`, () => engine.playResetSwell());
          } else if (beat.kind === 'pixel-bridge') {
            engine.fireOnce(`pixel-${beat.id}`, () => engine.playShutterClick());
          } else if (beat.burnFlash || beat.whiteFlash || beat.gateLeak === 'in' || beat.gateLeak === 'both') {
            engine.fireOnce(`burn-${beat.id}`, () => engine.playBurnWhoosh());
          }
          if (beat.impact === 'soft' || beat.impact === 'hard') {
            const impactKind = beat.impact;
            engine.fireOnce(`imp-${beat.id}`, () => engine.playImpact(impactKind));
          }
          if (beat.id === 'p4-p2-buzz') {
            engine.fireOnce('sting-buzz', () => engine.playBuzzSting());
          }
        }

        // P5 hinge: 0.9s total quiet -> 0.5s key-turn + subtle shop-door chime J-cut launching `Joy.`
        if (beat.id === 'p5-should-it-hold' && localMs >= 900) {
          engine.fireOnce('jcut-joy', () => engine.playDoorOpenChime());
        }

        // Exact reference typewriter ticks (0.0s–0.7s clicks -> silence)
        if (beat.kind === 'ref-question') {
          if (localMs < 760) {
            const fullText = beat.text ? t(beat.text, lang) : '';
            const count = Math.floor((localMs / 700) * fullText.length);
            if (count > lastTypeTickRef.current) {
              lastTypeTickRef.current = count;
              const ch = fullText[Math.max(0, count - 1)] ?? '';
              if (ch.trim()) engine.playKeyTick();
            }
          }
        } else if (beat.kind === 'sprocket-intro') {
          if (localMs < 1550) {
            const fullText = beat.text ? t(beat.text, lang) : '';
            const count = Math.floor((localMs / 1380) * fullText.length);
            if (count > lastTypeTickRef.current) {
              lastTypeTickRef.current = count;
              const ch = fullText[Math.max(0, count - 1)] ?? '';
              if (ch.trim()) engine.playKeyTick();
            }
          }
        } else {
          lastTypeTickRef.current = -1;
        }

        // 4-layer stack slap/click hits synced to entry times
        if (beat.kind === 'ref-stack') {
          let topLayer = -1;
          for (let li = 0; li < REF_STACK_TIMINGS_MS.length; li++) {
            if (localMs >= REF_STACK_TIMINGS_MS[li]) topLayer = li;
          }
          if (topLayer > lastStackLayerRef.current && topLayer >= 0) {
            lastStackLayerRef.current = topLayer;
            engine.playStackSlap(topLayer);
          }
        } else {
          lastStackLayerRef.current = -1;
        }

        const stressProgress = clamp01((clamped - timeline.stressStartMs) / timeline.stressSpanMs);
        engine.updateStressRiser(
          Boolean(beat.stress),
          stressProgress,
          Boolean(beat.suppressSynthHeartbeat)
        );
        engine.updatePulse(Boolean(beat.pulse), clamped, beat.pulseVolume ?? 1);
      } else {
        engine?.setProjectorActive(false);
        engine?.updateStressRiser(false, 0);
        engine?.updatePulse(false, clamped);
      }

      // Dynamic act-driven film grain: heavy/agitated in Stress -> dead zero in Silence/Hinge -> fine warm in Daylight/Return
      if (grainRef.current) {
        let gOpacity = 0.12;
        let gTick = 78;
        if (beat.id === 'dead-stop-silence' || beat.id === 'p5-should-it-hold' || beat.id === 'open-book-breath') {
          gOpacity = 0;
          gTick = 200;
        } else if (beat.id === 'epilogue-exhale' || beat.id === 'question-pause') {
          gOpacity = 0.02;
          gTick = 140;
        } else if (beat.kind === 'infrared-bleach') {
          gOpacity = 0.14;
          gTick = 76;
        } else if (beat.kind === 'leader-bridge' && !beat.clip) {
          gOpacity = 0.08;
          gTick = 92;
        } else if (beat.kind === 'leader-bridge' && beat.clip) {
          gOpacity = 0.02;
          gTick = 125;
        } else if (beat.kind === 'end-card' || beat.id === 'end-black') {
          gOpacity = 0.03;
          gTick = 115;
        } else if (beat.stress) {
          const sp = clamp01((clamped - timeline.stressStartMs) / timeline.stressSpanMs);
          gOpacity = 0.17 + sp * 0.07;
          gTick = Math.round(62 - sp * 16);
        } else if (beat.kind === 'countdown') {
          gOpacity = 0.14;
          gTick = 70;
        } else if (beat.pulse || beat.id === 'p5-joy' || beat.id === 'p5-relief' || beat.id === 'p5-pride' || beat.id === 'p6-return') {
          gOpacity = 0.06;
          gTick = 98;
        } else if (beat.frameShape === 'nostalgic-8mm') {
          gOpacity = 0.2;
          gTick = 64;
        } else if (beat.id === 'e2-ledger-finale') {
          gOpacity = 0.05;
          gTick = 105;
        }
        grainRef.current.style.opacity = gOpacity.toFixed(3);
        grainIntervalRef.current = gTick;
      }

      // Film burn / white optical flash wipe / leader flash overlay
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
        } else if (beat.whiteFlash && localMs < 90 && !prefersReduced) {
          const p = 1 - localMs / 90;
          flashRef.current.style.opacity = Math.min(1, p * 1.18).toFixed(3);
          flashRef.current.style.background = '#F5F3EE';
        } else if (beat.burnFlash && localMs < 145 && !prefersReduced) {
          const p = 1 - localMs / 145;
          flashRef.current.style.opacity = (Math.pow(p, 1.35) * 0.92).toFixed(3);
          flashRef.current.style.background =
            'radial-gradient(ellipse 96% 84% at 50% 42%, rgba(255,244,234,0.96) 0%, rgba(184,71,30,0.76) 55%, rgba(0,0,0,0) 100%)';
        } else if (beat.kind === 'thermal-embrace' && localMs >= 940 && localMs < 1080 && !prefersReduced) {
          const p = 1 - (localMs - 940) / 140;
          flashRef.current.style.opacity = (p * 0.42).toFixed(3);
          flashRef.current.style.background =
            'linear-gradient(90deg, rgba(130,232,255,0.52) 0%, rgba(0,0,0,0) 68%)';
        } else {
          flashRef.current.style.opacity = '0';
        }
      }

      // Screenshot_32-style subliminal 135ms/160ms liquid terracotta light-leak + rising white-out burn splice
      if (gateLeakRef.current) {
        const mode = beat.gateLeak;
        if (!mode || prefersReduced) {
          gateLeakRef.current.style.opacity = '0';
        } else {
          const inAmt =
            (mode === 'in' || mode === 'both') && localMs < 135
              ? Math.pow(1 - localMs / 135, 1.55)
              : 0;
          const tailStart = Math.max(0, range.duration - 160);
          const outAmt =
            (mode === 'out' || mode === 'both') && localMs > tailStart
              ? Math.pow(clamp01((localMs - tailStart) / 160), 1.8)
              : 0;
          const leakAmt = Math.max(inAmt, outAmt);
          gateLeakRef.current.style.opacity = leakAmt.toFixed(3);
          gateLeakRef.current.style.transform = `translate3d(0, ${((1 - leakAmt) * 14).toFixed(1)}%, 0)`;
        }
      }

      if (beat.kind === 'pixel-bridge') {
        drawPixelBridge(localMs, range.duration);
      }

      syncVideoPool(
        idx,
        localMs,
        playingRef.current && !finishedRef.current,
        audioUnlocked && !soundMuted && playingRef.current && !finishedRef.current
      );

      if (beat.frameShape === 'nostalgic-8mm' && beat.clip) {
        const isInP2Stack = P2_STACK_IDS.includes(beat.id);
        const baseIdx = isInP2Stack ? p2StackIndices[0] : -1;
        const s8Clip =
          baseIdx >= 0 && beats[baseIdx]?.clip
            ? {
                ...beats[baseIdx].clip!,
                cropScale: P2_STACK_CONFIG[0].cropScale,
                objectPosition: P2_STACK_CONFIG[0].objectPosition,
              }
            : beat.clip;
        drawS8MirrorStrips(s8Clip);
      }
    },
    [audioUnlocked, beats, drawPixelBridge, drawS8MirrorStrips, lang, p2StackIndices, prefersReduced, soundMuted, syncVideoPool, timeline]
  );

  // Sync immediate visual frame on mount/audio/play/activeIdx changes (binds newly mounted window refs immediately)
  useEffect(() => {
    applyTimelineFrame(elapsedRef.current, true);
  }, [activeIdx, applyTimelineFrame, audioUnlocked, finished, mountedWindowSrcs, playing, soundMuted]);

  // Master rAF clock (with ready-gate at end of countdown so e1_library opens with zero stall)
  useEffect(() => {
    if (prefersReduced) return;

    const tick = (now: number) => {
      if (playingRef.current && !finishedRef.current) {
        if (lastFrameTimeRef.current === null) lastFrameTimeRef.current = now;
        const dt = Math.min(80, Math.max(0, now - lastFrameTimeRef.current));
        lastFrameTimeRef.current = now;

        if (grainRef.current && now - lastGrainTickRef.current >= grainIntervalRef.current) {
          lastGrainTickRef.current = now;
          grainRef.current.style.backgroundPosition = `${Math.floor(Math.random() * 140)}px ${Math.floor(Math.random() * 140)}px`;
        }

        const countdownEnd = timeline.ranges[0]?.end ?? 0;
        const firstVid = firstVideoSrc ? videoRefs.current[firstVideoSrc] : null;
        let next = elapsedRef.current + dt;

        // Hold right before the cut out of countdown until e1_library buffers its first frames (max 3.2s safety cap)
        if (
          beats[0]?.kind === 'countdown' &&
          elapsedRef.current < countdownEnd &&
          next >= countdownEnd - 60 &&
          firstVid &&
          firstVid.readyState < 2 &&
          countdownHoldMsRef.current < 3200
        ) {
          countdownHoldMsRef.current += dt;
          next = Math.min(elapsedRef.current, countdownEnd - 60);
        }

        if (next >= timeline.totalMs) {
          elapsedRef.current = timeline.totalMs;
          applyTimelineFrame(timeline.totalMs, true);
          playingRef.current = false;
          finishedRef.current = true;
          setPlaying(false);
          setFinished(true);
          setHudVisible(true);
          audioRef.current?.updateStressRiser(false, 0);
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
  }, [applyTimelineFrame, beats, finished, firstVideoSrc, onFilmComplete, playing, prefersReduced, timeline.ranges, timeline.totalMs]);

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
      engine.updateStressRiser(false, 0);
      engine.updatePulse(false, elapsedRef.current);
    }
    wakeHud();
  }, [audioUnlocked, beats, soundMuted, wakeHud]);

  const seekToBeat = useCallback(
    (targetIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(beats.length - 1, targetIdx));
      const startMs = timeline.ranges[clampedIdx]?.start ?? 0;
      lastCountdownDigitRef.current = -1;
      countdownHoldMsRef.current = 0;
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

  const triggerCenterFlash = useCallback((kind: 'play' | 'pause') => {
    setCenterFlash((prev) => ({ kind, seq: (prev?.seq ?? 0) + 1 }));
    if (centerFlashTimerRef.current !== null) window.clearTimeout(centerFlashTimerRef.current);
    centerFlashTimerRef.current = window.setTimeout(() => setCenterFlash(null), 520);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (centerFlashTimerRef.current !== null) window.clearTimeout(centerFlashTimerRef.current);
    };
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => undefined);
    }
    wakeHud();
  }, [wakeHud]);

  const seekToMs = useCallback(
    (targetMs: number) => {
      const clampedMs = Math.max(0, Math.min(timeline.totalMs - 10, targetMs));
      lastCountdownDigitRef.current = -1;
      countdownHoldMsRef.current = 0;
      audioRef.current?.resetTimeline();
      elapsedRef.current = clampedMs;
      lastFrameTimeRef.current = null;
      if (finishedRef.current && clampedMs < timeline.totalMs * 0.99) {
        finishedRef.current = false;
        setFinished(false);
      }
      applyTimelineFrame(clampedMs, true);
      wakeHud();
    },
    [applyTimelineFrame, timeline.totalMs, wakeHud]
  );

  const handleTogglePlay = useCallback(
    (showBadge = true) => {
      void audioRef.current?.unlock().then((ok) => {
        if (ok) setAudioUnlocked(true);
      });
      if (finishedRef.current) {
        countdownHoldMsRef.current = 0;
        audioRef.current?.resetTimeline();
        elapsedRef.current = 0;
        finishedRef.current = false;
        playingRef.current = true;
        setFinished(false);
        setPlaying(true);
        if (showBadge) triggerCenterFlash('play');
        onReplayStart();
        applyTimelineFrame(0, true);
        return;
      }
      setPlaying((prev) => {
        const next = !prev;
        if (showBadge) triggerCenterFlash(next ? 'play' : 'pause');
        return next;
      });
      wakeHud();
    },
    [applyTimelineFrame, onReplayStart, triggerCenterFlash, wakeHud]
  );

  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-player-ui], button, a, nav, [role="slider"]')) return;
      handleTogglePlay(true);
    },
    [handleTogglePlay]
  );

  const handleStageDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-player-ui], button, a, nav, [role="slider"]')) return;
      handleToggleFullscreen();
    },
    [handleToggleFullscreen]
  );

  const handleSkip = useCallback(() => {
    elapsedRef.current = timeline.totalMs;
    playingRef.current = false;
    finishedRef.current = true;
    setPlaying(false);
    setFinished(true);
    setHudVisible(true);
    audioRef.current?.updateStressRiser(false, 0);
    audioRef.current?.updatePulse(false, timeline.totalMs);
    applyTimelineFrame(timeline.totalMs, true);
    onFilmComplete();
  }, [applyTimelineFrame, onFilmComplete, timeline.totalMs]);

  const handleReplay = useCallback(() => {
    void audioRef.current?.unlock().then((ok) => {
      if (ok) setAudioUnlocked(true);
    });
    lastCountdownDigitRef.current = -1;
    countdownHoldMsRef.current = 0;
    audioRef.current?.resetTimeline();
    elapsedRef.current = 0;
    lastFrameTimeRef.current = null;
    finishedRef.current = false;
    playingRef.current = true;
    setFinished(false);
    setPlaying(true);
    setHudVisible(true);
    triggerCenterFlash('play');
    onReplayStart();
    applyTimelineFrame(0, true);
  }, [applyTimelineFrame, onReplayStart, triggerCenterFlash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (window.scrollY > window.innerHeight * 0.4) return;
      const key = e.key.toLowerCase();
      if (e.code === 'Space' || key === 'k') {
        e.preventDefault();
        handleTogglePlay(true);
      } else if (key === 'j') {
        e.preventDefault();
        seekToMs(elapsedRef.current - 5000);
      } else if (key === 'l') {
        e.preventDefault();
        seekToMs(elapsedRef.current + 5000);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) {
          seekToBeat(activeIdxRef.current + (isRtl ? -1 : 1));
        } else {
          seekToMs(elapsedRef.current + (isRtl ? -5000 : 5000));
        }
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) {
          seekToBeat(activeIdxRef.current + (isRtl ? 1 : -1));
        } else {
          seekToMs(elapsedRef.current + (isRtl ? 5000 : -5000));
        }
      } else if (key === 'm') {
        e.preventDefault();
        handleToggleSound();
      } else if (key === 'c') {
        e.preventDefault();
        setShowScript((prev) => !prev);
        wakeHud();
      } else if (key === 'f') {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.code === 'Escape' && rulesOpenRef.current) {
        e.preventDefault();
        setRulesOpen(false);
      } else if (e.code === 'Escape' && !document.fullscreenElement && !finishedRef.current) {
        e.preventDefault();
        handleSkip();
      }
    };
    const onPointerDownOutside = (e: PointerEvent) => {
      if (!rulesOpenRef.current) return;
      const target = e.target as Node | null;
      if (rulesNavRef.current && target && !rulesNavRef.current.contains(target)) {
        setRulesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDownOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDownOutside);
    };
  }, [
    handleSkip,
    handleToggleFullscreen,
    handleTogglePlay,
    handleToggleSound,
    isRtl,
    seekToBeat,
    seekToMs,
    wakeHud,
  ]);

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

  const computeRailHover = useCallback(
    (clientX: number, rect: DOMRect) => {
      const rawRatio = (clientX - rect.left) / Math.max(1, rect.width);
      const ratio = clamp01(isRtl ? 1 - rawRatio : rawRatio);
      const timeMs = ratio * timeline.totalMs;
      let partLabel = '';
      for (let i = 0; i < timeline.ranges.length; i++) {
        if (timeMs >= timeline.ranges[i].start && timeMs <= timeline.ranges[i].end) {
          const p = FILM_PARTS.find((meta) => meta.id === beats[i]?.part);
          partLabel = p ? `${p.shortLabel} · ${p.label}` : '';
          break;
        }
      }
      return { ratio, timeMs, partLabel };
    },
    [beats, isRtl, timeline.ranges, timeline.totalMs]
  );

  const handleRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isScrubbingRef.current = true;
    const hover = computeRailHover(e.clientX, e.currentTarget.getBoundingClientRect());
    setScrubHover(hover);
    seekToMs(hover.timeMs);
  };

  const handleRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const hover = computeRailHover(e.clientX, e.currentTarget.getBoundingClientRect());
    setScrubHover(hover);
    if (isScrubbingRef.current) {
      seekToMs(hover.timeMs);
    }
  };

  const handleRailPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isScrubbingRef.current) {
      isScrubbingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const beat = beats[activeIdx] ?? beats[0];
  const partEntries = useMemo(
    () =>
      FILM_PARTS.map((meta) => {
        const startIdx = beats.findIndex((b) => b.part === meta.id);
        const partBeats = beats.filter((b) => b.part === meta.id);
        const totalMs = partBeats.reduce((sum, b) => sum + b.durationMs, 0);
        const blankCount = partBeats.filter((b) => {
          if (b.kind !== 'black-out') return false;
          const cue = SCRIPT_VO_CUES[b.id];
          return Boolean(cue && !cue.silent && cue.lines.length > 0);
        }).length;
        return {
          ...meta,
          startIdx,
          beatCount: partBeats.length,
          totalMs,
          blankCount,
        };
      }).filter((entry) => entry.startIdx >= 0),
    [beats]
  );
  const activePartMeta = useMemo(
    () => FILM_PARTS.find((p) => p.id === beat.part) ?? FILM_PARTS[0],
    [beat.part]
  );
  const inspectedRuleEntry = useMemo(
    () => partEntries.find((p) => p.id === inspectedRulePart) ?? partEntries[0],
    [partEntries, inspectedRulePart]
  );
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

  // Live Master Script VO measurement readout (exact timecode, active word highlight, real w/s pace)
  const currentTimeMs = (timeline.ranges[activeIdx]?.start ?? 0) + beatLocalMs;
  const totalSec = currentTimeMs / 1000;
  const tcMin = Math.floor(totalSec / 60);
  const tcSec = Math.floor(totalSec % 60);
  const tcTenths = Math.floor((totalSec * 10) % 10);
  const timecodeLabel = `${String(tcMin).padStart(2, '0')}:${String(tcSec).padStart(2, '0')}.${tcTenths}`;

  const voCue = SCRIPT_VO_CUES[beat.id];
  const voAnalysis = useMemo(() => {
    if (!voCue || voCue.silent) {
      return {
        silent: true,
        totalWords: 0,
        wps: 0,
        paceLabel: 'SILENCE',
        paceClass: 'text-white/55',
        activeLineIdx: 0,
        activeWordInLine: -1,
        lineWords: voCue?.lines[0]?.split(/\s+/) ?? [],
        nextLine: null as string | null,
      };
    }
    const perLineWords = voCue.lines.map((line) => line.trim().split(/\s+/).filter(Boolean));
    const totalWords = perLineWords.reduce((acc, w) => acc + w.length, 0);
    const durSec = Math.max(0.1, beat.durationMs / 1000);
    const wps = totalWords / durSec;
    const paceLabel =
      wps >= 3.5 ? 'TOO FAST' : wps >= 2.5 ? 'BRISK' : wps <= 1.25 ? 'SLOW' : 'NATURAL';
    const paceClass =
      wps >= 3.5
        ? 'text-[#FF8C66]'
        : wps >= 2.5
          ? 'text-[#FFD180]'
          : wps <= 1.25
            ? 'text-[#9FE2EE]'
            : 'text-[#B9F2C7]';

    const globalWordIdx = Math.min(
      Math.max(0, totalWords - 1),
      Math.floor(beatProgress * totalWords)
    );
    let cursor = 0;
    let activeLineIdx = 0;
    let activeWordInLine = 0;
    for (let i = 0; i < perLineWords.length; i++) {
      const len = perLineWords[i].length;
      if (globalWordIdx < cursor + len || i === perLineWords.length - 1) {
        activeLineIdx = i;
        activeWordInLine = Math.max(0, globalWordIdx - cursor);
        break;
      }
      cursor += len;
    }

    return {
      silent: false,
      totalWords,
      wps,
      paceLabel,
      paceClass,
      activeLineIdx,
      activeWordInLine,
      lineWords: perLineWords[activeLineIdx] ?? [],
      nextLine: voCue.lines[activeLineIdx + 1] ?? null,
    };
  }, [beat.durationMs, beatProgress, voCue]);

  const totalDurationSec = timeline.totalMs / 1000;
  const totalTimeLabel = `${Math.floor(totalDurationSec / 60)}:${String(Math.floor(totalDurationSec % 60)).padStart(2, '0')}`;
  const currentTimeShortLabel = `${tcMin}:${String(tcSec).padStart(2, '0')}`;

  return (
    <section
      ref={sectionRef}
      aria-label={isRtl ? 'فيلم من نحن' : lang === 'fr' ? 'Film Qui sommes-nous' : 'Who We Are film'}
      data-zone-tone={isWhiteBg ? 'light' : 'dark'}
      onPointerMove={wakeHud}
      onClick={handleStageClick}
      onDoubleClick={handleStageDoubleClick}
      className={`relative w-full h-[100dvh] overflow-hidden select-none cursor-pointer transition-colors duration-75 ${
        isTerracottaBg ? 'bg-[#B8471E] text-[#FFFFFF]' : isWhiteBg ? 'bg-[#F5F3EE] text-[#0B0B0B]' : 'bg-[#000000] text-[#FFFFFF]'
      }`}
    >
      {/* Inline SVG Filter Matrix Definitions (authentic analog stocks + Atrium Terracotta #B8471E) */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          {/* Glowing cellular terracotta/coral duotone (richer micro-contrast than flat brown) */}
          <filter id="atrium-duotone-crema" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.24 0.62 0.86 0.96 1.0" />
              <feFuncG type="table" tableValues="0.04 0.14 0.28 0.56 0.88" />
              <feFuncB type="table" tableValues="0.05 0.09 0.16 0.38 0.72" />
            </feComponentTransfer>
          </filter>

          {/* Rose/terracotta X-ray duotone for stacked heart beat */}
          <filter id="atrium-duotone-rose" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.14 0.56 0.84 0.97" />
              <feFuncG type="table" tableValues="0.03 0.11 0.30 0.72" />
              <feFuncB type="table" tableValues="0.05 0.14 0.32 0.74" />
            </feComponentTransfer>
          </filter>

          {/* Posterized sage-stone + vivid terracotta contour etch (screen-print energy) */}
          <filter id="atrium-duotone-huddle" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="discrete" tableValues="0.46 0.76 0.56 0.88" />
              <feFuncG type="discrete" tableValues="0.54 0.30 0.62 0.42" />
              <feFuncB type="discrete" tableValues="0.47 0.20 0.50 0.32" />
            </feComponentTransfer>
          </filter>

          {/* Soft eerie silver-infrared negative (lifted haze instead of crushed binary B&W) */}
          <filter id="atrium-infrared-neg" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.88 0.68 0.48 0.28 0.18" />
              <feFuncG type="table" tableValues="0.88 0.68 0.48 0.28 0.18" />
              <feFuncB type="table" tableValues="0.90 0.70 0.50 0.30 0.20" />
            </feComponentTransfer>
          </filter>

          {/* True false-color thermal camera: deep cool indigo/violet -> Atrium Terracotta #B8471E -> electric amber-white */}
          <filter id="atrium-thermal-rage" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.12 0.28 0.72 0.94 1.00" />
              <feFuncG type="table" tableValues="0.02 0.05 0.28 0.56 0.94" />
              <feFuncB type="table" tableValues="0.32 0.58 0.12 0.06 0.62" />
            </feComponentTransfer>
          </filter>

          {/* Incandescent thermal ember: obsidian -> crimson-terracotta #B8471E -> glowing amber-cream */}
          <filter id="atrium-thermal-ember" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.04 0.42 0.72 0.98 1.00" />
              <feFuncG type="table" tableValues="0.01 0.06 0.28 0.62 0.94" />
              <feFuncB type="table" tableValues="0.06 0.03 0.12 0.16 0.56" />
            </feComponentTransfer>
          </filter>

          {/* Terracotta rim-glow eye push opening Part B drop */}
          <filter id="atrium-oxblood-eye" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.06 0.42 0.78 0.96" />
              <feFuncG type="table" tableValues="0.02 0.08 0.26 0.68" />
              <feFuncB type="table" tableValues="0.03 0.05 0.14 0.54" />
            </feComponentTransfer>
          </filter>

          {/* Deeper memorial Super-8 grade matching Screenshot_72 (rich cocoa-espresso shadows, warm terracotta-ochre mids, luminous peach-cream halation) */}
          <filter id="atrium-memory-8mm" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1.14 0.09 0.01 0 0.025  0.03 0.90 0.02 0 0.015  0.01 0.03 0.70 0 0.008  0 0 0 1 0"
            />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.11 0.36 0.68 0.90 0.99" />
              <feFuncG type="table" tableValues="0.06 0.23 0.48 0.73 0.86" />
              <feFuncB type="table" tableValues="0.045 0.14 0.30 0.52 0.68" />
            </feComponentTransfer>
          </filter>

          {/* Shared analog 16mm memorial print stock for P2 stack L1-L4 (preserves green/blue/orange/daylight while lifting charcoal blacks & softening digital crispness) */}
          <filter id="atrium-memorial-16mm" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1.03 0.02 0.01 0 0.014  0.01 1.00 0.01 0 0.012  0.01 0.01 0.92 0 0.008  0 0 0 1 0"
            />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.085 0.30 0.58 0.82 0.96" />
              <feFuncG type="table" tableValues="0.082 0.29 0.56 0.80 0.94" />
              <feFuncB type="table" tableValues="0.075 0.27 0.53 0.77 0.91" />
            </feComponentTransfer>
          </filter>

          {/* Screenshot_33 overexposed rose-infrared negative wash (pale blush ghost world) */}
          <filter id="atrium-infrared-wash" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="1.00 0.99 0.97 0.92 0.88" />
              <feFuncG type="table" tableValues="0.96 0.88 0.79 0.70 0.62" />
              <feFuncB type="table" tableValues="0.97 0.90 0.82 0.74 0.68" />
            </feComponentTransfer>
          </filter>

          {/* Cool archival sage-green grade matching S23 outer layer */}
          <filter id="atrium-sage-archive" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.78 0.08 0.04 0 0  0.04 0.94 0.06 0 0.03  0.02 0.10 0.78 0 0.01  0 0 0 1 0"
            />
          </filter>

          {/* Subtle organic hand-torn vertical celluloid edge for S22 Layer 1 anchor */}
          <clipPath id="atrium-film-torn-edge" clipPathUnits="objectBoundingBox">
            <path d="M0.008,0 L0.992,0 L0.998,0.08 L0.990,0.19 L0.997,0.31 L0.991,0.44 L0.998,0.58 L0.989,0.72 L0.996,0.85 L0.990,1 L0.009,1 L0.002,0.86 L0.011,0.73 L0.003,0.60 L0.010,0.47 L0.002,0.34 L0.011,0.20 L0.004,0.09 Z" />
          </clipPath>

          {/* Dense micro-rough rounded-corner Super-8 gate matching Screenshot_72 organic celluloid edges */}
          <clipPath id="atrium-s8-gate" clipPathUnits="objectBoundingBox">
            <path d="M0.019,0.006 Q0.08,0.003 0.14,0.007 L0.21,0.004 L0.29,0.008 L0.36,0.005 L0.44,0.009 L0.53,0.004 L0.61,0.008 L0.69,0.005 L0.77,0.009 L0.84,0.004 L0.91,0.008 L0.96,0.005 Q0.988,0.006 0.993,0.024 L0.995,0.055 L0.991,0.088 L0.996,0.122 L0.992,0.155 L0.997,0.186 L0.993,0.218 L0.998,0.252 L0.991,0.285 L0.996,0.320 L0.993,0.354 L0.997,0.388 L0.990,0.422 L0.996,0.456 L0.992,0.490 L0.998,0.525 L0.993,0.558 L0.997,0.592 L0.991,0.628 L0.996,0.662 L0.992,0.695 L0.998,0.730 L0.993,0.764 L0.997,0.798 L0.991,0.832 L0.996,0.866 L0.992,0.900 L0.997,0.934 L0.992,0.965 Q0.988,0.988 0.965,0.993 L0.90,0.996 L0.82,0.992 L0.74,0.997 L0.66,0.993 L0.58,0.996 L0.49,0.992 L0.41,0.997 L0.33,0.993 L0.24,0.996 L0.16,0.992 L0.09,0.996 L0.032,0.993 Q0.008,0.989 0.005,0.966 L0.008,0.932 L0.003,0.898 L0.007,0.864 L0.002,0.830 L0.008,0.796 L0.004,0.762 L0.009,0.728 L0.003,0.694 L0.007,0.660 L0.002,0.625 L0.008,0.590 L0.004,0.556 L0.009,0.522 L0.003,0.488 L0.007,0.454 L0.002,0.420 L0.008,0.386 L0.003,0.352 L0.009,0.318 L0.004,0.284 L0.008,0.250 L0.002,0.216 L0.007,0.184 L0.003,0.152 L0.008,0.118 L0.003,0.086 L0.007,0.054 L0.005,0.025 Q0.008,0.009 0.019,0.006 Z" />
          </clipPath>

          {/* Organic vertical edges matched to #atrium-s8-gate for top/bottom peeking mirror strips */}
          <clipPath id="atrium-film-bleed-strip" clipPathUnits="objectBoundingBox">
            <path d="M0.005,0 L0.995,0 L0.997,0.14 L0.992,0.29 L0.998,0.45 L0.991,0.61 L0.996,0.77 L0.992,0.90 L0.986,1 L0.014,1 L0.008,0.89 L0.004,0.74 L0.009,0.58 L0.003,0.42 L0.008,0.26 L0.004,0.11 Z" />
          </clipPath>

          {/* Subtle uneven dark horizontal frameline gap between stacked Super-8 frames */}
          <clipPath id="atrium-frameline-cut" clipPathUnits="objectBoundingBox">
            <path d="M0.004,0.14 L0.12,0.08 L0.26,0.18 L0.41,0.06 L0.56,0.16 L0.72,0.07 L0.86,0.15 L0.996,0.10 L0.998,0.88 L0.88,0.92 L0.71,0.82 L0.54,0.94 L0.38,0.83 L0.22,0.92 L0.09,0.84 L0.002,0.90 Z" />
          </clipPath>

          {/* Gritty ink-torn letter edges matching Screenshot 34-35 stacked knockout typography */}
          <filter id="atrium-gritty-edge" x="-4%" y="-4%" width="108%" height="108%">
            <feTurbulence type="fractalNoise" baseFrequency="0.14 0.18" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Sliding-Window Video Pool (only ~4-8 decoders alive so late scenes never stall or render black) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none isolation-auto"
      >
        {mountedWindowSrcs.map((src) => (
          <div
            key={src}
            ref={(el) => {
              videoSlotRefs.current[src] = el;
            }}
            className="absolute overflow-hidden"
            style={{ visibility: 'hidden', opacity: 0 }}
          >
            <video
              ref={(el) => {
                videoRefs.current[src] = el;
              }}
              src={src}
              playsInline
              muted
              preload="auto"
              onLoadedMetadata={() => {
                if (playingRef.current && !finishedRef.current) {
                  applyTimelineFrame(elapsedRef.current, false);
                }
              }}
              onLoadedData={() => {
                const activeBeat = beats[activeIdxRef.current];
                if (activeBeat?.frameShape === 'nostalgic-8mm') {
                  const baseIdx = P2_STACK_IDS.includes(activeBeat.id) ? p2StackIndices[0] : -1;
                  const s8Clip = baseIdx >= 0 ? beats[baseIdx]?.clip : activeBeat.clip;
                  if (s8Clip?.src === src) {
                    drawS8MirrorStrips(s8Clip);
                  }
                }
              }}
              onSeeked={() => {
                const activeBeat = beats[activeIdxRef.current];
                if (activeBeat?.frameShape === 'nostalgic-8mm') {
                  const baseIdx = P2_STACK_IDS.includes(activeBeat.id) ? p2StackIndices[0] : -1;
                  const s8Clip = baseIdx >= 0 ? beats[baseIdx]?.clip : activeBeat.clip;
                  if (s8Clip?.src === src) {
                    drawS8MirrorStrips(s8Clip);
                  }
                }
              }}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Archival / Exact Screenshot_72 Super-8 Sprocket Filmstrip Gate + Live Same-Video Mirror Strips */}
      {(beat.frameShape === 'nostalgic-8mm' || beat.frameShape === 'archival-4-3') && (
        <>
          <div
            ref={beat.frameShape === 'nostalgic-8mm' ? s8VignetteRef : undefined}
            aria-hidden="true"
            className="pointer-events-none absolute z-[13]"
            style={{
              left: beat.frameShape === 'nostalgic-8mm' ? '23.0%' : '16%',
              top: '9.0%',
              width: beat.frameShape === 'nostalgic-8mm' ? '55.0%' : '68%',
              height: '82.0%',
              clipPath: beat.frameShape === 'nostalgic-8mm' ? 'url(#atrium-s8-gate)' : undefined,
              background:
                beat.frameShape === 'nostalgic-8mm'
                  ? 'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(255,214,174,0.05) 0%, rgba(0,0,0,0) 48%, rgba(22,10,6,0.44) 100%), linear-gradient(90deg, rgba(255,224,190,0.16) 0%, rgba(0,0,0,0) 5.5%, rgba(0,0,0,0) 94.5%, rgba(228,150,96,0.14) 100%), linear-gradient(180deg, rgba(255,228,196,0.20) 0%, rgba(0,0,0,0) 4%, rgba(0,0,0,0) 96%, rgba(255,214,176,0.18) 100%)'
                  : 'radial-gradient(ellipse 84% 82% at 50% 50%, rgba(0,0,0,0) 58%, rgba(12,8,6,0.52) 100%)',
            }}
          />
          {beat.frameShape === 'nostalgic-8mm' && (() => {
            const dustTick = Math.floor(beatLocalMs / 125);
            const showSpeck = dustTick % 3 !== 1;
            const speckX = 68 + ((dustTick * 29) % 8);
            const speckY = 74 + ((dustTick * 19) % 13);
            const flareShift = ((beatLocalMs / Math.max(1, beat.durationMs)) - 0.5) * 3.5;
            return (
              <>
                {/* Top live mirror strip (bottom edge of the exact same active video) */}
                <div
                  ref={s8TopWrapRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[23.0%] top-0 w-[55.0%] h-[8.35%] z-[11] overflow-hidden"
                  style={{ clipPath: 'url(#atrium-film-bleed-strip)' }}
                >
                  <canvas
                    ref={s8TopCanvasRef}
                    className="w-full h-full block"
                    style={{ filter: `${FILTER_CSS['memory-8mm']} blur(0.45px) brightness(0.95)` }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 68%, rgba(255,222,188,0.22) 100%)',
                    }}
                  />
                </div>

                {/* Bottom live mirror strip (top edge of the exact same active video) */}
                <div
                  ref={s8BotWrapRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[23.0%] top-[91.65%] w-[55.0%] h-[8.35%] z-[11] overflow-hidden"
                  style={{ clipPath: 'url(#atrium-film-bleed-strip)' }}
                >
                  <canvas
                    ref={s8BotCanvasRef}
                    className="w-full h-full block"
                    style={{ filter: `${FILTER_CSS['memory-8mm']} blur(0.45px) brightness(0.95)` }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(0deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 68%, rgba(255,222,188,0.22) 100%)',
                    }}
                  />
                </div>

                {/* Thin organic dark frameline dividers with subtle warm halation edge */}
                <div
                  ref={s8DivTopRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[22.8%] top-[8.15%] w-[55.4%] h-[1.05%] z-[14] bg-[#000000]"
                  style={{
                    clipPath: 'url(#atrium-frameline-cut)',
                    boxShadow: '0 -1px 3px rgba(255,204,158,0.22), 0 1px 3px rgba(255,204,158,0.22)',
                  }}
                />
                <div
                  ref={s8DivBotRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[22.8%] top-[90.80%] w-[55.4%] h-[1.05%] z-[14] bg-[#000000]"
                  style={{
                    clipPath: 'url(#atrium-frameline-cut)',
                    boxShadow: '0 -1px 3px rgba(255,204,158,0.22), 0 1px 3px rgba(255,204,158,0.22)',
                  }}
                />

                {/* Compact flush Super-8 sprocket perforation w/ razor-thin directional rim (Screenshot_72) */}
                <div
                  ref={s8SprocketRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute z-[15]"
                  style={{
                    left: '14.7%',
                    top: '38.2%',
                    width: '8.7%',
                    height: '22.0%',
                  }}
                >
                  <svg
                    viewBox="0 0 100 124"
                    preserveAspectRatio="none"
                    className="w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="atrium-s8-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#D8431C" stopOpacity="0.92" />
                        <stop offset="34%" stopColor="#E66C2E" stopOpacity="0.90" />
                        <stop offset="68%" stopColor="#FFE0B2" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#FFF6E6" stopOpacity="0.98" />
                      </linearGradient>
                      <linearGradient id="atrium-s8-magenta" x1="0%" y1="20%" x2="38%" y2="85%">
                        <stop offset="0%" stopColor="#A6387E" stopOpacity="0.52" />
                        <stop offset="100%" stopColor="#6D286E" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* Faint outer magenta/violet emulsion bleed along left arc */}
                    <rect
                      x="2.2"
                      y="3"
                      width="95"
                      height="118"
                      rx="18"
                      ry="18"
                      fill="none"
                      stroke="url(#atrium-s8-magenta)"
                      strokeWidth="3.2"
                    />
                    {/* Crisp black perforation cutout + razor-thin directional cream/orange rim */}
                    <rect
                      x="4"
                      y="3"
                      width="94"
                      height="118"
                      rx="17"
                      ry="17"
                      fill="#000000"
                      stroke="url(#atrium-s8-rim)"
                      strokeWidth="2.1"
                    />
                    {/* Tiny razor highlight strictly on the right/bottom-right inner lip */}
                    <path
                      d="M98,42 L98,104 Q98,121 81,121 L54,121"
                      fill="none"
                      stroke="#FFF9EC"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity="0.95"
                    />
                  </svg>
                </div>

                {/* Subtle drifting double-exposure lens flare (diamond highlight streak) */}
                <div
                  ref={s8FlareRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[23.0%] top-[9.0%] w-[55.0%] h-[82.0%] z-[14] overflow-hidden mix-blend-screen"
                  style={{ clipPath: 'url(#atrium-s8-gate)' }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `${(24 + flareShift).toFixed(1)}%`,
                      top: '18%',
                      width: '32%',
                      height: '11%',
                      background:
                        'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,242,226,0.30) 0%, rgba(247,207,168,0.11) 48%, rgba(0,0,0,0) 100%)',
                      transform: 'rotate(-8deg)',
                      filter: 'blur(3px)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(125deg, rgba(255,236,214,0.12) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 68%, rgba(247,192,146,0.10) 100%)',
                    }}
                  />
                  {/* Hair-thin tiny white pinprick dust speck */}
                  {showSpeck && (
                    <span
                      style={{
                        position: 'absolute',
                        left: `${speckX}%`,
                        top: `${speckY}%`,
                        width: '3px',
                        height: '4px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(255,248,236,0.78)',
                        background: 'rgba(20,10,6,0.65)',
                        opacity: 0.72,
                      }}
                    />
                  )}
                </div>
              </>
            );
          })()}
        </>
      )}

      {/* Subtle left-chest logo vignette specifically on `a08-nested-stack` runner plate */}
      {beat.kind === 'nested-stack' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5%] z-[11]"
          style={{
            background:
              'radial-gradient(ellipse 30% 40% at 38% 42%, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0) 72%)',
          }}
        />
      )}


      {/* ── Beat-Specific Graphic & Typography Layers ─────────────────────── */}

      {/* 35mm Academy Cinema Countdown Leader (3 -> 2 -> 1) in Atrium Terracotta */}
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
                  background: `conic-gradient(from 0deg, #CF5A2E 0deg ${deg.toFixed(1)}deg, transparent ${deg.toFixed(1)}deg 360deg)`,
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

      {/* RGB CRT Sub-Pixel Phosphor Zoom Optical Reset + Whisper Copy */}
      {beat.kind === 'pixel-bridge' && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden flex items-center justify-center">
          <canvas
            ref={pixelCanvasRef}
            width={240}
            height={135}
            className="w-full h-full object-cover"
          />
          {beat.text && (
            <span className="absolute z-10 font-mono text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#FFFFFF] [text-shadow:0_2px_14px_rgba(0,0,0,0.75)] px-6 text-center">
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Exact Reference Opening: Black Typed Question (0.0s–0.7s clicks -> 1.4s dead silence) */}
      {beat.kind === 'ref-question' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#000000] px-6">
          <p
            className={`${serifClass} text-[#F5F3EE] text-[clamp(1.05rem,1.8vw,1.55rem)] tracking-[0.015em]`}
          >
            {(() => {
              const full = t(beat.text, lang);
              const count = Math.min(full.length, Math.floor((beatLocalMs / 700) * full.length));
              return <span>{full.slice(0, count)}</span>;
            })()}
          </p>
        </div>
      )}

      {/* Centered 16mm/Super-8 Persistent Gate: clean top/bottom adjacent-frame bleed aligned to L1 */}
      {beat.kind === 'ref-stack' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[11]"
          style={{
            width: 'min(100vw, 206dvh)',
            height: 'min(100dvh, 48.5437vw)',
          }}
        >
          {/* Top adjacent filmstrip frame bleed (0% -> 9.0%) */}
          <div
            className="absolute overflow-hidden border-b-[4px] border-[#050505]"
            style={{
              left: '23.0%',
              top: '0%',
              width: '54.0%',
              height: '9.0%',
              clipPath: 'url(#atrium-film-bleed-strip)',
            }}
          >
            <img
              src={REF_BLEED_STILL}
              alt=""
              className="w-full h-full object-cover object-bottom scale-110"
              style={{ filter: 'blur(1.4px) sepia(0.28) saturate(0.88) brightness(0.86)' }}
            />
          </div>

          {/* Bottom adjacent filmstrip frame bleed (91.0% -> 100%) */}
          <div
            className="absolute overflow-hidden border-t-[4px] border-[#050505]"
            style={{
              left: '23.0%',
              top: '91.0%',
              width: '54.0%',
              height: '9.0%',
              clipPath: 'url(#atrium-film-bleed-strip)',
            }}
          >
            <img
              src={REF_BLEED_STILL}
              alt=""
              className="w-full h-full object-cover object-top scale-110"
              style={{ filter: 'blur(1.4px) sepia(0.32) saturate(0.85) brightness(0.82)' }}
            />
          </div>
        </div>
      )}

      {/* Exact S27 Clean Layout Reset: split left/right white italic serif ("It's" / "what keeps you awake…") */}
      {beat.kind === 'ref-reset' && beat.text && (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          style={{
            width: 'min(100vw, 206dvh)',
            height: 'min(100dvh, 48.5437vw)',
          }}
        >
          <span
            className={`${serifClass} absolute text-[#F5F3EE] text-[clamp(1rem,1.45vw,1.35rem)] leading-none -translate-y-1/2 [text-shadow:0_1px_12px_rgba(0,0,0,0.42)]`}
            style={{
              left: isRtl ? undefined : '28%',
              right: isRtl ? '28%' : undefined,
              top: '49.8%',
            }}
          >
            {t(beat.text, lang)}
          </span>
          {beat.textRight && (
            <span
              className={`${serifClass} absolute text-[#F5F3EE] text-[clamp(1rem,1.45vw,1.35rem)] leading-none -translate-y-1/2 [text-shadow:0_1px_12px_rgba(0,0,0,0.42)] transition-opacity duration-500`}
              style={{
                right: isRtl ? undefined : '24%',
                left: isRtl ? '24%' : undefined,
                top: '49.8%',
                opacity: clamp01((beatLocalMs - 520) / 380),
              }}
            >
              {t(beat.textRight, lang)}
            </span>
          )}
        </div>
      )}

      {/* Solo protagonist opening (`a01-manager`) — calm typed question over moody moving footage */}
      {beat.kind === 'sprocket-intro' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <div
            aria-hidden="true"
            className="absolute left-[15%] right-[15%] top-[9%] bottom-[9%]"
            style={{
              background:
                'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.08) 72%, rgba(0,0,0,0.48) 100%)',
            }}
          />
          <p
            className={`${serifClass} relative z-10 text-[#F5F3EE] text-[clamp(1.3rem,2.5vw,2.15rem)] tracking-[0.01em] [text-shadow:0_2px_18px_rgba(0,0,0,0.78)]`}
          >
            {(() => {
              const full = t(beat.text, lang);
              const count = Math.min(full.length, Math.floor((beatLocalMs / 1380) * full.length));
              return (
                <>
                  <span>{full.slice(0, count)}</span>
                  {beatLocalMs < 2450 && (
                    <span className="inline-block w-[1.5px] h-[0.95em] bg-[#CF5A2E] align-middle ms-0.5 animate-pulse" />
                  )}
                </>
              );
            })()}
          </p>
        </div>
      )}

      {/* Cellular Espresso Duotone (wide strip + asymmetric 2-part lead cluster) */}
      {beat.kind === 'duotone-crema' && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center ${
            beat.fullBleed
              ? 'justify-start gap-[12vw] px-[14%] sm:px-[18%]'
              : 'justify-between px-[11%] sm:px-[13%]'
          }`}
        >
          {beat.textLeft && (
            <span
              className={`${
                beat.fullBleed
                  ? 'font-sans font-semibold text-[11px] sm:text-[12px] leading-[1.32] tracking-[0.12em] uppercase whitespace-pre-line'
                  : isRtl
                    ? 'font-display'
                    : 'font-mono text-[11px] sm:text-[12px] tracking-[0.14em] uppercase'
              } text-[#F5F3EE]/95 [text-shadow:0_1px_14px_rgba(0,0,0,0.55)]`}
            >
              {t(beat.textLeft, lang)}
            </span>
          )}
          {beat.textRight && (
            <span
              className={`${
                beat.fullBleed
                  ? 'font-sans font-semibold text-[11px] sm:text-[12px] tracking-[0.14em] uppercase mt-[2.4em]'
                  : `${serifClass} text-[clamp(1.5rem,3vw,2.6rem)]`
              } text-[#F5F3EE] [text-shadow:0_2px_16px_rgba(0,0,0,0.55)]`}
            >
              {t(beat.textRight, lang)}
            </span>
          )}
        </div>
      )}

      {/* Stark Paper Flash Card + Furious 3-Stroke Black Marker Slash */}
      {beat.kind === 'marker-strike' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#F5F3EE]">
          <div className="relative inline-block px-10 py-5">
            <span
              className={`${serifClass} relative z-10 text-[#0B0B0B] text-[clamp(2.2rem,4.8vw,4.1rem)]`}
            >
              {t(beat.text, lang)}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 380 116"
              className="absolute -inset-x-8 -inset-y-4 w-[calc(100%+4rem)] h-[calc(100%+2rem)] z-20 pointer-events-none"
              fill="none"
              stroke="#0B0B0B"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {[
                { d: 'M14 58 C 115 36, 240 72, 366 48', start: 0.14, span: 0.18 },
                { d: 'M356 70 C 235 42, 108 78, 18 50', start: 0.30, span: 0.18 },
                { d: 'M8 42 C 138 82, 260 36, 372 62', start: 0.45, span: 0.18 },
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

      {/* 3-Stage Terracotta Eye Slit Reveal (Screenshots 36–38): IT'S -> TRUTH -> slit splits words outward -> pupil question */}
      {beat.kind === 'terracotta-eye' && (() => {
        const tOpen = clamp01((beatLocalMs - 320) / 720);
        const eased = 1 - Math.pow(1 - tOpen, 3);
        // Tight center gap (~0.5em) expanding smoothly outward as eye slit widens to ~56vw (capped cleanly on wide screens)
        const offsetVw = 3 + eased * 25;
        const truthOpacity = beatLocalMs >= 150 ? 1 : 0;
        const pupilTextOpacity = clamp01((beatLocalMs - 1020) / 280);
        return (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
            <span
              className={`${condensedClass} absolute text-[#FFFFFF] text-[clamp(3rem,6.4vw,5.8rem)] leading-none whitespace-nowrap will-change-transform`}
              style={{
                right: isRtl ? undefined : '50%',
                left: isRtl ? '50%' : undefined,
                transform: isRtl
                  ? `translate3d(${offsetVw.toFixed(2)}vw, 0, 0)`
                  : `translate3d(-${(offsetVw * 0.85).toFixed(2)}vw, 0, 0)`,
              }}
            >
              {beat.textLeft ? t(beat.textLeft, lang) : ''}
            </span>
            {beat.textSub && (
              <span
                className={`${serifClass} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#FFFFFF]/95 text-[clamp(0.9rem,1.4vw,1.15rem)] [text-shadow:0_1px_12px_rgba(0,0,0,0.88)] whitespace-nowrap`}
                style={{ opacity: pupilTextOpacity }}
              >
                {t(beat.textSub, lang)}
              </span>
            )}
            <span
              className={`${condensedClass} absolute text-[#FFFFFF] text-[clamp(3rem,6.4vw,5.8rem)] leading-none whitespace-nowrap will-change-transform`}
              style={{
                left: isRtl ? undefined : '50%',
                right: isRtl ? '50%' : undefined,
                opacity: truthOpacity,
                transform: isRtl
                  ? `translate3d(-${offsetVw.toFixed(2)}vw, 0, 0)`
                  : `translate3d(${(offsetVw * 0.85).toFixed(2)}vw, 0, 0)`,
              }}
            >
              {beat.textRight ? t(beat.textRight, lang) : ''}
            </span>
          </div>
        );
      })()}

      {/* Contained Frame Pinned Side Words (`RAW` / `HONEST` straddling feathered edges, progressive runner build, or 8mm whisper) */}
      {beat.kind === 'contained-clip' && (beat.textLeft || beat.textRight || beat.text) && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-between ${
            beat.id === 'a01-manager' ? 'px-[22%] sm:px-[23%]' : 'px-[3.5%]'
          }`}
        >
          {beat.text ? (
            <div className="w-full flex flex-col items-center justify-center px-6 text-center">
              <span
                className={`relative inline-block ${
                  beat.frameShape === 'nostalgic-8mm' || beat.textStyle === 'serif-italic'
                    ? `${serifClass} text-[#FFFFFF] text-[clamp(1.25rem,2.2vw,1.85rem)] max-w-2xl text-balance leading-[1.35] [text-shadow:0_2px_18px_rgba(0,0,0,0.82)]`
                    : 'font-mono text-[11px] sm:text-[12px] tracking-[0.18em] uppercase text-[#F5F3EE]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.85)]'
                }`}
                style={{ opacity: clamp01((beatLocalMs - 60) / 160) }}
              >
                {t(beat.text, lang)}
                {beat.id === 'p3-dont-quit' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none block h-[1.5px] bg-[#B8471E] mx-auto mt-2 origin-center"
                    style={{
                      width: `${Math.round(clamp01((beatLocalMs - 110) / 220) * 100)}%`,
                      opacity: clamp01((beatLocalMs - 90) / 120),
                    }}
                  />
                )}
              </span>
            </div>
          ) : (
            <>
              <span
                className="font-mono text-[11px] sm:text-[12px] font-semibold tracking-[0.18em] uppercase text-[#FFFFFF] [text-shadow:0_1px_14px_rgba(0,0,0,0.85)]"
              >
                {(() => {
                  if (!beat.textLeft) return '';
                  const full = t(beat.textLeft, lang);
                  if (!beat.progressiveText) return full;
                  const words = full.split(' ');
                  const shown = Math.max(1, Math.min(words.length, Math.floor((beatLocalMs / 750) * words.length) + 1));
                  return words.slice(0, shown).join(' ');
                })()}
              </span>
              <span
                className="font-mono text-[11px] sm:text-[12px] font-semibold tracking-[0.18em] uppercase text-[#FFFFFF] [text-shadow:0_1px_14px_rgba(0,0,0,0.85)] transition-opacity duration-200"
                style={{
                  opacity: beat.progressiveText ? (beatLocalMs >= 880 ? 1 : 0) : 1,
                }}
              >
                {beat.textRight ? t(beat.textRight, lang) : ''}
              </span>
            </>
          )}
        </div>
      )}

      {/* Screenshot_33 Overexposed Rose-Infrared Negative Wash (`SOMETIMES`) */}
      {beat.kind === 'infrared-bleach' && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden flex items-center justify-center">
          {/* Crimson/magenta light-leak glowing across top & bottom letterbox bands */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[16%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(212,26,54,0.86) 0%, rgba(235,96,132,0.52) 62%, rgba(255,244,244,0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[20%]"
            style={{
              background:
                'linear-gradient(0deg, rgba(255,248,242,0.92) 0%, rgba(226,38,76,0.72) 52%, rgba(255,244,244,0) 100%)',
            }}
          />
          {/* Subtle ghosted amber lens flare lights bleeding across lower edge */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 26% 24% at 32% 80%, rgba(255,204,132,0.52) 0%, rgba(0,0,0,0) 70%), radial-gradient(ellipse 24% 22% at 74% 78%, rgba(255,196,120,0.48) 0%, rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(255,236,240,0.34) 0%, rgba(255,242,240,0.22) 50%, rgba(255,236,240,0.38) 100%)',
            }}
          />
          {beat.text && (
            <span className="relative z-10 font-mono text-[11px] sm:text-[13px] tracking-[0.28em] uppercase text-[#FFFFFF] [text-shadow:0_0_16px_rgba(196,48,78,0.55),0_1px_8px_rgba(164,28,54,0.42)]">
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Soft Silver-Infrared Negative (`DE TRAVERS`) — bare sub-copy + edge-bleeding terracotta slam */}
      {beat.kind === 'negative-burn' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 overflow-hidden text-center">
          {beat.textSub && (
            <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#FFFFFF] [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
              {t(beat.textSub, lang)}
            </span>
          )}
          {beatLocalMs >= 180 && beat.text && (
            <span
              className={`${condensedClass} whitespace-nowrap text-[#CF5A2E] text-[clamp(5.2rem,18vw,16.5rem)] leading-[0.82] [text-shadow:0_0_24px_rgba(184,71,30,0.42)]`}
            >
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Focused 2-Layer Stress Stack (`PARFOIS ÇA TOURNE` / `SOUFFLE` / `trop vite|sans pause`) */}
      {beat.kind === 'nested-stack' && (
        <div className="pointer-events-none absolute inset-0 z-25">
          {beatLocalMs < 2450 && (
            <div className="absolute inset-x-[5%] top-1/2 -translate-y-1/2 flex items-center justify-between">
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F5F3EE]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.82)]">
                {beat.textLeft ? t(beat.textLeft, lang) : ''}
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F5F3EE]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.82)]">
                {beat.textRight ? t(beat.textRight, lang) : ''}
              </span>
            </div>
          )}

          {beatLocalMs >= 1500 && beatLocalMs < 2450 && beat.text && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className={`${condensedClass} text-[#CF5A2E] text-[clamp(4.6rem,13.5vw,12rem)] leading-none [text-shadow:0_0_28px_rgba(207,90,46,0.55)]`}
              >
                {t(beat.text, lang)}
              </span>
            </div>
          )}

          {beatLocalMs >= 2450 && beat.textSub && (
            <div className="absolute inset-x-[12%] top-1/2 -translate-y-1/2 flex items-center justify-between">
              {(() => {
                const [leftW = '', rightW = ''] = t(beat.textSub, lang).split('|');
                return (
                  <>
                    <span
                      className={`${serifClass} text-[#CBE8EE] text-[clamp(2.2rem,4.8vw,4rem)] [text-shadow:1px_0_0_rgba(184,71,30,0.75),0_2px_18px_rgba(0,0,0,0.65)]`}
                    >
                      {leftW}
                    </span>
                    <span
                      className={`${serifClass} text-[#F5F3EE] text-[clamp(2.2rem,4.8vw,4rem)] [text-shadow:0_2px_18px_rgba(0,0,0,0.65)]`}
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

      {/* Bridge: Clean Orbital Earth Sunrise Space Crossing (scratches/dust strictly reserved for clip-less leader) */}
      {beat.kind === 'leader-bridge' && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden ${
            beat.clip ? 'bg-transparent' : 'bg-[#000000]'
          }`}
        >
          {beat.clip ? (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 70% 62% at 50% 50%, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.08) 65%, rgba(0,0,0,0.22) 100%)',
              }}
            />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[9%]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(184,71,30,0.82) 0%, rgba(184,71,30,0.22) 38%, rgba(0,0,0,0) 100%)',
                }}
              />
              {[14, 34, 62, 81].map((pos, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="absolute inset-y-0 w-[1px] bg-[#F5F3EE]/28"
                  style={{
                    left: `${(pos + beatLocalMs * (idx % 2 ? 0.018 : -0.012) + 100) % 98}%`,
                    opacity: beatLocalMs % 240 < 160 ? 0.34 : 0.08,
                  }}
                />
              ))}
              {LEADER_DUST_FLECKS.map((f, idx) => {
                const visible = ((beatLocalMs / 260 + f.phase * 4) % 3) < 0.7;
                return (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="absolute rounded-[40%] bg-[#E9ECEB]"
                    style={{
                      left: `${f.x}%`,
                      top: `${f.y}%`,
                      width: `${f.s}px`,
                      height: `${Math.round(f.s * 1.35)}px`,
                      opacity: visible ? f.o : 0,
                      filter: 'blur(0.6px)',
                    }}
                  />
                );
              })}
            </>
          )}

          {!beat.clip && beatLocalMs < 950 && (
            <span className="relative z-10 font-mono text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#F5F3EE]/88">
              ▲
            </span>
          )}

          {beatLocalMs >= (beat.clip ? 600 : 950) && beatLocalMs < (beat.clip ? 2050 : 1900) && beat.textSub && (
            <span
              className="relative z-10 font-mono text-[11px] sm:text-[12px] tracking-[0.24em] uppercase text-[#F5F3EE]/94 [text-shadow:0_2px_18px_rgba(0,0,0,0.68)]"
              style={{ opacity: beat.clip ? clamp01((beatLocalMs - 600) / 450) : 1 }}
            >
              {t(beat.textSub, lang)}
            </span>
          )}

          {beatLocalMs >= (beat.clip ? 2050 : 1900) && beat.text && (
            <div className="relative z-10 overflow-hidden px-8 py-2">
              <span
                className={`${scriptClass} inline-block text-[#FFFFFF] text-[clamp(3.8rem,9.8vw,8.2rem)] leading-[1.08] [text-shadow:0_2px_26px_rgba(0,0,0,0.52)]`}
                style={{
                  clipPath: `inset(0 ${(1 - clamp01((beatLocalMs - (beat.clip ? 2050 : 1900)) / 1200)) * 100}% 0 0)`,
                }}
              >
                {t(beat.text, lang)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Optional Quiet Whispered Line on Closing Bookend (`e2-ledger-finale`) */}
      {beat.kind === 'entrance' && beat.text && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[16%] z-20 flex justify-center px-6 text-center">
          <span
            className={`${serifClass} text-[#F5F3EE]/92 text-[clamp(1.2rem,2.1vw,1.8rem)] [text-shadow:0_2px_18px_rgba(0,0,0,0.8)] transition-opacity duration-700`}
            style={{ opacity: clamp01((beatLocalMs - 550) / 700) }}
          >
            {t(beat.text, lang)}
          </span>
        </div>
      )}

      {/* Full-Bleed Daylight Micro-Copy (Poised Italic Serif + Single-Baseline Bold/Italic Collision) */}
      {beat.kind === 'full-clip' && (beat.text || beat.textLeft || beat.textRight || beat.textSub) && (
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
            beatLocalMs < 620 && beat.textSub ? (
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#F5F3EE]/92 [text-shadow:0_1px_14px_rgba(0,0,0,0.62)]">
                {t(beat.textSub, lang)}
              </span>
            ) : (
              <div className="inline-flex items-baseline gap-[0.2em] [text-shadow:0_2px_20px_rgba(0,0,0,0.58)]">
                {beat.textLeft && (
                  <span
                    className={`${condensedClass} text-[#FFFFFF] text-[clamp(2.4rem,4.6vw,4.1rem)] leading-none tracking-[-0.01em]`}
                  >
                    {t(beat.textLeft, lang)}
                  </span>
                )}
                {beat.textRight && (
                  <span
                    className={`${serifClass} text-[#FFFFFF] text-[clamp(2.5rem,4.8vw,4.3rem)] leading-none`}
                  >
                    {t(beat.textRight, lang)}
                  </span>
                )}
              </div>
            )
          ) : beat.textStyle === 'micro-whisper' ? (
            <div
              className={`w-full flex flex-col items-center justify-end h-full gap-2 text-center ${
                beat.frameShape === 'wide-strip'
                  ? 'pb-[22vh]'
                  : beat.frameShape === 'tight-box'
                    ? 'pb-[18vh]'
                    : 'pb-[14vh]'
              }`}
            >
              {beat.textLeft && beatLocalMs < 950 && (
                <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.24em] uppercase text-[#FFFFFF]/90 [text-shadow:0_2px_16px_rgba(0,0,0,0.88)]">
                  {t(beat.textLeft, lang)}
                </span>
              )}
              {beat.text && (!beat.textLeft || beatLocalMs >= 880) && (
                <span
                  className={`${serifClass} text-[#FFFFFF] text-[clamp(1.25rem,2.3vw,1.95rem)] [text-shadow:0_2px_20px_rgba(0,0,0,0.86)] transition-opacity duration-300`}
                  style={{ opacity: clamp01((beatLocalMs - (beat.textLeft ? 880 : 120)) / 320) }}
                >
                  {t(beat.text, lang)}
                </span>
              )}
            </div>
          ) : beat.textStyle === 'condensed' ? (
            beat.text && (
              <span
                className={`${condensedClass} text-[#FFFFFF] text-[clamp(3.6rem,9.5vw,7.8rem)] leading-none tracking-[0.01em] [text-shadow:0_4px_28px_rgba(0,0,0,0.45)]`}
              >
                {t(beat.text, lang)}
              </span>
            )
          ) : (
            beat.text && (
              <div className="flex flex-col items-center gap-3">
                <span
                  className={`${serifClass} text-[#FFFFFF] text-[clamp(1.3rem,2.3vw,2rem)] max-w-3xl text-balance leading-[1.38] [text-shadow:0_2px_18px_rgba(0,0,0,0.78)]`}
                  style={{ opacity: clamp01((beatLocalMs - 70) / 180) }}
                >
                  {t(beat.text, lang)}
                </span>
                {beat.id === 'p3-carry-it' && (
                  <span
                    aria-hidden="true"
                    className="block h-[2px] w-14 bg-[#B8471E]"
                    style={{ opacity: clamp01((beatLocalMs - 180) / 220) }}
                  />
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* Thermal Forge Slam (`OU UN PEU` / `DE RAGE.`) — colossal shadowless Atrium Terracotta */}
      {beat.kind === 'thermal-fight' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-2 text-center leading-[0.8]">
          {beat.textLeft && (
            <span
              className={`${condensedClass} whitespace-nowrap text-[#E25D2A] text-[clamp(5rem,18vw,15.5rem)]`}
            >
              {t(beat.textLeft, lang)}
            </span>
          )}
          {beatLocalMs >= 200 && beat.textRight && (
            <span
              className={`${condensedClass} whitespace-nowrap text-[#E25D2A] text-[clamp(5rem,18vw,15.5rem)]`}
            >
              {t(beat.textRight, lang)}
            </span>
          )}
        </div>
      )}

      {/* Centered Iris Statement (`WHEN IT'S` · `REAL` · `IT HOLDS.`) — clean grammar with subtle drift */}
      {beat.kind === 'pupil-marquee' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden px-6">
          <div
            className="flex items-center gap-[3.6vw] sm:gap-[4.6vw] whitespace-nowrap will-change-transform"
            style={{
              transform: `translate3d(${((beatProgress - 0.5) * -4).toFixed(2)}%, 0, 0)`,
            }}
          >
            <span className="font-mono text-[10px] sm:text-[12px] tracking-[0.22em] uppercase text-[#FFFFFF]/92 [text-shadow:0_1px_12px_rgba(0,0,0,0.78)]">
              {beat.textLeft ? t(beat.textLeft, lang) : ''}
            </span>
            <span
              className={`${condensedClass} text-[#FFFFFF] text-[clamp(4.2rem,11.5vw,9.8rem)] leading-none [text-shadow:0_2px_22px_rgba(0,0,0,0.88)]`}
            >
              {beat.text ? t(beat.text, lang) : ''}
            </span>
            <span className="font-mono text-[10px] sm:text-[12px] tracking-[0.22em] uppercase text-[#FFFFFF]/92 [text-shadow:0_1px_12px_rgba(0,0,0,0.78)]">
              {beat.textRight ? t(beat.textRight, lang) : ''}
            </span>
          </div>
        </div>
      )}

      {/* Heart MRI Stack — single hook phrase -> 4 crisp instant Atrium terracotta slams (`THAT'S WHAT WE` / `FIGHT FOR.`) */}
      {beat.kind === 'heart-stack' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center leading-[0.83]">
          {beatLocalMs < 520 && beat.textLeft ? (
            <span
              className={`${condensedClass} text-[#E25D2A] text-[clamp(3.2rem,8.4vw,7.2rem)] text-center px-6`}
            >
              {t(beat.textLeft, lang)}
            </span>
          ) : (
            [0, 1, 2, 3].map((row) => (
              <span
                key={row}
                className={`${condensedClass} text-[#E25D2A] text-[clamp(3.1rem,8vw,6.9rem)]`}
                style={{
                  opacity: beatLocalMs >= 520 + row * 165 ? 1 : 0,
                }}
              >
                {t(beat.text!, lang)}
              </span>
            ))
          )}
        </div>
      )}

      {/* Brain Scan + Clean White Typography (`YOU NEVER` / `FORGET`) + Razor-Thin Electric Cyan Slash Bar */}
      {beat.kind === 'brain-slash' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 sm:gap-3 overflow-hidden">
          {beat.textSub && (
            <span className="font-mono text-[10px] sm:text-[12px] tracking-[0.24em] uppercase text-[#FFFFFF]/92 [text-shadow:0_2px_12px_rgba(0,0,0,0.85)]">
              {t(beat.textSub, lang)}
            </span>
          )}
          <div className="relative inline-flex items-center justify-center">
            <span
              className={`${condensedClass} text-[#FFFFFF] text-[clamp(3.8rem,9.6vw,8.4rem)] leading-none tracking-[0.04em] [text-shadow:0_2px_20px_rgba(0,0,0,0.88)]`}
            >
              {t(beat.text, lang)}
            </span>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-[4px] sm:h-[6px] bg-gradient-to-r from-[#5BE6FF] via-[#FFFFFF] to-[#5BE6FF] shadow-[0_0_22px_rgba(91,230,255,0.88)]"
              style={{
                width: `${Math.round(clamp01((beatLocalMs - 240) / 280) * 140)}%`,
                opacity: beatLocalMs >= 240 ? 1 : 0,
              }}
            />
          </div>
        </div>
      )}

      {/* Dynamic Rapid-Fire Atrium Proof Collage ("THAT'S WHAT WE FIGHT FOR") */}
      {beat.kind === 'proof-collage' && (
        <div className="pointer-events-none absolute inset-0 z-20 bg-[#070707] flex items-center justify-center overflow-hidden">
          {PROOF_COLLAGE_IMAGES.map((src, idx) => {
            const slots = [
              { l: '4%', t: '6%', w: '28%', h: '34%' },
              { l: '36%', t: '4%', w: '30%', h: '28%' },
              { l: '70%', t: '8%', w: '26%', h: '36%' },
              { l: '6%', t: '52%', w: '26%', h: '38%' },
              { l: '38%', t: '64%', w: '28%', h: '30%' },
              { l: '70%', t: '54%', w: '26%', h: '36%' },
            ];
            const box = slots[idx] ?? slots[0];
            const show = beatLocalMs >= idx * 75;
            return (
              <div
                key={src}
                aria-hidden="true"
                className="absolute overflow-hidden"
                style={{
                  left: box.l,
                  top: box.t,
                  width: box.w,
                  height: box.h,
                  opacity: show ? 0.94 : 0,
                }}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </div>
            );
          })}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_50%,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.15)_72%,rgba(0,0,0,0.45)_100%)]"
          />
          {beat.text && (
            <span className="relative z-10 font-mono text-[11px] sm:text-[13px] tracking-[0.26em] uppercase text-[#FFFFFF] text-center px-6 [text-shadow:0_2px_18px_rgba(0,0,0,0.92)]">
              {t(beat.text, lang)}
            </span>
          )}
        </div>
      )}

      {/* Fiery Embrace -> Soft Defocused Ice-Cyan Gradient Flip + Drifting Embers */}
      {beat.kind === 'thermal-embrace' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 text-center overflow-hidden">
          {beatLocalMs < 960 ? (
            beat.textSub && (
              <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#FFFFFF]/95 [text-shadow:0_2px_14px_rgba(0,0,0,0.65)]">
                {t(beat.textSub, lang)}
              </span>
            )
          ) : (
            <div className="relative flex items-center justify-center w-full">
              {/* Subtle drifting ember/bokeh specks on temperature flip */}
              {EMBER_SPARKS.map((sp, idx) => {
                const pFlip = clamp01((beatLocalMs - 960) / Math.max(1, beat.durationMs - 960));
                const driftY = pFlip * -36 * (0.6 + sp.d);
                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className="absolute rounded-full bg-[#C9F4FF]"
                    style={{
                      left: `${sp.x}%`,
                      top: `${sp.y}%`,
                      width: `${sp.s}px`,
                      height: `${sp.s}px`,
                      opacity: (1 - pFlip * 0.5) * 0.72,
                      transform: `translate3d(0, ${driftY.toFixed(1)}px, 0)`,
                      filter: 'blur(0.4px)',
                    }}
                  />
                );
              })}
              {beat.text && (
                <span
                  className={`${condensedClass} whitespace-nowrap text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#C6EEFA] to-[#6BBED9] text-[clamp(4.2rem,14vw,12.5rem)] leading-[0.86]`}
                >
                  {t(beat.text, lang)}
                </span>
              )}
              {beatLocalMs < 1580 && beat.textSub && (
                <span className="absolute top-[52%] font-mono text-[9px] sm:text-[10px] tracking-[0.24em] uppercase text-[#FFFFFF]/72">
                  {t(beat.textSub, lang)}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Football Huddle Posterized Etch (`ENSEMBLE × 3` snap left -> center -> right) */}
      {beat.kind === 'huddle-repeat' && beat.text && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-around px-6">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className="font-mono text-[10px] sm:text-[12px] tracking-[0.26em] uppercase text-[#FFFFFF] [text-shadow:0_1px_10px_rgba(0,0,0,0.68)]"
              style={{ opacity: beatLocalMs >= idx * 230 ? 1 : 0 }}
            >
              {t(beat.text!, lang)}
            </span>
          ))}
        </div>
      )}

      {/* Triple-Stacked Clipped Knockout Typography (Screenshots 34–35): whole middle row, ~45% clipped top/bottom, mottled patina, rightward exit drift */}
      {beat.kind === 'masked-word' && beat.text && (() => {
        const exitPan = clamp01((beatLocalMs - (beat.durationMs - 560)) / 560);
        const exitEase = exitPan * exitPan;
        const driftX = (beatProgress - 0.5) * 1.8 + exitEase * 6.5;
        return (
          <>
            {/* Mottled thermal/acid patina trapped strictly inside letters */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[15]"
              style={{
                background:
                  'radial-gradient(ellipse 36% 62% at 22% 48%, rgba(74,116,104,0.88) 0%, rgba(74,116,104,0) 68%), radial-gradient(ellipse 38% 58% at 50% 52%, rgba(226,84,38,0.92) 0%, rgba(212,174,94,0.58) 54%, rgba(226,84,38,0) 76%), radial-gradient(ellipse 34% 66% at 80% 46%, rgba(216,178,96,0.82) 0%, rgba(62,102,94,0.68) 58%, rgba(0,0,0,0) 80%)',
                mixBlendMode: 'color',
              }}
            />
            {/* Heavy organic grain locked inside the masked word */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[16] opacity-[0.42] mix-blend-overlay"
              style={{ backgroundImage: FILM_GRAIN_BG }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-[#000000] text-[#FFFFFF] flex flex-col items-center justify-center overflow-hidden mix-blend-multiply"
            >
              <div
                className="flex flex-col items-center justify-center will-change-transform"
                style={{
                  transform: `translate3d(${driftX.toFixed(2)}%, 0, 0)`,
                  filter: 'url(#atrium-gritty-edge)',
                }}
              >
                {[0, 1, 2].map((row) => {
                  const show = row === 1 || beatLocalMs >= 360;
                  return (
                    <span
                      key={row}
                      className={`${condensedClass} block whitespace-nowrap leading-[0.86] text-[clamp(9.2rem,46vh,27rem)]`}
                      style={{
                        opacity: show ? 1 : 0,
                      }}
                    >
                      {t(beat.text!, lang)}
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        );
      })()}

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

      {/* Solid Atrium Terracotta End Card — Serif Typewriter Build -> Luminous lone script exhale */}
      {beat.kind === 'end-card' && (
        <div className="pointer-events-none absolute inset-0 z-20 bg-[#B8471E] flex flex-col items-center justify-center px-6 text-center">
          {beatLocalMs < 1550 && beat.textSub && (() => {
            const full = t(beat.textSub, lang);
            const count = Math.min(full.length, Math.floor((beatLocalMs / 1080) * full.length));
            return (
              <span
                className={`${isRtl ? 'font-display' : '[font-family:var(--font-film-serif)]'} text-[#FFFFFF] text-[clamp(1.35rem,2.4vw,2rem)] tracking-[0.01em]`}
              >
                {full.slice(0, count)}
                <span className="inline-block w-[1.5px] h-[0.95em] bg-[#FFFFFF]/85 align-middle ms-0.5 animate-pulse" />
              </span>
            );
          })()}
          {beatLocalMs >= 1550 && beat.text && (() => {
            const pGlow = clamp01((beatLocalMs - 1550) / 700);
            return (
              <span
                className={`${scriptClass} text-[#FFFFFF] text-[clamp(3.8rem,10.2vw,8.5rem)] leading-[1.08] [text-shadow:0_0_28px_rgba(255,244,232,0.28)]`}
                style={{
                  transform: `scale(${(0.96 + pGlow * 0.04).toFixed(3)})`,
                  opacity: clamp01((beatLocalMs - 1550) / 220),
                }}
              >
                {t(beat.text, lang)}
              </span>
            );
          })()}
        </div>
      )}

      {/* Hard Cut to Pure Black (with optional quiet centered wordmark on `end-black`) */}
      {beat.kind === 'black-out' && (
        <div
          aria-hidden={!beat.text}
          className="pointer-events-none absolute inset-0 z-20 bg-[#000000] flex items-center justify-center px-6 text-center"
        >
          {beat.text && (
            <div
              className="flex flex-col items-center gap-4"
              style={{ opacity: clamp01((beatLocalMs - 300) / 600) }}
            >
              <span className="font-brand-wordmark text-[#F5F3EE] text-[clamp(1.6rem,3.6vw,2.8rem)] tracking-[0.34em] uppercase">
                {t(beat.text, lang)}
              </span>
              <span aria-hidden="true" className="block h-[1.5px] w-11 bg-[#B8471E]" />
            </div>
          )}
        </div>
      )}

      {/* Screenshot_32-style Liquid Orange/Terracotta Gate Light-Leak + Rising White-Out Burn Wave */}
      <div
        ref={gateLeakRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(226,42,14,0.92) 0%, rgba(235,88,28,0.52) 18%, rgba(255,255,255,0) 36%, rgba(255,255,255,0) 64%, rgba(235,88,28,0.52) 82%, rgba(226,42,14,0.92) 100%), linear-gradient(0deg, rgba(255,252,248,0.96) 0%, rgba(255,232,208,0.68) 28%, rgba(255,232,208,0) 62%)',
        }}
        className="pointer-events-none absolute inset-0 z-[31] mix-blend-screen will-change-[opacity,transform]"
      />

      {/* Exposure Burn / White Flash Wipe / Cyan Edge Flash Overlay */}
      <div
        ref={flashRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-[32]"
      />

      {/* Dynamic Act-Driven 16mm Film Grain (opacity & cadence controlled in applyTimelineFrame) */}
      <div
        ref={grainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[35] mix-blend-overlay"
        style={{ backgroundImage: FILM_GRAIN_BG, opacity: 0.12 }}
      />

      {/* Always-visible Top-Right Part Tracker, Quick-Jump Navigator & Locked Rules Dropdown */}
      <nav
        ref={rulesNavRef}
        dir="ltr"
        data-player-ui
        aria-label="Film parts"
        className="absolute top-4 right-4 sm:top-5 sm:right-6 z-[42] flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)] cursor-default"
      >
        <div
          className={`inline-flex flex-wrap items-center justify-end gap-0.5 rounded-[4px] border px-1.5 py-1 backdrop-blur-sm ${
            isWhiteBg
              ? 'bg-[#F5F3EE]/82 border-[#0B0B0B]/15 text-[#0B0B0B]/70'
              : isTerracottaBg
                ? 'bg-black/32 border-white/22 text-white/80'
                : 'bg-black/70 border-white/14 text-white/70'
          }`}
        >
          {partEntries.map((entry) => {
            const isActive = entry.id === beat.part;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  seekToBeat(entry.startIdx);
                  setInspectedRulePart(entry.id);
                }}
                aria-current={isActive ? 'step' : undefined}
                title={`${entry.shortLabel} — ${entry.label}`}
                className={`px-2 py-1 rounded-[2px] font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isActive
                    ? isWhiteBg
                      ? 'bg-[#B8471E] text-white font-semibold focus-visible:outline-[#0B0B0B]'
                      : isTerracottaBg
                        ? 'bg-white text-[#B8471E] font-semibold focus-visible:outline-white'
                        : 'bg-[#B8471E] text-white font-semibold focus-visible:outline-white'
                    : isWhiteBg
                      ? 'hover:bg-[#0B0B0B]/10 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                      : 'hover:bg-white/12 hover:text-white focus-visible:outline-white'
                }`}
              >
                <span>{entry.shortLabel}</span>
                <span className="hidden md:inline opacity-80"> · {entry.label}</span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className={`mx-1 h-3.5 w-[1px] ${
              isWhiteBg ? 'bg-[#0B0B0B]/20' : 'bg-white/20'
            }`}
          />

          <button
            type="button"
            onClick={() => {
              setRulesOpen((prev) => {
                const next = !prev;
                if (next) setInspectedRulePart(beat.part);
                return next;
              });
            }}
            aria-expanded={rulesOpen}
            aria-controls="film-part-rules-panel"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-[2px] font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
              rulesOpen
                ? isWhiteBg
                  ? 'bg-[#0B0B0B] text-white focus-visible:outline-[#0B0B0B]'
                  : isTerracottaBg
                    ? 'bg-white text-[#B8471E] focus-visible:outline-white'
                    : 'bg-white/18 text-white focus-visible:outline-white'
                : isWhiteBg
                  ? 'hover:bg-[#0B0B0B]/10 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : 'hover:bg-white/12 hover:text-white focus-visible:outline-white'
            }`}
          >
            <Lock className="w-2.5 h-2.5 opacity-85" aria-hidden="true" />
            <span>Rules</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform duration-150 ${
                rulesOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {rulesOpen && inspectedRuleEntry && (
          <div
            id="film-part-rules-panel"
            role="region"
            aria-label="Locked part rules"
            className={`w-[min(420px,calc(100vw-2rem))] max-h-[calc(100dvh-7.5rem)] overflow-y-auto rounded-[4px] border p-3.5 sm:p-4 text-left shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md ${
              isWhiteBg
                ? 'bg-[#F5F3EE]/95 border-[#0B0B0B]/18 text-[#0B0B0B]'
                : 'bg-[#0B0B0B]/92 border-white/16 text-[#F5F3EE]'
            }`}
          >
            {/* Part Selector Strip inside Dropdown */}
            <div className="flex flex-wrap gap-1 pb-2.5 mb-3 border-b border-current/12">
              {partEntries.map((entry) => {
                const selected = entry.id === inspectedRuleEntry.id;
                const isLive = entry.id === beat.part;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setInspectedRulePart(entry.id)}
                    className={`px-2 py-0.5 rounded-[2px] font-mono-tabular text-[9px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#B8471E] text-white font-semibold'
                        : isWhiteBg
                          ? 'bg-[#0B0B0B]/6 text-[#0B0B0B]/70 hover:bg-[#0B0B0B]/12'
                          : 'bg-white/6 text-white/70 hover:bg-white/14'
                    }`}
                  >
                    {entry.shortLabel}
                    {isLive ? ' •' : ''}
                  </button>
                );
              })}
            </div>

            {/* Header & Stats */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#E26A3F] font-semibold">
                  {inspectedRuleEntry.shortLabel} · {inspectedRuleEntry.label}
                </p>
                <p className="font-mono-tabular text-[10px] opacity-65 mt-0.5">
                  {(inspectedRuleEntry.totalMs / 1000).toFixed(1)}s · {inspectedRuleEntry.beatCount} beats ·{' '}
                  {inspectedRuleEntry.blankCount > 0
                    ? `${inspectedRuleEntry.blankCount} blank missing`
                    : '0 blank missing'}
                </p>
              </div>
              {inspectedRuleEntry.id !== beat.part && (
                <button
                  type="button"
                  onClick={() => seekToBeat(inspectedRuleEntry.startIdx)}
                  className={`px-2 py-1 rounded-[2px] border font-mono-tabular text-[9px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                    isWhiteBg
                      ? 'border-[#0B0B0B]/20 hover:bg-[#0B0B0B] hover:text-white'
                      : 'border-white/20 hover:bg-white hover:text-[#0B0B0B]'
                  }`}
                >
                  Jump here
                </button>
              )}
            </div>

            {/* Core 4 Part Pillars */}
            <dl className="space-y-2 text-[11.5px] leading-[1.45] mb-3">
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] opacity-55">
                  Script / VO
                </dt>
                <dd className="mt-0.5">{inspectedRuleEntry.rules.script}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] opacity-55">
                  Framing
                </dt>
                <dd className="mt-0.5">{inspectedRuleEntry.rules.framing}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] opacity-55">
                  Cuts &amp; Pace
                </dt>
                <dd className="mt-0.5">{inspectedRuleEntry.rules.cuts}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] opacity-55">
                  Sound
                </dt>
                <dd className="mt-0.5">{inspectedRuleEntry.rules.sound}</dd>
              </div>
            </dl>

            {/* Locked Rules Checklist */}
            <div className="pt-2.5 border-t border-current/12">
              <p className="font-mono-tabular text-[9px] uppercase tracking-[0.14em] opacity-55 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                Locked Rules
              </p>
              <ul className="space-y-1 text-[11.5px] leading-[1.42]">
                {inspectedRuleEntry.rules.locked.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#E26A3F]"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </nav>

      {/* Toggleable Live Master Script VO Timing & Pace Guide */}
      {showScript && voCue && !voCue.hidden && (
        <div
          dir="ltr"
          className={`pointer-events-none absolute inset-x-0 z-[38] px-4 sm:px-8 transition-all duration-150 ${
            finished ? 'bottom-24' : 'bottom-12'
          }`}
        >
          <div className="mx-auto max-w-4xl bg-black/78 border border-white/15 backdrop-blur-sm px-4 py-2.5 sm:px-5 sm:py-3 text-left shadow-[0_8px_32px_rgba(0,0,0,0.55)]">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-1.5 mb-1.5 border-b border-white/12 font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.14em]">
              <div className="flex items-center gap-3 text-white/85">
                <span className="text-[#FF8C66] font-semibold">
                  {activePartMeta.shortLabel} · {activePartMeta.label}
                </span>
                <span className="text-white/50">·</span>
                <span className="text-white/90 font-semibold">{timecodeLabel}</span>
                <span className="text-white/50">·</span>
                <span>{(beat.durationMs / 1000).toFixed(2)}s</span>
                <span className="text-white/50">·</span>
                <span className="text-white/65">{voCue.tone}</span>
              </div>
              <div className="flex items-center gap-3">
                {!voAnalysis.silent && (
                  <span className="text-white/60">
                    {voAnalysis.totalWords} words
                    {voCue.lines.length > 1
                      ? ` · line ${voAnalysis.activeLineIdx + 1}/${voCue.lines.length}`
                      : ''}
                  </span>
                )}
                <span className={`font-semibold ${voAnalysis.paceClass}`}>
                  {voAnalysis.silent
                    ? 'SILENCE'
                    : `${voAnalysis.paceLabel} · ${voAnalysis.wps.toFixed(1)} w/s`}
                </span>
              </div>
            </div>

            {voAnalysis.silent ? (
              <p className="font-mono text-[12px] sm:text-[13px] tracking-[0.06em] text-white/55 italic">
                {voCue.lines[0]}
              </p>
            ) : (
              <div className="space-y-1">
                <p className="text-[14px] sm:text-[17px] leading-[1.35] font-medium tracking-[0.005em]">
                  {voAnalysis.lineWords.map((word, wi) => {
                    const isCurrent = wi === voAnalysis.activeWordInLine;
                    const isPast = wi < voAnalysis.activeWordInLine;
                    return (
                      <span
                        key={wi}
                        className={
                          isCurrent
                            ? 'text-[#FFFFFF] bg-[#B8471E]/85 px-1 -mx-0.5 rounded-[2px]'
                            : isPast
                              ? 'text-[#FFFFFF]/92'
                              : 'text-[#FFFFFF]/42'
                        }
                      >
                        {word}{' '}
                      </span>
                    );
                  })}
                </p>
                {voAnalysis.nextLine && (
                  <p className="text-[11px] sm:text-[12px] text-white/42 truncate">
                    Next → {voAnalysis.nextLine}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Swipe Hint while Locked */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute bottom-16 inset-x-0 z-40 flex justify-center transition-opacity duration-300 ${
          swipeHint && !finished && !showScript ? 'opacity-100' : 'opacity-0'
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

      {/* YouTube-style Brief Center Play / Pause Flash Indicator */}
      {centerFlash && (
        <div
          key={centerFlash.seq}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[41] flex items-center justify-center"
        >
          <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-black/58 text-white backdrop-blur-xs shadow-[0_6px_28px_rgba(0,0,0,0.45)] animate-[ping_500ms_cubic-bezier(0.22,1,0.36,1)_1_forwards]">
            {centerFlash.kind === 'play' ? (
              <Play className="w-7 h-7 sm:w-8 sm:h-8 translate-x-0.5 fill-white" />
            ) : (
              <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-white" />
            )}
          </div>
        </div>
      )}

      {/* Screening Room Controls (YouTube-style scrub rail, timecode, fullscreen) */}
      <div
        data-player-ui
        className={`absolute inset-x-0 bottom-0 z-40 cursor-default transition-opacity duration-300 ${
          hudVisible || !playing || finished || isTerracottaBg || showScript
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      >
        {/* Scrubbable Progress Rail with Part Boundary Ticks & Hover Timestamp Tooltip */}
        <div
          role="slider"
          aria-label={isRtl ? 'تقدم الفيلم' : lang === 'fr' ? 'Progression du film' : 'Film progress'}
          aria-valuemin={0}
          aria-valuemax={Math.round(timeline.totalMs / 1000)}
          aria-valuenow={Math.round(currentTimeMs / 1000)}
          tabIndex={0}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          onPointerUp={handleRailPointerUp}
          onPointerCancel={handleRailPointerUp}
          onPointerLeave={() => {
            if (!isScrubbingRef.current) setScrubHover(null);
          }}
          className="group relative w-full h-5 flex items-center cursor-pointer px-0 touch-none"
        >
          {scrubHover && (
            <div
              dir="ltr"
              style={{
                left: `${clamp01(isRtl ? 1 - scrubHover.ratio : scrubHover.ratio) * 100}%`,
              }}
              className="pointer-events-none absolute -top-7 -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-black/88 border border-white/15 px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.06em] text-white shadow-md"
            >
              {scrubHover.partLabel ? `${scrubHover.partLabel} · ` : ''}
              {Math.floor(scrubHover.timeMs / 60000)}:
              {String(Math.floor((scrubHover.timeMs / 1000) % 60)).padStart(2, '0')}
            </div>
          )}

          <div
            className={`relative w-full h-[3px] group-hover:h-[5px] transition-[height] duration-150 ${
              isWhiteBg ? 'bg-[#0B0B0B]/22' : 'bg-white/24'
            }`}
          >
            {/* Elapsed Red/Terracotta YouTube Fill */}
            <div
              ref={progressBarRef}
              style={{
                transformOrigin: isRtl ? 'right center' : 'left center',
                transform: `scaleX(${startUnlocked ? 1 : 0})`,
              }}
              className="absolute inset-0 bg-[#E6391C]"
            />

            {/* Part Boundary Tick Marks */}
            {partEntries.slice(1).map((entry) => {
              const startMs = timeline.ranges[entry.startIdx]?.start ?? 0;
              const pct = (isRtl ? 1 - startMs / timeline.totalMs : startMs / timeline.totalMs) * 100;
              return (
                <span
                  key={entry.id}
                  aria-hidden="true"
                  style={{ left: `${pct.toFixed(3)}%` }}
                  className={`pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 ${
                    isWhiteBg ? 'bg-[#F5F3EE]' : 'bg-black/85'
                  }`}
                />
              );
            })}

            {/* Scrubber Dot */}
            <div
              ref={progressThumbRef}
              style={{ left: `${startUnlocked ? (isRtl ? 0 : 100) : isRtl ? 100 : 0}%` }}
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-[#E6391C] shadow-[0_0_8px_rgba(0,0,0,0.45)] scale-0 group-hover:scale-100 transition-transform duration-150"
            />
          </div>
        </div>

        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-10 pb-3.5 pt-0.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5">
            {!finished ? (
              <button
                type="button"
                onClick={() => handleTogglePlay(true)}
                aria-label={
                  playing
                    ? t(ABOUT_COPY.filmControls.pause, lang)
                    : t(ABOUT_COPY.filmControls.play, lang)
                }
                className={`inline-flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isWhiteBg
                    ? 'text-[#0B0B0B]/85 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                    : 'text-white/88 hover:text-white focus-visible:outline-white'
                }`}
              >
                {playing ? (
                  <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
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
                className="inline-flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-white/88 hover:text-white transition-colors cursor-pointer rtl:normal-case rtl:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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
                  ? 'text-[#0B0B0B]/85 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : 'text-white/88 hover:text-white focus-visible:outline-white'
              }`}
            >
              {soundMuted || !audioUnlocked ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <span
              dir="ltr"
              className={`text-[11px] font-mono-tabular tracking-[0.06em] ${
                isWhiteBg ? 'text-[#0B0B0B]/72' : 'text-white/78'
              }`}
            >
              {currentTimeShortLabel} <span className="opacity-50">/</span> {totalTimeLabel}
              <span className="hidden sm:inline opacity-45 ml-3">
                {formatCounter(activeIdx + 1)}/{formatCounter(beats.length)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                setShowScript((prev) => !prev);
                wakeHud();
              }}
              aria-pressed={showScript}
              title="Toggle Script (C)"
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.14em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isWhiteBg
                  ? showScript
                    ? 'text-[#B8471E] font-semibold focus-visible:outline-[#0B0B0B]'
                    : 'text-[#0B0B0B]/68 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : showScript
                    ? 'text-[#FF8C66] font-semibold focus-visible:outline-white'
                    : 'text-white/72 hover:text-white focus-visible:outline-white'
              }`}
            >
              <Captions className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{showScript ? 'SCRIPT ON' : 'SCRIPT'}</span>
            </button>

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
                <span className="hidden sm:inline">{t(ABOUT_COPY.filmControls.skip, lang)}</span>
                <ArrowDown className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              title="Fullscreen (F)"
              className={`inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                isWhiteBg
                  ? 'text-[#0B0B0B]/85 hover:text-[#0B0B0B] focus-visible:outline-[#0B0B0B]'
                  : 'text-white/88 hover:text-white focus-visible:outline-white'
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
