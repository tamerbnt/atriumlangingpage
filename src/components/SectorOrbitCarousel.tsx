import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MANAGEMENT_SECTORS } from '../data/managementAppData';
import { scrollToYSmooth } from '../lib/smoothScroll';
import { t } from '../data/content';
import { Language } from '../types';
import { AtriumButton } from './InteractiveButton';
import { ResilientImage } from './ResilientImage';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { PHASES_DATA } from '../data/content';
import {
  MethodDesktopStage,
  MethodStageHandles,
  PHASE_MEDIA,
  applyMethodCoreAndExit,
} from './MethodStageShowcase';
import { ArchCardItem } from './RayonPrimitives';

export interface SectorMethodBridgeProps {
  title?: string;
  exploreLabel?: string;
  onExploreAll?: () => void;
  onSelectPhase?: (phaseId: string, subIndex?: number) => void;
}

export interface SectorPathsBridgeProps {
  title: string;
  subtitle?: string;
  items: ArchCardItem[];
  onSelect: (id: string) => void;
}

interface SectorOrbitCarouselProps {
  lang: Language;
  isRtl?: boolean;
  onSelectSector?: (sectorId: string) => void;
  onExploreAll?: () => void;
  methodBridge?: SectorMethodBridgeProps;
  pathsBridge?: SectorPathsBridgeProps;
}

/**
 * Concise monumental index labels matched to each of the 16 sectors so the
 * stacked display list stays punchy, single-line, and architectural across FR / AR / EN.
 */
const SHORT_LABELS: Record<string, Record<Language, string>> = {
  membership_session: { fr: 'Clubs & Sport', ar: 'النوادي', en: 'Clubs & Sport' },
  appointment_service: { fr: 'Beauté & Soins', ar: 'التجميل', en: 'Beauty & Salon' },
  pos_inventory: { fr: 'Resto & POS', ar: 'المطاعم', en: 'Dining & POS' },
  project_milestone: { fr: 'Agences', ar: 'الوكالات', en: 'Agencies' },
  rental_booking: { fr: 'Location', ar: 'الكراء', en: 'Rentals' },
  education_cohort: { fr: 'Écoles', ar: 'التعليم', en: 'Schools' },
  freelance_solo: { fr: 'Freelance', ar: 'المستقلون', en: 'Freelance' },
  trading_commercial: { fr: 'Négoce', ar: 'الجملة', en: 'Wholesale' },
  medical_clinic: { fr: 'Cliniques', ar: 'العيادات', en: 'Clinics' },
  auto_garage: { fr: 'Garages', ar: 'الورشات', en: 'Garages' },
  real_estate: { fr: 'Immobilier', ar: 'العقار', en: 'Real Estate' },
  manufacturing_production: { fr: 'Production', ar: 'التصنيع', en: 'Production' },
  legal_accounting: { fr: 'Cabinets', ar: 'المحاماة', en: 'Legal Firms' },
  logistics_delivery: { fr: 'Logistique', ar: 'اللوجستيك', en: 'Logistics' },
  construction_contractor: { fr: 'BTP', ar: 'البناء', en: 'Construction' },
  agriculture_farming: { fr: 'Agriculture', ar: 'الفلاحة', en: 'Agriculture' },
};

const COPY = {
  heading: {
    fr: 'Déjà prêt pour votre métier.',
    ar: 'جاهز مسبقاً لطبيعة نشاطك.',
    en: 'Already built for your trade.',
  },
  headingLines: {
    fr: ['Déjà prêt pour', 'votre métier.'] as const,
    ar: ['جاهز مسبقاً', 'لطبيعة نشاطك.'] as const,
    en: ['Already built', 'for your trade.'] as const,
  },
  ringLead: {
    fr: 'Chaque activité démarre avec ses écrans, ses rôles et ses règles déjà en place.',
    ar: 'كل نشاط يبدأ بشاشاته وأدواره وقواعده جاهزة من اليوم الأول.',
    en: 'Every trade starts with its screens, roles, and rules already wired.',
  },
  ringCta: {
    fr: 'Voir les +16 secteurs',
    ar: 'استكشف +16 قطاعاً',
    en: 'Explore +16 sectors',
  },
  exploreSector: {
    fr: 'Explorer ce secteur',
    ar: 'استكشف هذا القطاع',
    en: 'Explore sector',
  },
  exploreAll: {
    fr: 'Les +16 secteurs',
    ar: 'كل القطاعات (+16)',
    en: 'All +16 sectors',
  },
  rolesSuffix: {
    fr: 'rôles prêts',
    ar: 'أدوار جاهزة',
    en: 'roles ready',
  },
  marqueeLine: {
    fr: '+16 métiers prêts. Finis les (bricolages).',
    ar: '+16 قطاعاً جاهزاً. ودّع (العشوائية).',
    en: '+16 trades ready. Ditch the (guesswork).',
  },
} as const;

const GRID_COLS = 4;
const GRID_ROWS = 4;

// Default 4-Act timeline (mobile 840vh & standalone):
const MORPH_START = 0.06;
const MORPH_END = 0.18;
const GRID_END = 0.78;
const EXIT_END = 0.97;

// Unified desktop 7-Act timeline (1210vh with pathsBridge, 1120vh with methodBridge only):
//   0.000 -> 0.042 : Act 1 — Orbital ring blooms right; 2-row heading + Ring CTA sit crisp left
//   0.042 -> 0.125 : Act 2 — Staggered Ring -> 4x4 Grid silk morph + left index reveal
//   0.125 -> 0.542 : Act 3 — Fluid lift-glide-land camera across all 16 sectors
//   0.542 -> 0.672 : Act 4 — Constellation -> held-hand fanned deck + optical marquee
//   0.672 -> 0.748 : Act 5 — Dossier Peel: deck glides right into folio stack, Phase 01 peels open
//   0.748 -> 0.878 : Act 6 — Phases 01 -> 04 upward film-frame wipes & companion insets
//   0.878 -> 0.968 : Act 7 — Whole-photo pull-back from Phase 04 into the 3 real starter cards
//   0.968 -> 1.000 : Hold — Calm locked clickable plateau before sticky unpins into FAQ
const D_MORPH_START = 0.042;
const D_MORPH_END = 0.125;
const D_GRID_END = 0.542;
const D_DECK_END = 0.672;
const D_PEEL_END = 0.748;
const D_METHOD_PHASES_END = 0.878;
const D_METHOD_EXIT_END = 0.968;

/**
 * Deterministic organic constellation offsets for Exit Beat A (Premotio cluster moment
 * right before snapping into the held-hand fanned poster deck).
 */
const CLUSTER_OFFSETS: ReadonlyArray<{ x: number; y: number; rot: number; scale: number }> = [
  { x: -0.22, y: -0.06, rot: -9.5, scale: 0.74 },
  { x: -0.17, y: 0.09, rot: 5.5, scale: 0.8 },
  { x: -0.13, y: -0.14, rot: -5.0, scale: 0.84 },
  { x: -0.08, y: 0.13, rot: 8.0, scale: 0.72 },
  { x: -0.04, y: -0.09, rot: -3.0, scale: 0.92 },
  { x: 0.02, y: 0.14, rot: -7.5, scale: 0.78 },
  { x: 0.07, y: -0.15, rot: 6.5, scale: 0.82 },
  { x: 0.12, y: 0.06, rot: -4.0, scale: 0.88 },
  { x: 0.18, y: -0.1, rot: 8.5, scale: 0.76 },
  { x: 0.22, y: 0.08, rot: -6.5, scale: 0.74 },
  { x: -0.15, y: 0.02, rot: -7.0, scale: 0.94 },
  { x: 0.04, y: -0.03, rot: 4.5, scale: 1.02 },
  { x: 0.14, y: -0.02, rot: 3.5, scale: 0.96 },
  { x: -0.06, y: 0.06, rot: -2.5, scale: 0.98 },
  { x: 0.09, y: 0.11, rot: 5.0, scale: 0.86 },
  { x: 0.0, y: 0.01, rot: -1.5, scale: 1.06 },
];

/**
 * Serpentine row-by-row coordinates (row, col) inside the 4x4 core grid so
 * scrolling glides continuously across neighbors without jarring jump-cuts.
 */
const CORE_COORDS: Array<{ row: number; col: number }> = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 0, col: 3 },
  { row: 1, col: 3 },
  { row: 1, col: 2 },
  { row: 1, col: 1 },
  { row: 1, col: 0 },
  { row: 2, col: 0 },
  { row: 2, col: 1 },
  { row: 2, col: 2 },
  { row: 2, col: 3 },
  { row: 3, col: 3 },
  { row: 3, col: 2 },
  { row: 3, col: 1 },
  { row: 3, col: 0 },
];

/** Calm alternating column rhythm keeping adjacent stops nearly level on the horizon. */
const COL_STAGGER = [0.0, -0.14, 0.0, -0.14];

interface TileDef {
  key: string;
  row: number;
  col: number;
  sectorIdx: number;
  isCore: boolean;
}

/**
 * Builds the 4x4 interactive sector grid surrounded by a seamless 1-tile perimeter
 * buffer (6x6 total) with ZERO 8-way adjacent duplicate images.
 */
function buildPaddedGrid(): TileDef[] {
  const tiles: TileDef[] = [];
  const assigned = new Map<string, number>();
  CORE_COORDS.forEach((c, idx) => assigned.set(`${c.row},${c.col}`, idx));

  for (let r = -1; r <= GRID_ROWS; r++) {
    for (let c = -1; c <= GRID_COLS; c++) {
      const k = `${r},${c}`;
      const coreIdx = assigned.get(k);
      if (coreIdx !== undefined) {
        tiles.push({
          key: `core-${coreIdx}`,
          row: r,
          col: c,
          sectorIdx: coreIdx,
          isCore: true,
        });
      } else {
        const forbidden = new Set<number>();
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nb = assigned.get(`${r + dr},${c + dc}`);
            if (nb !== undefined) forbidden.add(nb);
          }
        }
        const seed = ((r + 2) * 7 + (c + 2) * 11) % MANAGEMENT_SECTORS.length;
        let chosen = 0;
        for (let step = 0; step < MANAGEMENT_SECTORS.length; step++) {
          const cand = (seed + step) % MANAGEMENT_SECTORS.length;
          if (!forbidden.has(cand)) {
            chosen = cand;
            break;
          }
        }
        assigned.set(k, chosen);
        tiles.push({
          key: `pad-${r}-${c}`,
          row: r,
          col: c,
          sectorIdx: chosen,
          isCore: false,
        });
      }
    }
  }
  return tiles;
}

const GRID_TILES = buildPaddedGrid();

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge0 ? 1 : 0;
  const u = clamp01((x - edge0) / (edge1 - edge0));
  return u * u * (3 - 2 * u);
}

function easeInOutCubic(tVal: number): number {
  return tVal < 0.5 ? 4 * tVal * tVal * tVal : 1 - Math.pow(-2 * tVal + 2, 3) / 2;
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

interface MarqueeToken {
  text: string;
  isLtrIsland?: boolean;
}

/**
 * Splits LTR text into individual characters for optical per-letter edge fade.
 * Splits Arabic RTL text into intact words so cursive shaping & ligatures never break,
 * isolating "+16" in an LTR island so it always renders as "+16" (never "16+").
 */
function buildMarqueeTokens(line: string, isRtl: boolean): MarqueeToken[] {
  if (isRtl) {
    return line.split(' ').map((word, idx, arr) => ({
      text: idx < arr.length - 1 ? `${word}\u00A0` : word,
      isLtrIsland: word === '+16',
    }));
  }
  return Array.from(line).map((ch) => ({
    text: ch === ' ' ? '\u00A0' : ch,
  }));
}

interface RollingCounterProps {
  value: number;
  total: number;
}

/** Subtle vertical odometer counter for active sector index (01 -> 16). */
function RollingCounter({ value, total }: RollingCounterProps) {
  const formatted = String(value + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-mono font-medium tabular-nums text-[#0D0D0D]/44 shrink-0">
      <span className="relative inline-flex h-[1.25em] w-[1.6em] overflow-hidden justify-end">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="inline-block text-[#0D0D0D]"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-hidden="true">/</span>
      <span>{totalStr}</span>
    </span>
  );
}

/**
 * Premotio-inspired 4-Act Orbital Ring -> Gallery Grid -> Held-Hand Fanned Deck + Optical Marquee.
 *
 * - Act 1: 2-row sculptural header ("Déjà prêt pour / votre métier.") + Ring intro CTA left,
 *          all 16 sector photos arranged in a living orbital ring right.
 * - Act 2: Staggered silk morph unfolding the 16 textures into a zero-duplicate 4x4 mosaic wall
 *          while the left CTA crossfades cleanly into the gliding index and active readout.
 * - Act 3: Connected 1:1 scroll camera glide through all 16 sectors.
 * - Act 4: Left column exits, viewport clip opens full-bleed, all 16 cards gather into an organic
 *          constellation and snap into a bottom-pivoted held-hand fanned deck while the massive
 *          "+16 métiers prêts. Finis les (bricolages)." line sweeps across in mix-blend-difference
 *          with optical per-character edge fading.
 */
export function SectorOrbitCarousel({
  lang,
  isRtl = false,
  onSelectSector,
  onExploreAll,
  methodBridge,
  pathsBridge,
}: SectorOrbitCarouselProps) {
  const hasMethodBridge = Boolean(methodBridge);
  const hasPathsBridge = Boolean(hasMethodBridge && pathsBridge && pathsBridge.items.length > 0);
  const pathsItemsRef = useRef(pathsBridge?.items);
  pathsItemsRef.current = pathsBridge?.items;
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeMethodIdx, setActiveMethodIdx] = useState(0);
  const activeMethodIdxRef = useRef(0);
  const methodCount = PHASES_DATA.length;

  const items = MANAGEMENT_SECTORS;
  const count = items.length;
  const safeActiveIdx = Math.min(count - 1, Math.max(0, activeIndex));
  const activeSector = items[safeActiveIdx] ?? items[0];

  const headingLines = COPY.headingLines[lang];
  const marqueeLine = COPY.marqueeLine[lang];
  const marqueeTokens = useMemo(() => buildMarqueeTokens(marqueeLine, isRtl), [marqueeLine, isRtl]);

  const runwayRef = useRef<HTMLDivElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const desktopTileClipRef = useRef<HTMLDivElement>(null);
  const desktopLeftColRef = useRef<HTMLDivElement>(null);
  const mobileViewportRef = useRef<HTMLDivElement>(null);

  const desktopHeadingRef = useRef<HTMLDivElement>(null);
  const desktopRingIntroRef = useRef<HTMLDivElement>(null);
  const desktopIndexWrapRef = useRef<HTMLDivElement>(null);
  const desktopReadoutWrapRef = useRef<HTMLDivElement>(null);
  const mobileHeadingRef = useRef<HTMLDivElement>(null);
  const mobileRingIntroRef = useRef<HTMLDivElement>(null);
  const mobileReadoutWrapRef = useRef<HTMLDivElement>(null);
  const desktopExitVeilRef = useRef<HTMLDivElement>(null);
  const mobileExitVeilRef = useRef<HTMLDivElement>(null);
  const indexTrackRef = useRef<HTMLDivElement>(null);

  // Full-bleed optical marquee refs (direct child of sticky bg-[#FFFFFF] so mix-blend-difference refracts photos)
  const marqueeLayerRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeCharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const mobileMarqueeLayerRef = useRef<HTMLDivElement>(null);
  const mobileMarqueeTrackRef = useRef<HTMLDivElement>(null);
  const mobileMarqueeCharRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const arrowRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const labelRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tileVeilRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const mobileTileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileVeilRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const activeIdxRef = useRef(0);
  const progressRef = useRef(0);
  const methodPreloadedRef = useRef(false);
  const archPreloadedRef = useRef(false);

  // Embedded Method stage refs (driven inside the exact same rAF loop as sectors)
  const methodRootRef = useRef<HTMLDivElement>(null);
  const methodLeftColRef = useRef<HTMLDivElement>(null);
  const methodStageBoxRef = useRef<HTMLDivElement>(null);
  const methodLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const methodPhotoRefs = useRef<Array<HTMLDivElement | null>>([]);
  const methodInsetRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Embedded Paths (3 starter cards) stage refs for Phase 04 whole-photo pull-back
  const archRootRef = useRef<HTMLDivElement>(null);
  const archHeadingRef = useRef<HTMLDivElement>(null);
  const archCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const archBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const methodHandles: MethodStageHandles = {
    rootRef: methodRootRef,
    leftColRef: methodLeftColRef,
    stageBoxRef: methodStageBoxRef,
    layerRefs: methodLayerRefs,
    photoRefs: methodPhotoRefs,
    insetRefs: methodInsetRefs,
  };

  const methodHeadingText =
    methodBridge?.title ??
    (lang === 'fr' ? 'Notre méthode' : lang === 'ar' ? 'منهجيتنا' : 'Our Method');
  const methodActionLabel =
    methodBridge?.exploreLabel ??
    (lang === 'fr' ? 'Voir la méthode' : lang === 'ar' ? 'استكشف المنهجية' : 'Explore method');

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // Warm-decode all 16 sector images only as the visitor approaches this section
  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    let loaded = false;
    const preloads: HTMLImageElement[] = [];

    const warmAll = () => {
      if (loaded) return;
      loaded = true;
      for (const s of items) {
        const img = new Image();
        img.decoding = 'async';
        img.src = s.image;
        preloads.push(img);
      }
    };

    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          warmAll();
          preloadIo.disconnect();
        }
      },
      { rootMargin: '1200px 0px 1200px 0px' }
    );
    preloadIo.observe(runway);

    return () => {
      preloadIo.disconnect();
      preloads.length = 0;
    };
  }, [items]);

  // Unified GPU-composited 4-Act animation loop (Desktop full-bleed stage + Mobile stacked stage)
  useEffect(() => {
    if (prefersReduced) return;
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let lastTime = performance.now();
    let smoothedP = 0;
    let inViewport = true;
    let isDisposed = false;

    const startLoop = () => {
      if (rafId || isDisposed) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '260px 0px 260px 0px' }
    );
    io.observe(runway);

    interface LayoutMetrics {
      vw: number; // full stage width
      vh: number; // full stage height
      panelW: number; // active right/bottom panel width during Acts 1-3
      panelH: number; // active right/bottom panel height during Acts 1-3
      panelCenterX: number; // viewport X center of Ring/Grid during Acts 1-3
      panelCenterY: number; // viewport Y center of Ring/Grid during Acts 1-3
      leftSplitPct: number; // desktop left column share (0..100) for clipPath
      tileW: number;
      tileH: number;
      ringR: number;
      ringScale: number;
      bowAmount: number;
      deckBaseScale: number;
      deckW: number;
      deckH: number;
      methodBoxX: number;
      methodBoxY: number;
      methodBoxW: number;
      methodBoxH: number;
      archCenterX: number;
      archCenterY: number;
      archCenterW: number;
      archCenterH: number;
      getGridCenter: (row: number, col: number) => { x: number; y: number };
    }

    interface TokenMeasure {
      center: number;
    }

    let deskM: LayoutMetrics | null = null;
    let mobM: LayoutMetrics | null = null;
    let rowStep = 64;

    let deskMarqueeW = 0;
    let deskTokenMeasures: TokenMeasure[] = [];
    let mobMarqueeW = 0;
    let mobTokenMeasures: TokenMeasure[] = [];

    const computeMetrics = (fullW: number, fullH: number, isMobile: boolean): LayoutMetrics => {
      const leftSplitPct = isMobile ? 0 : fullW >= 1280 ? 54 : 52;
      const panelW = isMobile ? fullW : fullW * (1 - leftSplitPct / 100);
      const panelH = fullH;
      const panelCenterX = isMobile
        ? fullW * 0.5
        : isRtl
          ? panelW * 0.5
          : fullW - panelW * 0.5;
      const panelCenterY = fullH * 0.5;

      const tileW = isMobile ? Math.min(panelW * 0.68, panelH * 0.72) : Math.min(panelW * 0.68, panelH * 0.64);
      const tileH = isMobile ? Math.min(panelH * 0.76, tileW * 1.04) : Math.min(panelH * 0.66, tileW * 1.1);
      const gap = isMobile ? 10 : 14;
      const stepX = tileW + gap;
      const stepY = tileH + gap;

      const ringR = isMobile
        ? Math.min(panelW * 0.34, panelH * 0.32)
        : Math.min(panelW * 0.35, panelH * 0.31);
      const arcPerCard = (2 * Math.PI * ringR) / count;
      const ringScale = Math.min((arcPerCard * 0.96) / Math.max(1, tileW), isMobile ? 0.25 : 0.245);
      const bowAmount = isMobile ? 28 : 54;

      // Held-hand fanned poster deck proportions (tall editorial card centered across full stage)
      const targetDeckW = isMobile ? Math.min(fullW * 0.56, 290) : Math.min(fullW * 0.235, 360);
      const targetDeckH = isMobile ? Math.min(fullH * 0.56, 360) : Math.min(fullH * 0.52, 460);
      const deckBaseScale = Math.min(targetDeckW / Math.max(1, tileW), targetDeckH / Math.max(1, tileH));

      // Default fallback slot for Method col-span-7 (overridden by exact DOM rect measure on desktop)
      const fallbackMethodW = fullW * 0.54;
      const fallbackMethodH = Math.min(760, Math.max(480, fullH * 0.74));
      const fallbackMethodX = isRtl ? fullW * 0.3 : fullW * 0.7;
      const fallbackMethodY = fullH * 0.5;

      const getGridCenter = (row: number, col: number) => {
        const wrappedCol = ((col % GRID_COLS) + GRID_COLS) % GRID_COLS;
        const stagger = COL_STAGGER[wrappedCol] * tileH;
        return {
          x: col * stepX + tileW * 0.5,
          y: row * stepY + tileH * 0.5 + stagger,
        };
      };

      return {
        vw: fullW,
        vh: fullH,
        panelW,
        panelH,
        panelCenterX,
        panelCenterY,
        leftSplitPct,
        tileW,
        tileH,
        ringR,
        ringScale,
        bowAmount,
        deckBaseScale,
        deckW: tileW * deckBaseScale,
        deckH: tileH * deckBaseScale,
        methodBoxX: fallbackMethodX,
        methodBoxY: fallbackMethodY,
        methodBoxW: fallbackMethodW,
        methodBoxH: fallbackMethodH,
        archCenterX: fullW * 0.5,
        archCenterY: fullH * 0.56,
        archCenterW: Math.min(440, fullW * 0.28),
        archCenterH: Math.min(586, fullH * 0.58),
        getGridCenter,
      };
    };

    const measureMarquee = (
      trackEl: HTMLDivElement | null,
      charEls: Array<HTMLSpanElement | null>
    ): { width: number; measures: TokenMeasure[] } => {
      if (!trackEl) return { width: 0, measures: [] };
      const width = trackEl.scrollWidth || trackEl.offsetWidth || 0;
      const measures: TokenMeasure[] = [];
      for (let i = 0; i < marqueeTokens.length; i++) {
        const el = charEls[i];
        if (!el) {
          measures.push({ center: 0 });
        } else {
          measures.push({ center: el.offsetLeft + el.offsetWidth * 0.5 });
        }
      }
      return { width, measures };
    };

    const measureLayouts = () => {
      if (desktopStageRef.current) {
        const fullW = desktopStageRef.current.clientWidth;
        const fullH = desktopStageRef.current.clientHeight;
        if (fullW > 0 && fullH > 0) {
          const nextDeskM = computeMetrics(fullW, fullH, false);
          // Read exact transform-free rect of Method's col-span-7 stage wrapper
          const stageBoxEl = methodStageBoxRef.current;
          const stageBoxParent = stageBoxEl?.parentElement;
          if (hasMethodBridge && stageBoxEl && stageBoxParent) {
            const rootRect = desktopStageRef.current.getBoundingClientRect();
            const parentRect = stageBoxParent.getBoundingClientRect();
            if (parentRect.width > 0 && parentRect.height > 0) {
              nextDeskM.methodBoxW = parentRect.width;
              nextDeskM.methodBoxH = stageBoxEl.offsetHeight || parentRect.height;
              nextDeskM.methodBoxX = parentRect.left - rootRect.left + nextDeskM.methodBoxW * 0.5;
              nextDeskM.methodBoxY = parentRect.top - rootRect.top + nextDeskM.methodBoxH * 0.5;
            }
          }
          // Measure exact center starter-card slot relative to desktopStageRef (keeps 0° cover pull-back pixel-exact)
          const archCenterEl = archBtnRefs.current[1];
          if (hasPathsBridge && archCenterEl) {
            const rootRect = desktopStageRef.current.getBoundingClientRect();
            const cardRect = archCenterEl.getBoundingClientRect();
            if (cardRect.width > 0 && cardRect.height > 0) {
              nextDeskM.archCenterW = cardRect.width;
              nextDeskM.archCenterH = cardRect.height;
              nextDeskM.archCenterX = cardRect.left - rootRect.left + cardRect.width * 0.5;
              nextDeskM.archCenterY = cardRect.top - rootRect.top + cardRect.height * 0.5;
            }
          }
          deskM = nextDeskM;
          for (let i = 0; i < GRID_TILES.length; i++) {
            const el = tileRefs.current[i];
            if (!el) continue;
            el.style.width = `${deskM.tileW.toFixed(1)}px`;
            el.style.height = `${deskM.tileH.toFixed(1)}px`;
          }
        } else {
          deskM = null;
        }
      }

      if (mobileViewportRef.current) {
        const fullW = mobileViewportRef.current.clientWidth;
        const fullH = mobileViewportRef.current.clientHeight;
        if (fullW > 0 && fullH > 0) {
          mobM = computeMetrics(fullW, fullH, true);
          for (let i = 0; i < GRID_TILES.length; i++) {
            const el = mobileTileRefs.current[i];
            if (!el) continue;
            el.style.width = `${mobM.tileW.toFixed(1)}px`;
            el.style.height = `${mobM.tileH.toFixed(1)}px`;
          }
        } else {
          mobM = null;
        }
      }

      const dMarq = measureMarquee(marqueeTrackRef.current, marqueeCharRefs.current);
      deskMarqueeW = dMarq.width;
      deskTokenMeasures = dMarq.measures;

      const mMarq = measureMarquee(mobileMarqueeTrackRef.current, mobileMarqueeCharRefs.current);
      mobMarqueeW = mMarq.width;
      mobTokenMeasures = mMarq.measures;

      const firstRow = rowRefs.current[0];
      if (firstRow && firstRow.offsetHeight > 0) {
        rowStep = firstRow.offsetHeight;
      } else {
        rowStep = Math.max(52, Math.min(68, window.innerHeight * 0.075));
      }
    };

    const measureProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / span);
    };

    const projectTiles = (
      m: LayoutMetrics,
      tileEls: Array<HTMLElement | null>,
      veilEls: Array<HTMLSpanElement | null>,
      p: number,
      morphP: number,
      exitT: number,
      peelT: number,
      f: number,
      camX: number,
      camY: number,
      camZoom: number,
      ringSpin: number,
      veilStrength: number,
      isMobile: boolean
    ) => {
      const halfW = m.vw * 0.5;
      const halfH = m.vh * 0.5;
      const halfTileW = m.tileW * 0.5;
      const halfTileH = m.tileH * 0.5;
      const padBaseOpacity = smoothstep(0.36, 0.94, morphP);
      const padScaleBase = lerp(0.82, 1.0, smoothstep(0.3, 1.0, morphP)) * camZoom;
      const spinDir = isRtl ? -1 : 1;

      const centerShiftT = easeInOutCubic(clamp01(exitT / 0.36));
      const baseOriginX = lerp(m.panelCenterX, halfW, centerShiftT);
      const baseOriginY = lerp(m.panelCenterY, halfH, centerShiftT);

      const deckCenterX = halfW;
      const deckCenterY = isMobile ? halfH * 1.04 : halfH * 1.01;
      const spreadRangeLeft = isMobile ? -m.vw * 0.14 : -Math.min(118, m.vw * 0.082);
      const spreadRangeRight = isMobile ? m.vw * 0.09 : Math.min(72, m.vw * 0.05);

      // Dossier Peel phases (desktop only, peelT === 0 on mobile)
      const glideT = peelT > 0 ? easeInOutCubic(clamp01(peelT / 0.54)) : 0;
      const openT = peelT > 0 ? easeInOutCubic(clamp01((peelT - 0.36) / 0.62)) : 0;
      const tuckT = openT > 0 ? smoothstep(0.08, 0.9, openT) : 0;
      const peelCardOpacity = openT > 0 ? 1 - smoothstep(0.18, 0.86, openT) : 1;

      for (let i = 0; i < GRID_TILES.length; i++) {
        const tile = GRID_TILES[i];
        const el = tileEls[i];
        const veil = veilEls[i];
        if (!el) continue;

        const gc = m.getGridCenter(tile.row, tile.col);
        const gx = baseOriginX + (gc.x - camX) * camZoom;
        const gy = baseOriginY + (gc.y - camY) * camZoom;

        if (!tile.isCore) {
          if (padBaseOpacity <= 0.004 || peelT > 0.01) {
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            continue;
          }
          const padLocal = clamp01(exitT / 0.28);
          const padExit = 1 - Math.pow(1 - padLocal, 3);
          const dx = gx - m.panelCenterX;
          const dy = gy - m.panelCenterY;
          const dist = Math.hypot(dx, dy) || 1;
          const peelDist = padExit * (220 + (i % 5) * 32);
          const px = gx + (dx / dist) * peelDist;
          const py = gy + (dy / dist) * peelDist;
          const padOpacity = padBaseOpacity * (1 - padExit);
          if (padOpacity <= 0.004) {
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            continue;
          }
          const padScale = padScaleBase * (1 - padExit * 0.14);
          const padRot = padExit * (i % 2 === 0 ? 7.5 : -7.5);
          el.style.visibility = 'visible';
          el.style.opacity = padOpacity.toFixed(3);
          el.style.zIndex = '1';
          el.style.transform =
            padExit > 0.005
              ? `translate3d(${(px - halfTileW).toFixed(1)}px, ${(py - halfTileH).toFixed(1)}px, 0) rotate(${padRot.toFixed(2)}deg) scale(${padScale.toFixed(4)})`
              : padScale === 1
                ? `translate3d(${(gx - halfTileW).toFixed(1)}px, ${(gy - halfTileH).toFixed(1)}px, 0)`
                : `translate3d(${(gx - halfTileW).toFixed(1)}px, ${(gy - halfTileH).toFixed(1)}px, 0) scale(${padScale.toFixed(4)})`;
          if (veil) veil.style.opacity = (veilStrength + 0.02).toFixed(3);
          continue;
        }

        if (peelCardOpacity <= 0.004) {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          continue;
        }

        const sIdx = tile.sectorIdx;
        const normIdx = sIdx / (count - 1);
        const delay = normIdx * 0.24;
        const localT = clamp01((morphP - delay) / (1 - 0.24));
        const easeT = easeInOutCubic(localT);

        const baseAngle = (sIdx / count) * Math.PI * 2 * spinDir - Math.PI * 0.5;
        const swirl = Math.sin(easeT * Math.PI) * 0.28 * spinDir * (1 - morphP * 0.25);
        const angle = baseAngle + ringSpin * spinDir + swirl;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        const ringGate = 1 - smoothstep(0.0, 0.72, morphP);
        const breathR = m.ringR * (1 + Math.sin(angle * 2 + p * 8) * 0.045 * ringGate);
        const depthScale = 1 + (sinA * 0.065 + Math.cos(angle * 2) * 0.03) * ringGate;

        const rx = m.panelCenterX + cosA * breathR;
        const ry = m.panelCenterY + sinA * breathR * (1 - 0.04 * ringGate);
        const ringRotDeg = cosA * 6.5 * spinDir;

        const bow = Math.sin(easeT * Math.PI) * m.bowAmount;
        let cx = lerp(rx, gx, easeT) + cosA * bow;
        let cy = lerp(ry, gy, easeT) + sinA * bow;
        let scale = lerp(m.ringScale * depthScale, camZoom, easeT);
        let rotDeg = lerp(ringRotDeg, 0, easeT);
        let deckActive = 0;

        if (exitT > 0.001) {
          const gatherDelay = normIdx * 0.14;
          const gatherT = easeInOutCubic(clamp01((exitT - gatherDelay) / 0.28));
          const cluster = CLUSTER_OFFSETS[sIdx % CLUSTER_OFFSETS.length];
          const clusterX = deckCenterX + cluster.x * m.vw * spinDir;
          const clusterY = deckCenterY + cluster.y * m.vh;
          const clusterScale = m.deckBaseScale * cluster.scale;
          const clusterRot = cluster.rot * spinDir;

          const fanDelay = normIdx * 0.16;
          const fanT = easeInOutCubic(clamp01((exitT - 0.34 - fanDelay) / 0.32));

          const fanCurve = Math.pow(normIdx, 1.25);
          const fanOffsetX = lerp(spreadRangeLeft, spreadRangeRight, fanCurve) * spinDir;
          const fanOffsetY = lerp(16, -6, normIdx) - Math.sin(normIdx * Math.PI) * (isMobile ? 8 : 14);
          const fanAngle = lerp(-12.5, 11.2, Math.pow(normIdx, 1.12)) * spinDir;
          const fanScale = m.deckBaseScale * lerp(0.84, 1.07, Math.pow(normIdx, 1.18));

          const peelWindow = Math.sin(smoothstep(0.56, 0.92, exitT) * Math.PI);
          const topPeel = sIdx === count - 1 ? peelWindow : sIdx === count - 2 ? peelWindow * 0.24 : 0;
          const peelX = topPeel * (isMobile ? 16 : 32) * spinDir;
          const peelY = topPeel * (isMobile ? 18 : 34);
          const peelRot = topPeel * 3.8 * spinDir;

          const targetX = lerp(clusterX, deckCenterX + fanOffsetX + peelX, fanT);
          const targetY = lerp(clusterY, deckCenterY + fanOffsetY + peelY, fanT);
          const targetScale = lerp(clusterScale, fanScale, fanT);
          const targetRot = lerp(clusterRot, fanAngle + peelRot, fanT);

          const arcLift = Math.sin(gatherT * Math.PI) * 18;
          cx = lerp(cx, targetX, gatherT);
          cy = lerp(cy, targetY, gatherT) - arcLift;
          scale = lerp(scale, targetScale, gatherT);
          rotDeg = lerp(rotDeg, targetRot, gatherT);
          deckActive = gatherT;
        }

        // Act 5 — Dossier Peel: glide fanned deck right into Method col-span-7,
        // neaten into a folio stack, then tuck slightly behind expanding Phase 01.
        if (glideT > 0.0005) {
          const stackOffsetX = (lerp(-10, 7, normIdx) + Math.sin(normIdx * Math.PI * 2.1) * 3) * spinDir;
          const stackOffsetY = lerp(11, -5, normIdx);
          const stackRot = lerp(-3.6, 2.8, normIdx) * spinDir;
          const stackScale = m.deckBaseScale * lerp(0.92, 1.0, normIdx);

          const tuckX = (normIdx - 0.5) * 46 * tuckT * spinDir;
          const tuckY = (normIdx - 0.5) * -14 * tuckT;
          const tuckRot = (normIdx - 0.5) * 4.8 * tuckT * spinDir;

          cx = lerp(cx, m.methodBoxX + stackOffsetX, glideT) + tuckX;
          cy = lerp(cy, m.methodBoxY + stackOffsetY, glideT) + tuckY;
          scale = lerp(scale, stackScale, glideT);
          rotDeg = lerp(rotDeg, stackRot, glideT) + tuckRot;
        }

        const tx = cx - halfTileW;
        const ty = cy - halfTileH;

        el.style.visibility = 'visible';
        el.style.opacity = peelCardOpacity.toFixed(3);
        el.style.pointerEvents = exitT > 0.08 ? 'none' : 'auto';
        el.style.borderRadius = `${lerp(8, 4, deckActive).toFixed(1)}px`;
        el.style.zIndex =
          exitT > 0.005
            ? String(10 + sIdx)
            : morphP < 0.99
              ? String(20 + (sIdx === 0 ? 22 : Math.round((1 + sinA) * 8)))
              : String(sIdx === activeIdxRef.current ? 12 : 4);

        const isSettledCore =
          morphP >= 0.9999 && exitT <= 0.001 && Math.abs(rotDeg) < 0.01;
        el.style.transform = isSettledCore
          ? `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`
          : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(5)})`;

        if (veil) {
          const gridFocus = smoothstep(0.88, 0.08, Math.abs(sIdx - f));
          const targetGridVeil = (1 - gridFocus) * veilStrength;
          const veilGate = smoothstep(0.45, 0.98, morphP) * (1 - deckActive);
          veil.style.opacity = (targetGridVeil * veilGate).toFixed(3);
        }
      }
    };

    /**
     * Drives the horizontal optical marquee slicing straight across the fanned deck.
     * Direct child of sticky bg-[#FFFFFF] with mix-blend-difference so white letters
     * turn pure #000000 on white canvas, refract vivid colors across cards, and
     * feather smoothly via per-character/per-word opacity near viewport edges.
     */
    const updateMarquee = (
      layerEl: HTMLDivElement | null,
      trackEl: HTMLDivElement | null,
      charEls: Array<HTMLSpanElement | null>,
      measures: TokenMeasure[],
      trackW: number,
      vw: number,
      exitT: number
    ) => {
      if (!layerEl || !trackEl || trackW <= 0 || vw <= 0) return;

      // Enters smoothly as the constellation begins gathering (0.18), peaks centered over the deck (~0.64),
      // glides cleanly to settle/feather out right before unpinning (1.00).
      const marqP = clamp01((exitT - 0.16) / 0.84);
      const isVisible = marqP > 0.002;
      layerEl.style.visibility = isVisible ? 'visible' : 'hidden';
      if (!isVisible) return;

      // Sweep distance: starts slightly inside right edge (LTR) / left edge (RTL) and sails across
      const padStart = vw * 0.92;
      const padEnd = -trackW - vw * 0.16;
      const rtlStart = -trackW + vw * 0.08;
      const rtlEnd = vw * 1.16;

      // Gentle optical slowdown right as the focal phrase crosses dead center over the deck
      const easedMarq = lerp(marqP, easeInOutCubic(marqP), 0.22);
      const trackX = isRtl
        ? lerp(rtlStart, rtlEnd, easedMarq)
        : lerp(padStart, padEnd, easedMarq);

      trackEl.style.transform = `translate3d(${trackX.toFixed(1)}px, -50%, 0)`;

      // Per-token optical opacity feathering (matches Premotio Screenshots 561/562/560)
      const tailFadeIn = smoothstep(0.0, 0.12, marqP);
      const enterBand = vw * 0.22;
      const exitBand = vw * 0.1;

      for (let i = 0; i < charEls.length; i++) {
        const el = charEls[i];
        const m = measures[i];
        if (!el || !m) continue;

        const screenX = trackX + m.center;
        const fromRight = (vw - screenX) / enterBand;
        const fromLeft = screenX / exitBand;

        const op = isRtl
          ? clamp01(screenX / enterBand) * clamp01((vw - screenX) / exitBand) * tailFadeIn
          : clamp01(fromRight) * clamp01(fromLeft) * tailFadeIn;

        el.style.opacity = op.toFixed(3);
      }
    };

    let ambientTime = 0;

    const easeOutCubicLocal = (v: number) => 1 - Math.pow(1 - v, 3);

    const warmMethodMedia = () => {
      if (!methodPreloadedRef.current && hasMethodBridge) {
        methodPreloadedRef.current = true;
        Object.values(PHASE_MEDIA).forEach((media) => {
          for (const src of [media.primary, media.inset]) {
            const img = new Image();
            img.decoding = 'async';
            img.src = src;
            if (typeof img.decode === 'function') {
              img.decode().catch(() => {});
            }
          }
        });
      }
      if (!archPreloadedRef.current && hasPathsBridge && pathsItemsRef.current) {
        archPreloadedRef.current = true;
        for (const item of pathsItemsRef.current) {
          const img = new Image();
          img.decoding = 'async';
          img.src = item.imageSrc;
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {});
          }
        }
      }
    };

    const applyFrame = (p: number) => {
      progressRef.current = p;

      const useUnifiedDesktop = Boolean(deskM && hasMethodBridge);
      const mStart = useUnifiedDesktop ? D_MORPH_START : MORPH_START;
      const mEnd = useUnifiedDesktop ? D_MORPH_END : MORPH_END;
      const gEnd = useUnifiedDesktop ? D_GRID_END : GRID_END;
      const dEnd = useUnifiedDesktop ? D_DECK_END : EXIT_END;

      if (useUnifiedDesktop && p > 0.35 && (!methodPreloadedRef.current || (hasPathsBridge && !archPreloadedRef.current))) {
        warmMethodMedia();
      }

      const runwayTop = runway.getBoundingClientRect().top;
      const vhNow = window.innerHeight || 1;
      const viewEnterT = smoothstep(vhNow * 0.98, vhNow * 0.28, runwayTop);
      const enterT = lerp(0.35, 1.0, viewEnterT);
      const exitT = clamp01((p - gEnd) / (dEnd - gEnd));
      const peelT = useUnifiedDesktop ? clamp01((p - D_DECK_END) / (D_PEEL_END - D_DECK_END)) : 0;
      const methodCoreP = useUnifiedDesktop
        ? clamp01((p - D_PEEL_END) / (D_METHOD_PHASES_END - D_PEEL_END))
        : 0;
      const methodExitT = useUnifiedDesktop
        ? clamp01((p - D_METHOD_PHASES_END) / (D_METHOD_EXIT_END - D_METHOD_PHASES_END))
        : 0;

      const morphP = clamp01((p - mStart) / (mEnd - mStart));
      const gridP = clamp01((p - mEnd) / (gEnd - mEnd));
      const f = gridP * (count - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(count - 1, i0 + 1);
      const uRaw = f - i0;

      const idleSpinFade = 1 - smoothstep(0.0, 0.55, morphP);
      const ringSpin = clamp01(p / mEnd) * 0.78 + ambientTime * 0.085 * idleSpinFade;

      const camU = smoothstep(0.24, 0.76, uRaw);
      const displayF = i0 + camU;
      const zoomSpan = smoothstep(0.14, 0.86, uRaw);
      const zoomSin = Math.sin(zoomSpan * Math.PI);
      const zoomBell = zoomSin * zoomSin;
      const zoomGate = smoothstep(0.88, 1.0, morphP);
      const ringEnterScale = lerp(0.9, 1.0, viewEnterT);
      const camZoom = 1 - zoomBell * 0.14 * zoomGate;

      let nearest = activeIdxRef.current;
      if (morphP < 0.5) {
        nearest = 0;
      } else if (displayF > nearest + 0.58) {
        nearest = Math.min(count - 1, Math.round(displayF));
      } else if (displayF < nearest - 0.58) {
        nearest = Math.max(0, Math.round(displayF));
      } else if (Math.abs(displayF - nearest) > 1.2) {
        nearest = Math.min(count - 1, Math.max(0, Math.round(displayF)));
      }
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
      }

      const c0 = CORE_COORDS[i0];
      const c1 = CORE_COORDS[i1];

      // 1. Desktop unified stage (Acts 1-4 Sectors -> Act 5 Dossier Peel -> Acts 6-7 Method)
      if (deskM) {
        const openT = peelT > 0 ? easeInOutCubic(clamp01((peelT - 0.36) / 0.62)) : 0;

        if (desktopTileClipRef.current) {
          desktopTileClipRef.current.style.visibility = openT >= 0.94 ? 'hidden' : 'visible';
          const clipOpenT = easeInOutCubic(clamp01(exitT / 0.34));
          const leftClipPct = lerp(deskM.leftSplitPct, 0, clipOpenT);
          desktopTileClipRef.current.style.clipPath =
            leftClipPct > 0.05
              ? isRtl
                ? `inset(0% ${leftClipPct.toFixed(2)}% 0% 0%)`
                : `inset(0% 0% 0% ${leftClipPct.toFixed(2)}%)`
              : 'none';
        }

        if (openT < 0.94) {
          const pt0 = deskM.getGridCenter(c0.row, c0.col);
          const pt1 = deskM.getGridCenter(c1.row, c1.col);
          const camX = pt0.x + (pt1.x - pt0.x) * camU;
          const camY = pt0.y + (pt1.y - pt0.y) * camU;
          const deskRingM = viewEnterT < 0.999 ? { ...deskM, ringR: deskM.ringR * ringEnterScale } : deskM;
          projectTiles(
            deskRingM,
            tileRefs.current,
            tileVeilRefs.current,
            p,
            morphP,
            exitT,
            peelT,
            displayF,
            camX,
            camY,
            camZoom,
            ringSpin,
            0.46,
            false
          );
        }

        if (marqueeLayerRef.current) {
          const marqFadeOut = peelT > 0 ? 1 - clamp01(peelT / 0.1) : 1;
          marqueeLayerRef.current.style.opacity = marqFadeOut.toFixed(3);
          if (peelT >= 0.1) {
            marqueeLayerRef.current.style.visibility = 'hidden';
          } else {
            updateMarquee(
              marqueeLayerRef.current,
              marqueeTrackRef.current,
              marqueeCharRefs.current,
              deskTokenMeasures,
              deskMarqueeW,
              deskM.vw,
              exitT
            );
          }
        }

        // Act 5–7: Dossier Peel + Method 01..04 + Option A whole-photo pull-back into 3 starter cards
        if (hasMethodBridge && methodRootRef.current) {
          const showMethod = peelT > 0.2 || methodCoreP > 0 || methodExitT > 0;
          methodRootRef.current.style.visibility = showMethod ? 'visible' : 'hidden';
          methodRootRef.current.style.opacity = showMethod ? '1' : '0';

          if (!showMethod) {
            if (methodLeftColRef.current) {
              methodLeftColRef.current.style.opacity = '0';
              methodLeftColRef.current.style.pointerEvents = 'none';
            }
            if (methodStageBoxRef.current) {
              methodStageBoxRef.current.style.opacity = '0';
              methodStageBoxRef.current.style.visibility = 'hidden';
            }
            for (let i = 0; i < methodCount; i++) {
              const layerEl = methodLayerRefs.current[i];
              if (layerEl) layerEl.style.visibility = 'hidden';
            }
          } else {
            // Left column enters smoothly during Dossier Peel, lifts straight upward on exit (no sideways throw)
            if (methodLeftColRef.current) {
              const leftIn = easeOutCubicLocal(clamp01((peelT - 0.18) / 0.62));
              const enterX = lerp(-24 * (isRtl ? -1 : 1), 0, leftIn);
              const exitLift = hasPathsBridge
                ? easeInOutCubic(clamp01(methodExitT / 0.38)) * 26
                : easeInOutCubic(methodExitT) * 24;
              const colY = lerp(24, 0, leftIn) - exitLift;
              const colOp = hasPathsBridge
                ? leftIn * (1 - clamp01(methodExitT / 0.36))
                : leftIn * (1 - clamp01(methodExitT / 0.55));
              methodLeftColRef.current.style.transform = `translate3d(${enterX.toFixed(2)}px, ${colY.toFixed(2)}px, 0)`;
              methodLeftColRef.current.style.opacity = colOp.toFixed(3);
              methodLeftColRef.current.style.pointerEvents = colOp > 0.55 ? 'auto' : 'none';
            }

            if (peelT < 1.0 && methodStageBoxRef.current) {
              // Expand Phase 01 directly out of the folio stack rect (clip-path GPU wipe, zero distortion)
              const spinDir = isRtl ? -1 : 1;
              const clipY = Math.max(0, (deskM.methodBoxH - deskM.deckH) * 0.5) * (1 - openT);
              const clipX = Math.max(0, (deskM.methodBoxW - deskM.deckW) * 0.5) * (1 - openT);
              const clipR = lerp(4, 16, openT);
              const boxY = lerp(16, 0, openT);
              const boxRot = lerp(1.6 * spinDir, 0, openT);
              const boxOp = smoothstep(0.0, 0.22, openT);

              methodStageBoxRef.current.style.clipPath =
                openT < 0.998
                  ? `inset(${clipY.toFixed(1)}px ${clipX.toFixed(1)}px ${clipY.toFixed(1)}px ${clipX.toFixed(1)}px round ${clipR.toFixed(1)}px)`
                  : 'none';
              methodStageBoxRef.current.style.overflow = 'hidden';
              methodStageBoxRef.current.style.backgroundColor = 'transparent';
              methodStageBoxRef.current.style.transform =
                openT < 0.998
                  ? `translate3d(0, ${boxY.toFixed(2)}px, 0) rotate(${boxRot.toFixed(2)}deg)`
                  : 'translate3d(0, 0, 0)';
              methodStageBoxRef.current.style.opacity = boxOp.toFixed(3);
              methodStageBoxRef.current.style.visibility = boxOp > 0.002 ? 'visible' : 'hidden';

              const photo0 = methodPhotoRefs.current[0];
              if (photo0) {
                photo0.style.transform = `translate3d(0, 0, 0) scale(${lerp(1.12, 1.04, openT).toFixed(4)})`;
              }
            }

            const insetZeroOpacity = smoothstep(0.68, 1.0, peelT);
            const manageStageBoxTransform =
              peelT >= 1.0 && (!hasPathsBridge || methodExitT <= 0.001);
            applyMethodCoreAndExit(
              {
                rootRef: methodRootRef,
                leftColRef: methodLeftColRef,
                stageBoxRef: methodStageBoxRef,
                layerRefs: methodLayerRefs,
                photoRefs: methodPhotoRefs,
                insetRefs: methodInsetRefs,
              },
              methodCoreP,
              methodExitT,
              isRtl,
              methodCount,
              insetZeroOpacity,
              setActiveMethodIdx,
              activeMethodIdxRef,
              manageStageBoxTransform,
              1.04
            );

            // Option A: Whole-photo cover pull-back from Phase 04 directly into center starter card (0°, zero aspect distortion)
            if (hasPathsBridge && peelT >= 1.0 && methodExitT > 0.001 && methodStageBoxRef.current) {
              const pullT = easeInOutCubic(clamp01((methodExitT - 0.04) / 0.62));
              const targetScale = Math.max(
                deskM.archCenterW / Math.max(1, deskM.methodBoxW),
                deskM.archCenterH / Math.max(1, deskM.methodBoxH)
              );
              const curScale = lerp(1.0, targetScale, pullT);
              const tx = (deskM.archCenterX - deskM.methodBoxX) * pullT;
              const ty = (deskM.archCenterY - deskM.methodBoxY) * pullT;
              const localCropX = Math.max(0, (deskM.methodBoxW - deskM.archCenterW / curScale) * 0.5) * pullT;
              const localCropY = Math.max(0, (deskM.methodBoxH - deskM.archCenterH / curScale) * 0.5) * pullT;
              const localR = lerp(16, 14 / Math.max(0.01, curScale), pullT);
              const pullOp = 1 - smoothstep(0.54, 0.82, methodExitT);

              methodStageBoxRef.current.style.overflow = 'hidden';
              methodStageBoxRef.current.style.backgroundColor = 'transparent';
              methodStageBoxRef.current.style.clipPath =
                pullT > 0.001
                  ? `inset(${localCropY.toFixed(2)}px ${localCropX.toFixed(2)}px ${localCropY.toFixed(2)}px ${localCropX.toFixed(2)}px round ${localR.toFixed(2)}px)`
                  : 'none';
              methodStageBoxRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${curScale.toFixed(4)})`;
              methodStageBoxRef.current.style.opacity = pullOp.toFixed(3);
              methodStageBoxRef.current.style.visibility = pullOp > 0.002 ? 'visible' : 'hidden';
            }
          }
        }

        // Embedded PathsDesktopStage ("Trois façons de démarrer." + 3 real upright starter cards)
        if (hasPathsBridge && archRootRef.current) {
          const showArch = methodExitT > 0.3;
          const archInteractive = methodExitT > 0.72;
          archRootRef.current.style.visibility = showArch ? 'visible' : 'hidden';
          archRootRef.current.style.opacity = showArch ? '1' : '0';

          const cardCount = pathsItemsRef.current?.length ?? 3;
          if (!showArch) {
            if (archHeadingRef.current) {
              archHeadingRef.current.style.opacity = '0';
              archHeadingRef.current.style.transform = 'translate3d(0, 100%, 0)';
            }
            for (let i = 0; i < cardCount; i++) {
              const cardEl = archCardRefs.current[i];
              const btnEl = archBtnRefs.current[i];
              if (cardEl) {
                cardEl.style.opacity = '0';
                cardEl.style.visibility = 'hidden';
              }
              if (btnEl) {
                btnEl.style.pointerEvents = 'none';
              }
            }
          } else {
            const titleInT = easeOutCubicLocal(clamp01((methodExitT - 0.32) / 0.42));
            if (archHeadingRef.current) {
              archHeadingRef.current.style.opacity = titleInT.toFixed(3);
              archHeadingRef.current.style.transform = `translate3d(0, ${lerp(100, 0, titleInT).toFixed(2)}%, 0)`;
            }

            const centerInT = smoothstep(0.46, 0.78, methodExitT);
            const sideInT = easeOutCubicLocal(clamp01((methodExitT - 0.38) / 0.48));

            for (let i = 0; i < cardCount; i++) {
              const cardEl = archCardRefs.current[i];
              const btnEl = archBtnRefs.current[i];
              if (!cardEl) continue;

              if (i === 1) {
                cardEl.style.opacity = centerInT.toFixed(3);
                cardEl.style.visibility = centerInT > 0.002 ? 'visible' : 'hidden';
                cardEl.style.transform = 'translate3d(0, 0, 0)';
              } else {
                const tuckSign = i === 0 ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
                const xOff = lerp(tuckSign * 32, 0, sideInT);
                const yOff = lerp(38, 0, sideInT);
                const sc = lerp(0.96, 1.0, sideInT);
                cardEl.style.opacity = sideInT.toFixed(3);
                cardEl.style.visibility = sideInT > 0.002 ? 'visible' : 'hidden';
                cardEl.style.transform = `translate3d(${xOff.toFixed(2)}px, ${yOff.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
              }

              if (btnEl) {
                btnEl.style.pointerEvents = archInteractive ? 'auto' : 'none';
              }
            }
          }
        }
      }

      // 2. Mobile stacked stage (original 4-Act carousel on 840vh)
      if (mobM) {
        const mobMorphP = clamp01((p - MORPH_START) / (MORPH_END - MORPH_START));
        const mobGridP = clamp01((p - MORPH_END) / (GRID_END - MORPH_END));
        const mobExitT = clamp01((p - GRID_END) / (EXIT_END - GRID_END));
        const mobF = mobGridP * (count - 1);
        const mi0 = Math.floor(mobF);
        const mi1 = Math.min(count - 1, mi0 + 1);
        const muRaw = mobF - mi0;
        const mCamU = smoothstep(0.24, 0.76, muRaw);
        const mDisplayF = mi0 + mCamU;
        const mZoomSpan = smoothstep(0.14, 0.86, muRaw);
        const mZoomSin = Math.sin(mZoomSpan * Math.PI);
        const mZoomBell = mZoomSin * mZoomSin;
        const mZoomGate = smoothstep(0.88, 1.0, mobMorphP);
        const mRingEnterScale = lerp(0.9, 1.0, viewEnterT);
        const mIdleSpinFade = 1 - smoothstep(0.0, 0.55, mobMorphP);
        const mRingSpin = clamp01(p / MORPH_END) * 0.78 + ambientTime * 0.085 * mIdleSpinFade;
        const mc0 = CORE_COORDS[mi0];
        const mc1 = CORE_COORDS[mi1];
        const pt0 = mobM.getGridCenter(mc0.row, mc0.col);
        const pt1 = mobM.getGridCenter(mc1.row, mc1.col);
        const mobZoom = 1 - mZoomBell * 0.11 * mZoomGate;
        const camX = pt0.x + (pt1.x - pt0.x) * mCamU;
        const camY = pt0.y + (pt1.y - pt0.y) * mCamU;
        const mobRingM = viewEnterT < 0.999 ? { ...mobM, ringR: mobM.ringR * mRingEnterScale } : mobM;
        projectTiles(
          mobRingM,
          mobileTileRefs.current,
          mobileVeilRefs.current,
          p,
          mobMorphP,
          mobExitT,
          0,
          mDisplayF,
          camX,
          camY,
          mobZoom,
          mRingSpin,
          0.42,
          true
        );

        updateMarquee(
          mobileMarqueeLayerRef.current,
          mobileMarqueeTrackRef.current,
          mobileMarqueeCharRefs.current,
          mobTokenMeasures,
          mobMarqueeW,
          mobM.vw,
          mobExitT
        );
      }

      // Keep photos crisp immediately on entry (no solid white curtain hiding the orbital ring)
      if (desktopExitVeilRef.current) {
        desktopExitVeilRef.current.style.opacity = '0';
      }
      if (mobileExitVeilRef.current) {
        mobileExitVeilRef.current.style.opacity = '0';
      }

      // 3. Left column choreography (Act 1 CTA visible immediately -> crossfades to Index & Readout in Act 2 -> glides out on Exit A)
      const exitDir = isRtl ? 1 : -1;
      const colExitOp = 1 - smoothstep(0.02, 0.34, exitT);
      const headingOp = enterT * colExitOp;
      const headingY = (1 - viewEnterT) * 18 - clamp01(exitT / 0.38) * 24;

      if (desktopHeadingRef.current) {
        desktopHeadingRef.current.style.opacity = headingOp.toFixed(3);
        desktopHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }
      if (mobileHeadingRef.current) {
        mobileHeadingRef.current.style.opacity = headingOp.toFixed(3);
        mobileHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }

      const ringIntroOut = smoothstep(0.02, 0.46, morphP);
      const ringIntroOp = enterT * (1 - ringIntroOut) * colExitOp;
      const ringIntroY = (1 - viewEnterT) * 14 - ringIntroOut * 16;
      if (desktopRingIntroRef.current) {
        desktopRingIntroRef.current.style.opacity = ringIntroOp.toFixed(3);
        desktopRingIntroRef.current.style.transform = `translate3d(0, ${ringIntroY.toFixed(1)}px, 0)`;
        desktopRingIntroRef.current.style.pointerEvents = ringIntroOp > 0.3 ? 'auto' : 'none';
      }
      if (mobileRingIntroRef.current) {
        mobileRingIntroRef.current.style.opacity = ringIntroOp.toFixed(3);
        mobileRingIntroRef.current.style.transform = `translate3d(0, ${ringIntroY.toFixed(1)}px, 0)`;
        mobileRingIntroRef.current.style.pointerEvents = ringIntroOp > 0.3 ? 'auto' : 'none';
      }

      if (desktopLeftColRef.current) {
        desktopLeftColRef.current.style.pointerEvents = colExitOp > 0.15 ? 'auto' : 'none';
      }

      const listIn = smoothstep(0.42, 0.96, morphP) * (1 - smoothstep(0.0, 0.28, exitT));
      const listShiftY = (1 - smoothstep(0.42, 0.96, morphP)) * 26;
      const listShiftX = clamp01(exitT / 0.36) * 44 * exitDir;
      const readoutIn = smoothstep(0.5, 1.0, morphP) * (1 - smoothstep(0.0, 0.3, exitT));
      const readoutShiftY = (1 - smoothstep(0.5, 1.0, morphP)) * 18 + clamp01(exitT / 0.36) * 16;

      if (desktopIndexWrapRef.current) {
        desktopIndexWrapRef.current.style.opacity = listIn.toFixed(3);
        desktopIndexWrapRef.current.style.transform = `translate3d(${listShiftX.toFixed(1)}px, ${listShiftY.toFixed(1)}px, 0)`;
        desktopIndexWrapRef.current.style.pointerEvents = listIn > 0.5 ? 'auto' : 'none';
      }
      if (desktopReadoutWrapRef.current) {
        desktopReadoutWrapRef.current.style.opacity = readoutIn.toFixed(3);
        desktopReadoutWrapRef.current.style.transform = `translate3d(0, ${readoutShiftY.toFixed(1)}px, 0)`;
        desktopReadoutWrapRef.current.style.pointerEvents = readoutIn > 0.5 ? 'auto' : 'none';
      }
      if (mobileReadoutWrapRef.current) {
        mobileReadoutWrapRef.current.style.opacity = readoutIn.toFixed(3);
        mobileReadoutWrapRef.current.style.transform = `translate3d(0, ${readoutShiftY.toFixed(1)}px, 0)`;
        mobileReadoutWrapRef.current.style.pointerEvents = readoutIn > 0.5 ? 'auto' : 'none';
      }

      // 4. Stacked vertical index glide + directional arrow reveal + distance fade
      if (indexTrackRef.current) {
        const trackY = -(displayF + 0.5) * rowStep;
        indexTrackRef.current.style.transform = `translate3d(0, ${trackY.toFixed(1)}px, 0)`;
      }

      const arrowShiftMax = isRtl ? -44 : 44;
      const arrowEnterFrom = isRtl ? 14 : -14;

      for (let i = 0; i < count; i++) {
        const d = Math.abs(i - displayF);
        const activeW = smoothstep(0.72, 0.04, d);

        const opacity =
          d < 0.72
            ? 0.48 + activeW * 0.52
            : d < 1.8
              ? 0.48 - ((d - 0.72) / 1.08) * 0.22
              : d < 3.4
                ? 0.26 - ((d - 1.8) / 1.6) * 0.14
                : Math.max(0.06, 0.12 - (d - 3.4) * 0.025);

        const labelEl = labelRefs.current[i];
        const arrowEl = arrowRefs.current[i];
        const rowEl = rowRefs.current[i];

        if (rowEl) rowEl.style.opacity = opacity.toFixed(3);
        if (labelEl) {
          labelEl.style.transform = `translate3d(${(activeW * arrowShiftMax).toFixed(1)}px, 0, 0)`;
        }
        if (arrowEl) {
          arrowEl.style.opacity = activeW.toFixed(3);
          arrowEl.style.transform = `translate3d(${(arrowEnterFrom * (1 - activeW)).toFixed(1)}px, -50%, 0) scale(${(0.76 + activeW * 0.24).toFixed(3)})`;
        }
      }
    };

    measureLayouts();
    smoothedP = measureProgress();
    applyFrame(smoothedP);

    const tick = (now: number) => {
      rafId = 0;
      if (isDisposed || !inViewport) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      ambientTime += dt;
      const targetP = measureProgress();
      smoothedP = targetP;
      applyFrame(smoothedP);

      rafId = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      measureLayouts();
      applyFrame(smoothedP);
    };

    const ro = new ResizeObserver(() => {
      measureLayouts();
      applyFrame(smoothedP);
    });
    if (desktopStageRef.current) ro.observe(desktopStageRef.current);
    if (mobileViewportRef.current) ro.observe(mobileViewportRef.current);

    startLoop();
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      isDisposed = true;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReduced, isRtl, count, marqueeTokens, hasMethodBridge, hasPathsBridge, methodCount]);

  const scrollToSectorIndex = (targetIdx: number) => {
    const clamped = Math.min(count - 1, Math.max(0, targetIdx));
    if (prefersReduced) {
      setActiveIndex(clamped);
      return;
    }
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const span = Math.max(1, rect.height - window.innerHeight);
    const gridFraction = clamped / Math.max(1, count - 1);
    const isUnified = hasMethodBridge && window.innerWidth >= 1024;
    const mEnd = isUnified ? D_MORPH_END : MORPH_END;
    const gEnd = isUnified ? D_GRID_END : GRID_END;
    const targetP = mEnd + gridFraction * (gEnd - mEnd);
    scrollToYSmooth(docTop + span * targetP);
  };

  const scrollToMethodPhase = (idx: number) => {
    const runway = runwayRef.current;
    if (!runway) {
      setActiveMethodIdx(idx);
      return;
    }
    const rect = runway.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const span = Math.max(1, rect.height - window.innerHeight);
    const coreTarget =
      idx === 0 ? 0.04 : Math.min(0.96, (idx + 0.35) / methodCount);
    const targetP = D_PEEL_END + coreTarget * (D_METHOD_PHASES_END - D_PEEL_END);
    scrollToYSmooth(docTop + span * targetP);
  };

  const handleTileClick = (tile: TileDef) => {
    if (!tile.isCore) return;
    const isUnified = hasMethodBridge && window.innerWidth >= 1024;
    const mEnd = isUnified ? D_MORPH_END : MORPH_END;
    if (progressRef.current < mEnd - 0.02) {
      scrollToSectorIndex(tile.sectorIdx);
      return;
    }
    if (tile.sectorIdx === safeActiveIdx) {
      onSelectSector?.(items[tile.sectorIdx].id);
    } else {
      scrollToSectorIndex(tile.sectorIdx);
    }
  };

  const handleRingCta = () => {
    if (onExploreAll) {
      onExploreAll();
    } else {
      scrollToSectorIndex(0);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToSectorIndex(safeActiveIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToSectorIndex(safeActiveIdx - 1);
    } else if (e.key === 'Enter' && activeSector) {
      e.preventDefault();
      onSelectSector?.(activeSector.id);
    }
  };

  const shortLabels = useMemo(
    () => items.map((s) => SHORT_LABELS[s.id]?.[lang] ?? t(s.name, lang)),
    [items, lang]
  );

  const activeModules = activeSector.coreModules[lang]?.slice(0, 2) ?? [];

  // Reduced-motion static fallback
  if (prefersReduced) {
    return (
      <section
        dir={isRtl ? 'rtl' : 'ltr'}
        data-color-zone="sectors"
        data-zone-tone="light"
        className="relative w-full bg-[#FFFFFF] text-[#0D0D0D] py-24 sm:py-32"
      >
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 text-start">
            <h2 className="font-display font-normal text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.024em] text-[#0D0D0D] mb-6">
              {headingLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <p className="text-[15px] font-normal leading-[1.5] text-[#0D0D0D]/62 max-w-[38ch] mb-6">
              {COPY.ringLead[lang]}
            </p>
            <div className="mb-10">
              <AtriumButton isRtl={isRtl} variant="obsidian" size="md" onClick={handleRingCta}>
                {COPY.ringCta[lang]}
              </AtriumButton>
            </div>
            <ul className="space-y-2.5">
              {items.map((sector, idx) => {
                const isAct = idx === safeActiveIdx;
                return (
                  <li key={sector.id}>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`inline-flex items-center gap-3 font-display font-normal text-[clamp(1.6rem,2.6vw,2.35rem)] leading-[1.06] rtl:leading-[1.24] tracking-[-0.022em] transition-colors cursor-pointer ${
                        isAct ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/28 hover:text-[#0D0D0D]/62'
                      }`}
                    >
                      {isAct && <ArrowIcon className="w-6 h-6 shrink-0" strokeWidth={2.2} />}
                      <span>{shortLabels[idx]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectSector?.(activeSector.id)}
              className="group block w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-[#FFFFFF] cursor-pointer"
            >
              <ResilientImage
                src={activeSector.image}
                alt={t(activeSector.name, lang)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                fallbackTitle={t(activeSector.name, lang)}
              />
            </button>

            <div className="mt-6 text-start">
              <h3 className="font-display font-normal text-[clamp(1.6rem,2.4vw,2.2rem)] tracking-[-0.02em] text-[#0D0D0D]">
                {t(activeSector.name, lang)}
              </h3>
              <p className="mt-2 text-[15px] font-medium text-[#0D0D0D]/62 max-w-[54ch]">
                {t(activeSector.relief, lang)}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <AtriumButton
                  isRtl={isRtl}
                  variant="obsidian"
                  size="sm"
                  onClick={() => onSelectSector?.(activeSector.id)}
                >
                  {COPY.exploreSector[lang]}
                </AtriumButton>
                {onExploreAll && (
                  <button
                    type="button"
                    onClick={onExploreAll}
                    className="text-[13.5px] font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/22 hover:decoration-[#0D0D0D] transition-colors cursor-pointer"
                  >
                    {COPY.exploreAll[lang]}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      data-color-zone="sectors"
      data-zone-tone="light"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      aria-label={COPY.heading[lang]}
      className="relative w-full bg-[#FFFFFF] text-[#0D0D0D]"
    >
      {/* Unified pinned runway: 840vh mobile/standalone, 1120vh method-only, 1210vh desktop with Method + Paths pull-back */}
      <div
        ref={runwayRef}
        className={
          hasPathsBridge
            ? 'relative w-full h-[840vh] lg:h-[1210vh]'
            : hasMethodBridge
              ? 'relative w-full h-[840vh] lg:h-[1120vh]'
              : 'relative w-full h-[840vh]'
        }
      >
        <div className="sticky top-0 h-[100dvh] w-full bg-[#FFFFFF] overflow-hidden">
          {/* ==================== DESKTOP FULL-BLEED STAGE (lg+) ==================== */}
          <div ref={desktopStageRef} className="hidden lg:block relative w-full h-full">
            {/* Tile Layer: clips cleanly behind left column in Acts 1-3, opens full-bleed for Exit Deck & Dossier Peel */}
            <div
              ref={desktopTileClipRef}
              style={{
                clipPath: isRtl ? 'inset(0% 52% 0% 0%)' : 'inset(0% 0% 0% 52%)',
              }}
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
            >
              {GRID_TILES.map((tile, idx) => {
                const sector = items[tile.sectorIdx];
                const isActive = tile.isCore && tile.sectorIdx === safeActiveIdx;
                return (
                  <button
                    key={tile.key}
                    ref={(el) => {
                      tileRefs.current[idx] = el;
                    }}
                    type="button"
                    tabIndex={tile.isCore ? 0 : -1}
                    aria-hidden={!tile.isCore}
                    aria-label={tile.isCore ? t(sector.name, lang) : undefined}
                    data-sector-id={sector.id}
                    data-sector-index={tile.sectorIdx}
                    data-active={isActive ? 'true' : 'false'}
                    data-cursor-label={
                      tile.isCore
                        ? lang === 'fr'
                          ? 'Explorer'
                          : lang === 'ar'
                            ? 'استكشف'
                            : 'Explore'
                        : undefined
                    }
                    onClick={() => handleTileClick(tile)}
                    style={{
                      transformOrigin: 'center center',
                      visibility: tile.isCore ? 'visible' : 'hidden',
                    }}
                    className={`group absolute top-0 left-0 overflow-hidden rounded-[8px] bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-[#0D0D0D] ${
                      tile.isCore ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <ResilientImage
                      src={tile.isCore ? sector.image : sector.thumb || sector.image}
                      alt={tile.isCore ? t(sector.name, lang) : ''}
                      className={`w-full h-full object-cover pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive ? 'group-hover:scale-[1.022]' : ''
                      }`}
                      fallbackTitle={t(sector.name, lang)}
                    />
                    <span
                      ref={(el) => {
                        tileVeilRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      style={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
                    />
                  </button>
                );
              })}

              <div
                ref={desktopExitVeilRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-50 bg-[#FFFFFF] will-change-opacity"
              />
            </div>

            {/* Embedded Method Desktop Stage: peels open Phase 01 directly out of the folio stack */}
            {hasMethodBridge && (
              <MethodDesktopStage
                embedded
                lang={lang}
                isRtl={isRtl}
                headingText={methodHeadingText}
                topActionLabel={methodActionLabel}
                activeIdx={activeMethodIdx}
                handles={methodHandles}
                onJumpToPhase={scrollToMethodPhase}
                onExploreAll={methodBridge?.onExploreAll}
                onSelectPhase={methodBridge?.onSelectPhase}
              />
            )}

            {/* Embedded Paths Desktop Stage: receives Phase 04's whole-photo pull-back directly into center card */}
            {hasPathsBridge && pathsBridge && (
              <div
                ref={archRootRef}
                style={{ visibility: 'hidden', opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-[22] flex flex-col items-center justify-center px-10 xl:px-14 pt-[72px] pb-6"
              >
                <div className="w-full max-w-[1180px] mx-auto">
                  <div className="text-center max-w-2xl mx-auto mb-[clamp(1rem,3vh,2.75rem)] overflow-hidden pb-[0.12em]">
                    <div
                      ref={archHeadingRef}
                      style={{ opacity: 0, transform: 'translate3d(0, 100%, 0)' }}
                      className="will-change-[transform,opacity]"
                    >
                      <h2 className="font-display font-medium text-[clamp(1.9rem,min(3.8vw,6vh),3.6rem)] leading-[0.96] rtl:leading-[1.18] tracking-[-0.04em] text-[#0D0D0D] text-balance">
                        {pathsBridge.title}
                      </h2>
                      {pathsBridge.subtitle && (
                        <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] font-medium tracking-[-0.014em] text-[#0D0D0D]/62 leading-[1.4]">
                          {pathsBridge.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-5 xl:gap-6 items-end">
                    {pathsBridge.items.map((item, idx) => {
                      const isCenter = idx === 1;
                      return (
                        <div
                          key={item.id}
                          ref={(el) => {
                            archCardRefs.current[idx] = el;
                          }}
                          style={{ opacity: 0, visibility: 'hidden' }}
                          className="will-change-[transform,opacity]"
                        >
                          <button
                            ref={(el) => {
                              archBtnRefs.current[idx] = el;
                            }}
                            type="button"
                            data-cursor-label={item.actionLabel}
                            onClick={() => pathsBridge.onSelect(item.id)}
                            style={{ pointerEvents: 'none' }}
                            className={`group relative isolate flex flex-col w-full rounded-[14px] overflow-hidden bg-[#141414] ${
                              isCenter
                                ? 'h-[clamp(270px,calc(100dvh_-_236px),490px)] -translate-y-3 xl:-translate-y-4'
                                : 'h-[clamp(245px,calc(100dvh_-_272px),430px)]'
                            } text-center cursor-pointer transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D0D0D]`}
                          >
                            <ResilientImage
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              className={`absolute inset-0 w-full h-full object-cover ${
                                isCenter ? 'object-[50%_20%]' : 'object-center'
                              } transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]`}
                              fallbackTitle={item.title}
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/62 via-black/14 to-black/65"
                            />
                            <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-between p-[clamp(1.25rem,3vh,2.25rem)]">
                              <h3 className="font-display font-medium text-[clamp(1.35rem,min(2.1vw,3.6vh),2.15rem)] leading-[1.02] rtl:leading-[1.22] tracking-[-0.032em] text-[#FFFFFF] text-balance">
                                {item.title}
                              </h3>
                              <span className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FFFFFF] text-[#0D0D0D] text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200 group-hover:bg-[#0D0D0D] group-hover:text-[#FFFFFF] whitespace-nowrap">
                                {item.actionLabel}
                              </span>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Start Column: 2-row Header + Act 1 CTA -> crossfades to gliding Index & Sector Readout */}
            <div
              ref={desktopLeftColRef}
              className="relative z-[25] w-[52%] xl:w-[54%] h-full flex flex-col justify-between"
            >
              <div className="relative z-10 pt-22 xl:pt-24 ps-12 xl:ps-14 pe-8">
                <div ref={desktopHeadingRef} className="will-change-[transform,opacity]">
                  <h2 className="font-display font-normal text-[clamp(2.25rem,3.8vw,3.55rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.024em] text-[#0D0D0D]">
                    {headingLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                </div>

                {/* Act 1 Ring CTA — visible cleanly before the grid unfolds, crossfades out in Act 2 without stealing Act 3 list height */}
                <div
                  ref={desktopRingIntroRef}
                  className="mt-7 space-y-6 absolute top-full inset-x-0 ps-12 xl:ps-14 pe-8 will-change-[transform,opacity]"
                >
                  <p className="max-w-[34ch] text-[15px] xl:text-[15.5px] font-normal leading-[1.52] rtl:leading-[1.72] text-[#0D0D0D]/62">
                    {COPY.ringLead[lang]}
                  </p>
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    size="md"
                    onClick={handleRingCta}
                  >
                    {COPY.ringCta[lang]}
                  </AtriumButton>
                </div>
              </div>

              {/* Vertically centered monumental index list (emerges cleanly during Act 2) */}
              <div
                ref={desktopIndexWrapRef}
                style={{
                  opacity: 0,
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
                  pointerEvents: 'none',
                }}
                className="relative flex-1 overflow-hidden ps-12 xl:ps-14 pe-6 will-change-[transform,opacity]"
              >
                <div ref={indexTrackRef} className="relative top-[50%] will-change-transform">
                  {items.map((sector, idx) => (
                    <button
                      key={sector.id}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      type="button"
                      data-sector-index={idx}
                      data-sector-id={sector.id}
                      onClick={() => scrollToSectorIndex(idx)}
                      style={{ opacity: idx === 0 ? 1 : 0.25 }}
                      className="relative flex items-center w-full h-[56px] xl:h-[64px] text-start cursor-pointer focus-visible:outline-none focus-visible:opacity-100 will-change-[opacity]"
                    >
                      <span
                        ref={(el) => {
                          arrowRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        style={{
                          opacity: idx === 0 ? 1 : 0,
                          transform: 'translate3d(0, -50%, 0)',
                        }}
                        className={`pointer-events-none absolute top-1/2 ${
                          isRtl ? 'right-0' : 'left-0'
                        } text-[#0D0D0D] will-change-[transform,opacity]`}
                      >
                        <ArrowIcon className="w-7 h-7 xl:w-8 xl:h-8" strokeWidth={2.25} />
                      </span>

                      <span
                        ref={(el) => {
                          labelRefs.current[idx] = el;
                        }}
                        style={{
                          transform:
                            idx === 0
                              ? `translate3d(${isRtl ? -44 : 44}px, 0, 0)`
                              : 'translate3d(0, 0, 0)',
                        }}
                        className="font-display font-normal text-[clamp(1.95rem,3.1vw,3rem)] leading-[1.04] rtl:leading-[1.22] tracking-[-0.024em] text-[#0D0D0D] whitespace-nowrap will-change-transform"
                      >
                        {shortLabels[idx]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Whisper-quiet unboxed active sector readout with rolling counter */}
              <div
                ref={desktopReadoutWrapRef}
                style={{ opacity: 0, pointerEvents: 'none' }}
                className="relative z-10 pb-8 xl:pb-10 ps-12 xl:ps-14 pe-10 will-change-[transform,opacity]"
              >
                <div className="flex items-end justify-between gap-6">
                  <div className="min-w-0 max-w-[44ch]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeSector.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                      >
                        <p className="text-[13.5px] xl:text-[14.5px] font-medium leading-[1.42] rtl:leading-[1.64] tracking-[-0.012em] text-[#0D0D0D]/74 line-clamp-2">
                          {t(activeSector.relief, lang)}
                        </p>
                        <p className="mt-1.5 text-[12px] font-medium text-[#0D0D0D]/42 truncate">
                          {t(activeSector.name, lang)} · {activeSector.rolesCount} {COPY.rolesSuffix[lang]}
                          {activeModules.map((m) => ` · ${m}`).join('')}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="mt-4 flex flex-wrap items-center gap-5">
                      <AtriumButton
                        isRtl={isRtl}
                        variant="obsidian"
                        size="sm"
                        onClick={() => onSelectSector?.(activeSector.id)}
                      >
                        {COPY.exploreSector[lang]}
                      </AtriumButton>

                      {onExploreAll && (
                        <button
                          type="button"
                          onClick={onExploreAll}
                          className="text-[13px] font-medium text-[#0D0D0D]/58 hover:text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/22 hover:decoration-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {COPY.exploreAll[lang]}
                        </button>
                      )}
                    </div>
                  </div>

                  <RollingCounter value={safeActiveIdx} total={count} />
                </div>
              </div>
            </div>

            {/* Optical Horizontal Marquee (direct child of sticky #FFFFFF so mix-blend-difference refracts the fanned deck) */}
            <div
              ref={marqueeLayerRef}
              aria-hidden="true"
              style={{ visibility: 'hidden' }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden mix-blend-difference"
            >
              <div
                ref={marqueeTrackRef}
                className="absolute top-1/2 left-0 flex items-baseline whitespace-nowrap will-change-transform select-none"
              >
                {marqueeTokens.map((tok, i) => (
                  <span
                    key={`dm-${i}`}
                    ref={(el) => {
                      marqueeCharRefs.current[i] = el;
                    }}
                    dir={tok.isLtrIsland ? 'ltr' : undefined}
                    style={{ opacity: 0 }}
                    className="inline-block font-display font-normal text-[clamp(3.6rem,7.8vw,7.4rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.026em] text-[#FFFFFF] will-change-[opacity]"
                  >
                    {tok.text}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ==================== MOBILE / TABLET STACKED STAGE (< lg) ==================== */}
          <div className="flex lg:hidden relative flex-col w-full h-full pt-16 pb-10">
            {/* Full-bleed Orbital Ring -> Grid -> Fanned Deck Viewport */}
            <div
              ref={mobileViewportRef}
              className="relative flex-1 min-h-[260px] w-full bg-[#FFFFFF] overflow-hidden select-none"
            >
              {GRID_TILES.map((tile, idx) => {
                const sector = items[tile.sectorIdx];
                const isActive = tile.isCore && tile.sectorIdx === safeActiveIdx;
                return (
                  <div
                    key={`mob-${tile.key}`}
                    ref={(el) => {
                      mobileTileRefs.current[idx] = el;
                    }}
                    onClick={() => handleTileClick(tile)}
                    style={{
                      transformOrigin: 'center center',
                      visibility: tile.isCore ? 'visible' : 'hidden',
                    }}
                    className={`absolute top-0 left-0 overflow-hidden rounded-[8px] bg-[#FFFFFF] ${
                      tile.isCore ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <ResilientImage
                      src={tile.isCore ? sector.image : sector.thumb || sector.image}
                      alt={tile.isCore ? t(sector.name, lang) : ''}
                      className="w-full h-full object-cover pointer-events-none"
                      fallbackTitle={t(sector.name, lang)}
                    />
                    <span
                      ref={(el) => {
                        mobileVeilRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      style={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0 bg-[#FFFFFF] will-change-[opacity]"
                    />
                    {isActive && <span className="sr-only">{t(sector.name, lang)}</span>}
                  </div>
                );
              })}

              <div
                ref={mobileExitVeilRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-50 bg-[#FFFFFF] will-change-opacity"
              />
            </div>

            {/* Mobile Optical Horizontal Marquee (same mix-blend-difference signature) */}
            <div
              ref={mobileMarqueeLayerRef}
              aria-hidden="true"
              style={{ visibility: 'hidden' }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden mix-blend-difference"
            >
              <div
                ref={mobileMarqueeTrackRef}
                className="absolute top-[42%] left-0 flex items-baseline whitespace-nowrap will-change-transform select-none"
              >
                {marqueeTokens.map((tok, i) => (
                  <span
                    key={`mm-${i}`}
                    ref={(el) => {
                      mobileMarqueeCharRefs.current[i] = el;
                    }}
                    dir={tok.isLtrIsland ? 'ltr' : undefined}
                    style={{ opacity: 0 }}
                    className="inline-block font-display font-normal text-[clamp(2.5rem,11vw,4.2rem)] leading-[1.04] rtl:leading-[1.2] tracking-[-0.024em] text-[#FFFFFF] will-change-[opacity]"
                  >
                    {tok.text}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom mobile header + Act 1 CTA -> active readout */}
            <div className="relative z-20 w-full px-6 pt-5 text-start">
              <div
                ref={mobileHeadingRef}
                className="pb-2 flex items-end justify-between gap-4 will-change-[transform,opacity]"
              >
                <h2 className="font-display font-normal text-[clamp(1.7rem,6.4vw,2.35rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.024em] text-[#0D0D0D]">
                  {headingLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
                <RollingCounter value={safeActiveIdx} total={count} />
              </div>

              <div className="relative mt-2 min-h-[146px]">
                {/* Act 1 mobile Ring CTA */}
                <div
                  ref={mobileRingIntroRef}
                  className="absolute inset-x-0 top-0 space-y-4 will-change-[transform,opacity]"
                >
                  <p className="text-[14px] font-normal leading-[1.48] rtl:leading-[1.68] text-[#0D0D0D]/62 max-w-[36ch]">
                    {COPY.ringLead[lang]}
                  </p>
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    size="sm"
                    onClick={handleRingCta}
                  >
                    {COPY.ringCta[lang]}
                  </AtriumButton>
                </div>

                {/* Act 2/3 mobile active sector readout */}
                <div
                  ref={mobileReadoutWrapRef}
                  style={{ opacity: 0, pointerEvents: 'none' }}
                  className="absolute inset-x-0 top-0 will-change-[transform,opacity]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`mob-${activeSector.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    >
                      <h3 className="flex items-center gap-2.5 font-display font-normal text-[clamp(1.85rem,7vw,2.7rem)] leading-[1.04] rtl:leading-[1.2] tracking-[-0.024em] text-[#0D0D0D]">
                        <ArrowIcon className="w-6 h-6 shrink-0" strokeWidth={2.2} />
                        <span>{shortLabels[safeActiveIdx]}</span>
                      </h3>
                      <p className="mt-2 text-[14px] font-medium leading-[1.42] rtl:leading-[1.64] text-[#0D0D0D]/64 line-clamp-2">
                        {t(activeSector.relief, lang)}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-3.5 flex flex-wrap items-center gap-4">
                    <AtriumButton
                      isRtl={isRtl}
                      variant="obsidian"
                      size="sm"
                      onClick={() => onSelectSector?.(activeSector.id)}
                    >
                      {COPY.exploreSector[lang]}
                    </AtriumButton>
                    {onExploreAll && (
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="text-[13.5px] font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/22 hover:decoration-[#0D0D0D] cursor-pointer"
                      >
                        {COPY.exploreAll[lang]}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
