import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { scrollToYSmooth } from '../lib/smoothScroll';
import { Language } from '../types';
import { AtriumButton } from './InteractiveButton';
import { ResilientImage } from './ResilientImage';
import { EDITORIAL_EASE } from './MotionPrimitives';

export interface FieldShiftShowcaseProps {
  lang: Language;
  isRtl?: boolean;
  beforeSrc: string;
  afterSrc: string;
  bgClass?: string;
  onExploreSector?: () => void;
}

const SHIFT_COPY = {
  headline: {
    fr: ['Un projet réel,', 'avant et après.'],
    ar: ['مشروع واحد،', 'قبل وبعد.'],
    en: ['One real project,', 'before and after.'],
  },
  modes: {
    before: { fr: 'Sans Atrium', ar: 'دون أتريوم', en: 'Without Atrium' },
    after: { fr: 'Avec Atrium', ar: 'مع أتريوم', en: 'With Atrium' },
  },
  photoAlts: {
    before: {
      fr: 'Studio projet en fin de soirée : dossiers empilés, corrections au stylo rouge, post-its, téléphones qui vibrent et câbles emmêlés',
      ar: 'مكتب مشاريع مساءً: ملفات مكدسة، تصحيحات بالقلم الأحمر، ملاحظات لاصقة، هواتف متعددة وكوابل متشابكة',
      en: 'Project studio late at night: stacked folders, red-pen cross-outs, sticky notes, buzzing phones, and tangled cables',
    },
    after: {
      fr: 'Même studio projet le matin : table dégagée, trois classeurs jalons alignés, planning clair sur ordinateur et revue calme d’un seul bon à tirer',
      ar: 'نفس مكتب المشاريع صباحاً: طاولة مرتبة، ثلاثة ملفات مراحل منتظمة، جدول واضح على الحاسوب ومراجعة هادئة لنسخة اعتماد واحدة',
      en: 'Same project studio in morning light: clear oak table, three aligned milestone binders, clean timeline on laptop, and calm review of one proof sheet',
    },
  },
  rows: {
    before: {
      fr: [
        'Modifications illimitées par WhatsApp.',
        'Ajouts livrés gratuitement hors devis.',
        'Facture envoyée en retard à la fin.',
        'Marge devinée après livraison.',
      ],
      ar: [
        'تعديلات مفتوحة عبر واتساب.',
        'إضافات مجانية خارج العرض.',
        'فاتورة متأخرة عند النهاية.',
        'ربحية تُخمَّن بعد التسليم.',
      ],
      en: [
        'Unlimited edits on WhatsApp.',
        'Extra scope delivered for free.',
        'Invoices sent late at the end.',
        'Margins guessed after delivery.',
      ],
    },
    after: {
      fr: [
        'Un seul canal et BAT signé.',
        'Avenant chiffré avant d’agir.',
        'Facturée à chaque étape validée.',
        'Heures et coûts suivis en continu.',
      ],
      ar: [
        'قناة واحدة واعتماد BAT مكتوب.',
        'ملحق مسعّر قبل التنفيذ.',
        'فاتورة عند كل مرحلة معتمدة.',
        'ساعات وتكاليف متابَعة أسبوعياً.',
      ],
      en: [
        'One channel, signed proofing.',
        'Signed change order before work.',
        'Invoiced at every signed milestone.',
        'Hours and costs tracked live.',
      ],
    },
  },
  moments: {
    before: {
      fr: 'Projets & Agences · soir de retouches',
      ar: 'المشاريع والوكالات · ليلة التعديلات',
      en: 'Projects & Agencies · late revision night',
    },
    after: {
      fr: 'Projets & Agences · matin structuré',
      ar: 'المشاريع والوكالات · صباح منظّم',
      en: 'Projects & Agencies · structured morning',
    },
  },
  exploreCta: {
    fr: 'Voir Projets & Agences',
    ar: 'استكشف المشاريع والوكالات',
    en: 'Explore Projects & Agencies',
  },
} as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge0 ? 1 : 0;
  const u = clamp01((x - edge0) / (edge1 - edge0));
  return u * u * (3 - 2 * u);
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Premotio-inspired tripod-locked optical cross-exposure for "Avant et après sur le terrain."
 *
 * Replaces the generic draggable curtain slider and pill toggles with a quiet,
 * scroll-linked daylight transformation across two pixel-matched photographs
 * of the exact same shop counter, paired with synchronized masked-line copy swaps.
 */
export function FieldShiftShowcase({
  lang,
  isRtl = false,
  beforeSrc,
  afterSrc,
  bgClass = 'bg-[#FFFFFF]',
  onExploreSector,
}: FieldShiftShowcaseProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const runwayRef = useRef<HTMLDivElement>(null);

  // Desktop scroll-driven DOM refs (zero React re-renders during scroll)
  const plateStageRef = useRef<HTMLDivElement>(null);
  const plateButtonRef = useRef<HTMLButtonElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const plateCameraRef = useRef<HTMLDivElement>(null);
  const afterLayerRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const beforeTabRef = useRef<HTMLButtonElement>(null);
  const afterTabRef = useRef<HTMLButtonElement>(null);
  const momentBeforeRef = useRef<HTMLSpanElement>(null);
  const momentAfterRef = useRef<HTMLSpanElement>(null);
  const rowBeforeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rowAfterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const progressRef = useRef(0);

  // Mobile/tablet interactive state
  const [mobileMode, setMobileMode] = useState<'before' | 'after'>('before');
  const [desktopSide, setDesktopSide] = useState<'before' | 'after'>('before');
  const desktopSideRef = useRef<'before' | 'after'>('before');

  const headlineLines = SHIFT_COPY.headline[lang];
  const beforeRows = SHIFT_COPY.rows.before[lang];
  const afterRows = SHIFT_COPY.rows.after[lang];

  useEffect(() => {
    if (prefersReduced) return;
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let smoothedP = 0;
    let lastTime = performance.now();
    let inViewport = true;
    let isDisposed = false;

    const startLoop = () => {
      if (rafId || isDisposed) return;
      lastTime = performance.now();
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
      { rootMargin: '220px 0px 220px 0px' }
    );
    io.observe(runway);

    const measureTargetProgress = (): number => {
      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / span);
    };

    const applyFrame = (p: number) => {
      progressRef.current = p;

      // Enter 0..0.10 (~21vh), daylight dissolve 0.10..0.69 (~124vh), radial seed exit 0.69..0.94 (~52.5vh),
      // plus 0.94..1.00 settled lock plateau before sticky unpins.
      const enterLinear = clamp01(p / 0.1);
      const enterT = easeOutCubic(enterLinear);
      const exitLinear = clamp01((p - 0.69) / 0.25);
      const seedEase = easeInOutCubic(exitLinear);
      const coreP = clamp01((p - 0.1) / 0.59);

      // Primary cross-exposure curve: calm dusk opening -> fluid daylight transition -> crisp daylight lock
      const revealT = smoothstep(0.04, 0.84, coreP);
      const entrySettle = smoothstep(0.0, 0.24, coreP);

      const nextSide: 'before' | 'after' = revealT >= 0.5 ? 'after' : 'before';
      if (nextSide !== desktopSideRef.current) {
        desktopSideRef.current = nextSide;
        setDesktopSide(nextSide);
      }

      // 0. Stage-level bespoke handoff (SINGLE smooth curve, zero double smoothstep, zero borderRadius paint churn!)
      const shiftDir = isRtl ? -1 : 1;
      const enterTilt = (1 - enterT) * -4.5 * shiftDir;
      const exitFade = smoothstep(0.8, 1.0, exitLinear);
      if (plateStageRef.current) {
        const vwShift = Math.min(340, window.innerWidth * 0.22);
        const stageScale = lerp(0.985, 1.0, enterT) * lerp(1.0, 0.28, seedEase);
        const stageX = seedEase * vwShift * shiftDir;
        const stageY = lerp(6, 0, enterT) - Math.sin(exitLinear * Math.PI) * 18;
        const stageRot = seedEase * 15 * shiftDir;
        const stageOp = 1 - exitFade * 0.94;
        plateStageRef.current.style.transform = `perspective(1500px) rotateY(${enterTilt.toFixed(2)}deg) translate3d(${stageX.toFixed(2)}px, ${stageY.toFixed(2)}px, 0) rotate(${stageRot.toFixed(2)}deg) scale(${stageScale.toFixed(4)})`;
        plateStageRef.current.style.opacity = stageOp.toFixed(3);
      }

      if (plateButtonRef.current) {
        const clipRound = lerp(16, 360, clamp01((seedEase - 0.14) / 0.82));
        plateButtonRef.current.style.clipPath =
          clipRound > 16.5 ? `inset(0% 0% 0% 0% round ${clipRound.toFixed(1)}px)` : 'inset(0% 0% 0% 0% round 16px)';
      }

      if (textColRef.current) {
        const colX = seedEase * 32 * shiftDir;
        const colY = lerp(22, 0, enterT) - seedEase * 16;
        const colOp = clamp01(enterLinear / 0.65) * (1 - clamp01(exitLinear / 0.68));
        textColRef.current.style.transform = `translate3d(${colX.toFixed(2)}px, ${colY.toFixed(2)}px, 0)`;
        textColRef.current.style.opacity = colOp.toFixed(3);
      }

      // 1. Tripod-locked camera transform (identical on both layers so geometry never swims)
      if (plateCameraRef.current) {
        const scale = lerp(1.052, 1.0, entrySettle) + Math.sin(revealT * Math.PI) * 0.016;
        const yDrift = lerp(8, 0, entrySettle);
        plateCameraRef.current.style.transform = `translate3d(0, ${yDrift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }

      // 2. Pure GPU-composited optical dusk -> daylight cross-exposure (zero filter repaints)
      if (afterLayerRef.current) {
        afterLayerRef.current.style.opacity = revealT.toFixed(4);
      }

      // 3. Daylight atmospheric sweep during dissolve + brighter exit wiping blade into the orbital seed
      if (lightSweepRef.current) {
        const coreBandOpacity = Math.sin(revealT * Math.PI) * 0.42;
        const exitBladeOpacity = Math.sin(exitLinear * Math.PI) * 0.82;
        const useExitBlade = exitLinear > 0.005;
        const startX = isRtl ? 75 : -75;
        const endX = isRtl ? -75 : 75;
        const bandX = useExitBlade
          ? lerp(startX, endX, seedEase)
          : lerp(startX, endX, revealT);
        lightSweepRef.current.style.opacity = Math.max(coreBandOpacity, exitBladeOpacity).toFixed(3);
        lightSweepRef.current.style.transform = `translate3d(${bandX.toFixed(2)}%, 0, 0)`;
      }

      // 4. Dual typographic mode indicators (no pill boxes, just ink luminance)
      if (beforeTabRef.current) {
        beforeTabRef.current.style.opacity = lerp(1, 0.34, revealT).toFixed(3);
      }
      if (afterTabRef.current) {
        afterTabRef.current.style.opacity = lerp(0.34, 1, revealT).toFixed(3);
      }

      // 6. Quiet timestamp / state line under plate (zero mid-scroll ghost overlap)
      if (momentBeforeRef.current) {
        const outT = smoothstep(0.28, 0.46, coreP);
        momentBeforeRef.current.style.opacity = (1 - outT).toFixed(3);
        momentBeforeRef.current.style.transform = `translate3d(0, ${(-outT * 105).toFixed(2)}%, 0)`;
      }
      if (momentAfterRef.current) {
        const inT = smoothstep(0.44, 0.64, coreP);
        momentAfterRef.current.style.opacity = inT.toFixed(3);
        momentAfterRef.current.style.transform = `translate3d(0, ${((1 - inT) * 105).toFixed(2)}%, 0)`;
      }

      // 7. Sequential masked vertical line swaps (Arabic-safe) + staggered hairline retraction on exit
      for (let idx = 0; idx < 4; idx++) {
        const s0 = 0.08 + idx * 0.125;
        const s1 = s0 + 0.28;
        const rowT = smoothstep(s0, s1, coreP);
        const rowExit = easeInOutCubic(clamp01((exitLinear - idx * 0.08) / 0.38));

        const beforeEl = rowBeforeRefs.current[idx];
        const afterEl = rowAfterRefs.current[idx];

        if (beforeEl) {
          const yOut = -rowT * 108;
          beforeEl.style.transform = `translate3d(0, ${yOut.toFixed(2)}%, 0)`;
          beforeEl.style.opacity = (1 - rowT).toFixed(3);
        }
        if (afterEl) {
          const yIn = (1 - rowT) * 108 + rowExit * 108;
          afterEl.style.transform = `translate3d(0, ${yIn.toFixed(2)}%, 0)`;
          afterEl.style.opacity = (rowT * (1 - rowExit)).toFixed(3);
        }
      }
    };

    const initP = measureTargetProgress();
    smoothedP = initP;
    applyFrame(initP);

    const loop = (now: number) => {
      rafId = 0;
      if (isDisposed || !inViewport) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const targetP = measureTargetProgress();
      // Single-source Lenis scroll inertia (zero double-damping lag)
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
  }, [prefersReduced, isRtl, lang]);

  const jumpToState = (side: 'before' | 'after') => {
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const span = Math.max(1, rect.height - window.innerHeight);
    const targetP = side === 'before' ? 0.13 : 0.66;
    scrollToYSmooth(docTop + span * targetP);
  };

  const handlePlateClick = () => {
    const nextSide = progressRef.current >= 0.48 ? 'before' : 'after';
    jumpToState(nextSide);
  };

  // Reduced-motion architectural diptych: both frames crisp & side-by-side
  if (prefersReduced) {
    return (
      <section
        dir={isRtl ? 'rtl' : 'ltr'}
        data-color-zone="shift"
        data-zone-tone="light"
        className={`relative ${bgClass} text-[#0D0D0D] py-20 sm:py-28 lg:py-36`}
      >
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <h2 className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
            {(['before', 'after'] as const).map((side) => (
              <figure key={side} className="flex flex-col gap-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#141414]">
                  <ResilientImage
                    src={side === 'before' ? beforeSrc : afterSrc}
                    alt={SHIFT_COPY.photoAlts[side][lang]}
                    className="w-full h-full object-cover object-center"
                    fallbackTitle={SHIFT_COPY.modes[side][lang]}
                  />
                </div>
                <figcaption className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[15px] font-medium tracking-[-0.015em] text-[#0D0D0D]">
                      {SHIFT_COPY.modes[side][lang]}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#0D0D0D]/50">
                      {SHIFT_COPY.moments[side][lang]}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {SHIFT_COPY.rows[side][lang].map((line, idx) => (
                      <li key={idx}>
                        <span className="font-display text-[1.08rem] font-medium tracking-[-0.02em] text-[#0D0D0D]">
                          {line}
                        </span>
                      </li>
                    ))}
                  </ul>
                </figcaption>
              </figure>
            ))}
          </div>

          {onExploreSector && (
            <div className="mt-10">
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="md"
                onClick={onExploreSector}
              >
                {SHIFT_COPY.exploreCta[lang]}
              </AtriumButton>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      data-color-zone="shift"
      data-zone-tone="light"
      className={`relative ${bgClass} text-[#0D0D0D]`}
    >
      {/* Mobile / Tablet: Clean tap-to-dissolve editorial showcase (no curtain handle, no pills) */}
      <div className="lg:hidden w-full max-w-[1600px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <h2 className="font-display font-medium text-[clamp(2.25rem,6vw,3.6rem)] leading-[0.95] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
          {headlineLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <div
          role="tablist"
          aria-label={headlineLines.join(' ')}
          className="mt-7 flex items-center gap-6"
        >
          {(['before', 'after'] as const).map((key) => {
            const active = mobileMode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileMode(key)}
                className={`relative pb-1 text-[14px] font-medium tracking-[-0.015em] transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/36 hover:text-[#0D0D0D]/72'
                }`}
              >
                <span>{SHIFT_COPY.modes[key][lang]}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMobileMode((prev) => (prev === 'before' ? 'after' : 'before'))}
          aria-label={
            mobileMode === 'before' ? SHIFT_COPY.modes.after[lang] : SHIFT_COPY.modes.before[lang]
          }
          className="mt-6 block w-full relative aspect-[4/3] overflow-hidden rounded-[14px] bg-[#141414] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D0D0D]"
        >
          <ResilientImage
            src={beforeSrc}
            alt={SHIFT_COPY.photoAlts.before[lang]}
            className="w-full h-full object-cover object-center"
            fallbackTitle={SHIFT_COPY.modes.before[lang]}
          />
          <motion.div
            aria-hidden={mobileMode !== 'after'}
            initial={false}
            animate={{ opacity: mobileMode === 'after' ? 1 : 0 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="absolute inset-0 will-change-opacity"
          >
            <ResilientImage
              src={afterSrc}
              alt={SHIFT_COPY.photoAlts.after[lang]}
              className="w-full h-full object-cover object-center"
              fallbackTitle={SHIFT_COPY.modes.after[lang]}
            />
          </motion.div>
        </button>

        <div className="mt-4 text-[12.5px] font-medium text-[#0D0D0D]/52">
          <span>{SHIFT_COPY.moments[mobileMode][lang]}</span>
        </div>

        <div className="mt-7 min-h-[196px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={mobileMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >
              {SHIFT_COPY.rows[mobileMode][lang].map((line, idx) => (
                <li key={idx}>
                  <span className="font-display text-[1.12rem] font-medium leading-[1.24] rtl:leading-[1.52] tracking-[-0.022em] text-[#0D0D0D]">
                    {line}
                  </span>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        {onExploreSector && (
          <div className="mt-8">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              onClick={onExploreSector}
            >
              {SHIFT_COPY.exploreCta[lang]}
            </AtriumButton>
          </div>
        )}
      </div>

      {/* Desktop: Pinned tripod-locked optical daylight dissolve (zero AI slop widgets) */}
      <div ref={runwayRef} className="hidden lg:block relative w-full h-[245vh]">
        <div className={`sticky top-0 h-[100dvh] w-full ${bgClass} flex items-center overflow-hidden`}>
          <div className="w-full max-w-[1600px] mx-auto px-12 xl:px-14 grid grid-cols-12 gap-12 xl:gap-16 items-center">
            {/* Start Column: Unobstructed matched 4:3 architectural cinema plate */}
            <div ref={plateStageRef} className="col-span-7 will-change-[transform,opacity]">
              <button
                ref={plateButtonRef}
                type="button"
                data-cursor-label={lang === 'fr' ? 'Avant / Après' : lang === 'ar' ? 'قبل / بعد' : 'Before / After'}
                onClick={handlePlateClick}
                aria-label={
                  desktopSide === 'before'
                    ? SHIFT_COPY.modes.after[lang]
                    : SHIFT_COPY.modes.before[lang]
                }
                style={{ clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
                className="group block w-full relative aspect-[4/3] max-h-[72vh] overflow-hidden rounded-[16px] bg-[#141414] cursor-pointer will-change-[clip-path] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D0D0D]"
              >
                <div
                  ref={plateCameraRef}
                  style={{ transform: 'translate3d(0, 8px, 0) scale(1.052)' }}
                  className="relative w-full h-full will-change-transform"
                >
                  {/* Base layer: Dusk closing scene (exact same tripod camera) */}
                  <ResilientImage
                    src={beforeSrc}
                    alt={SHIFT_COPY.photoAlts.before[lang]}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                    fallbackTitle={SHIFT_COPY.modes.before[lang]}
                  />

                  {/* Top layer: Daylight structured scene dissolving seamlessly over identical geometry */}
                  <div
                    ref={afterLayerRef}
                    style={{ opacity: 0 }}
                    className="absolute inset-0 will-change-opacity"
                  >
                    <ResilientImage
                      src={afterSrc}
                      alt={SHIFT_COPY.photoAlts.after[lang]}
                      className="w-full h-full object-cover object-center"
                      fallbackTitle={SHIFT_COPY.modes.after[lang]}
                    />
                  </div>
                </div>

                {/* Feathered daylight atmospheric sweep during mid-dissolve */}
                <div
                  ref={lightSweepRef}
                  aria-hidden="true"
                  style={{
                    opacity: 0,
                    background:
                      'linear-gradient(108deg, rgba(255,252,244,0) 15%, rgba(255,252,244,0.48) 50%, rgba(255,252,244,0) 85%)',
                  }}
                  className="pointer-events-none absolute inset-y-0 -inset-x-1/2 will-change-[transform,opacity]"
                />
              </button>

              {/* Whisper-quiet status row directly below the photograph (no separator line) */}
              <div className="mt-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="relative h-5 overflow-hidden text-[12.5px] font-medium text-[#0D0D0D]/54">
                    <span
                      ref={momentBeforeRef}
                      className="block will-change-[transform,opacity]"
                    >
                      {SHIFT_COPY.moments.before[lang]}
                    </span>
                    <span
                      ref={momentAfterRef}
                      style={{ opacity: 0, transform: 'translate3d(0, 105%, 0)' }}
                      className="block absolute inset-x-0 top-0 text-[#0D0D0D] will-change-[transform,opacity]"
                    >
                      {SHIFT_COPY.moments.after[lang]}
                    </span>
                  </div>

                  <div className="flex items-center gap-5 text-[12.5px] font-medium tracking-[-0.01em]">
                    <button
                      ref={beforeTabRef}
                      type="button"
                      onClick={() => jumpToState('before')}
                      className="text-[#0D0D0D] cursor-pointer transition-opacity duration-200 hover:opacity-100 whitespace-nowrap focus-visible:outline-none focus-visible:underline"
                    >
                      {SHIFT_COPY.modes.before[lang]}
                    </button>
                    <button
                      ref={afterTabRef}
                      type="button"
                      onClick={() => jumpToState('after')}
                      style={{ opacity: 0.34 }}
                      className="text-[#0D0D0D] cursor-pointer transition-opacity duration-200 hover:opacity-100 whitespace-nowrap focus-visible:outline-none focus-visible:underline"
                    >
                      {SHIFT_COPY.modes.after[lang]}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* End Column: Restrained monochrome heading + scroll-synchronized masked line swaps */}
            <div
              ref={textColRef}
              className="col-span-5 flex flex-col justify-between self-stretch py-4 lg:max-h-[72vh] will-change-[transform,opacity]"
            >
              <h2 className="font-display font-medium text-[clamp(2.35rem,4.15vw,4.15rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
                {headlineLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>

              <ul className="space-y-5 xl:space-y-6 my-auto pt-5">
                {[0, 1, 2, 3].map((idx) => (
                  <li key={idx} className="text-start">
                    <div className="relative overflow-hidden pb-[0.12em]">
                      <span
                        ref={(el) => {
                          rowBeforeRefs.current[idx] = el;
                        }}
                        className="block font-display text-[1.18rem] xl:text-[1.36rem] font-medium leading-[1.2] rtl:leading-[1.46] tracking-[-0.024em] text-[#0D0D0D]/62 will-change-[transform,opacity]"
                      >
                        {beforeRows[idx]}
                      </span>
                      <span
                        ref={(el) => {
                          rowAfterRefs.current[idx] = el;
                        }}
                        style={{ opacity: 0, transform: 'translate3d(0, 108%, 0)' }}
                        className="block absolute inset-x-0 top-0 font-display text-[1.18rem] xl:text-[1.36rem] font-medium leading-[1.2] rtl:leading-[1.46] tracking-[-0.024em] text-[#0D0D0D] will-change-[transform,opacity]"
                      >
                        {afterRows[idx]}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {onExploreSector ? (
                <div className="self-start">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    size="md"
                    onClick={onExploreSector}
                  >
                    {SHIFT_COPY.exploreCta[lang]}
                  </AtriumButton>
                </div>
              ) : (
                <span aria-hidden="true" className="block h-6" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
