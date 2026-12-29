import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { PHASES_DATA, t } from '../data/content';
import { SITE_CONFIG } from '../data/siteConfig';
import { scrollToYSmooth } from '../lib/smoothScroll';
import { Language } from '../types';
import { ResilientImage } from './ResilientImage';
import { EDITORIAL_EASE } from './MotionPrimitives';

export interface MethodStageShowcaseProps {
  lang: Language;
  isRtl?: boolean;
  title?: string;
  exploreLabel?: string;
  bgClass?: string;
  mobileOnly?: boolean;
  onExploreAll?: () => void;
  onSelectPhase?: (phaseId: string, subIndex?: number) => void;
}

export interface MethodStageHandles {
  rootRef: MutableRefObject<HTMLDivElement | null>;
  leftColRef: MutableRefObject<HTMLDivElement | null>;
  stageBoxRef: MutableRefObject<HTMLDivElement | null>;
  layerRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  photoRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  insetRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  triptychWrapRef: MutableRefObject<HTMLDivElement | null>;
  triptychStripRefs: MutableRefObject<Array<HTMLDivElement | null>>;
}

export const PHASE_MEDIA: Record<
  string,
  { primary: string; inset: string; timing: Record<Language, string> }
> = {
  'phase-01': {
    primary: SITE_CONFIG.images.methodAuditWalkthrough,
    inset: SITE_CONFIG.images.siteAnalysis,
    timing: { fr: '8–10 jours', ar: '8–10 أيام', en: 'Days 1–10' },
  },
  'phase-02': {
    primary: SITE_CONFIG.images.methodBlueprintOptions,
    inset: SITE_CONFIG.images.threeOptions,
    timing: { fr: 'Sem. 2–3', ar: 'أسبوع 2–3', en: 'Weeks 2–3' },
  },
  'phase-03': {
    primary: SITE_CONFIG.images.methodTeamWorkshop,
    inset: SITE_CONFIG.images.trainingWhiteboard,
    timing: { fr: '8–14 sem.', ar: '8–14 أسبوعاً', en: 'Weeks 3–14' },
  },
  'phase-04': {
    primary: SITE_CONFIG.images.resultsHandoverHero,
    inset: SITE_CONFIG.images.documentHandover,
    timing: { fr: 'Remise finale', ar: 'التسليم النهائي', en: 'Final handoff' },
  },
};

export const PHASE_SUB_ROWS: Record<string, Array<Record<Language, string>>> = {
  'phase-01': [
    { fr: 'Entretiens à chaque poste', ar: 'جلسات في كل منصب عمل', en: 'Workstation interviews' },
    { fr: 'Audit appels, WhatsApp & devis', ar: 'فحص المكالمات وواتساب والعروض', en: 'Calls, WhatsApp & quotes' },
    { fr: 'Recoupement ventes, stock & caisse', ar: 'مطابقة المبيعات والمخزون والصندوق', en: 'Sales, stock & cash audit' },
  ],
  'phase-02': [
    { fr: 'Rôles, responsables & remplaçants', ar: 'تحديد الأدوار والمسؤوليات والبدائل', en: 'Roles & backup ownership' },
    { fr: 'Configuration Atrium 16 secteurs', ar: 'تهيئة شاشات أتريوم لنشاطك', en: '16-sector platform setup' },
    { fr: 'Règles rappel 15 min & relance devis', ar: 'قواعد الرد السريع ومتابعة العروض', en: '15-min callback & follow-up' },
  ],
  'phase-03': [
    { fr: 'Déploiement bilingue FR / AR', ar: 'تشغيل المنصة بالعربية والفرنسية', en: 'Bilingual FR / AR rollout' },
    { fr: 'Formation pratique poste par poste', ar: 'تدريب عملي لكل موظف في مكانه', en: 'Hands-on desk coaching' },
    { fr: 'Revue hebdomadaire sur chiffres', ar: 'مراجعة أسبوعية بالأرقام الفعلية', en: 'Weekly metrics review' },
  ],
  'phase-04': [
    { fr: 'Bilan comparatif avant / après', ar: 'مقارنة ختامية قبل وبعد', en: 'Before / after readout' },
    { fr: 'Manuel complet & accès à votre nom', ar: 'دليل التشغيل وكامل الصلاحيات', en: 'Full manual & admin access' },
    { fr: 'Autonomie totale ou suivi léger', ar: 'استقلالية كاملة أو متابعة خفيفة', en: 'Full independence or care' },
  ],
};

export const PHASE_CTA_LABEL: Record<string, Record<Language, string>> = {
  'phase-01': { fr: 'Explorer Diagnostic', ar: 'استكشف التشخيص', en: 'Explore Audit' },
  'phase-02': { fr: 'Explorer le Plan', ar: 'استكشف الخطة', en: 'Explore Strategy' },
  'phase-03': { fr: 'Explorer Exécution', ar: 'استكشف التنفيذ', en: 'Explore Rollout' },
  'phase-04': { fr: 'Explorer Autonomie', ar: 'استكشف الاستقلالية', en: 'Explore Handover' },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const tVal = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return tVal * tVal * (3 - 2 * tVal);
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function easeOutCubic(tVal: number): number {
  return 1 - Math.pow(1 - tVal, 3);
}

function easeInOutCubic(tVal: number): number {
  return tVal < 0.5 ? 4 * tVal * tVal * tVal : 1 - Math.pow(-2 * tVal + 2, 3) / 2;
}

interface MethodDesktopStageProps {
  lang: Language;
  isRtl: boolean;
  headingText: string;
  topActionLabel: string;
  activeIdx: number;
  handles: MethodStageHandles;
  onJumpToPhase: (idx: number) => void;
  onExploreAll?: () => void;
  onSelectPhase?: (phaseId: string, subIndex?: number) => void;
  embedded?: boolean;
}

/**
 * Shared desktop 12-column "Notre méthode" stage used both standalone and inside
 * SectorOrbitCarousel's unified Dossier Peel sticky runway.
 */
export function MethodDesktopStage({
  lang,
  isRtl,
  headingText,
  topActionLabel,
  activeIdx,
  handles,
  onJumpToPhase,
  onExploreAll,
  onSelectPhase,
  embedded = false,
}: MethodDesktopStageProps) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const DiagonalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <div
      ref={handles.rootRef}
      style={embedded ? { visibility: 'hidden', opacity: 0 } : undefined}
      className={
        embedded
          ? 'pointer-events-none absolute inset-0 z-20 flex items-center'
          : 'w-full flex items-center'
      }
    >
      <div className="w-full max-w-[1600px] mx-auto px-12 xl:px-14 grid grid-cols-12 gap-12 xl:gap-16 items-center">
        {/* Start Column: Minimalist typographic index + inline expanding active phase */}
        <div
          ref={handles.leftColRef}
          style={embedded ? { opacity: 0, pointerEvents: 'none' } : undefined}
          className="col-span-5 flex flex-col justify-between h-[74vh] max-h-[760px] py-2 will-change-[transform,opacity]"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display font-medium text-[clamp(2.4rem,4.1vw,3.9rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D]">
              {headingText}
            </h2>
          </div>

          <div className="relative my-auto">
            <div className="space-y-4 xl:space-y-5" role="tablist" aria-label={headingText}>
              {PHASES_DATA.map((phase, idx) => {
                const isActive = idx === activeIdx;
                const media = PHASE_MEDIA[phase.id] ?? PHASE_MEDIA['phase-01'];
                const subRows = PHASE_SUB_ROWS[phase.id] ?? [];
                const ctaLabel = t(PHASE_CTA_LABEL[phase.id] ?? phase.shortTitle, lang);

                return (
                  <div key={phase.id} className="text-start">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onJumpToPhase(idx)}
                      className={`group w-full flex items-baseline justify-between gap-4 text-start cursor-pointer transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D] focus-visible:ring-offset-4 rounded-sm ${
                        isActive
                          ? 'text-[#0D0D0D]'
                          : 'text-[#0D0D0D]/26 hover:text-[#0D0D0D]/60'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="text-[12px] font-medium tabular-nums shrink-0">
                          {phase.number}
                        </span>
                        <span
                          className={`font-display font-medium tracking-[-0.036em] leading-[1.06] rtl:leading-[1.24] transition-all duration-300 truncate ${
                            isActive
                              ? 'text-[clamp(1.75rem,2.45vw,2.45rem)]'
                              : 'text-[clamp(1.3rem,1.8vw,1.75rem)]'
                          }`}
                        >
                          {t(phase.shortTitle, lang)}
                        </span>
                      </div>
                      <span
                        className={`text-[12px] font-medium tabular-nums shrink-0 transition-opacity duration-200 ${
                          isActive ? 'text-[#0D0D0D]/48 opacity-100' : 'opacity-0'
                        }`}
                      >
                        {t(media.timing, lang)}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key={`${phase.id}-body`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="ps-8 pt-3.5 pb-2 space-y-4">
                            <p className="max-w-[38ch] text-[14.5px] xl:text-[15px] font-medium leading-[1.44] rtl:leading-[1.68] tracking-[-0.012em] text-[#0D0D0D]/66">
                              {t(phase.shortSummary, lang)}
                            </p>

                            <ul className="space-y-1.5">
                              {subRows.map((row, rIdx) => (
                                <li key={rIdx}>
                                  <button
                                    type="button"
                                    onClick={() => onSelectPhase?.(phase.id, rIdx)}
                                    className="group/sub inline-flex items-center gap-2 text-[13.5px] font-medium tracking-[-0.01em] text-[#0D0D0D]/76 hover:text-[#0D0D0D] transition-colors cursor-pointer text-start"
                                  >
                                    <span className="group-hover/sub:translate-x-0.5 rtl:group-hover/sub:-translate-x-0.5 transition-transform duration-200">
                                      {t(row, lang)}
                                    </span>
                                    <DiagonalArrow
                                      className="w-3.5 h-3.5 text-[#0D0D0D]/32 group-hover/sub:text-[#0D0D0D] transition-colors shrink-0"
                                      strokeWidth={1.75}
                                    />
                                  </button>
                                </li>
                              ))}
                            </ul>

                            <div className="pt-1.5">
                              <button
                                type="button"
                                onClick={() => onSelectPhase?.(phase.id)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <span>{ctaLabel}</span>
                                <ArrowIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {onExploreAll ? (
            <div className="pt-1">
              <button
                type="button"
                onClick={onExploreAll}
                className="group inline-flex items-center gap-2 text-[13.5px] font-medium tracking-[-0.01em] text-[#0D0D0D]/62 hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="underline underline-offset-4 decoration-[#0D0D0D]/22 group-hover:decoration-[#0D0D0D]">
                  {topActionLabel}
                </span>
                <ArrowIcon
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                  strokeWidth={1.75}
                />
              </button>
            </div>
          ) : (
            <span aria-hidden="true" />
          )}
        </div>

        {/* End Column: Dominant borderless optical photographic stage */}
        <div className="col-span-7 relative">
          <div
            ref={handles.stageBoxRef}
            style={embedded ? { opacity: 0, visibility: 'hidden' } : undefined}
            className="pointer-events-none relative w-full h-[74vh] max-h-[760px] min-h-[480px] rounded-[16px] overflow-hidden bg-transparent will-change-[transform,opacity,clip-path]"
          >
            {PHASES_DATA.map((phase, idx) => {
              const media = PHASE_MEDIA[phase.id] ?? PHASE_MEDIA['phase-01'];
              return (
                <div
                  key={phase.id}
                  ref={(el) => {
                    handles.layerRefs.current[idx] = el;
                  }}
                  style={{
                    zIndex: idx + 1,
                    visibility: idx === 0 && !embedded ? 'visible' : 'hidden',
                    clipPath: idx === 0 ? 'none' : 'inset(100% 0% 0% 0%)',
                  }}
                  className="absolute inset-0 overflow-hidden will-change-[clip-path]"
                >
                  <div
                    ref={(el) => {
                      handles.photoRefs.current[idx] = el;
                    }}
                    style={{
                      transform: idx === 0 ? 'scale(1.04)' : 'scale(1.07)',
                      opacity: 1,
                    }}
                    className="w-full h-full will-change-[transform,opacity]"
                  >
                    <ResilientImage
                      src={media.primary}
                      alt={t(phase.shortTitle, lang)}
                      className="w-full h-full object-cover object-center"
                      fallbackTitle={t(phase.shortTitle, lang)}
                    />
                  </div>

                  {/* Floating companion field inset (Premotio layered-media detail) */}
                  <div
                    ref={(el) => {
                      handles.insetRefs.current[idx] = el;
                    }}
                    style={{ opacity: embedded ? 0 : idx === 0 ? 1 : 0 }}
                    className={`hidden xl:block pointer-events-none absolute bottom-7 ${
                      isRtl ? 'left-7' : 'right-7'
                    } w-[184px] aspect-[4/3] rounded-[10px] overflow-hidden shadow-[0_18px_42px_-12px_rgba(0,0,0,0.52)] will-change-[transform,opacity]`}
                  >
                    <ResilientImage
                      src={media.inset}
                      alt={t(phase.shortTitle, lang)}
                      className="w-full h-full object-cover"
                      fallbackTitle={t(phase.shortTitle, lang)}
                    />
                  </div>
                </div>
              );
            })}

            {/* Horizontal Tri-Split Exit Overlay: separates Phase 04 into 3 stepped vertical strips */}
            <div
              ref={handles.triptychWrapRef}
              aria-hidden="true"
              style={{ visibility: 'hidden', opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20 will-change-opacity"
            >
              {[
                'inset(0% 67.6% 0% 0% round 14px)',
                'inset(0% 33.8% 0% 33.8% round 14px)',
                'inset(0% 0% 0% 67.6% round 14px)',
              ].map((clip, stripIdx) => {
                const finalMedia = PHASE_MEDIA['phase-04'] ?? PHASE_MEDIA['phase-01'];
                return (
                  <div
                    key={`tri-${stripIdx}`}
                    ref={(el) => {
                      handles.triptychStripRefs.current[stripIdx] = el;
                    }}
                    style={{ clipPath: clip }}
                    className="absolute inset-0 overflow-hidden will-change-transform"
                  >
                    <ResilientImage
                      src={finalMedia.primary}
                      alt=""
                      className="w-full h-full object-cover object-center"
                      fallbackTitle=""
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Shared pure-math renderer for Phases 01->04 optical film-frame wipes & Phase 04 tri-split exit.
 * Drives MethodDesktopStage identically whether standalone or coupled inside SectorOrbitCarousel.
 */
export function applyMethodCoreAndExit(
  handles: MethodStageHandles,
  coreP: number,
  exitLinear: number,
  isRtl: boolean,
  count: number,
  insetZeroOpacity: number,
  onActiveChange: (idx: number) => void,
  activeIdxRef: MutableRefObject<number>,
  manageStageBoxTransform: boolean,
  phaseZeroStartScale = 1.07
) {
  const splitEase = easeInOutCubic(exitLinear);
  const useTriptych = exitLinear > 0.004;

  if (manageStageBoxTransform && handles.stageBoxRef.current) {
    handles.stageBoxRef.current.style.clipPath = 'none';
    handles.stageBoxRef.current.style.overflow = useTriptych ? 'visible' : 'hidden';
    handles.stageBoxRef.current.style.backgroundColor = 'transparent';
    handles.stageBoxRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)';
    handles.stageBoxRef.current.style.opacity = '1';
    handles.stageBoxRef.current.style.visibility = 'visible';
  }

  if (handles.triptychWrapRef.current) {
    handles.triptychWrapRef.current.style.visibility = useTriptych ? 'visible' : 'hidden';
    handles.triptychWrapRef.current.style.opacity = useTriptych
      ? String(1 - clamp01((exitLinear - 0.72) / 0.28) * 0.85)
      : '0';
  }

  if (useTriptych) {
    const stripConfigs = [
      { x: -58 * splitEase, y: 24 * splitEase, rot: -3.2 * splitEase, scale: lerp(1.0, 0.94, splitEase) },
      { x: 0, y: -26 * splitEase, rot: 0, scale: lerp(1.0, 1.04, splitEase) },
      { x: 58 * splitEase, y: 24 * splitEase, rot: 3.2 * splitEase, scale: lerp(1.0, 0.94, splitEase) },
    ];
    for (let s = 0; s < 3; s++) {
      const stripEl = handles.triptychStripRefs.current[s];
      if (!stripEl) continue;
      const cfg = stripConfigs[s];
      stripEl.style.transform = `translate3d(${cfg.x.toFixed(2)}px, ${cfg.y.toFixed(2)}px, 0) rotate(${cfg.rot.toFixed(2)}deg) scale(${cfg.scale.toFixed(4)})`;
    }
  }

  const rawIdx = Math.min(count - 1, Math.max(0, Math.floor(coreP * count * 0.9999)));
  if (rawIdx !== activeIdxRef.current) {
    activeIdxRef.current = rawIdx;
    onActiveChange(rawIdx);
  }

  const seg = 1 / count;
  for (let i = 0; i < count; i++) {
    const layerEl = handles.layerRefs.current[i];
    const photoEl = handles.photoRefs.current[i];
    const insetEl = handles.insetRefs.current[i];
    if (!layerEl || !photoEl) continue;

    const isFinalPhase = i === count - 1;
    const start = i * seg;
    const wipeIn = i === 0 ? 1 : smoothstep(start - 0.085, start + 0.055, coreP);
    const localP = clamp01((coreP - start) / seg);
    const nextStart = (i + 1) * seg;
    const pushOut = isFinalPhase ? 0 : smoothstep(nextStart - 0.09, nextStart + 0.05, coreP);

    const insetTop = (1 - wipeIn) * 100;
    layerEl.style.clipPath =
      i === 0 || wipeIn >= 0.999 ? 'none' : `inset(${insetTop.toFixed(2)}% 0% 0% 0%)`;

    if (isFinalPhase) {
      layerEl.style.visibility = wipeIn <= 0.002 ? 'hidden' : 'visible';
      photoEl.style.visibility = useTriptych ? 'hidden' : 'visible';
    } else {
      layerEl.style.visibility = useTriptych || wipeIn <= 0.002 ? 'hidden' : 'visible';
      photoEl.style.visibility = 'visible';
    }

    const settleT = i === 0 ? smoothstep(0.0, 0.16, coreP) : wipeIn;
    const startScale = i === 0 ? phaseZeroStartScale : 1.07;
    const scale = lerp(startScale, 1.0, settleT) + localP * 0.02 + pushOut * 0.02;
    const yDrift = -pushOut * 22;
    const op = lerp(1.0, 0.88, pushOut);

    if (manageStageBoxTransform || i > 0 || coreP > 0) {
      photoEl.style.transform = `translate3d(0, ${yDrift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    }
    photoEl.style.opacity = op.toFixed(3);

    if (insetEl) {
      const insetIn = i === 0 ? insetZeroOpacity : smoothstep(start - 0.01, start + 0.1, coreP);
      const insetOut = isFinalPhase
        ? easeOutCubic(clamp01(exitLinear / 0.62))
        : smoothstep(nextStart - 0.1, nextStart + 0.01, coreP);
      const insetOpacity = insetIn * (1 - insetOut);
      const insetY =
        lerp(24, 0, insetIn) -
        localP * 18 +
        (isFinalPhase ? insetOut * 54 : -insetOut * 16);
      insetEl.style.opacity = insetOpacity.toFixed(3);
      insetEl.style.transform = `translate3d(0, ${insetY.toFixed(2)}px, 0)`;
      insetEl.style.zIndex = isFinalPhase && useTriptych ? '30' : 'auto';
    }
  }
  void isRtl;
}

/**
 * Premotio-inspired pinned visual workflow stage for "Notre méthode".
 *
 * - Desktop: Pinned split stage on pure #FFFFFF where scrolling (or clicking any phase)
 *   advances one dominant photographic stage via optical clip-wipe, scale settle,
 *   and a subtly counter-drifting companion inset frame.
 * - Mobile / Tablet & Reduced Motion: Clean borderless vertical photographic chapters.
 */
export function MethodStageShowcase({
  lang,
  isRtl = false,
  title,
  exploreLabel,
  bgClass = 'bg-[#FFFFFF]',
  mobileOnly = false,
  onExploreAll,
  onSelectPhase,
}: MethodStageShowcaseProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  const runwayRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const photoRefs = useRef<Array<HTMLDivElement | null>>([]);
  const insetRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triptychWrapRef = useRef<HTMLDivElement>(null);
  const triptychStripRefs = useRef<Array<HTMLDivElement | null>>([]);

  const handles: MethodStageHandles = {
    rootRef,
    leftColRef,
    stageBoxRef,
    layerRefs,
    photoRefs,
    insetRefs,
    triptychWrapRef,
    triptychStripRefs,
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const DiagonalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;
  const count = PHASES_DATA.length;

  const headingText =
    title ??
    (lang === 'fr' ? 'Notre méthode' : lang === 'ar' ? 'منهجيتنا' : 'Our Method');

  const topActionLabel =
    exploreLabel ??
    (lang === 'fr' ? 'Voir la méthode' : lang === 'ar' ? 'استكشف المنهجية' : 'Explore method');

  // Scroll-scrubbed optical stage loop (standalone desktop only)
  useEffect(() => {
    if (prefersReduced || mobileOnly) return;
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let smoothedP = 0;
    let inViewport = true;
    let isDisposed = false;

    const startLoop = () => {
      if (rafId || isDisposed) return;
      rafId = requestAnimationFrame(loop);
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
      { rootMargin: '180px 0px 180px 0px' }
    );
    io.observe(runway);

    const measureTargetProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / span);
    };

    const applyFrame = (p: number) => {
      const enterLinear = clamp01(p / 0.08);
      const enterT = easeOutCubic(enterLinear);
      const exitLinear = clamp01((p - 0.76) / 0.18);
      const splitEase = easeInOutCubic(exitLinear);
      const coreP = clamp01((p - 0.06) / 0.7);

      if (leftColRef.current) {
        const exitDir = isRtl ? 1 : -1;
        const colX = splitEase * 44 * exitDir;
        const colY = lerp(22, 0, enterT);
        const colOp = enterT * (1 - clamp01((exitLinear - 0.04) / 0.66));
        leftColRef.current.style.transform = `translate3d(${colX.toFixed(2)}px, ${colY.toFixed(2)}px, 0)`;
        leftColRef.current.style.opacity = colOp.toFixed(3);
      }

      if (stageBoxRef.current) {
        const boxScale = lerp(0.96, 1.0, enterT);
        const boxY = lerp(14, 0, enterT);
        const boxOp = lerp(0.88, 1.0, enterT);
        stageBoxRef.current.style.clipPath = 'none';
        stageBoxRef.current.style.overflow = exitLinear > 0.004 ? 'visible' : 'hidden';
        stageBoxRef.current.style.backgroundColor = 'transparent';
        stageBoxRef.current.style.transform = `translate3d(0, ${boxY.toFixed(2)}px, 0) scale(${boxScale.toFixed(4)})`;
        stageBoxRef.current.style.opacity = boxOp.toFixed(3);
      }

      applyMethodCoreAndExit(
        {
          rootRef,
          leftColRef,
          stageBoxRef,
          layerRefs,
          photoRefs,
          insetRefs,
          triptychWrapRef,
          triptychStripRefs,
        },
        coreP,
        exitLinear,
        isRtl,
        count,
        enterT,
        setActiveIdx,
        activeIdxRef,
        false
      );
    };

    const initP = measureTargetProgress();
    smoothedP = initP;
    applyFrame(initP);

    const loop = () => {
      rafId = 0;
      if (isDisposed || !inViewport) return;

      const targetP = measureTargetProgress();
      if (Math.abs(targetP - smoothedP) > 0.0002) {
        smoothedP = targetP;
        applyFrame(smoothedP);
      }

      rafId = requestAnimationFrame(loop);
    };

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      io.disconnect();
    };
  }, [prefersReduced, mobileOnly, count, isRtl]);

  const handleJumpToPhase = (idx: number) => {
    const runway = runwayRef.current;
    if (!runway) {
      setActiveIdx(idx);
      return;
    }
    const rect = runway.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const span = Math.max(1, rect.height - window.innerHeight);
    // Aim squarely inside the requested chapter window (mapped inside 0.06..0.76)
    const coreTarget = Math.min(0.96, (idx + 0.35) / count);
    const targetProgress = 0.06 + coreTarget * 0.7;
    scrollToYSmooth(docTop + span * targetProgress);
  };

  // Static clean vertical gallery for mobile/tablet AND reduced-motion desktop
  const renderVerticalChapters = () => (
    <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 py-20 sm:py-28">
      <div className="mb-12 sm:mb-16 flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display font-medium text-[clamp(2.25rem,5vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
          {headingText}
        </h2>
        {onExploreAll && (
          <button
            type="button"
            onClick={onExploreAll}
            className="inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-6 py-2.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{topActionLabel}</span>
            <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="space-y-20 sm:space-y-24">
        {PHASES_DATA.map((phase, idx) => {
          const media = PHASE_MEDIA[phase.id] ?? PHASE_MEDIA['phase-01'];
          const subRows = PHASE_SUB_ROWS[phase.id] ?? [];
          const ctaLabel = t(PHASE_CTA_LABEL[phase.id] ?? phase.shortTitle, lang);

          return (
            <article
              key={phase.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="relative aspect-[4/3] w-full rounded-[14px] overflow-hidden bg-[#141414]">
                  <ResilientImage
                    src={media.primary}
                    alt={t(phase.shortTitle, lang)}
                    className="w-full h-full object-cover"
                    fallbackTitle={t(phase.shortTitle, lang)}
                  />
                </div>
              </div>

              <div className={`lg:col-span-5 text-start ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="flex items-center gap-2.5 text-[12.5px] font-medium tabular-nums text-[#0D0D0D]/50">
                  <span className="text-[#0D0D0D]">{phase.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(media.timing, lang)}</span>
                </div>

                <h3 className="mt-4 font-display font-medium text-[clamp(1.9rem,3.4vw,3rem)] leading-[0.98] rtl:leading-[1.2] tracking-[-0.04em] text-[#0D0D0D]">
                  {t(phase.shortTitle, lang)}
                </h3>

                <p className="mt-4 max-w-[38ch] text-[15px] font-medium leading-[1.48] rtl:leading-[1.68] text-[#0D0D0D]/68">
                  {t(phase.shortSummary, lang)}
                </p>

                <ul className="mt-6 space-y-2">
                  {subRows.map((row, rIdx) => (
                    <li key={rIdx} className="text-[14px] font-medium text-[#0D0D0D]/80">
                      <button
                        type="button"
                        onClick={() => onSelectPhase?.(phase.id, rIdx)}
                        className="inline-flex items-center gap-2 hover:text-[#0D0D0D] cursor-pointer text-start"
                      >
                        <span>{t(row, lang)}</span>
                        <DiagonalArrow className="w-3.5 h-3.5 text-[#0D0D0D]/38" strokeWidth={1.75} />
                      </button>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPhase?.(phase.id)}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-6 py-2.5 text-[13.5px] font-medium tracking-[-0.01em] transition-colors cursor-pointer"
                >
                  <span>{ctaLabel}</span>
                  <ArrowIcon className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );

  if (prefersReduced) {
    return (
      <section dir={isRtl ? 'rtl' : 'ltr'} className={`relative w-full ${bgClass} text-[#0D0D0D]`}>
        {renderVerticalChapters()}
      </section>
    );
  }

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      data-color-zone="phases"
      data-zone-tone="light"
      className={`relative w-full ${bgClass} text-[#0D0D0D] ${mobileOnly ? 'lg:hidden' : ''}`}
    >
      {/* Mobile / Tablet: Seamless full-width photographic chapters */}
      <div className="lg:hidden">{renderVerticalChapters()}</div>

      {/* Desktop: Pinned live Premotio-style visual workflow stage (skipped when unified inside SectorOrbitCarousel) */}
      {!mobileOnly && (
        <div ref={runwayRef} className="hidden lg:block relative w-full h-[300vh]">
          <div className={`sticky top-0 h-[100dvh] w-full ${bgClass} flex items-center overflow-hidden`}>
            <MethodDesktopStage
              lang={lang}
              isRtl={isRtl}
              headingText={headingText}
              topActionLabel={topActionLabel}
              activeIdx={activeIdx}
              handles={handles}
              onJumpToPhase={handleJumpToPhase}
              onExploreAll={onExploreAll}
              onSelectPhase={onSelectPhase}
            />
          </div>
        </div>
      )}
    </section>
  );
}
