import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import {
  easeOutCubic,
  HOME_SCROLL_SPRING,
  ScrollFloat,
  ScrollMaskHeading,
} from './PlatformScrollMotion';
import type { Language, LocalizedText } from '../types';

type HealthStateId = 'watch' | 'healthy' | 'critical';
type CheckTone = 'ok' | 'warn' | 'bad';

interface HealthCheckRow {
  id: string;
  title: LocalizedText;
  detail: LocalizedText;
  statusLabel: LocalizedText;
  rule: LocalizedText;
  tone: CheckTone;
}

interface HealthSnapshot {
  id: HealthStateId;
  tab: LocalizedText;
  topStatus: LocalizedText;
  topContext: LocalizedText;
  score: string;
  headline: LocalizedText;
  summary: LocalizedText;
  actionLabel: LocalizedText;
  tone: CheckTone;
  kpis: {
    activeValue: string;
    activeLabel: LocalizedText;
    riskValue: string;
    riskLabel: LocalizedText;
    pendingValue: string;
    pendingLabel: LocalizedText;
  };
  checks: HealthCheckRow[];
}

const TONE_DOT: Record<CheckTone, { core: string; halo: string; text: string }> = {
  ok: {
    core: '#15803D',
    halo: 'rgba(21, 128, 61, 0.14)',
    text: '#166534',
  },
  warn: {
    core: '#D97706',
    halo: 'rgba(217, 119, 6, 0.16)',
    text: '#B45309',
  },
  bad: {
    core: '#B91C1C',
    halo: 'rgba(185, 28, 28, 0.14)',
    text: '#991B1B',
  },
};

const HEALTH_SNAPSHOTS: HealthSnapshot[] = [
  {
    id: 'watch',
    tab: { fr: 'À surveiller', ar: 'للمتابعة', en: 'Watch' },
    topStatus: { fr: 'Attention', ar: 'تنبيه', en: 'Attention' },
    topContext: { fr: 'Renouvellements', ar: 'التجديدات', en: 'Renewals' },
    score: '2/5',
    headline: { fr: 'À surveiller', ar: 'يحتاج متابعة', en: 'Needs attention' },
    summary: {
      fr: '2 abonnements arrivent à échéance sous 5 jours.',
      ar: 'اشتراكَان يقتربان من الانتهاء خلال 5 أيام.',
      en: '2 subscriptions expire within the next 5 days.',
    },
    actionLabel: { fr: 'Voir les adhérents', ar: 'عرض المشتركين', en: 'Review members' },
    tone: 'warn',
    kpis: {
      activeValue: '46/48',
      activeLabel: { fr: 'Actifs', ar: 'نشطون', en: 'Active' },
      riskValue: '2',
      riskLabel: { fr: 'À risque', ar: 'معرّضون للخطر', en: 'At risk' },
      pendingValue: '2',
      pendingLabel: { fr: 'En attente', ar: 'قيد الانتظار', en: 'Pending' },
    },
    checks: [
      {
        id: 'sync',
        title: {
          fr: 'Application & synchronisation',
          ar: 'التطبيق والمزامنة',
          en: 'App & sync',
        },
        detail: {
          fr: 'Synchronisation locale en cours sur Hydra',
          ar: 'مزامنة محلية جارية في فرع حيدرة',
          en: 'Local sync running at Hydra branch',
        },
        statusLabel: { fr: 'Attention', ar: 'تنبيه', en: 'Attention' },
        rule: {
          fr: 'Seuil · Latence locale ↔ cloud < 30 s',
          ar: 'المعيار · زمن المزامنة أقل من 30 ثانية',
          en: 'Threshold · Local-to-cloud sync < 30 s',
        },
        tone: 'warn',
      },
      {
        id: 'renewals',
        title: {
          fr: 'Abonnements & renouvellements',
          ar: 'الاشتراكات والتجديدات',
          en: 'Subscriptions & renewals',
        },
        detail: {
          fr: '0 expiré · 2 échéances proches',
          ar: '0 منتهٍ · اشتراكان قريبان من الانتهاء',
          en: '0 expired · 2 expiring soon',
        },
        statusLabel: { fr: 'Attention', ar: 'تنبيه', en: 'Attention' },
        rule: {
          fr: 'Fenêtre préventive · Alerte 5 jours avant fin de cycle',
          ar: 'نافذة استباقية · تنبيه قبل 5 أيام من انتهاء الدورة',
          en: 'Preventive window · Flagged 5 days before renewal',
        },
        tone: 'warn',
      },
      {
        id: 'leads',
        title: {
          fr: 'Demandes & prospects',
          ar: 'الطلبات والعملاء المحتملون',
          en: 'Inquiries & leads',
        },
        detail: {
          fr: '2 demandes en attente de réponse',
          ar: 'طلبان بانتظار الرد والمتابعة',
          en: '2 inquiries awaiting follow-up',
        },
        statusLabel: { fr: 'Attention', ar: 'تنبيه', en: 'Attention' },
        rule: {
          fr: 'Délai cible · Première réponse sous 2 heures',
          ar: 'المدة المستهدفة · أول رد خلال ساعتين',
          en: 'Response target · First reply under 2 hours',
        },
        tone: 'warn',
      },
      {
        id: 'access',
        title: {
          fr: 'Contrôle d’accès',
          ar: 'التحكم في الصلاحيات',
          en: 'Access control',
        },
        detail: {
          fr: '12 badges et codes PIN conformes',
          ar: '12 بطاقة ورمز PIN مطابق للصلاحيات',
          en: '12 badges and PIN roles verified',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Conformité · Droits actifs alignés sur l’échéance',
          ar: 'المطابقة · صلاحيات الدخول مرتبطة بحالة الاشتراك',
          en: 'Compliance · Active access tied to valid status',
        },
        tone: 'ok',
      },
      {
        id: 'cash',
        title: {
          fr: 'Trésorerie & caisse',
          ar: 'الخزينة وإغلاق الصندوق',
          en: 'Cash reconciliation',
        },
        detail: {
          fr: 'Écart 0 DZD · 196 500 DZD validés',
          ar: 'فارق 0 دج · 196 500 دج مؤكدة',
          en: '0 DZD variance · 196,500 DZD settled',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Règle comptable · Écart toléré 0 DZD à la clôture',
          ar: 'قاعدة محاسبية · فارق مسموح 0 دج عند الإغلاق',
          en: 'Accounting rule · Zero variance at daily close',
        },
        tone: 'ok',
      },
    ],
  },
  {
    id: 'healthy',
    tab: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
    topStatus: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
    topContext: { fr: '3 agences', ar: '3 فروع', en: '3 branches' },
    score: '5/5',
    headline: { fr: 'Tout est au vert', ar: 'الأداء مستقر بالكامل', en: 'Operating smoothly' },
    summary: {
      fr: 'Aucun écart de caisse ni renouvellement en retard aujourd’hui.',
      ar: 'لا توجد فروقات مالية أو تجديدات متأخرة اليوم.',
      en: 'Zero cash variance and no overdue renewals today.',
    },
    actionLabel: { fr: 'Ouvrir le journal', ar: 'فتح السجل اليومي', en: 'Open daily ledger' },
    tone: 'ok',
    kpis: {
      activeValue: '48/48',
      activeLabel: { fr: 'Actifs', ar: 'نشطون', en: 'Active' },
      riskValue: '0',
      riskLabel: { fr: 'À risque', ar: 'معرّضون للخطر', en: 'At risk' },
      pendingValue: '0',
      pendingLabel: { fr: 'En attente', ar: 'قيد الانتظار', en: 'Pending' },
    },
    checks: [
      {
        id: 'sync',
        title: {
          fr: 'Application & synchronisation',
          ar: 'التطبيق والمزامنة',
          en: 'App & sync',
        },
        detail: {
          fr: '3/3 agences synchronisées en temps réel',
          ar: '3/3 فروع متزامنة لحظياً',
          en: '3/3 branches synced in real time',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Seuil · Latence locale ↔ cloud < 30 s',
          ar: 'المعيار · زمن المزامنة أقل من 30 ثانية',
          en: 'Threshold · Local-to-cloud sync < 30 s',
        },
        tone: 'ok',
      },
      {
        id: 'renewals',
        title: {
          fr: 'Abonnements & renouvellements',
          ar: 'الاشتراكات والتجديدات',
          en: 'Subscriptions & renewals',
        },
        detail: {
          fr: '48 actifs · aucune échéance sous 5 jours',
          ar: '48 اشتراكاً نشطاً · لا توجد انتهاءات قريبة',
          en: '48 active · none expiring within 5 days',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Fenêtre préventive · Alerte 5 jours avant fin de cycle',
          ar: 'نافذة استباقية · تنبيه قبل 5 أيام من انتهاء الدورة',
          en: 'Preventive window · Flagged 5 days before renewal',
        },
        tone: 'ok',
      },
      {
        id: 'leads',
        title: {
          fr: 'Demandes & prospects',
          ar: 'الطلبات والعملاء المحتملون',
          en: 'Inquiries & leads',
        },
        detail: {
          fr: 'Toutes les demandes traitées sous 40 min',
          ar: 'تمت معالجة كل الطلبات خلال أقل من 40 دقيقة',
          en: 'All inquiries answered under 40 min',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Délai cible · Première réponse sous 2 heures',
          ar: 'المدة المستهدفة · أول رد خلال ساعتين',
          en: 'Response target · First reply under 2 hours',
        },
        tone: 'ok',
      },
      {
        id: 'access',
        title: {
          fr: 'Contrôle d’accès',
          ar: 'التحكم في الصلاحيات',
          en: 'Access control',
        },
        detail: {
          fr: '12 postes et accès équipe conformes',
          ar: '12 منصباً وصلاحية فريق مطابقة',
          en: '12 workstations and roles verified',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Conformité · Droits actifs alignés sur l’échéance',
          ar: 'المطابقة · صلاحيات الدخول مرتبطة بحالة الاشتراك',
          en: 'Compliance · Active access tied to valid status',
        },
        tone: 'ok',
      },
      {
        id: 'cash',
        title: {
          fr: 'Trésorerie & caisse',
          ar: 'الخزينة وإغلاق الصندوق',
          en: 'Cash reconciliation',
        },
        detail: {
          fr: 'Écart 0 DZD · clôtures validées',
          ar: 'فارق 0 دج · جميع الإغلاقات مؤكدة',
          en: '0 DZD variance · all registers closed',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Règle comptable · Écart toléré 0 DZD à la clôture',
          ar: 'قاعدة محاسبية · فارق مسموح 0 دج عند الإغلاق',
          en: 'Accounting rule · Zero variance at daily close',
        },
        tone: 'ok',
      },
    ],
  },
  {
    id: 'critical',
    tab: { fr: 'Critique', ar: 'حرج', en: 'Critical' },
    topStatus: { fr: 'Critique', ar: 'حرج', en: 'Critical' },
    topContext: { fr: 'Action immédiate', ar: 'إجراء فوري', en: 'Action required' },
    score: '1/5',
    headline: { fr: 'Action requise', ar: 'يتطلب تدخلاً فورياً', en: 'Action required' },
    summary: {
      fr: 'Écart de caisse non justifié et 6 abonnements expirés.',
      ar: 'فارق غير مبرر في الصندوق و6 اشتراكات منتهية.',
      en: 'Unreconciled cash variance and 6 expired plans.',
    },
    actionLabel: { fr: 'Traiter les alertes', ar: 'معالجة التنبيهات', en: 'Resolve alerts' },
    tone: 'bad',
    kpis: {
      activeValue: '42/48',
      activeLabel: { fr: 'Actifs', ar: 'نشطون', en: 'Active' },
      riskValue: '6',
      riskLabel: { fr: 'À risque', ar: 'معرّضون للخطر', en: 'At risk' },
      pendingValue: '9',
      pendingLabel: { fr: 'En attente', ar: 'قيد الانتظار', en: 'Pending' },
    },
    checks: [
      {
        id: 'sync',
        title: {
          fr: 'Application & synchronisation',
          ar: 'التطبيق والمزامنة',
          en: 'App & sync',
        },
        detail: {
          fr: '2 postes fonctionnent en file hors-ligne',
          ar: 'منصبان يعملان في الوضع المحلي دون إنترنت',
          en: '2 terminals queued in offline mode',
        },
        statusLabel: { fr: 'Attention', ar: 'تنبيه', en: 'Attention' },
        rule: {
          fr: 'Seuil · Latence locale ↔ cloud < 30 s',
          ar: 'المعيار · زمن المزامنة أقل من 30 ثانية',
          en: 'Threshold · Local-to-cloud sync < 30 s',
        },
        tone: 'warn',
      },
      {
        id: 'renewals',
        title: {
          fr: 'Abonnements & renouvellements',
          ar: 'الاشتراكات والتجديدات',
          en: 'Subscriptions & renewals',
        },
        detail: {
          fr: '6 expirés sans relance enregistrée',
          ar: '6 اشتراكات منتهية دون تواصل مسجّل',
          en: '6 expired with no follow-up logged',
        },
        statusLabel: { fr: 'Critique', ar: 'حرج', en: 'Critical' },
        rule: {
          fr: 'Fenêtre préventive · Alerte 5 jours avant fin de cycle',
          ar: 'نافذة استباقية · تنبيه قبل 5 أيام من انتهاء الدورة',
          en: 'Preventive window · Flagged 5 days before renewal',
        },
        tone: 'bad',
      },
      {
        id: 'leads',
        title: {
          fr: 'Demandes & prospects',
          ar: 'الطلبات والعملاء المحتملون',
          en: 'Inquiries & leads',
        },
        detail: {
          fr: '9 demandes dépassent 24 heures',
          ar: '9 طلبات تجاوزت 24 ساعة دون رد',
          en: '9 inquiries overdue by more than 24 h',
        },
        statusLabel: { fr: 'Critique', ar: 'حرج', en: 'Critical' },
        rule: {
          fr: 'Délai cible · Première réponse sous 2 heures',
          ar: 'المدة المستهدفة · أول رد خلال ساعتين',
          en: 'Response target · First reply under 2 hours',
        },
        tone: 'bad',
      },
      {
        id: 'access',
        title: {
          fr: 'Contrôle d’accès',
          ar: 'التحكم في الصلاحيات',
          en: 'Access control',
        },
        detail: {
          fr: '12 badges et codes PIN conformes',
          ar: '12 بطاقة ورمز PIN مطابق للصلاحيات',
          en: '12 badges and PIN roles verified',
        },
        statusLabel: { fr: 'Sain', ar: 'سليم', en: 'Healthy' },
        rule: {
          fr: 'Conformité · Droits actifs alignés sur l’échéance',
          ar: 'المطابقة · صلاحيات الدخول مرتبطة بحالة الاشتراك',
          en: 'Compliance · Active access tied to valid status',
        },
        tone: 'ok',
      },
      {
        id: 'cash',
        title: {
          fr: 'Trésorerie & caisse',
          ar: 'الخزينة وإغلاق الصندوق',
          en: 'Cash reconciliation',
        },
        detail: {
          fr: 'Écart non justifié · -14 500 DZD',
          ar: 'فارق غير مبرر · -14 500 دج',
          en: 'Unexplained variance · -14,500 DZD',
        },
        statusLabel: { fr: 'Critique', ar: 'حرج', en: 'Critical' },
        rule: {
          fr: 'Règle comptable · Écart toléré 0 DZD à la clôture',
          ar: 'قاعدة محاسبية · فارق مسموح 0 دج عند الإغلاق',
          en: 'Accounting rule · Zero variance at daily close',
        },
        tone: 'bad',
      },
    ],
  },
];

const COPY = {
  title: {
    fr: 'La santé de votre activité, en continu.',
    ar: 'صحة نشاطك، في قراءة مستمرة.',
    en: 'Business health, scored continuously.',
  },
  principles: [
    {
      fr: 'Indicateurs avancés avant la perte de revenu',
      ar: 'مؤشرات استباقية قبل خسارة الإيرادات',
      en: 'Leading indicators before revenue leaks',
    },
    {
      fr: 'Cinq contrôles mesurés en temps réel',
      ar: 'خمسة ضوابط تُقاس لحظياً',
      en: 'Five operational checks scored live',
    },
    {
      fr: 'Chaque alerte mène à l’action directe',
      ar: 'كل تنبيه يقود إلى إجراء مباشر',
      en: 'Every signal opens its direct action',
    },
  ],
  controls: { fr: 'Contrôles', ar: 'الضوابط', en: 'Checks' },
  criteriaTitle: {
    fr: 'Critères de santé',
    ar: 'معايير الصحة التشغيلية',
    en: 'Health criteria',
  },
  stateTabsLabel: {
    fr: 'États de santé simulés',
    ar: 'حالات صحة النشاط',
    en: 'Business health states',
  },
};

interface BusinessHealthSectionProps {
  lang: Language;
}

export function BusinessHealthSection({ lang }: BusinessHealthSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [stateId, setStateId] = useState<HealthStateId>('watch');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: rawCardProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const cardProgress = useSpring(rawCardProgress, HOME_SCROLL_SPRING);
  const cardY = useTransform(cardProgress, [0.02, 0.44, 0.92], [22, 0, -4], {
    ease: easeOutCubic,
  });
  // Additional offset applied on a wrapper around the desktop floating popover so it glides slightly faster (net 46 -> 0 -> -14)
  const popoverParallaxY = useTransform(
    cardProgress,
    [0.02, 0.48, 0.92],
    [24, 0, -10],
    { ease: easeOutCubic }
  );

  const snapshot = useMemo(
    () => HEALTH_SNAPSHOTS.find((s) => s.id === stateId) ?? HEALTH_SNAPSHOTS[0],
    [stateId]
  );

  const statusTone = TONE_DOT[snapshot.tone];

  // Close floating popover on Escape or outside click
  useEffect(() => {
    if (!controlsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setControlsOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setControlsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [controlsOpen]);

  const handleToggleState = (next: HealthStateId) => {
    setStateId(next);
    setExpandedRowId(null);
  };

  const renderChecksList = () => (
    <>
      <div className="px-4 pt-3.5 pb-2.5 border-b border-[#0D0D0D]/8 flex items-center justify-between gap-3 text-[12.5px]">
        <span className="font-medium text-[#0D0D0D]/62">
          {COPY.criteriaTitle[lang]}
        </span>
        <span className="font-mono-tabular font-medium text-[#0D0D0D]/48 tabular-nums">
          {snapshot.score}
        </span>
      </div>

      <ul className="p-2 space-y-0.5">
        {snapshot.checks.map((row) => {
          const rowTone = TONE_DOT[row.tone];
          const isExpanded = expandedRowId === row.id;
          return (
            <li key={row.id}>
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpandedRowId((curr) => (curr === row.id ? null : row.id))
                }
                className={`w-full px-3 py-2.5 rounded-[10px] flex items-center justify-between gap-3 text-start cursor-pointer group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/20 ${
                  isExpanded
                    ? 'bg-[#0D0D0D]/[0.045]'
                    : 'hover:bg-[#0D0D0D]/[0.03]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full shrink-0 mt-[6px]"
                    style={{ backgroundColor: rowTone.core }}
                  />
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#0D0D0D] leading-snug">
                      {row.title[lang]}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#0D0D0D]/54 leading-snug">
                      {row.detail[lang]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <span
                    className="text-[12px] font-medium"
                    style={{ color: rowTone.text }}
                  >
                    {row.statusLabel[lang]}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#0D0D0D]/34 group-hover:text-[#0D0D0D] transition-colors rtl:-scale-x-100" />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    key={`${row.id}-rule`}
                    initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0.01 : 0.16, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <p className="px-3 ps-[30px] pb-2.5 pt-0.5 text-[11.5px] font-medium text-[#0D0D0D]/52 tabular-nums">
                      {row.rule[lang]}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
      {/* Left: Studio-edited interactive Atrium Health Monitor with floating popover */}
      <div className="lg:col-span-7 order-2 lg:order-1">
        {/* Quiet state selector aligned cleanly above specimen */}
        <div className="mb-6 border-b border-[#0D0D0D]/10">
          <LayoutGroup id="health-state-tabs">
            <div
              role="tablist"
              aria-label={COPY.stateTabsLabel[lang]}
              className="flex items-center gap-7 overflow-x-auto no-scrollbar"
            >
              {HEALTH_SNAPSHOTS.map((item) => {
                const active = item.id === stateId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleToggleState(item.id)}
                    className={`relative pb-3 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/30 rounded-sm ${
                      active
                        ? 'text-[#0D0D0D]'
                        : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                    }`}
                  >
                    {item.tab[lang]}
                    {active && (
                      <motion.span
                        layoutId="health-state-underline"
                        transition={
                          prefersReduced
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 38 }
                        }
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#0D0D0D]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Card wrapper with reserved breathing room for the floating popover */}
        <div ref={cardRef} className="relative pb-2 sm:pb-[156px]">
          <motion.div
            style={prefersReduced ? undefined : { y: cardY }}
            className="relative will-change-transform rounded-[20px] bg-[#FFFFFF] border border-[#0D0D0D]/10 shadow-[0_18px_46px_-28px_rgba(13,13,13,0.16)] p-6 sm:p-8"
          >
            {/* Top status row + anchored floating Controls popover */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-[13.5px] min-w-0">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0"
                  style={{ backgroundColor: statusTone.halo }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: statusTone.core }}
                  />
                </span>
                <span className="font-semibold text-[#0D0D0D] whitespace-nowrap">
                  {snapshot.topStatus[lang]}
                </span>
                <span aria-hidden="true" className="text-[#0D0D0D]/26 hidden sm:inline">·</span>
                <span className="text-[#0D0D0D]/56 truncate hidden sm:inline">
                  {snapshot.topContext[lang]}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center gap-1 ms-1"
                >
                  {snapshot.checks.map((c) => (
                    <span
                      key={c.id}
                      className="w-3 h-[3px] rounded-full transition-colors duration-300"
                      style={{ backgroundColor: TONE_DOT[c.tone].core }}
                    />
                  ))}
                </span>
                <span className="font-mono-tabular font-medium text-[#0D0D0D]/52 tabular-nums whitespace-nowrap">
                  {snapshot.score}
                </span>
              </div>

              {/* Relative trigger anchor for floating popover */}
              <div className="relative z-30 shrink-0">
                <button
                  type="button"
                  aria-expanded={controlsOpen}
                  aria-haspopup="true"
                  onClick={() => setControlsOpen((open) => !open)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/30 ${
                    controlsOpen
                      ? 'border-[#0D0D0D]/18 bg-[#0D0D0D]/[0.04] text-[#0D0D0D]'
                      : 'border-[#0D0D0D]/12 bg-[#FFFFFF] text-[#0D0D0D] hover:bg-[#0D0D0D]/[0.03]'
                  }`}
                >
                  <span>{COPY.controls[lang]}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#0D0D0D]/62 transition-transform duration-200 ${
                      controlsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Desktop floating popover anchored beneath Contrôles with layered scroll parallax wrapper */}
                <motion.div
                  style={prefersReduced ? undefined : { y: popoverParallaxY }}
                  className="hidden sm:block absolute top-[calc(100%+12px)] end-0 w-[356px] xl:w-[374px] pointer-events-none will-change-transform"
                >
                  <AnimatePresence initial={false}>
                    {controlsOpen && (
                      <motion.div
                        key="health-popover-desktop"
                        role="region"
                        aria-label={COPY.criteriaTitle[lang]}
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: -8, scale: 0.96 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          prefersReduced
                            ? { opacity: 0 }
                            : { opacity: 0, y: -6, scale: 0.97 }
                        }
                        transition={{
                          duration: prefersReduced ? 0.01 : 0.22,
                          ease: EDITORIAL_EASE,
                        }}
                        style={{ transformOrigin: lang === 'ar' ? 'top left' : 'top right' }}
                        className="pointer-events-auto rounded-[18px] bg-[#FFFFFF]/96 backdrop-blur-xl ring-1 ring-[#0D0D0D]/8 shadow-[0_32px_80px_-20px_rgba(13,13,13,0.22),0_6px_20px_-6px_rgba(13,13,13,0.08)]"
                      >
                        {renderChecksList()}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>

            {/* Primary status headline & action (left half stays crisp and legible beside popover) */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={snapshot.id}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
                className="mt-8"
              >
                <div className={controlsOpen ? 'sm:max-w-[49%]' : ''}>
                  <div className="font-display font-medium text-[clamp(1.75rem,2.6vw,2.15rem)] leading-[1.06] tracking-[-0.032em] text-[#0D0D0D]">
                    {snapshot.headline[lang]}
                  </div>
                  <p className="mt-2.5 text-[14px] text-[#0D0D0D]/60 leading-relaxed">
                    {snapshot.summary[lang]}
                  </p>

                  <button
                    type="button"
                    onClick={() => setControlsOpen(true)}
                    className="mt-5 inline-flex items-center rounded-full border border-[#0D0D0D]/12 px-5 py-2.5 text-[13px] font-semibold text-[#0D0D0D] hover:bg-[#0D0D0D]/[0.03] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {snapshot.actionLabel[lang]}
                  </button>
                </div>

                {/* 3-column operational KPI strip stays unobstructed beside floating popover */}
                <div
                  className={`mt-8 pt-6 border-t border-[#0D0D0D]/8 grid grid-cols-3 gap-5 ${
                    controlsOpen ? 'sm:max-w-[49%]' : 'max-w-full'
                  }`}
                >
                  <div>
                    <div className="font-display font-medium text-[1.5rem] sm:text-[1.75rem] leading-none tracking-[-0.035em] text-[#0D0D0D] tabular-nums">
                      {snapshot.kpis.activeValue}
                    </div>
                    <div className="mt-2 text-[12.5px] font-medium text-[#0D0D0D]/54">
                      {snapshot.kpis.activeLabel[lang]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setControlsOpen(true);
                      setExpandedRowId('renewals');
                    }}
                    className="text-start group cursor-pointer focus-visible:outline-none"
                  >
                    <div className="font-display font-medium text-[1.5rem] sm:text-[1.75rem] leading-none tracking-[-0.035em] text-[#0D0D0D] tabular-nums">
                      {snapshot.kpis.riskValue}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#0D0D0D]/54 group-hover:text-[#0D0D0D] transition-colors whitespace-nowrap">
                      <span>{snapshot.kpis.riskLabel[lang]}</span>
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setControlsOpen(true);
                      setExpandedRowId('leads');
                    }}
                    className="text-start group cursor-pointer focus-visible:outline-none"
                  >
                    <div className="font-display font-medium text-[1.5rem] sm:text-[1.75rem] leading-none tracking-[-0.035em] text-[#0D0D0D] tabular-nums">
                      {snapshot.kpis.pendingValue}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#0D0D0D]/54 group-hover:text-[#0D0D0D] transition-colors whitespace-nowrap">
                      <span>{snapshot.kpis.pendingLabel[lang]}</span>
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    </div>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Mobile clean elevated floating sheet right underneath card (prevents clipping on narrow viewports) */}
          <AnimatePresence initial={false}>
            {controlsOpen && (
              <motion.div
                key="health-popover-mobile"
                role="region"
                aria-label={COPY.criteriaTitle[lang]}
                initial={prefersReduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
                className="sm:hidden mt-3 rounded-[18px] bg-[#FFFFFF] ring-1 ring-[#0D0D0D]/8 shadow-[0_24px_60px_-20px_rgba(13,13,13,0.18)]"
              >
                {renderChecksList()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Pure Home-page display headline + 3 quiet operational principles */}
      <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col justify-center lg:pt-12">
        <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
          {COPY.title[lang]}
        </ScrollMaskHeading>

        <ScrollFloat yFrom={18} yTo={0}>
          <ul className="mt-10 border-t border-[#0D0D0D]/10 divide-y divide-[#0D0D0D]/10 max-w-[42ch]">
            {COPY.principles.map((item) => (
              <li
                key={item.en}
                className="py-3.5 text-[15px] font-medium text-[#0D0D0D]/72"
              >
                {item[lang]}
              </li>
            ))}
          </ul>
        </ScrollFloat>
      </div>
    </div>
  );
}
