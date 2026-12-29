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
  exploreSector: {
    fr: 'Explorer ce secteur',
    ar: 'استكشف هذا القطاع',
    en: 'Explore sector',
  },
  exploreAll: {
    fr: 'Les 16 secteurs',
    ar: 'كل القطاعات (16)',
    en: 'All 16 sectors',
  },
  rolesSuffix: {
    fr: 'rôles prêts',
    ar: 'أدوار جاهزة',
    en: 'roles ready',
  },
} as const;

const GRID_COLS = 4;
const GRID_ROWS = 4;

// Continuous 3-Act scroll progress timeline with enter & exit beats:
//   0.00 -> 0.06 : Enter — Orbital ring blooms gently from center as heading settles in
//   0.07 -> 0.21 : Act 2 — Staggered Ring -> Grid silk morph + index reveal
//   0.21 -> 0.93 : Act 3 — Fluid lift-glide-land grid camera across all 16 sectors
//   0.93 -> 0.98 : Exit  — Crisp ~84vh tile-by-tile deck stack collapse
//   0.98 -> 1.00 : Hold  — Settled deck lock plateau before sticky unpins
const MORPH_START = 0.07;
const MORPH_END = 0.21;
const GRID_END = 0.93;
const EXIT_END = 0.98;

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
 * Premotio-inspired 3-Act Orbital Ring -> Gallery Grid Morph Showcase for all 16 sectors.
 *
 * - Act 1: Clean monumental header ("Déjà prêt pour votre métier.") at left/start +
 *          all 16 sector photos arranged in a crisp sculptural orbital ring at right/end.
 * - Act 2: Staggered silk-arc morph unfolding those exact same 16 photo textures from
 *          the circular ring into the uniform zero-duplicate 4x4 mosaic wall while the
 *          stacked gliding index and quiet readout emerge seamlessly below the header.
 * - Act 3: Connected 1:1 scroll camera glide through all 16 sectors with crisp native
 *          scale stops, subtle C1 breathing zoom, and soft matte neighboring tiles.
 * - Zero parent scale transform (every tile positioned individually in GPU viewport space)
 *   for razor-sharp native resolution, zero layout reflows, zero overlap, and instant reversal.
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

  const runwayRef = useRef<HTMLDivElement>(null);
  const gridViewportRef = useRef<HTMLDivElement>(null);
  const mobileViewportRef = useRef<HTMLDivElement>(null);

  const desktopHeadingRef = useRef<HTMLDivElement>(null);
  const desktopIndexWrapRef = useRef<HTMLDivElement>(null);
  const desktopReadoutWrapRef = useRef<HTMLDivElement>(null);
  const mobileHeadingRef = useRef<HTMLDivElement>(null);
  const mobileReadoutWrapRef = useRef<HTMLDivElement>(null);
  const desktopExitVeilRef = useRef<HTMLDivElement>(null);
  const mobileExitVeilRef = useRef<HTMLDivElement>(null);
  const indexTrackRef = useRef<HTMLDivElement>(null);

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
  // so initial Hero atlas & font downloads never compete with offscreen carousel imagery.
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

  // Unified GPU-composited 3-Act animation loop (Desktop split + Mobile stacked)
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
      vw: number;
      vh: number;
      tileW: number;
      tileH: number;
      ringR: number;
      ringScale: number;
      bowAmount: number;
      getGridCenter: (row: number, col: number) => { x: number; y: number };
    }

    const computeMetrics = (vw: number, vh: number, isMobile: boolean): LayoutMetrics => {
      const tileW = isMobile ? Math.min(vw * 0.68, vh * 0.72) : Math.min(vw * 0.68, vh * 0.64);
      const tileH = isMobile ? Math.min(vh * 0.76, tileW * 1.04) : Math.min(vh * 0.66, tileW * 1.1);
      const gap = isMobile ? 10 : 14;
      const stepX = tileW + gap;
      const stepY = tileH + gap;

      const ringR = isMobile
        ? Math.min(vw * 0.34, vh * 0.32)
        : Math.min(vw * 0.35, vh * 0.31);
      const arcPerCard = (2 * Math.PI * ringR) / count;
      const ringScale = Math.min((arcPerCard * 0.96) / Math.max(1, tileW), isMobile ? 0.25 : 0.245);
      const bowAmount = isMobile ? 28 : 54;

      const getGridCenter = (row: number, col: number) => {
        const wrappedCol = ((col % GRID_COLS) + GRID_COLS) % GRID_COLS;
        const stagger = COL_STAGGER[wrappedCol] * tileH;
        return {
          x: col * stepX + tileW * 0.5,
          y: row * stepY + tileH * 0.5 + stagger,
        };
      };

      return { vw, vh, tileW, tileH, ringR, ringScale, bowAmount, getGridCenter };
    };

    let deskM: LayoutMetrics | null = null;
    let mobM: LayoutMetrics | null = null;
    let rowStep = 64;

    const measureLayouts = () => {
      if (gridViewportRef.current) {
        const vw = gridViewportRef.current.clientWidth;
        const vh = gridViewportRef.current.clientHeight;
        if (vw > 0 && vh > 0) {
          deskM = computeMetrics(vw, vh, false);
          for (let i = 0; i < GRID_TILES.length; i++) {
            const el = tileRefs.current[i];
            if (!el) continue;
            el.style.width = `${deskM.tileW.toFixed(1)}px`;
            el.style.height = `${deskM.tileH.toFixed(1)}px`;
          }
        }
      }

      if (mobileViewportRef.current) {
        const vw = mobileViewportRef.current.clientWidth;
        const vh = mobileViewportRef.current.clientHeight;
        if (vw > 0 && vh > 0) {
          mobM = computeMetrics(vw, vh, true);
          for (let i = 0; i < GRID_TILES.length; i++) {
            const el = mobileTileRefs.current[i];
            if (!el) continue;
            el.style.width = `${mobM.tileW.toFixed(1)}px`;
            el.style.height = `${mobM.tileH.toFixed(1)}px`;
          }
        }
      }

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
      veilStrength: number
    ) => {
      const halfW = m.vw * 0.5;
      const halfH = m.vh * 0.5;
      const halfTileW = m.tileW * 0.5;
      const halfTileH = m.tileH * 0.5;
      const padBaseOpacity = smoothstep(0.36, 0.94, morphP);
      const padScaleBase = lerp(0.82, 1.0, smoothstep(0.3, 1.0, morphP)) * camZoom;
      const spinDir = isRtl ? -1 : 1;

      for (let i = 0; i < GRID_TILES.length; i++) {
        const tile = GRID_TILES[i];
        const el = tileEls[i];
        const veil = veilEls[i];
        if (!el) continue;

        const gc = m.getGridCenter(tile.row, tile.col);
        const gx = halfW + (gc.x - camX) * camZoom;
        const gy = halfH + (gc.y - camY) * camZoom;

        if (!tile.isCore) {
          // Perimeter buffer tiles softly materialize in Act 2 and peel outward radially on exit (ZERO white veil!)
          if (padBaseOpacity <= 0.004) {
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            continue;
          }
          const padLocal = clamp01(exitT / 0.72);
          const padExit = 1 - Math.pow(1 - padLocal, 3);
          const dx = gx - halfW;
          const dy = gy - halfH;
          const dist = Math.hypot(dx, dy) || 1;
          const peelDist = padExit * (180 + (i % 5) * 28);
          const px = gx + (dx / dist) * peelDist;
          const py = gy + (dy / dist) * peelDist;
          const padOpacity = padBaseOpacity * (1 - padExit);
          if (padOpacity <= 0.004) {
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            continue;
          }
          const padScale = padScaleBase * (1 - padExit * 0.16);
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

        // Core interactive tiles: continuous single-texture morph from Ring -> Grid -> Deal into crisp Deck Stack!
        const sIdx = tile.sectorIdx;
        const delay = (sIdx / (count - 1)) * 0.24;
        const localT = clamp01((morphP - delay) / (1 - 0.24));
        const easeT = easeInOutCubic(localT);

        // Orbital ring seat (starting at 12 o'clock clockwise, mirrored for RTL)
        const baseAngle = (sIdx / count) * Math.PI * 2 * spinDir - Math.PI * 0.5;
        // Subtle silk swirl while unfolding from ring -> grid
        const swirl = Math.sin(easeT * Math.PI) * 0.28 * spinDir * (1 - morphP * 0.25);
        const angle = baseAngle + ringSpin * spinDir + swirl;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        // Gentle orbital breath wave (only active while in the ring, smoothly damped to 0 before grid lock)
        const ringGate = 1 - smoothstep(0.0, 0.72, morphP);
        const breathR = m.ringR * (1 + Math.sin(angle * 2 + p * 8) * 0.045 * ringGate);
        const depthScale = 1 + (sinA * 0.065 + Math.cos(angle * 2) * 0.03) * ringGate;

        const rx = halfW + cosA * breathR;
        const ry = halfH + sinA * breathR * (1 - 0.04 * ringGate);
        const ringRotDeg = cosA * 6.5 * spinDir;

        // Curved outward silk bow during mid-morph
        const bow = Math.sin(easeT * Math.PI) * m.bowAmount;
        let cx = lerp(rx, gx, easeT) + cosA * bow;
        let cy = lerp(ry, gy, easeT) + sinA * bow;
        let scale = lerp(m.ringScale * depthScale, camZoom, easeT);
        let rotDeg = lerp(ringRotDeg, 0, easeT);

        // Exit Act 4 — Tile-by-Tile Deck Stack: SINGLE easeInOutCubic curve per tile (zero double easing!)
        let deckEase = 0;
        if (exitT > 0.001) {
          const dealDelay = (sIdx / (count - 1)) * 0.34;
          const dealLocal = clamp01((exitT - dealDelay) / (1 - 0.34));
          deckEase = easeInOutCubic(dealLocal);
          const stackFan = (1 - smoothstep(0.55, 1.0, dealLocal)) * (sIdx % 2 === 0 ? 1 : -1) * (2.6 + (sIdx % 4) * 1.4);
          const stackOffset = (count - 1 - sIdx) * 0.9 * (1 - clamp01((exitT - 0.72) / 0.28));
          const targetDeckX = halfW + stackOffset * spinDir;
          const targetDeckY = halfH - stackOffset * 0.85;
          const deckArc = Math.sin(deckEase * Math.PI) * 26 * (sIdx % 2 === 0 ? -1 : 1);
          const deckScale = lerp(0.92, 1.04, sIdx / (count - 1));
          cx = lerp(cx, targetDeckX, deckEase) + deckArc * 0.45;
          cy = lerp(cy, targetDeckY, deckEase) - Math.sin(deckEase * Math.PI) * 18;
          scale = lerp(scale, deckScale, deckEase);
          rotDeg = lerp(rotDeg, stackFan, deckEase);
        }

        const tx = cx - halfTileW;
        const ty = cy - halfTileH;

        el.style.visibility = 'visible';
        el.style.opacity = '1';
        el.style.zIndex =
          exitT > 0.005
            ? String(sIdx === activeIdxRef.current ? 40 : 10 + sIdx)
            : morphP < 0.99
              ? String(20 + (sIdx === 0 ? 22 : Math.round((1 + sinA) * 8)))
              : String(sIdx === activeIdxRef.current ? 12 : 4);

        const isSettledCore =
          morphP >= 0.9999 && exitT <= 0.001 && Math.abs(rotDeg) < 0.01;
        el.style.transform = isSettledCore
          ? `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`
          : `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(5)})`;

        // Crisp full-contrast photos in the Ring and inside the final Deck Stack; soft matte neighbors during Grid browsing
        if (veil) {
          const gridFocus = smoothstep(0.88, 0.08, Math.abs(sIdx - f));
          const targetGridVeil = (1 - gridFocus) * veilStrength;
          const veilGate = smoothstep(0.45, 0.98, morphP) * (1 - deckEase);
          veil.style.opacity = (targetGridVeil * veilGate).toFixed(3);
        }
      }
    };

    let ambientTime = 0;

    const applyFrame = (p: number) => {
      progressRef.current = p;

      const enterT = smoothstep(0.0, 0.06, p);
      // Linear exit progress (0 -> 1 over 0.93..0.98) so individual tile curves aren't double-eased,
      // reserving 0.98..1.00 as a settled lock plateau before sticky unpins.
      const exitT = clamp01((p - GRID_END) / (EXIT_END - GRID_END));

      const morphP = clamp01((p - MORPH_START) / (MORPH_END - MORPH_START));
      const gridP = clamp01((p - MORPH_END) / (GRID_END - MORPH_END));
      const f = gridP * (count - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(count - 1, i0 + 1);
      const uRaw = f - i0;

      // Living orbital rotation: gentle ambient idle spin fades cleanly out as the ring unfolds
      const idleSpinFade = 1 - smoothstep(0.0, 0.55, morphP);
      const ringSpin = clamp01(p / MORPH_END) * 0.78 + ambientTime * 0.085 * idleSpinFade;

      // Fluid "lift -> glide -> land" camera arc:
      // 1) Camera holds steady on each sector for the first/last ~14% of the step.
      // 2) A C2 sin^2 zoom curve gently pulls back slightly before the pan begins,
      //    breathes smoothly at apex mid-glide, and settles softly onto the next sector.
      // 3) Eliminates the old cliff at morphP = 0.999 and midpoint zoom snapping.
      const camU = smoothstep(0.24, 0.76, uRaw);
      const displayF = i0 + camU;
      const zoomSpan = smoothstep(0.14, 0.86, uRaw);
      const zoomSin = Math.sin(zoomSpan * Math.PI);
      const zoomBell = zoomSin * zoomSin;
      const zoomGate = smoothstep(0.88, 1.0, morphP);
      const ringEnterScale = lerp(0.82, 1.0, enterT);
      const camZoom = 1 - zoomBell * 0.14 * zoomGate;

      // Hysteresis around midpoint (0.5) prevents flickering between adjacent sectors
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

      // 1. Desktop right stage (Bloom Enter -> Ring -> Morph -> Grid Camera -> Deck Stack Exit)
      if (deskM) {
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
          0.46
        );
      }

      // 2. Mobile top stage (same seamless Enter -> Ring -> Morph -> Grid Camera -> Deck Stack Exit)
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
          0.42
        );
      }

      // Enter bloom veil only — EXIT uses zero white veil so the 16-tile deck stays razor sharp into Method
      const stageVeilOp = 1 - enterT;
      if (desktopExitVeilRef.current) {
        desktopExitVeilRef.current.style.opacity = stageVeilOp.toFixed(3);
      }
      if (mobileExitVeilRef.current) {
        mobileExitVeilRef.current.style.opacity = stageVeilOp.toFixed(3);
      }

      // 3. Left column choreography: heading enters crisp & tucks upward; index & readout pull away laterally on exit
      const exitDir = isRtl ? 1 : -1;
      const headingOp = enterT * (1 - smoothstep(0.15, 0.85, exitT));
      const headingY = (1 - enterT) * 20 - exitT * 26;
      if (desktopHeadingRef.current) {
        desktopHeadingRef.current.style.opacity = headingOp.toFixed(3);
        desktopHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }
      if (mobileHeadingRef.current) {
        mobileHeadingRef.current.style.opacity = headingOp.toFixed(3);
        mobileHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(1)}px, 0)`;
      }

      const listIn = smoothstep(0.42, 0.96, morphP) * (1 - smoothstep(0.05, 0.72, exitT));
      const listShiftY = (1 - smoothstep(0.42, 0.96, morphP)) * 26;
      const listShiftX = exitT * 36 * exitDir;
      const readoutIn = smoothstep(0.5, 1.0, morphP) * (1 - smoothstep(0.08, 0.78, exitT));
      const readoutShiftY = (1 - smoothstep(0.5, 1.0, morphP)) * 18 + exitT * 16;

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
    if (gridViewportRef.current) ro.observe(gridViewportRef.current);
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
  }, [prefersReduced, isRtl, count]);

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
    // If still in the Ring (Act 1 / early Act 2), smoothly unfold right to the clicked sector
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
            <h2 className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance mb-10">
              {COPY.heading[lang]}
            </h2>
            <ul className="space-y-2.5">
              {items.map((sector, idx) => {
                const isAct = idx === safeActiveIdx;
                return (
                  <li key={sector.id}>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`inline-flex items-center gap-3 font-display font-medium text-[clamp(1.6rem,2.6vw,2.35rem)] leading-[1.06] rtl:leading-[1.24] tracking-[-0.04em] transition-colors cursor-pointer ${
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
              <h3 className="font-display font-medium text-[clamp(1.6rem,2.4vw,2.2rem)] tracking-[-0.036em] text-[#0D0D0D]">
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
      {/* Unified 3-Act pinned runway paced at 700vh for calm, readable sector navigation */}
      <div ref={runwayRef} className="relative w-full h-[700vh]">
        <div className="sticky top-0 h-[100dvh] w-full bg-[#FFFFFF] overflow-hidden">
          {/* ==================== DESKTOP SPLIT STAGE (lg+) ==================== */}
          <div className="hidden lg:flex w-full h-full">
            {/* Start Column: Clean header first, then index & readout emerge as Ring unfolds */}
            <div className="relative w-[52%] xl:w-[54%] h-full bg-[#FFFFFF] flex flex-col justify-between">
              {/* Section header aligned & styled identically to every other app header */}
              <div
                ref={desktopHeadingRef}
                className="relative z-10 pt-22 xl:pt-24 ps-12 xl:ps-14 pe-8 will-change-[transform,opacity]"
              >
                <h2 className="font-display font-medium text-[clamp(2.1rem,3.6vw,3.35rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
                  {COPY.heading[lang]}
                </h2>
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
                        className="font-display font-medium text-[clamp(1.95rem,3.1vw,3rem)] leading-[1.0] rtl:leading-[1.2] tracking-[-0.044em] text-[#0D0D0D] whitespace-nowrap will-change-transform"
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

            {/* End Column: Full-height Orbital Ring -> Grid Camera Viewport */}
            <div
              ref={gridViewportRef}
              className="relative w-[48%] xl:w-[46%] h-full bg-[#FFFFFF] overflow-hidden select-none"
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
                      tile.isCore ? 'cursor-pointer' : 'pointer-events-none'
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
          </div>

          {/* ==================== MOBILE / TABLET STACKED STAGE (< lg) ==================== */}
          <div className="flex lg:hidden flex-col w-full h-full pt-16 pb-10">
            {/* Full-bleed Orbital Ring -> Grid Camera Viewport */}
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

            {/* Bottom mobile header + quiet intro -> active readout */}
            <div className="relative w-full px-6 pt-5 text-start">
              <div
                ref={mobileHeadingRef}
                className="pb-2 flex items-end justify-between gap-4 will-change-[transform,opacity]"
              >
                <h2 className="font-display font-medium text-[clamp(1.65rem,6.2vw,2.3rem)] leading-[0.98] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
                  {COPY.heading[lang]}
                </h2>
                <RollingCounter value={safeActiveIdx} total={count} />
              </div>

              <div className="relative mt-2 min-h-[146px]">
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
                      <h3 className="flex items-center gap-2.5 font-display font-medium text-[clamp(1.85rem,7vw,2.7rem)] leading-[1.04] rtl:leading-[1.2] tracking-[-0.04em] text-[#0D0D0D]">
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
