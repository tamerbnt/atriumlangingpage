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

interface SectorOrbitCarouselProps {
  lang: Language;
  isRtl?: boolean;
  onSelectSector?: (sectorId: string) => void;
  onExploreAll?: () => void;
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

// Continuous 4-Act scroll timeline across 840vh:
//   0.00 -> 0.06 : Act 1 — Orbital ring blooms right; 2-row heading + Ring CTA sit crisp left (~50vh)
//   0.06 -> 0.18 : Act 2 — Staggered Ring -> 4x4 Grid silk morph + left index reveal (~101vh)
//   0.18 -> 0.78 : Act 3 — Fluid lift-glide-land camera across all 16 sectors (~504vh)
//   0.78 -> 0.85 : Exit A — Left column departs; clip opens full-bleed; tiles gather into organic constellation
//   0.85 -> 0.97 : Exit B — Constellation snaps into held-hand fanned deck; +16 marquee slices across with optical refraction
//   0.97 -> 1.00 : Hold — Calm locked deck plateau before sticky unpins into MethodStageShowcase
const MORPH_START = 0.06;
const MORPH_END = 0.18;
const GRID_END = 0.78;
const EXIT_END = 0.97;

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
}: SectorOrbitCarouselProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);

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
          deskM = computeMetrics(fullW, fullH, false);
          for (let i = 0; i < GRID_TILES.length; i++) {
            const el = tileRefs.current[i];
            if (!el) continue;
            el.style.width = `${deskM.tileW.toFixed(1)}px`;
            el.style.height = `${deskM.tileH.toFixed(1)}px`;
          }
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

      // In desktop Acts 1-3, Ring/Grid lives centered inside the right/left panel half;
      // during Exit Beat A it sweeps cleanly to full viewport center (halfW, halfH).
      const centerShiftT = easeInOutCubic(clamp01(exitT / 0.36));
      const baseOriginX = lerp(m.panelCenterX, halfW, centerShiftT);
      const baseOriginY = lerp(m.panelCenterY, halfH, centerShiftT);

      // Held-hand fan target center (slightly lower so cards pivot optically on the vertical midpoint)
      const deckCenterX = halfW;
      const deckCenterY = isMobile ? halfH * 1.04 : halfH * 1.01;
      const spreadRangeLeft = isMobile ? -m.vw * 0.14 : -Math.min(118, m.vw * 0.082);
      const spreadRangeRight = isMobile ? m.vw * 0.09 : Math.min(72, m.vw * 0.05);

      for (let i = 0; i < GRID_TILES.length; i++) {
        const tile = GRID_TILES[i];
        const el = tileEls[i];
        const veil = veilEls[i];
        if (!el) continue;

        const gc = m.getGridCenter(tile.row, tile.col);
        const gx = baseOriginX + (gc.x - camX) * camZoom;
        const gy = baseOriginY + (gc.y - camY) * camZoom;

        if (!tile.isCore) {
          // Perimeter buffer tiles softly materialize in Act 2 and peel outward cleanly during early Beat A
          if (padBaseOpacity <= 0.004) {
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

        // Core interactive tiles: Ring -> 4x4 Grid -> Constellation Cluster -> Held-Hand Fanned Deck
        const sIdx = tile.sectorIdx;
        const normIdx = sIdx / (count - 1);
        const delay = normIdx * 0.24;
        const localT = clamp01((morphP - delay) / (1 - 0.24));
        const easeT = easeInOutCubic(localT);

        // Orbital ring seat (starting at 12 o'clock clockwise, mirrored for RTL)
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

        // Curved outward silk bow during mid-morph
        const bow = Math.sin(easeT * Math.PI) * m.bowAmount;
        let cx = lerp(rx, gx, easeT) + cosA * bow;
        let cy = lerp(ry, gy, easeT) + sinA * bow;
        let scale = lerp(m.ringScale * depthScale, camZoom, easeT);
        let rotDeg = lerp(ringRotDeg, 0, easeT);
        let deckActive = 0;

        if (exitT > 0.001) {
          // Beat A (0 -> 0.42): Gather into organic Premotio constellation cluster (Screenshot 561)
          const gatherDelay = normIdx * 0.14;
          const gatherT = easeInOutCubic(clamp01((exitT - gatherDelay) / 0.28));
          const cluster = CLUSTER_OFFSETS[sIdx % CLUSTER_OFFSETS.length];
          const clusterX = deckCenterX + cluster.x * m.vw * spinDir;
          const clusterY = deckCenterY + cluster.y * m.vh;
          const clusterScale = m.deckBaseScale * cluster.scale;
          const clusterRot = cluster.rot * spinDir;

          // Beat B (0.34 -> 0.78): Snap tightly into bottom-pivoted held-hand fanned poster deck (Screenshots 562-564)
          const fanDelay = normIdx * 0.16;
          const fanT = easeInOutCubic(clamp01((exitT - 0.34 - fanDelay) / 0.32));

          // Iconic fanned geometry: stepped left edges widening toward the larger tilted front hero card
          const fanCurve = Math.pow(normIdx, 1.25);
          const fanOffsetX = lerp(spreadRangeLeft, spreadRangeRight, fanCurve) * spinDir;
          const fanOffsetY = lerp(16, -6, normIdx) - Math.sin(normIdx * Math.PI) * (isMobile ? 8 : 14);
          const fanAngle = lerp(-12.5, 11.2, Math.pow(normIdx, 1.12)) * spinDir;
          const fanScale = m.deckBaseScale * lerp(0.84, 1.07, Math.pow(normIdx, 1.18));

          // Subtle top-card breathing peel as the headline slices past (mirrors Screenshot 562)
          const peelWindow = Math.sin(smoothstep(0.56, 0.92, exitT) * Math.PI);
          const topPeel = sIdx === count - 1 ? peelWindow : sIdx === count - 2 ? peelWindow * 0.24 : 0;
          const peelX = topPeel * (isMobile ? 16 : 32) * spinDir;
          const peelY = topPeel * (isMobile ? 18 : 34);
          const peelRot = topPeel * 3.8 * spinDir;

          const targetX = lerp(clusterX, deckCenterX + fanOffsetX + peelX, fanT);
          const targetY = lerp(clusterY, deckCenterY + fanOffsetY + peelY, fanT);
          const targetScale = lerp(clusterScale, fanScale, fanT);
          const targetRot = lerp(clusterRot, fanAngle + peelRot, fanT);

          // Tiny vertical arc lift during grid -> cluster gather
          const arcLift = Math.sin(gatherT * Math.PI) * 18;
          cx = lerp(cx, targetX, gatherT);
          cy = lerp(cy, targetY, gatherT) - arcLift;
          scale = lerp(scale, targetScale, gatherT);
          rotDeg = lerp(rotDeg, targetRot, gatherT);
          deckActive = gatherT;
        }

        const tx = cx - halfTileW;
        const ty = cy - halfTileH;

        el.style.visibility = 'visible';
        el.style.opacity = '1';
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

        // Crisp full-contrast photos in Ring & Fanned Deck; soft matte neighbors during Grid browsing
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

    const applyFrame = (p: number) => {
      progressRef.current = p;

      const enterT = smoothstep(0.0, 0.06, p);
      // Linear exit progress (0 -> 1 over 0.78..0.97), reserving 0.97..1.00 as settled hold plateau
      const exitT = clamp01((p - GRID_END) / (EXIT_END - GRID_END));

      const morphP = clamp01((p - MORPH_START) / (MORPH_END - MORPH_START));
      const gridP = clamp01((p - MORPH_END) / (GRID_END - MORPH_END));
      const f = gridP * (count - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(count - 1, i0 + 1);
      const uRaw = f - i0;

      // Living orbital rotation fades cleanly out as ring unfolds
      const idleSpinFade = 1 - smoothstep(0.0, 0.55, morphP);
      const ringSpin = clamp01(p / MORPH_END) * 0.78 + ambientTime * 0.085 * idleSpinFade;

      // Fluid lift -> glide -> land camera arc across all 16 sectors
      const camU = smoothstep(0.24, 0.76, uRaw);
      const displayF = i0 + camU;
      const zoomSpan = smoothstep(0.14, 0.86, uRaw);
      const zoomSin = Math.sin(zoomSpan * Math.PI);
      const zoomBell = zoomSin * zoomSin;
      const zoomGate = smoothstep(0.88, 1.0, morphP);
      const ringEnterScale = lerp(0.82, 1.0, enterT);
      const camZoom = 1 - zoomBell * 0.14 * zoomGate;

      // Hysteresis around midpoint prevents flickering between adjacent sectors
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

      // 1. Desktop full-bleed tile stage (clips cleanly to right panel during Acts 1-3, opens 0..100% on Exit)
      if (deskM) {
        if (desktopTileClipRef.current) {
          const clipOpenT = easeInOutCubic(clamp01(exitT / 0.34));
          const leftClipPct = lerp(deskM.leftSplitPct, 0, clipOpenT);
          desktopTileClipRef.current.style.clipPath =
            leftClipPct > 0.05
              ? isRtl
                ? `inset(0% ${leftClipPct.toFixed(2)}% 0% 0%)`
                : `inset(0% 0% 0% ${leftClipPct.toFixed(2)}%)`
              : 'none';
        }

        const pt0 = deskM.getGridCenter(c0.row, c0.col);
        const pt1 = deskM.getGridCenter(c1.row, c1.col);
        const camX = pt0.x + (pt1.x - pt0.x) * camU;
        const camY = pt0.y + (pt1.y - pt0.y) * camU;
        const deskRingM = enterT < 0.999 ? { ...deskM, ringR: deskM.ringR * ringEnterScale } : deskM;
        projectTiles(
          deskRingM,
          tileRefs.current,
          tileVeilRefs.current,
          p,
          morphP,
          exitT,
          displayF,
          camX,
          camY,
          camZoom,
          ringSpin,
          0.46,
          false
        );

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

      // 2. Mobile stacked stage (same constellation -> fanned deck + optical marquee exit!)
      if (mobM) {
        const pt0 = mobM.getGridCenter(c0.row, c0.col);
        const pt1 = mobM.getGridCenter(c1.row, c1.col);
        const mobZoom = 1 - zoomBell * 0.11 * zoomGate;
        const camX = pt0.x + (pt1.x - pt0.x) * camU;
        const camY = pt0.y + (pt1.y - pt0.y) * camU;
        const mobRingM = enterT < 0.999 ? { ...mobM, ringR: mobM.ringR * ringEnterScale } : mobM;
        projectTiles(
          mobRingM,
          mobileTileRefs.current,
          mobileVeilRefs.current,
          p,
          morphP,
          exitT,
          displayF,
          camX,
          camY,
          mobZoom,
          ringSpin,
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
          exitT
        );
      }

      // Enter bloom veil only — EXIT stays pure #FFFFFF canvas with razor-sharp deck & text
      const stageVeilOp = 1 - enterT;
      if (desktopExitVeilRef.current) {
        desktopExitVeilRef.current.style.opacity = stageVeilOp.toFixed(3);
      }
      if (mobileExitVeilRef.current) {
        mobileExitVeilRef.current.style.opacity = stageVeilOp.toFixed(3);
      }

      // 3. Left column choreography (Act 1 CTA visible immediately -> crossfades to Index & Readout in Act 2 -> glides out on Exit A)
      const exitDir = isRtl ? 1 : -1;
      const colExitOp = 1 - smoothstep(0.02, 0.34, exitT);
      const headingOp = enterT * colExitOp;
      const headingY = (1 - enterT) * 18 - clamp01(exitT / 0.38) * 24;

      if (desktopHeadingRef.current) {
        desktopHeadingRef.current.style.opacity = headingOp.toFixed(3);
        desktopHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }
      if (mobileHeadingRef.current) {
        mobileHeadingRef.current.style.opacity = headingOp.toFixed(3);
        mobileHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }

      // Act 1 Ring intro CTA: crisp from frame 1, tucks cleanly away before index arrives
      const ringIntroOut = smoothstep(0.02, 0.46, morphP);
      const ringIntroOp = enterT * (1 - ringIntroOut) * colExitOp;
      const ringIntroY = (1 - enterT) * 14 - ringIntroOut * 16;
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
      // Single-source Lenis scroll inertia (zero double-damping lag across all 16 sectors)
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
  }, [prefersReduced, isRtl, count, marqueeTokens]);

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
    const targetP = MORPH_END + gridFraction * (GRID_END - MORPH_END);
    scrollToYSmooth(docTop + span * targetP);
  };

  const handleTileClick = (tile: TileDef) => {
    if (!tile.isCore) return;
    if (progressRef.current < MORPH_END - 0.02) {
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
      {/* Unified 4-Act pinned runway paced at 840vh: same calm 504vh browsing + ~160vh Premotio deck exit */}
      <div ref={runwayRef} className="relative w-full h-[840vh]">
        <div className="sticky top-0 h-[100dvh] w-full bg-[#FFFFFF] overflow-hidden">
          {/* ==================== DESKTOP FULL-BLEED STAGE (lg+) ==================== */}
          <div ref={desktopStageRef} className="hidden lg:block relative w-full h-full">
            {/* Tile Layer: clips cleanly behind left column in Acts 1-3, opens full-bleed for Exit Deck */}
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

            {/* Start Column: 2-row Header + Act 1 CTA -> crossfades to gliding Index & Sector Readout */}
            <div
              ref={desktopLeftColRef}
              className="relative z-20 w-[52%] xl:w-[54%] h-full flex flex-col justify-between"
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
