import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CreditCard,
  FileText,
  Globe,
  Layers,
  Lock,
  Package,
  QrCode,
  Receipt,
  RefreshCw,
  ShoppingBag,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AnimatedCheckDraw, ClipRevealMedia, EDITORIAL_EASE } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';
import { Language, LocalizedText } from '../types';
import type { StructureToolPillar } from '../data/managementAppData';

/* ───────────────────────────────────────────────────────────────────────────
 * 1. METHOD PAGE — Phase Artifact Specimen Cards (4 tactile flat previews)
 * ─────────────────────────────────────────────────────────────────────────── */

interface PhaseArtifactCardProps {
  phaseId: string;
  lang: Language;
  isRtl: boolean;
}

export function PhaseArtifactCard({ phaseId, lang, isRtl }: PhaseArtifactCardProps) {
  const prefersReduced = useReducedMotion();
  const [planChoice, setPlanChoice] = useState<0 | 1 | 2>(1);

  if (phaseId === 'phase-01') {
    const rows = [
      {
        label:
          lang === 'fr' ? 'Rappels WhatsApp' : lang === 'ar' ? 'ردود واتساب' : 'WhatsApp callbacks',
        level: lang === 'fr' ? 'Priorité 1' : lang === 'ar' ? 'أولوية 1' : 'Priority 1',
        width: '86%',
        bar: 'bg-[#0D0D0D]',
      },
      {
        label:
          lang === 'fr' ? 'Écarts de stock' : lang === 'ar' ? 'فروقات المخزون' : 'Stock gaps',
        level: lang === 'fr' ? 'Priorité 2' : lang === 'ar' ? 'أولوية 2' : 'Priority 2',
        width: '64%',
        bar: 'bg-[#0D0D0D]/58',
      },
      {
        label:
          lang === 'fr' ? 'Devis non suivis' : lang === 'ar' ? 'عروض مفتوحة' : 'Open quotes',
        level: lang === 'fr' ? 'Priorité 3' : lang === 'ar' ? 'أولوية 3' : 'Priority 3',
        width: '46%',
        bar: 'bg-[#0D0D0D]/30',
      },
    ];
    return (
      <div className="rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/10 text-[#0D0D0D] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#0D0D0D]/10">
          <span className="font-display text-sm font-medium">
            {lang === 'fr'
              ? 'Dossier de diagnostic'
              : lang === 'ar'
                ? 'ملف التشخيص المكتوب'
                : 'Written Diagnostic'}
          </span>
          <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/56">
            {lang === 'fr' ? '30 / 90 j' : lang === 'ar' ? '30 / 90 ي' : '30 / 90 d'}
          </span>
        </div>
        <div className="mt-4 space-y-3.5">
          {rows.map((r, i) => (
            <div key={r.label}>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-[#0D0D0D]/80">{r.label}</span>
                <span className="font-mono-tabular text-[11px] text-[#0D0D0D]/56">{r.level}</span>
              </div>
              <div className="h-2 rounded-full bg-[#0D0D0D]/[0.07] overflow-hidden">
                <motion.div
                  initial={prefersReduced ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.65,
                    delay: i * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  style={{ width: r.width, transformOrigin: isRtl ? 'right' : 'left' }}
                  className={`h-full rounded-full ${r.bar}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phaseId === 'phase-02') {
    const options = [
      {
        key: 'A',
        label: lang === 'fr' ? 'Essentiel' : lang === 'ar' ? 'أساسي' : 'Focused',
        weeks: lang === 'fr' ? '6 sem.' : lang === 'ar' ? '6 أسابيع' : '6 wks',
        note:
          lang === 'fr'
            ? 'Règles commerciales + suivi devis.'
            : lang === 'ar'
              ? 'قواعد المبيعات ومتابعة العروض.'
              : 'Sales rules + quote follow-up.',
      },
      {
        key: 'B',
        label: lang === 'fr' ? 'Complet' : lang === 'ar' ? 'شامل' : 'Full',
        weeks: lang === 'fr' ? '10 sem.' : lang === 'ar' ? '10 أسابيع' : '10 wks',
        note:
          lang === 'fr'
            ? 'Procédures, application Atrium et formation.'
            : lang === 'ar'
              ? 'إجراءات مكتوبة، تطبيق أتريوم وتدريب.'
              : 'Rules, Atrium app, and team coaching.',
      },
      {
        key: 'C',
        label: lang === 'fr' ? 'Multi-sites' : lang === 'ar' ? 'عدة فروع' : 'Multi-site',
        weeks: lang === 'fr' ? '14 sem.' : lang === 'ar' ? '14 أسبوعاً' : '14 wks',
        note:
          lang === 'fr'
            ? 'Déploiement unifié sur toutes vos agences.'
            : lang === 'ar'
              ? 'تثبيت موحّد عبر جميع فروعك.'
              : 'Unified rollout across every branch.',
      },
    ];
    const current = options[planChoice];
    return (
      <div className="rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/10 text-[#0D0D0D] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#0D0D0D]/10">
          <span className="font-display text-sm font-medium">
            {lang === 'fr' ? 'Comparer les options' : lang === 'ar' ? 'قارن الخيارات' : 'Compare options'}
          </span>
          <LayoutGroup id={`artifact-plan-${lang}`}>
            <div className="flex items-center gap-5 border-b border-[#0D0D0D]/10">
              {options.map((opt, idx) => {
                const active = planChoice === idx;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPlanChoice(idx as 0 | 1 | 2)}
                    className={`relative pb-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                    }`}
                  >
                    {opt.key}
                    {active && (
                      <motion.span
                        layoutId="artifact-plan-underline"
                        transition={
                          prefersReduced
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 38 }
                        }
                        className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#0D0D0D]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
        <div className="mt-4 min-h-[76px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.key}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: EDITORIAL_EASE }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-lg font-medium tracking-[-0.02em] text-[#0D0D0D]">
                  {lang === 'fr'
                    ? `Option ${current.key} · ${current.label}`
                    : lang === 'ar'
                      ? `الخيار ${current.key} · ${current.label}`
                      : `Option ${current.key} · ${current.label}`}
                </span>
                <span className="font-mono-tabular text-xs font-medium text-[#0D0D0D]/62 tabular-nums">
                  {current.weeks}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-[13px] text-[#0D0D0D]/62 leading-relaxed">
                {current.note}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  if (phaseId === 'phase-03') {
    const steps =
      lang === 'fr'
        ? ['Catalogue & tarifs chargés', 'Règles d’appel & devis actives', 'Équipe entraînée par poste']
        : lang === 'ar'
          ? ['إدخال المنتجات والأسعار', 'تفعيل قواعد الرد والعروض', 'تدريب كل موظف في منصبه']
          : ['Catalog & pricing loaded', 'Call & quote rules active', 'Staff coached per seat'];
    return (
      <div className="rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/10 text-[#0D0D0D] p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#0D0D0D]/10">
          <span className="font-display text-sm font-medium">
            {lang === 'fr' ? 'Rythme hebdomadaire' : lang === 'ar' ? 'الإيقاع الأسبوعي' : 'Weekly rollout log'}
          </span>
          <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/56">
            {lang === 'fr' ? 'Sur site' : lang === 'ar' ? 'ميداني' : 'On site'}
          </span>
        </div>
        <ul className="mt-4 space-y-2.5">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#0D0D0D]/80">
              <span className="w-5 h-5 rounded-full bg-[#1C1C1C] text-[#FFFFFF] flex items-center justify-center shrink-0">
                <AnimatedCheckDraw className="w-3 h-3" delay={0.08 + i * 0.1} />
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="rounded-[16px] bg-[#141414] text-[#FFFFFF] p-5 sm:p-6">
      <div className="flex items-center gap-3 pb-3.5 border-b border-white/12">
        <span className="w-9 h-9 rounded-[10px] bg-[#FFFFFF] text-[#0D0D0D] flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4" />
        </span>
        <div>
          <div className="font-display text-sm font-medium text-[#FFFFFF]">
            {lang === 'fr' ? 'Manuel d’exploitation' : lang === 'ar' ? 'دليل التشغيل الكامل' : 'Operating Manual'}
          </div>
          <div className="text-[11px] text-white/58">
            {lang === 'fr' ? '100 % à votre nom' : lang === 'ar' ? 'باسمك 100%' : '100% in your name'}
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-[12px] bg-white/[0.07] p-3">
          <div className="text-white/58 text-[11px]">
            {lang === 'fr' ? 'Avant' : lang === 'ar' ? 'قبل' : 'Before'}
          </div>
          <div className="mt-1 font-display font-medium text-[#FFFFFF]">
            {lang === 'fr' ? 'Tout par téléphone' : lang === 'ar' ? 'كل شيء بالهاتف' : 'Owner bottleneck'}
          </div>
        </div>
        <div className="rounded-[12px] bg-[#FFFFFF] text-[#0D0D0D] p-3">
          <div className="text-[#0D0D0D]/56 text-[11px] font-medium">
            {lang === 'fr' ? 'Après' : lang === 'ar' ? 'بعد' : 'After'}
          </div>
          <div className="mt-1 font-display font-medium">
            {lang === 'fr' ? 'Règles & autonomie' : lang === 'ar' ? 'نظام واستقلالية' : 'Documented & free'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 2. SERVICES PAGE — Diagnostic Report Hero Artifact
 * ─────────────────────────────────────────────────────────────────────────── */

export function DiagnosticReportPreview({ lang }: { lang: Language }) {
  const items =
    lang === 'fr'
      ? [
          { idx: '01', label: 'Ventes & rappels' },
          { idx: '02', label: 'Stock & caisse' },
          { idx: '03', label: 'Plan 30 / 90 jours' },
        ]
      : lang === 'ar'
        ? [
            { idx: '01', label: 'المبيعات والرد السريع' },
            { idx: '02', label: 'المخزون والصندوق' },
            { idx: '03', label: 'خطة 30 / 90 يوماً' },
          ]
        : [
            { idx: '01', label: 'Sales & callbacks' },
            { idx: '02', label: 'Stock & register' },
            { idx: '03', label: '30 / 90-day plan' },
          ];

  return (
    <div className="rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/10 text-[#0D0D0D] p-5 sm:p-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/hero:-translate-y-1">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#0D0D0D]/10">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#0D0D0D]" />
          <span className="font-display text-sm font-medium">
            {lang === 'fr' ? 'Rapport écrit remis' : lang === 'ar' ? 'التقرير المكتوب' : 'Written report'}
          </span>
        </div>
        <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/56 tabular-nums">
          {lang === 'fr' ? '8–10 j' : lang === 'ar' ? '8–10 أيام' : '8–10 d'}
        </span>
      </div>
      <div className="mt-3.5 divide-y divide-[#0D0D0D]/8">
        {items.map((item) => (
          <div key={item.idx} className="py-2 flex items-center justify-between gap-3 text-xs sm:text-[13px]">
            <span className="font-medium text-[#0D0D0D]/80">{item.label}</span>
            <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/46 tabular-nums">
              {item.idx}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 3. PLATFORM PAGE — Layered Hero Workspace Canvas
 * ─────────────────────────────────────────────────────────────────────────── */

export function PlatformHeroCanvas({
  imageSrc,
  imageAlt,
}: {
  imageSrc: string;
  imageAlt: string;
  lang?: Language;
}) {
  return (
    <ClipRevealMedia
      immediate
      delay={0.14}
      className="group/pcanvas aspect-[4/3] lg:aspect-auto lg:h-full min-h-[340px] lg:min-h-[460px] rounded-[16px] bg-[#0D0D0D]/[0.03]"
    >
      <ResilientImage
        src={imageSrc}
        alt={imageAlt}
        priority
        className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/pcanvas:scale-[1.04]"
        fallbackTitle="Atrium App"
      />
    </ClipRevealMedia>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 4. PLATFORM PAGE — 11-Pillar Interactive UI Preview Stage
 * ─────────────────────────────────────────────────────────────────────────── */

export function BackbonePreviewStage({
  pillarId,
  title,
  desc,
  lang,
}: {
  pillarId: string;
  title: string;
  desc: string;
  lang: Language;
}) {
  const prefersReduced = useReducedMotion();

  const renderVisual = () => {
    switch (pillarId) {
      case 'multibranch':
        return (
          <div className="grid grid-cols-3 gap-3">
            {[
              { name: lang === 'fr' ? 'Alger Centre' : lang === 'ar' ? 'الجزائر الوسطى' : 'Algiers HQ', tag: '13 vues' },
              { name: lang === 'fr' ? 'Agence Oran' : lang === 'ar' ? 'فرع وهران' : 'Oran Branch', tag: 'Séparé' },
              { name: lang === 'fr' ? 'Dépôt Blida' : lang === 'ar' ? 'مخزن البليدة' : 'Blida Depot', tag: 'Sync' },
            ].map((b, i) => (
              <div
                key={b.name}
                className={`rounded-[14px] p-4 ${
                  i === 0
                    ? 'bg-[#141414] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#0D0D0D]'
                }`}
              >
                <Building2 className={`w-4 h-4 ${i === 0 ? 'text-white' : 'text-[#0D0D0D]/72'}`} />
                <div className="mt-3 font-display text-xs sm:text-sm font-medium leading-snug">
                  {b.name}
                </div>
                <div className={`mt-1 font-mono-tabular text-[11px] ${i === 0 ? 'text-white/58' : 'text-[#0D0D0D]/56'}`}>
                  {b.tag}
                </div>
              </div>
            ))}
          </div>
        );

      case 'website':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#0D0D0D]/10">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0D0D0D]">
                <Globe className="w-4 h-4 text-[#0D0D0D]/72" />
                <span>{lang === 'fr' ? 'Studio site web · 21 blocs' : lang === 'ar' ? 'موقعك · 21 قسماً' : 'Web studio · 21 blocks'}</span>
              </div>
              <span className="font-mono-tabular text-[11px] text-[#0D0D0D]/56 font-medium">
                {lang === 'fr' ? 'Maps + Suivi' : lang === 'ar' ? 'خرائط وتتبع' : 'Maps + Tracking'}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-7 h-16 rounded-[10px] bg-[#0D0D0D]" />
              <div className="col-span-5 h-16 rounded-[10px] bg-[#0D0D0D]/[0.06]" />
              <div className="col-span-4 h-10 rounded-[10px] bg-[#0D0D0D]/[0.04]" />
              <div className="col-span-4 h-10 rounded-[10px] bg-[#0D0D0D]/12" />
              <div className="col-span-4 h-10 rounded-[10px] bg-[#0D0D0D]/22" />
            </div>
          </div>
        );

      case 'cards':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
            <div className="rounded-[14px] bg-[#141414] text-[#FFFFFF] p-5 flex flex-col justify-between min-h-[132px]">
              <div className="flex items-center justify-between">
                <CreditCard className="w-4 h-4 text-white/78" />
                <span className="font-mono-tabular text-[10px] text-white/58">CR80 · NFC</span>
              </div>
              <div className="flex items-end justify-between gap-2 mt-6">
                <div>
                  <div className="font-display text-sm font-medium">
                    {lang === 'fr' ? 'Pass client' : lang === 'ar' ? 'بطاقة عميل' : 'Member pass'}
                  </div>
                  <div className="text-[11px] text-white/58">
                    {lang === 'fr' ? '80 modèles prêts' : lang === 'ar' ? '80 قالباً جاهزاً' : '80 ready templates'}
                  </div>
                </div>
                <QrCode className="w-8 h-8 text-[#FFFFFF] shrink-0" />
              </div>
            </div>
            <div className="rounded-[14px] bg-[#FFFFFF] text-[#0D0D0D] p-5 flex flex-col justify-between">
              <div className="font-display text-sm font-medium">
                {lang === 'fr' ? 'Formats d’impression' : lang === 'ar' ? 'مقاسات الطباعة' : 'Print formats'}
              </div>
              <div className="space-y-1.5 font-mono-tabular text-xs text-[#0D0D0D]/62">
                <div>80 mm · {lang === 'fr' ? 'Ticket thermique' : lang === 'ar' ? 'تذكرة حرارية' : 'Receipt'}</div>
                <div>100×150 mm · AWB</div>
                <div>{lang === 'fr' ? 'Codes-barres & badges' : lang === 'ar' ? 'باركود وشارات' : 'Barcodes & badges'}</div>
              </div>
            </div>
          </div>
        );

      case 'crm':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 divide-y divide-[#0D0D0D]/8">
            {[
              { label: lang === 'fr' ? 'Message reçu' : lang === 'ar' ? 'رسالة مستلمة' : 'Message received', meta: 'WhatsApp' },
              { label: lang === 'fr' ? 'Rappel équipe' : lang === 'ar' ? 'تذكير الفريق' : 'Team callback', meta: '≤ 15 min' },
              { label: lang === 'fr' ? 'Relance échéance' : lang === 'ar' ? 'تذكير دفع' : 'Due reminder', meta: 'Auto' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <span className="font-display text-sm font-medium text-[#0D0D0D]">{row.label}</span>
                <span className="font-mono-tabular text-xs font-medium text-[#0D0D0D]/56 tabular-nums">
                  {row.meta}
                </span>
              </div>
            ))}
          </div>
        );

      case 'invoicing':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#0D0D0D]/10">
              <span className="inline-flex items-center gap-2 font-display text-sm font-medium">
                <Receipt className="w-4 h-4 text-[#0D0D0D]" />
                <span>FAC-2026-014</span>
              </span>
              <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/56">DGI · NIF</span>
            </div>
            <div className="space-y-1.5 text-xs text-[#0D0D0D]/62">
              <div className="flex justify-between">
                <span>{lang === 'fr' ? 'Devis → Bon → Facture' : lang === 'ar' ? 'عرض → وصل → فاتورة' : 'Quote → DN → Invoice'}</span>
                <span className="font-mono-tabular font-medium text-[#0D0D0D]">
                  {lang === 'fr' ? '1 clic' : lang === 'ar' ? 'نقرة' : '1 click'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'fr' ? 'Numérotation & clôture' : lang === 'ar' ? 'الترقيم والإغلاق' : 'Series & period close'}</span>
                <span className="font-mono-tabular font-medium text-[#0D0D0D]">
                  {lang === 'fr' ? 'Vérifié' : lang === 'ar' ? 'مضبوط' : 'Locked'}
                </span>
              </div>
            </div>
          </div>
        );

      case 'accounting':
        return (
          <div className="grid grid-cols-2 gap-3">
            {[
              { k: lang === 'fr' ? 'Journal SCF' : lang === 'ar' ? 'دفتر SCF' : 'SCF ledger', v: lang === 'fr' ? 'Auto' : lang === 'ar' ? 'تلقائي' : 'Auto' },
              { k: lang === 'fr' ? 'Grand livre' : lang === 'ar' ? 'دفتر الأستاذ' : 'General ledger', v: lang === 'fr' ? 'Direct' : lang === 'ar' ? 'فوري' : 'Live' },
              { k: lang === 'fr' ? 'Rapprochement' : lang === 'ar' ? 'التسوية البنكية' : 'Reconciliation', v: lang === 'fr' ? 'Vérifié' : lang === 'ar' ? 'مضبوط' : 'Matched' },
              { k: lang === 'fr' ? 'Aide G50' : lang === 'ar' ? 'مساعد G50' : 'G50 summary', v: lang === 'fr' ? 'Mensuel' : lang === 'ar' ? 'شهري' : 'Monthly' },
            ].map((cell) => (
              <div key={cell.k} className="rounded-[14px] bg-[#FFFFFF] p-4">
                <div className="text-[11px] text-[#0D0D0D]/56 font-medium">{cell.k}</div>
                <div className="mt-1 font-display text-lg font-medium text-[#0D0D0D]">{cell.v}</div>
              </div>
            ))}
          </div>
        );

      case 'wms':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 space-y-3.5">
            {[
              { name: lang === 'fr' ? 'Dépôt A · Lot prioritaire' : lang === 'ar' ? 'المخزن أ · دفعة أولى' : 'Depot A · FEFO batch', pct: '82%', color: 'bg-[#0D0D0D]' },
              { name: lang === 'fr' ? 'Dépôt B · Réassort' : lang === 'ar' ? 'المخزن ب · تزويد' : 'Depot B · Reorder', pct: '44%', color: 'bg-[#0D0D0D]/32' },
              { name: lang === 'fr' ? 'Comptoir · Disponible' : lang === 'ar' ? 'الواجهة · متوفر' : 'Counter · Ready', pct: '68%', color: 'bg-[#0D0D0D]/62' },
            ].map((row) => (
              <div key={row.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0D0D0D]/80">
                    <Package className="w-3.5 h-3.5 text-[#0D0D0D]/56" />
                    {row.name}
                  </span>
                  <span className="font-mono-tabular font-medium text-[#0D0D0D] tabular-nums">{row.pct}</span>
                </div>
                <div className="h-2 rounded-full bg-[#0D0D0D]/[0.07] overflow-hidden">
                  <div style={{ width: row.pct }} className={`h-full rounded-full ${row.color}`} />
                </div>
              </div>
            ))}
          </div>
        );

      case 'hr_payroll':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#0D0D0D]/10">
              <span className="inline-flex items-center gap-2 font-display text-sm font-medium">
                <Users className="w-4 h-4 text-[#0D0D0D]" />
                <span>{lang === 'fr' ? 'Paie algérienne' : lang === 'ar' ? 'الرواتب الجزائرية' : 'Algeria payroll'}</span>
              </span>
              <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/56">FR · AR · EN</span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              {['IRG 2022', 'CNAS', lang === 'fr' ? 'Avances' : lang === 'ar' ? 'تسبيقات' : 'Advances'].map((tag) => (
                <div key={tag} className="rounded-[10px] bg-[#F5F3EF] py-2.5 font-mono-tabular text-xs font-medium text-[#0D0D0D]">
                  {tag}
                </div>
              ))}
            </div>
          </div>
        );

      case 'bi':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-2 font-display text-sm font-medium">
                <BarChart3 className="w-4 h-4 text-[#0D0D0D]" />
                <span>{lang === 'fr' ? '19 graphiques décisionnels' : lang === 'ar' ? '19 مخططاً واضحاً' : '19 decision charts'}</span>
              </span>
            </div>
            <div className="h-24 flex items-end gap-2.5">
              {[36, 54, 48, 72, 66, 88, 94].map((h, i) => (
                <motion.div
                  key={i}
                  initial={prefersReduced ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.45, delay: i * 0.04, ease: EDITORIAL_EASE }}
                  style={{ height: `${h}%`, transformOrigin: 'bottom' }}
                  className={`flex-1 rounded-t-[6px] ${
                    i === 6 ? 'bg-[#0D0D0D]' : i >= 4 ? 'bg-[#0D0D0D]/56' : 'bg-[#0D0D0D]/18'
                  }`}
                />
              ))}
            </div>
          </div>
        );

      case 'tasks_loyalty':
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 space-y-2.5">
            {(lang === 'fr'
              ? ['Ouverture caisse vérifiée', 'Points fidélité crédités', 'Code parrainage actif']
              : lang === 'ar'
                ? ['فحص فتح الصندوق', 'إضافة نقاط الوفاء', 'تفعيل رمز الإحالة']
                : ['Opening register check', 'Loyalty points added', 'Referral voucher active']
            ).map((line) => (
              <div key={line} className="flex items-center gap-2.5 text-sm font-medium text-[#0D0D0D]">
                <Check className="w-4 h-4 text-[#0D0D0D] shrink-0" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        );

      case 'boutique':
      default:
        return (
          <div className="rounded-[14px] bg-[#FFFFFF] p-5 flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <ShoppingBag className="w-5 h-5 text-[#0D0D0D]" />
              <div className="font-display text-base font-medium text-[#0D0D0D]">
                {lang === 'fr' ? 'Encaissement comptoir' : lang === 'ar' ? 'نقطة بيع سريعة' : 'Fast counter POS'}
              </div>
              <div className="text-xs text-[#0D0D0D]/62">
                {lang === 'fr' ? 'Stock mis à jour instantanément.' : lang === 'ar' ? 'المخزون يتحدّث فوراً.' : 'Inventory updates immediately.'}
              </div>
            </div>
            <div className="rounded-[10px] bg-[#1C1C1C] px-4 py-3 text-center shrink-0">
              <Layers className="w-4 h-4 text-[#FFFFFF] mx-auto" />
              <div className="mt-1 font-mono-tabular text-[11px] font-medium text-[#FFFFFF]">POS</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="rounded-[18px] bg-[#F5F3EF] p-6 sm:p-8 lg:p-10 h-full flex flex-col justify-between gap-7">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pillarId}
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
          className="space-y-6"
        >
          <div>
            <h3 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.03em] leading-tight text-[#0D0D0D]">
              {title}
            </h3>
            <p className="mt-3 text-[15px] font-medium text-[#0D0D0D]/64 leading-relaxed max-w-xl">{desc}</p>
          </div>

          {renderVisual()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 5. PLATFORM PAGE — Structure-to-Tool Specimen (Avant → Avec Atrium)
 * ─────────────────────────────────────────────────────────────────────────── */

const SPECIMEN_COPY: {
  beforeLabel: LocalizedText;
  afterLabel: LocalizedText;
} = {
  beforeLabel: {
    fr: 'Sans cadre actif',
    ar: 'دون نظام فعلي',
    en: 'Without active structure',
  },
  afterLabel: {
    fr: 'Appliqué dans Atrium',
    ar: 'مطبَّق داخل أتريوم',
    en: 'Enforced in Atrium',
  },
};

export function StructureToolSpecimenPanel({
  pillar,
  lang,
}: {
  pillar: StructureToolPillar;
  lang: Language;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pillar.id}
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start"
      >
        <div className="lg:col-span-6">
          <h3 className="font-display text-2xl sm:text-[32px] font-medium tracking-[-0.032em] leading-[1.06] rtl:leading-[1.24] text-[#0D0D0D] text-balance max-w-xl">
            {pillar.title[lang]}
          </h3>
          <p className="mt-4 text-[15px] sm:text-[16px] text-[#0D0D0D]/62 leading-relaxed max-w-lg">
            {pillar.desc[lang]}
          </p>

          <ul className="mt-7 space-y-2.5">
            {pillar.points[lang].map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-[14.5px] font-medium text-[#0D0D0D]"
              >
                <Check className="w-4 h-4 text-[#0D0D0D] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 lg:pt-1">
          <div>
            <div className="text-xs font-medium text-[#0D0D0D]/44">
              {SPECIMEN_COPY.beforeLabel[lang]}
            </div>
            <ul className="mt-3 space-y-2.5">
              {pillar.before.map((item) => (
                <li
                  key={item.en}
                  className="flex items-start gap-2.5 text-[14.5px] text-[#0D0D0D]/54 leading-snug"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-px w-2.5 bg-[#0D0D0D]/30 shrink-0"
                  />
                  <span>{item[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 pt-7 border-t border-[#0D0D0D]/10">
            <div className="text-xs font-semibold text-[#0D0D0D]">
              {SPECIMEN_COPY.afterLabel[lang]}
            </div>
            <ul className="mt-3 space-y-2.5">
              {pillar.after.map((item) => (
                <li
                  key={item.en}
                  className="flex items-start gap-2.5 text-[15px] font-medium text-[#0D0D0D] leading-snug"
                >
                  <Check className="w-4 h-4 text-[#0D0D0D] shrink-0 mt-0.5" />
                  <span>{item[lang]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 6. PLATFORM PAGE — Offline Continuity & PIN Role Micro-Lab
 * ─────────────────────────────────────────────────────────────────────────── */

export function OfflineContinuityLab({ lang }: { lang: Language }) {
  const [offline, setOffline] = useState(false);
  const [queued, setQueued] = useState(0);

  const toggle = () => {
    if (!offline) {
      setOffline(true);
      setQueued(2);
    } else {
      setOffline(false);
      setQueued(0);
    }
  };

  return (
    <div className="text-[#0D0D0D] py-2 flex flex-col justify-between gap-6">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`w-10 h-10 rounded-[12px] flex items-center justify-center transition-colors ${
              offline ? 'bg-[#F5F3EF] text-[#0D0D0D]' : 'bg-[#1C1C1C] text-[#FFFFFF]'
            }`}
          >
            {offline ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
          </span>
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C1C1C] text-[#FFFFFF] text-xs font-medium cursor-pointer hover:bg-[#0D0D0D] transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {offline
                ? lang === 'fr' ? 'Reconnecter' : lang === 'ar' ? 'إعادة الاتصال' : 'Reconnect'
                : lang === 'fr' ? 'Simuler coupure' : lang === 'ar' ? 'تجربة الانقطاع' : 'Simulate drop'}
            </span>
          </button>
        </div>

        <h3 className="mt-5 font-display text-xl font-medium tracking-[-0.024em] text-[#0D0D0D]">
          {lang === 'fr'
            ? 'Fonctionne même hors-ligne'
            : lang === 'ar'
              ? 'العمل يستمر دون إنترنت'
              : 'Keeps working offline'}
        </h3>
        <p className="mt-2 text-sm text-[#0D0D0D]/62 leading-relaxed">
          {offline
            ? lang === 'fr'
              ? `${queued} ventes en file locale — prêtes à se synchroniser dès le retour réseau.`
              : lang === 'ar'
                ? `${queued} عمليات محفوظة محلياً — تتزامن تلقائياً عند عودة الشبكة.`
                : `${queued} sales queued locally — ready to sync the moment network returns.`
            : lang === 'fr'
              ? 'Vos ventes restent enregistrées sur l’appareil et se synchronisent automatiquement.'
              : lang === 'ar'
                ? 'تُحفظ عملياتك على الجهاز وتتزامن تلقائياً فور عودة الاتصال.'
                : 'Sales queue safely on your device and sync automatically when online.'}
        </p>
      </div>

      <div className="pt-4 border-t border-[#0D0D0D]/10 flex items-center justify-between text-xs font-mono-tabular">
        <span className="text-[#0D0D0D]/56">
          {offline
            ? lang === 'fr' ? 'Mode local actif' : lang === 'ar' ? 'وضع محلي' : 'Local queue'
            : lang === 'fr' ? 'Synchronisé' : lang === 'ar' ? 'متزامن' : 'Synced'}
        </span>
        <span className="font-medium text-[#0D0D0D] tabular-nums">
          {offline
            ? lang === 'fr'
              ? `${queued} en file locale`
              : lang === 'ar'
                ? `${queued} محلياً`
                : `${queued} queued locally`
            : lang === 'fr'
              ? '0 en attente'
              : lang === 'ar'
                ? '0 قيد الانتظار'
                : '0 pending'}
        </span>
      </div>
    </div>
  );
}

export function PinRolePreview({ lang }: { lang: Language }) {
  const prefersReduced = useReducedMotion();
  const [role, setRole] = useState<'owner' | 'cashier' | 'stock'>('owner');

  const roles: Array<{ id: 'owner' | 'cashier' | 'stock'; label: string; scope: string[] }> = [
    {
      id: 'owner',
      label: lang === 'fr' ? 'Dirigeant' : lang === 'ar' ? 'المالك' : 'Owner',
      scope:
        lang === 'fr'
          ? ['Toutes agences', 'Marges & paie', 'Double vérif. 2FA']
          : lang === 'ar'
            ? ['كل الفروع', 'الهوامش والرواتب', 'حماية 2FA']
            : ['All branches', 'Margins & payroll', 'Owner 2FA'],
    },
    {
      id: 'cashier',
      label: lang === 'fr' ? 'Caisse' : lang === 'ar' ? 'الصندوق' : 'Cashier',
      scope:
        lang === 'fr'
          ? ['Ventes du jour', 'Encaissement rapide', 'Zéro accès marges']
          : lang === 'ar'
            ? ['مبيعات اليوم', 'تحصيل سريع', 'دون رؤية الهوامش']
            : ['Daily sales', 'Fast checkout', 'No margin access'],
    },
    {
      id: 'stock',
      label: lang === 'fr' ? 'Stock' : lang === 'ar' ? 'المخزون' : 'Stock',
      scope:
        lang === 'fr'
          ? ['Entrées & sorties', 'Transferts dépôts', 'Zéro accès caisse']
          : lang === 'ar'
            ? ['الدخول والخروج', 'تحويل بين المخازن', 'دون رؤية الصندوق']
            : ['In & out counts', 'Depot transfers', 'No cash access'],
    },
  ];
  const current = roles.find((r) => r.id === role) || roles[0];

  return (
    <div className="text-[#0D0D0D] py-2 flex flex-col justify-between gap-6">
      <div>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="w-10 h-10 rounded-[12px] bg-[#1C1C1C] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </span>
          <LayoutGroup id={`pin-role-${lang}`}>
            <div className="flex items-center gap-5 border-b border-[#0D0D0D]/10">
              {roles.map((r) => {
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`relative pb-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                    }`}
                  >
                    {r.label}
                    {active && (
                      <motion.span
                        layoutId="pin-role-underline"
                        transition={
                          prefersReduced
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 38 }
                        }
                        className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#0D0D0D]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <h3 className="mt-5 font-display text-xl font-medium tracking-[-0.024em] text-[#0D0D0D]">
          {lang === 'fr'
            ? '144 rôles prêts · Code PIN'
            : lang === 'ar'
              ? '144 دوراً جاهزاً · رمز PIN'
              : '144 ready roles · PIN switch'}
        </h3>
      </div>

      <div className="pt-4 border-t border-[#0D0D0D]/10 min-h-[58px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: EDITORIAL_EASE }}
            className="flex flex-wrap gap-x-4 gap-y-2 text-xs sm:text-[13px] font-medium text-[#0D0D0D]/72"
          >
            {current.scope.map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#0D0D0D]" />
                <span>{s}</span>
              </span>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
