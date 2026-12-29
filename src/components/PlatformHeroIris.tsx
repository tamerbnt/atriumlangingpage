import { useEffect, useId, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { AtriumDesktopMockup } from './AtriumDesktopMockup';
import { AtriumSpiralCanvas, type SpiralFrameState } from './AtriumSpiralCanvas';
import { AtriumButton } from './InteractiveButton';
import { MaskedBlock, MaskedText } from './MotionPrimitives';
import { ScrollFloat, ScrollMaskHeading } from './PlatformScrollMotion';
import { t } from '../data/content';
import { MANAGEMENT_APP_URL, PLATFORM_HERO_COPY } from '../data/managementAppData';
import type { Language } from '../types';

interface PlatformHeroIrisProps {
  lang: Language;
  isRtl: boolean;
}

const UI_COPY = {
  tryApp: { fr: 'Essayer l’application', ar: 'جرّب التطبيق', en: 'Try the app' },
  breakdownTitle: {
    fr: 'Une seule interface.\nToute votre opération.',
    ar: 'واجهة واحدة.\nكل عملياتك تحت السيطرة.',
    en: 'One workspace.\nEvery daily operation.',
  },
  bigStatLabel: {
    fr: 'secteurs préconfigurés',
    ar: 'قطاعاً مهيّأً بالكامل',
    en: 'ready-to-run sectors',
  },
  bigStatChip: {
    fr: '240 métiers · 144 rôles',
    ar: '240 نشاطاً · 144 دوراً',
    en: '240 trades · 144 roles',
  },
  ledgerHeaderLeft: { fr: 'Architecture Atrium', ar: 'بنية أتريوم', en: 'Atrium Breakdown' },
  ledgerHeaderRight: { fr: 'Inclus d’origine', ar: 'مدمج بالكامل', en: 'Built-in' },
  previewTitle: {
    fr: 'Découvrez l’interface réelle.',
    ar: 'اكتشف الواجهة الحقيقية.',
    en: 'Inside the live workspace.',
  },
};

const BREAKDOWN_GROUPS = [
  {
    title: { fr: '01 · Ventes & Clients', ar: '01 · المبيعات والعملاء', en: '01 · Sales & Clients' },
    tag: { fr: '4 modules', ar: '4 وحدات', en: '4 modules' },
    items: [
      { label: { fr: 'CRM, prospects & relances', ar: 'متابعة العملاء والمهتمين', en: 'CRM, leads & follow-ups' }, value: 'FR / AR' },
      { label: { fr: 'Studio site web (21 blocs)', ar: 'موقع إلكتروني مدمج', en: 'Website studio (21 blocks)' }, value: 'Maps' },
      { label: { fr: 'Boutique & catalogue produits', ar: 'المتجر وقائمة المنتجات', en: 'Shop & live catalog' }, value: 'POS' },
      { label: { fr: 'Cartes QR, NFC & tickets 80 mm', ar: 'بطاقات QR وتذاكر حرارية', en: 'QR/NFC cards & 80 mm receipts' }, value: 'CR80' },
    ],
  },
  {
    title: { fr: '02 · Finance & Stock', ar: '02 · المالية والمخزون', en: '02 · Finance & Stock' },
    tag: { fr: '4 modules', ar: '4 وحدات', en: '4 modules' },
    items: [
      { label: { fr: 'Caisse, facturation & devis DZD', ar: 'الصندوق والفوترة بالدينار', en: 'Cash desk & DZD invoicing' }, value: 'DZD' },
      { label: { fr: 'Suivi paiements Cash / CIB / Edahabia', ar: 'الدفع نقداً وبالبطاقة الذهبية', en: 'Cash / CIB / Edahabia ledger' }, value: 'TVA' },
      { label: { fr: 'Multi-dépôts & alertes de rupture', ar: 'إدارة المخزون والتنبيهات', en: 'Multi-depot stock & alerts' }, value: 'WMS' },
      { label: { fr: 'Tableau de bord quotidien en direct', ar: 'لوحة تحكم يومية مباشرة', en: 'Live daily owner BI' }, value: 'Live' },
    ],
  },
  {
    title: { fr: '03 · Équipe & Multi-sites', ar: '03 · الفريق والفروع', en: '03 · Team & Sites' },
    tag: { fr: '3 modules', ar: '3 وحدات', en: '3 modules' },
    items: [
      { label: { fr: 'Synchronisation multi-agences', ar: 'مزامنة جميع الفروع', en: 'Multi-branch sync' }, value: '58 wil.' },
      { label: { fr: 'Accès par code PIN & rôles', ar: 'صلاحيات الفريق برمز PIN', en: 'PIN role access control' }, value: '144' },
      { label: { fr: 'Continuité locale hors-ligne', ar: 'عمل مستمر دون إنترنت', en: 'Offline-first sync' }, value: '100%' },
    ],
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(x: number): number {
  const v = clamp01(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  const v = 1 - clamp01(x);
  return 1 - v * v * v;
}

function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

/**
 * Lightweight transparent-background SVG desktop display shell.
 * Used in the hero split so the single high-FPS spiral canvas renders cleanly inside its bezel.
 */
function DesktopMonitorFrame({
  screenSlotRef,
  className = '',
}: {
  screenSlotRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = {
    standMetal: `mf-stand-${uid}`,
    standVert: `mf-stand-v-${uid}`,
    footTop: `mf-foot-t-${uid}`,
    footEdge: `mf-foot-e-${uid}`,
    bezelRim: `mf-bezel-${uid}`,
    shadow: `mf-shadow-${uid}`,
    floorShadow: `mf-floor-${uid}`,
  };

  return (
    <div className={`relative w-full aspect-[1280/860] select-none ${className}`}>
      <svg
        viewBox="0 0 1280 860"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={ids.standMetal} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9DA1A8" />
            <stop offset="16%" stopColor="#DFE2E7" />
            <stop offset="50%" stopColor="#C5C9CF" />
            <stop offset="84%" stopColor="#E4E7EC" />
            <stop offset="100%" stopColor="#969AA1" />
          </linearGradient>
          <linearGradient id={ids.standVert} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D0D0D" stopOpacity="0.28" />
            <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0D0D0D" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={ids.footTop} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B8BCC2" />
            <stop offset="50%" stopColor="#ECEEF1" />
            <stop offset="100%" stopColor="#B8BCC2" />
          </linearGradient>
          <linearGradient id={ids.footEdge} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7A7E85" />
            <stop offset="50%" stopColor="#D5D8DE" />
            <stop offset="100%" stopColor="#7A7E85" />
          </linearGradient>
          <linearGradient id={ids.bezelRim} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5C5F66" />
            <stop offset="40%" stopColor="#2E3035" />
            <stop offset="100%" stopColor="#141517" />
          </linearGradient>
          <filter id={ids.shadow} x="-15%" y="-10%" width="130%" height="135%">
            <feDropShadow dx="0" dy="24" stdDeviation="22" floodColor="#0D0D0D" floodOpacity="0.20" />
          </filter>
          <filter id={ids.floorShadow} x="-25%" y="-40%" width="150%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <ellipse
          cx="640"
          cy="822"
          rx="196"
          ry="13"
          fill="#0D0D0D"
          opacity="0.16"
          filter={`url(#${ids.floorShadow})`}
        />

        <g>
          <rect x="524" y="688" width="232" height="122" rx="4" fill={`url(#${ids.standMetal})`} />
          <rect x="524" y="688" width="232" height="122" rx="4" fill={`url(#${ids.standVert})`} />
          <circle cx="640" cy="726" r="19" fill="#FFFFFF" stroke="#B6BAC0" strokeWidth="2" />
          <path d="M510 806 L770 806 L786 816 L494 816 Z" fill={`url(#${ids.footTop})`} />
          <rect x="494" y="815" width="292" height="7" rx="3" fill={`url(#${ids.footEdge})`} />
        </g>

        <g filter={`url(#${ids.shadow})`}>
          <rect x="112" y="48" width="1056" height="656" rx="24" fill={`url(#${ids.bezelRim})`} />
          <rect x="116" y="52" width="1048" height="648" rx="21" fill="#0A0A0B" />
          <circle cx="640" cy="64" r="3.6" fill="#1D2025" />
          <circle cx="640" cy="64" r="1.4" fill="#3B4250" />
        </g>
      </svg>

      {/* Dark screen cutout whose exact viewport rect drives the spiral canvas clip at p = 0 */}
      <div
        ref={screenSlotRef}
        className="absolute bg-[#141414] overflow-hidden"
        style={{
          left: '10.234%',
          top: '8.488%',
          width: '79.531%',
          height: '70.395%',
          borderRadius: '10px',
        }}
      />
    </div>
  );
}

export function PlatformHeroIris({
  lang,
  isRtl,
}: PlatformHeroIrisProps) {
  const prefersReduced = Boolean(useReducedMotion());

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const heroLayerRef = useRef<HTMLDivElement | null>(null);
  const screenSlotRef = useRef<HTMLDivElement | null>(null);
  const featuresLayerRef = useRef<HTMLDivElement | null>(null);
  const drawApiRef = useRef<((state: SpiralFrameState) => void) | null>(null);

  useEffect(() => {
    if (prefersReduced) return;
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let smoothedP = -1;
    let ambientAngle = 0;
    let lastTs = performance.now();
    let active = true;
    let cachedScreenRect = { x: 760, y: 180, w: 480, h: 286, r: 10 };

    const measureScreenRect = () => {
      const slot = screenSlotRef.current;
      if (!slot) return;
      const rect = slot.getBoundingClientRect();
      if (rect.width > 20 && rect.height > 20) {
        // Compute relative to sticky viewport container (top = 0 when pinned)
        const runwayRect = runway.getBoundingClientRect();
        const stickyOffsetY = runwayRect.top > 0 ? runwayRect.top : 0;
        cachedScreenRect = {
          x: rect.left,
          y: rect.top - stickyOffsetY,
          w: rect.width,
          h: rect.height,
          r: 10,
        };
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        active = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '150px 0px 150px 0px' }
    );
    io.observe(runway);

    const measureProgress = () => {
      const rect = runway.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / span);
    };

    const apply = (p: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 1024) return;

      // Fluid, zero-lag timeline on snappy 240vh runway:
      // 0.00 -> 0.30 : Dark spiral expands smoothly from monitor screen -> 100% viewport
      // 0.30 -> 0.48 : Vortex rotates inward & bright white pinhole dot appears dead center
      // 0.48 -> 0.88 : White pinhole opens smoothly like a camera lens -> Features Breakdown
      // 0.88 -> 1.00 : Clean hold on crisp 1:1 Features & Breakdown
      const expandP = easeInOutCubic(p / 0.30);
      const pinholeIn = easeInOutCubic((p - 0.34) / 0.14);
      const irisOpenP = easeInOutCubic((p - 0.48) / 0.38);

      // Gentle ambient idle drift + responsive scroll spin (counter-rotates smoothly in RTL)
      const dir = isRtl ? -1 : 1;
      const scrollRot = dir * (p * 1.15);
      const vortexZoom =
        p < 0.48
          ? lerp(1.0, 1.18, easeOutCubic(p / 0.48))
          : lerp(1.18, 1.65, irisOpenP);

      // Fade hero split layer out gently once spiral covers the full viewport
      if (heroLayerRef.current) {
        const heroVisible = p < 0.42;
        heroLayerRef.current.style.visibility = heroVisible ? 'visible' : 'hidden';
        const heroOp = 1 - clamp01((p - 0.08) / 0.22);
        heroLayerRef.current.style.opacity = heroOp.toFixed(3);
        heroLayerRef.current.style.pointerEvents = p < 0.08 ? 'auto' : 'none';
      }

      // Show static Features & Breakdown underneath strictly while spiral covers full viewport (invisible swap!)
      if (featuresLayerRef.current) {
        const showFeatures = p >= 0.38;
        featuresLayerRef.current.style.visibility = showFeatures ? 'visible' : 'hidden';
        featuresLayerRef.current.style.pointerEvents = p >= 0.72 ? 'auto' : 'none';
      }

      // Cut clean circular opening straight through the single canvas (destination-out!)
      const maxHoleR = Math.hypot(vw, vh) * 0.56;
      const holeRadiusPx = irisOpenP <= 0.001 ? 0 : lerp(4, maxHoleR, irisOpenP);

      // Master canvas fades out softly only after circle clears viewport edges
      const canvasOp = 1 - clamp01((p - 0.84) / 0.08);

      if (drawApiRef.current) {
        drawApiRef.current({
          expandP,
          angleRad: ambientAngle + scrollRot,
          zoom: vortexZoom,
          pinholeDotAlpha: pinholeIn,
          holeRadiusPx,
          screenRect: cachedScreenRect,
          opacity: canvasOp,
        });
      }
    };

    measureScreenRect();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (active) {
        // Subtle alive rotation when sitting at the top hero
        ambientAngle += dt * 0.045;
        const target = measureProgress();
        if (smoothedP < 0) {
          smoothedP = target;
        } else {
          const k = 1 - Math.exp(-24 * dt);
          smoothedP += (target - smoothedP) * k;
          if (Math.abs(target - smoothedP) < 0.0004) smoothedP = target;
        }
        // Re-measure screen slot while in initial split so window resizes never misalign
        if (smoothedP < 0.04) {
          measureScreenRect();
        }
        apply(smoothedP);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const onResize = () => {
      measureScreenRect();
      if (smoothedP >= 0) apply(smoothedP);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [isRtl, prefersReduced]);

  const breakdownContent = (
    <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Editorial Anchor */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <h2 className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] whitespace-pre-line text-balance">
            {t(UI_COPY.breakdownTitle, lang)}
          </h2>

          <div className="mt-10 lg:mt-14">
            <div className="font-display font-normal text-[clamp(5rem,11vw,9.5rem)] leading-[0.96] tracking-[-0.03em] text-[#0D0D0D] tabular-nums">
              16
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[13px] font-medium text-[#0D0D0D]/56 tabular-nums">
              <span>{t(UI_COPY.bigStatLabel, lang)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0D0D0D]">{t(UI_COPY.bigStatChip, lang)}</span>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <AtriumButton
                isRtl={isRtl}
                variant="primary"
                size="md"
                href={MANAGEMENT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                icon={<ExternalLink className="w-4 h-4" />}
              >
                {t(UI_COPY.tryApp, lang)}
              </AtriumButton>
            </div>
          </div>
        </div>

        {/* Right Operational Breakdown Ledger */}
        <div className="lg:col-span-6">
          <div className="py-3.5 flex items-center justify-between text-[13px] font-medium text-[#0D0D0D]">
            <span>{t(UI_COPY.ledgerHeaderLeft, lang)}</span>
            <span className="text-[#0D0D0D]/52">{t(UI_COPY.ledgerHeaderRight, lang)}</span>
          </div>

          <div className="space-y-4">
            {BREAKDOWN_GROUPS.map((group) => (
              <div key={group.title.en} className="py-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#0D0D0D]/48 mb-3 tabular-nums">
                  <span>{t(group.title, lang)}</span>
                  <span>{t(group.tag, lang)}</span>
                </div>
                <div className="space-y-2.5">
                  {group.items.map((item) => (
                    <div
                      key={item.label.en}
                      className="flex items-baseline justify-between gap-4 text-[14px]"
                    >
                      <span className="font-medium text-[#0D0D0D]">
                        {t(item.label, lang)}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#0D0D0D]/56 shrink-0 tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Full crisp interactive Atrium Desktop App showcase (sits at natural 1:1 scale, zero scroll lag!)
  const liveDesktopShowcase = (
    <section
      id="platform-app-preview"
      className="bg-[#FFFFFF] py-24 sm:py-32"
    >
      <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
          <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {t(UI_COPY.previewTitle, lang)}
          </ScrollMaskHeading>
        </div>

        <ScrollFloat
          yFrom={30}
          yTo={0}
          scaleFrom={0.965}
          scaleTo={1}
          className="max-w-[1160px] mx-auto"
        >
          <AtriumDesktopMockup lang={lang} interactive />
        </ScrollFloat>
      </div>
    </section>
  );

  // Reduced-motion clean fallback
  if (prefersReduced) {
    return (
      <>
        <section className="bg-[#FFFFFF] pt-28 sm:pt-36 pb-16 sm:pb-24">
          <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6">
                <h1 className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
                  {t(PLATFORM_HERO_COPY.title, lang)}
                </h1>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="primary"
                    size="lg"
                    href={MANAGEMENT_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<ExternalLink className="w-4 h-4" />}
                  >
                    {t(UI_COPY.tryApp, lang)}
                  </AtriumButton>
                </div>
              </div>
              <div className="lg:col-span-6">
                <AtriumDesktopMockup lang={lang} interactive />
              </div>
            </div>
          </div>
        </section>

        <section id="platform-breakdown" className="bg-[#FFFFFF] py-24 sm:py-32">
          {breakdownContent}
        </section>
      </>
    );
  }

  return (
    <>
      {/* ─── MOBILE / TABLET (< lg): Crisp Stacked Hero + Breakdown + Interactive App ─── */}
      <div className="lg:hidden">
        <section className="bg-[#FFFFFF] pt-28 pb-14 px-6 sm:px-10">
          <MaskedText
            key={`platform-h1-m-${lang}`}
            as="h1"
            immediate
            isRtl={isRtl}
            text={t(PLATFORM_HERO_COPY.title, lang)}
            highlight={t(PLATFORM_HERO_COPY.highlight, lang)}
            highlightClassName="text-[#0D0D0D]/52"
            className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance"
          />
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="primary"
              size="lg"
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ExternalLink className="w-4 h-4" />}
            >
              {t(UI_COPY.tryApp, lang)}
            </AtriumButton>
          </div>
          <div className="mt-10">
            <AtriumDesktopMockup lang={lang} />
          </div>
        </section>

        <section id="platform-breakdown-mobile" className="bg-[#FFFFFF] py-20">
          {breakdownContent}
        </section>
      </div>

      {/* ─── DESKTOP (lg+): Single-Canvas 240vh Scroll Stage (locked 60-120fps) ─── */}
      <div
        ref={runwayRef}
        className="hidden lg:block relative h-[240vh] bg-[#FFFFFF]"
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#FFFFFF]">
          {/* Layer 1 (z-10): Unified White Hero Split + SVG Monitor Shell */}
          <div
            ref={heroLayerRef}
            className="absolute inset-0 z-10 bg-[#FFFFFF] flex items-center"
          >
            <div className="w-full max-w-[1600px] mx-auto px-10 xl:px-14 pt-16">
              <div className="grid grid-cols-12 gap-10 xl:gap-14 items-center">
                <div className="col-span-6 flex flex-col justify-center">
                  <div className="max-w-[600px]">
                    <MaskedText
                      key={`platform-h1-${lang}`}
                      as="h1"
                      immediate
                      isRtl={isRtl}
                      text={t(PLATFORM_HERO_COPY.title, lang)}
                      highlight={t(PLATFORM_HERO_COPY.highlight, lang)}
                      highlightClassName="text-[#0D0D0D]/42"
                      className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance"
                    />

                    <MaskedBlock immediate delay={0.14}>
                      <div className="mt-10 flex flex-wrap items-center gap-5">
                        <AtriumButton
                          isRtl={isRtl}
                          variant="primary"
                          size="lg"
                          href={MANAGEMENT_APP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          icon={<ExternalLink className="w-4 h-4" />}
                        >
                          {t(UI_COPY.tryApp, lang)}
                        </AtriumButton>
                      </div>
                    </MaskedBlock>
                  </div>
                </div>

                <div className="col-span-6">
                  <DesktopMonitorFrame screenSlotRef={screenSlotRef} />
                </div>
              </div>
            </div>
          </div>

          {/* Layer 2 (z-20): Static 1:1 Features & Breakdown (revealed cleanly through canvas pinhole) */}
          <div
            ref={featuresLayerRef}
            id="platform-breakdown"
            className="absolute inset-0 z-20 bg-[#FFFFFF] flex items-center justify-center pt-16"
            style={{ visibility: 'hidden', pointerEvents: 'none' }}
          >
            {breakdownContent}
          </div>

          {/* Layer 3 (z-30): Single Offscreen-Cached <canvas> Spiral & Pinhole Lens Opening */}
          <AtriumSpiralCanvas
            lang={lang}
            drawApiRef={drawApiRef}
            className="absolute inset-0 z-30"
          />
        </div>
      </div>

      {/* Crisp 1:1 Interactive Atrium Desktop App Showcase (zero scroll-zoom lag!) */}
      <div className="hidden lg:block">{liveDesktopShowcase}</div>
    </>
  );
}
