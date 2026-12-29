import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Home,
  Maximize2,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  UserCheck,
  Users,
  UsersRound,
} from 'lucide-react';
import type { Language } from '../types';

export type ActivityFilter = 'all' | 'memberships' | 'signups' | 'sales';

interface AtriumDesktopMockupProps {
  lang: Language;
  /** Controls opacity of studio monitor bezel, stand & glass reflection (1 = full monitor, 0 = pure app screen) */
  frameOpacity?: number;
  /** Direct DOM ref to fade hardware SVG bezel during scroll without React re-renders */
  frameSvgRef?: React.RefObject<SVGSVGElement | null>;
  /** Direct DOM ref to fade glass glare during scroll without React re-renders */
  glareRef?: React.RefObject<HTMLDivElement | null>;
  /** Subtle live interactive mode when sitting in the hero split */
  interactive?: boolean;
  /** Optional ref attached to the exact inner screen rectangle for zoom-origin measurement */
  screenRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

const VIRTUAL_W = 1140;
const VIRTUAL_H = 678;

const COPY = {
  search: { fr: 'Rechercher…', ar: 'ابحث…', en: 'Search…' },
  owner: { fr: 'Karim', ar: 'كريم', en: 'Karim' },
  greeting: { fr: 'Bonsoir, Karim', ar: 'مساء الخير، كريم', en: 'Good evening, Karim' },
  analytics: { fr: 'Analytique', ar: 'التحليلات', en: 'Analytics' },
  quickActions: { fr: 'Actions rapides', ar: 'إجراءات سريعة', en: 'Quick actions' },
  planTitle: { fr: 'ATRIUM MULTI-SITES', ar: 'أتريوم متعدد الفروع', en: 'ATRIUM MULTI-SITE' },
  planSub: { fr: 'ACTIF · 3/3 agences · Hydra', ar: 'نشط · 3/3 فروع · حيدرة', en: 'ACTIVE · 3/3 branches · Hydra' },
  clubName: { fr: 'Atlas Club', ar: 'نادي أطلس', en: 'Atlas Club' },
  hq: { fr: 'Siège Hydra', ar: 'مقر حيدرة', en: 'Hydra HQ' },
  groups: {
    main: { fr: 'Principal', ar: 'الرئيسية', en: 'Main' },
    club: { fr: 'Club', ar: 'النادي', en: 'Club' },
    manage: { fr: 'Gestion', ar: 'التسيير', en: 'Manage' },
  },
  nav: {
    home: { fr: 'Accueil', ar: 'الرئيسية', en: 'Home' },
    analytics: { fr: 'Analytique', ar: 'التحليلات', en: 'Analytics' },
    kiosk: { fr: 'Borne', ar: 'البوابة', en: 'Check-in' },
    members: { fr: 'Adhérents', ar: 'المنخرطون', en: 'Members' },
    sessions: { fr: 'Séances', ar: 'الحصص', en: 'Sessions' },
    shop: { fr: 'Boutique', ar: 'المتجر', en: 'Shop' },
    team: { fr: 'Équipe', ar: 'الفريق', en: 'Team' },
    history: { fr: 'Historique', ar: 'السجل', en: 'History' },
    tasks: { fr: 'Tâches', ar: 'المهام', en: 'Tasks' },
    website: { fr: 'Site Web', ar: 'الموقع', en: 'Website' },
  },
  statusBadge: { fr: '5/5 · 100%', ar: '5/5 · 100%', en: '5/5 · 100%' },
  settings: { fr: 'Paramètres', ar: 'الإعدادات', en: 'Settings' },
  stepKicker: { fr: 'En direct · Aujourd’hui', ar: 'مباشر · اليوم', en: 'Live · Today' },
  stepTitle: { fr: 'Planning des Cours', ar: 'جدول الحصص', en: 'Class Schedule' },
  stepSub: {
    fr: '6 cours collectifs · 94/110 places réservées',
    ar: '6 حصص جماعية · 94/110 مقعد محجوز',
    en: '6 group classes · 94/110 spots booked',
  },
  capacityLabel: { fr: 'Taux d’occupation', ar: 'نسبة الحضور', en: 'Occupancy' },
  manageBtn: { fr: 'Ouvrir le planning', ar: 'فتح الجدول', en: 'Open schedule' },
  prev: { fr: 'Préc.', ar: 'السابق', en: 'Prev' },
  next: { fr: 'Suiv.', ar: 'التالي', en: 'Next' },
  spacesTitle: { fr: 'Espaces du Club', ar: 'فضاءات النادي', en: 'Club Spaces' },
  liveTitle: { fr: 'Historique du Jour en Direct', ar: 'سجل اليوم المباشر', en: 'Live Daily Activity' },
  tabs: {
    all: { fr: 'Tout', ar: 'الكل', en: 'All' },
    memberships: { fr: 'Adhésions', ar: 'الاشتراكات', en: 'Memberships' },
    signups: { fr: 'Inscriptions', ar: 'التسجيلات', en: 'Sign-ups' },
    sales: { fr: 'Ventes', ar: 'المبيعات', en: 'Sales' },
  },
};

const SPACES = [
  {
    id: 'sessions',
    label: { fr: 'Planning & Séances', ar: 'الجدول والحصص', en: 'Schedule & Classes' },
    meta: { fr: '12 séances', ar: '12 حصة', en: '12 sessions' },
  },
  {
    id: 'members',
    label: { fr: 'Adhérents & Abonnements', ar: 'المنخرطون والاشتراكات', en: 'Members & Plans' },
    meta: { fr: '486 actifs · +18', ar: '486 نشط · +18', en: '486 active · +18' },
  },
  {
    id: 'prospects',
    label: { fr: 'Inscriptions & Prospects', ar: 'التسجيلات والمهتمون', en: 'Sign-ups & Leads' },
    meta: { fr: '14 en attente', ar: '14 قيد المتابعة', en: '14 pending' },
  },
  {
    id: 'shop',
    label: { fr: 'Boutique & Produits', ar: 'المتجر والمنتجات', en: 'Shop & Products' },
    meta: { fr: '42 ventes · 128 500 DZD', ar: '42 بيعة · 128 500 دج', en: '42 sales · 128,500 DZD' },
  },
  {
    id: 'history',
    label: { fr: 'Historique & Passages', ar: 'السجل والدخول', en: 'History & Check-ins' },
    meta: { fr: '183 passages', ar: '183 عملية دخول', en: '183 check-ins' },
  },
];

interface ActivityRow {
  id: string;
  initials: string;
  kind: Exclude<ActivityFilter, 'all'>;
  name: Record<Language, string>;
  detail: Record<Language, string>;
  status: Record<Language, string>;
  statusTone: 'green' | 'amber' | 'neutral';
  amount: string;
  method: Record<Language, string>;
  time: string;
  branch: Record<Language, string>;
}

const ACTIVITY_ROWS: ActivityRow[] = [
  {
    id: 'r1',
    initials: 'PL',
    kind: 'sales',
    name: { fr: 'Passage libre', ar: 'دخول حر', en: 'Drop-in pass' },
    detail: {
      fr: 'Encaissement · 3 art. · Boutique & Accès',
      ar: 'تحصيل · 3 مواد · المتجر والدخول',
      en: 'Checkout · 3 items · Shop & Access',
    },
    status: { fr: 'Encaissé', ar: 'مدفوع', en: 'Paid' },
    statusTone: 'green',
    amount: '90 000 DZD',
    method: { fr: 'CIB / Edahabia', ar: 'بطاقة ذهبية', en: 'CIB / Card' },
    time: '19:42',
    branch: { fr: 'Hydra', ar: 'حيدرة', en: 'Hydra' },
  },
  {
    id: 'r2',
    initials: 'AB',
    kind: 'memberships',
    name: { fr: 'Amira Benali', ar: 'أميرة بن علي', en: 'Amira Benali' },
    detail: {
      fr: 'Adhésion · 3 mois · Renouvellement auto',
      ar: 'اشتراك · 3 أشهر · تجديد تلقائي',
      en: 'Membership · 3 months · Renewal',
    },
    status: { fr: 'Actif', ar: 'نشط', en: 'Active' },
    statusTone: 'green',
    amount: '24 000 DZD',
    method: { fr: 'Cash', ar: 'نقداً', en: 'Cash' },
    time: '18:15',
    branch: { fr: 'Cheraga', ar: 'الشراقة', en: 'Cheraga' },
  },
  {
    id: 'r3',
    initials: 'YM',
    kind: 'signups',
    name: { fr: 'Yacine Mansouri', ar: 'ياسين منصوري', en: 'Yacine Mansouri' },
    detail: {
      fr: 'Inscription · Pack Annuel · Badge QR créé',
      ar: 'تسجيل · باقة سنوية · بطاقة QR جاهزة',
      en: 'Sign-up · Annual Pass · QR badge ready',
    },
    status: { fr: 'En attente', ar: 'قيد التأكيد', en: 'Pending' },
    statusTone: 'amber',
    amount: '68 000 DZD',
    method: { fr: 'Virement', ar: 'تحويل بنكي', en: 'Bank transfer' },
    time: '17:04',
    branch: { fr: 'Bab Ezzouar', ar: 'باب الزوار', en: 'Bab Ezzouar' },
  },
  {
    id: 'r4',
    initials: 'SK',
    kind: 'sales',
    name: { fr: 'Sami Khelifi', ar: 'سامي خليفي', en: 'Sami Khelifi' },
    detail: {
      fr: 'Boutique · 2 art. · Nutrition & Accessoire',
      ar: 'المتجر · منتجان · تغذية وإكسسوارات',
      en: 'Shop · 2 items · Nutrition & Gear',
    },
    status: { fr: 'Encaissé', ar: 'مدفوع', en: 'Paid' },
    statusTone: 'green',
    amount: '14 500 DZD',
    method: { fr: 'Cash', ar: 'نقداً', en: 'Cash' },
    time: '16:28',
    branch: { fr: 'Hydra', ar: 'حيدرة', en: 'Hydra' },
  },
];

const SCHEDULE_STEPS = [
  {
    title: { fr: 'Planning des Cours', ar: 'جدول الحصص', en: 'Class Schedule' },
    sub: {
      fr: '6 cours collectifs · 94/110 places réservées',
      ar: '6 حصص جماعية · 94/110 مقعد محجوز',
      en: '6 group classes · 94/110 spots booked',
    },
    pct: 85,
  },
  {
    title: { fr: 'Recettes du Jour', ar: 'مداخيل اليوم', en: 'Today’s Revenue' },
    sub: {
      fr: '196 500 DZD encaissés · +14% vs semaine passée',
      ar: '196 500 دج محصّلة · +14% مقارنة بالأسبوع الماضي',
      en: '196,500 DZD collected · +14% vs last week',
    },
    pct: 78,
  },
  {
    title: { fr: 'Suivi Multi-Agences', ar: 'متابعة الفروع', en: 'Multi-Branch Sync' },
    sub: {
      fr: 'Hydra, Cheraga & Bab Ezzouar synchronisés',
      ar: 'حيدرة، الشراقة وباب الزوار متزامنة بالكامل',
      en: 'Hydra, Cheraga & Bab Ezzouar synced',
    },
    pct: 100,
  },
];

export function AtriumAppScreenContent({
  lang,
  interactive = false,
}: {
  lang: Language;
  interactive?: boolean;
}) {
  const isRtl = lang === 'ar';
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [stepIdx, setStepIdx] = useState(0);

  const filteredRows = useMemo(() => {
    if (filter === 'all') return ACTIVITY_ROWS;
    return ACTIVITY_ROWS.filter((r) => r.kind === filter);
  }, [filter]);

  const currentStep = SCHEDULE_STEPS[stepIdx];
  const CollapseIcon = isRtl ? ChevronRight : ChevronLeft;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="w-[1140px] h-[678px] bg-[#F5F3EF] text-[#0D0D0D] flex p-[10px] gap-[12px] select-none overflow-hidden font-sans"
    >
      {/* Left Floating Black Sidebar — faithful to Atrium WebApp */}
      <aside className="relative w-[224px] shrink-0 bg-[#0A0A0A] text-[#FFFFFF] rounded-[20px] flex flex-col px-3.5 py-4 justify-between">
        {/* Collapse indicator pill on sidebar border */}
        <span
          aria-hidden="true"
          className="absolute top-[22px] -end-[11px] w-[22px] h-[22px] rounded-full bg-[#1C1C1C] border border-white/15 flex items-center justify-center text-white/80 z-10"
        >
          <CollapseIcon className="w-3 h-3" />
        </span>

        <div className="space-y-4">
          {/* Brand Lockup */}
          <div className="flex items-center gap-2.5 px-1.5 pt-0.5 pb-1">
            <img
              src="/brand/mark-on-black.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="font-brand-wordmark text-[21px] font-extrabold tracking-[-0.03em] leading-none">
              atrium
            </span>
          </div>

          {/* Nav Group: Main */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2.5 pb-1 text-[11px] text-white/48 font-medium">
              <span>{COPY.groups.main[lang]}</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </div>
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-[11px] bg-[#FFFFFF] text-[#0D0D0D] text-[13px] font-semibold">
              <Home className="w-4 h-4 shrink-0" />
              <span className="truncate">{COPY.nav.home[lang]}</span>
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <Activity className="w-4 h-4 shrink-0 text-white/62" />
              <span className="truncate">{COPY.nav.analytics[lang]}</span>
            </div>
          </div>

          {/* Nav Group: Club */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2.5 pb-1 text-[11px] text-white/48 font-medium">
              <span>{COPY.groups.club[lang]}</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <UserCheck className="w-4 h-4 shrink-0 text-white/60" />
              <span className="truncate">{COPY.nav.kiosk[lang]}</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <span className="flex items-center gap-2.5 min-w-0">
                <Users className="w-4 h-4 shrink-0 text-white/60" />
                <span className="truncate">{COPY.nav.members[lang]}</span>
              </span>
              <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded-full bg-white/14 text-white/86 tabular-nums">
                486
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <Calendar className="w-4 h-4 shrink-0 text-white/60" />
              <span className="truncate">{COPY.nav.sessions[lang]}</span>
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <ShoppingBag className="w-4 h-4 shrink-0 text-white/60" />
              <span className="truncate">{COPY.nav.shop[lang]}</span>
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <UsersRound className="w-4 h-4 shrink-0 text-white/60" />
              <span className="truncate">{COPY.nav.team[lang]}</span>
            </div>
          </div>

          {/* Nav Group: Manage */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2.5 pb-1 text-[11px] text-white/48 font-medium">
              <span>{COPY.groups.manage[lang]}</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </div>
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <Clock className="w-4 h-4 shrink-0 text-white/60" />
              <span className="truncate">{COPY.nav.history[lang]}</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <span className="flex items-center gap-2.5 min-w-0">
                <CheckSquare className="w-4 h-4 shrink-0 text-white/60" />
                <span className="truncate">{COPY.nav.tasks[lang]}</span>
              </span>
              <span className="font-mono-tabular text-[10px] w-4 h-4 rounded-full bg-white/14 text-white/86 inline-flex items-center justify-center tabular-nums">
                4
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[11px] text-white/74 text-[13px] font-medium">
              <span className="flex items-center gap-2.5 min-w-0">
                <Globe className="w-4 h-4 shrink-0 text-white/60" />
                <span className="truncate">{COPY.nav.website[lang]}</span>
              </span>
              <span className="font-mono-tabular text-[10px] w-4 h-4 rounded-full bg-white/14 text-white/86 inline-flex items-center justify-center tabular-nums">
                2
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Workspace Cards */}
        <div className="space-y-2.5 pt-2">
          <div className="rounded-[12px] border border-white/12 bg-white/[0.04] px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold tracking-[0.04em] text-white truncate">
                {COPY.planTitle[lang]}
              </div>
              <div className="text-[10px] text-white/54 truncate mt-0.5 tabular-nums">
                {COPY.planSub[lang]}
              </div>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
          </div>

          <div className="flex items-center justify-between gap-2 px-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-[8px] bg-[#2D3A4B] text-[#FFFFFF] text-[10px] font-semibold inline-flex items-center justify-center shrink-0">
                AC
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-[12px] font-semibold text-white truncate">{COPY.clubName[lang]}</div>
                <div className="text-[10px] text-white/50 truncate">{COPY.hq[lang]}</div>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-white/55 rotate-180 shrink-0" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col gap-3 pe-1">
        {/* Top Utility Header */}
        <header className="h-[52px] shrink-0 bg-[#FFFFFF]/92 border border-[#0D0D0D]/[0.06] rounded-[16px] px-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 bg-[#F5F3EF] rounded-full px-3.5 py-2 w-[310px] text-[#0D0D0D]/45 text-[12.5px]">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>{COPY.search[lang]}</span>
          </div>

          <div className="flex items-center gap-3 text-[#0D0D0D]/68">
            <Maximize2 className="w-3.5 h-3.5" />
            <QrCode className="w-3.5 h-3.5" />
            <span className="relative inline-flex">
              <CheckSquare className="w-3.5 h-3.5" />
              <span className="absolute -top-2 -end-2 text-[9px] font-semibold bg-[#0D0D0D] text-white rounded-full min-w-[14px] h-[14px] inline-flex items-center justify-center px-0.5 tabular-nums">
                4
              </span>
            </span>
            <span className="relative inline-flex">
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute -top-2 -end-2 text-[9px] font-semibold bg-[#0D0D0D] text-white rounded-full min-w-[14px] h-[14px] inline-flex items-center justify-center px-0.5 tabular-nums">
                6
              </span>
            </span>
            <div className="flex items-center gap-2 ps-2 ms-1 border-s border-[#0D0D0D]/10">
              <span className="w-7 h-7 rounded-full bg-[#141414] text-white text-[10px] font-semibold inline-flex items-center justify-center">
                AC
              </span>
              <span className="text-[12.5px] font-semibold text-[#0D0D0D]">{COPY.owner[lang]}</span>
              <ChevronDown className="w-3 h-3 text-[#0D0D0D]/55" />
            </div>
          </div>
        </header>

        {/* Greeting & Primary Actions */}
        <div className="flex items-center justify-between gap-4 px-1 pt-1">
          <h3 className="font-display text-[28px] font-semibold tracking-[-0.03em] leading-none text-[#0D0D0D]">
            {COPY.greeting[lang]}
          </h3>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-[11px] bg-[#141414] text-white text-[12.5px] font-medium">
              <BarChart3 className="w-3.5 h-3.5" />
              {COPY.analytics[lang]}
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[11px] bg-[#141414] text-white text-[12.5px] font-medium">
              <Plus className="w-3.5 h-3.5" />
              {COPY.quickActions[lang]}
            </span>
          </div>
        </div>

        {/* Middle 2-Column Dashboard Cards */}
        <div className="grid grid-cols-12 gap-3.5 shrink-0">
          {/* Left Card: Live Active Schedule / Overview Stepper */}
          <div className="col-span-6 bg-[#FFFFFF] border border-[#0D0D0D]/[0.06] rounded-[18px] p-5 flex flex-col justify-between min-h-[212px]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D]/58 tabular-nums">
                {COPY.statusBadge[lang]}
              </span>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className={`h-[3px] rounded-full transition-all ${
                      dot === stepIdx ? 'w-5 bg-[#0D0D0D]' : 'w-2.5 bg-[#0D0D0D]/20'
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0D0D0D]/62">
                {COPY.settings[lang]}
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>

            <div className="my-3">
              <div className="text-[11px] text-[#0D0D0D]/52 font-medium">
                {COPY.stepKicker[lang]}
              </div>
              <div className="mt-1 font-display text-[22px] font-semibold tracking-[-0.025em] text-[#0D0D0D] leading-tight">
                {currentStep.title[lang]}
              </div>
              <div className="mt-1 text-[12.5px] text-[#0D0D0D]/60 tabular-nums">
                {currentStep.sub[lang]}
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <div className="flex-1 h-[5px] rounded-full bg-[#0D0D0D]/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D0D0D] transition-all duration-300"
                    style={{ width: `${currentStep.pct}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-[11px] font-medium text-[#0D0D0D] tabular-nums">
                  {currentStep.pct}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#0D0D0D]/[0.06]">
              <span className="text-[11px] font-medium text-[#0D0D0D]/62">
                {COPY.manageBtn[lang]}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => setStepIdx((i) => (i - 1 + SCHEDULE_STEPS.length) % SCHEDULE_STEPS.length)}
                  className="px-2.5 py-1 rounded-[8px] border border-[#0D0D0D]/12 text-[11px] font-medium text-[#0D0D0D]/74 hover:bg-[#0D0D0D]/[0.04] cursor-pointer"
                >
                  {COPY.prev[lang]}
                </button>
                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => setStepIdx((i) => (i + 1) % SCHEDULE_STEPS.length)}
                  className="px-2.5 py-1 rounded-[8px] border border-[#0D0D0D]/12 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#0D0D0D]/[0.04] cursor-pointer"
                >
                  {COPY.next[lang]}
                </button>
              </div>
            </div>
          </div>

          {/* Right Card: Club Spaces with rich real metrics */}
          <div className="col-span-6 bg-[#FFFFFF] border border-[#0D0D0D]/[0.06] rounded-[18px] p-5 flex flex-col justify-between min-h-[212px]">
            <div className="text-[14px] font-semibold text-[#0D0D0D] pb-2">
              {COPY.spacesTitle[lang]}
            </div>
            <div className="divide-y divide-[#0D0D0D]/[0.06] flex-1 flex flex-col justify-between">
              {SPACES.map((space) => (
                <div
                  key={space.id}
                  className="py-1.5 flex items-center justify-between gap-3 text-[12.5px]"
                >
                  <span className="font-medium text-[#0D0D0D] truncate">{space.label[lang]}</span>
                  <span className="flex items-center gap-2 shrink-0 text-[#0D0D0D]/58 font-mono-tabular text-[11.5px] tabular-nums">
                    <span>{space.meta[lang]}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#0D0D0D]/42" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Card: Live Daily Activity Ledger */}
        <div className="flex-1 min-h-0 bg-[#FFFFFF] border border-[#0D0D0D]/[0.06] rounded-[18px] p-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#0D0D0D]/[0.06]">
            <span className="text-[14px] font-semibold text-[#0D0D0D]">
              {COPY.liveTitle[lang]}
            </span>

            <div className="flex items-center gap-0.5 bg-[#F2F0EC] p-0.5 rounded-[10px]">
              {(['all', 'memberships', 'signups', 'sales'] as const).map((tabKey) => {
                const active = filter === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => setFilter(tabKey)}
                    className={`px-2.5 py-1 rounded-[8px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FFFFFF] text-[#0D0D0D] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                        : 'text-[#0D0D0D]/56 hover:text-[#0D0D0D]'
                    }`}
                  >
                    {COPY.tabs[tabKey][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#0D0D0D]/[0.06] overflow-hidden">
            {filteredRows.map((row) => (
              <div
                key={row.id}
                className="py-2.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#F5F3EF] text-[#0D0D0D] text-[10.5px] font-semibold inline-flex items-center justify-center shrink-0">
                    {row.initials}
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[13px] font-semibold text-[#0D0D0D] truncate">
                      {row.name[lang]}
                    </div>
                    <div className="text-[11px] text-[#0D0D0D]/52 truncate mt-0.5">
                      {row.detail[lang]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                      row.statusTone === 'green'
                        ? 'bg-[#E8F5EC] text-[#15693A]'
                        : row.statusTone === 'amber'
                          ? 'bg-[#FBF1DF] text-[#8F5910]'
                          : 'bg-[#F2F0EC] text-[#0D0D0D]/68'
                    }`}
                  >
                    {row.status[lang]}
                  </span>

                  <div className="text-end w-[98px] leading-tight">
                    <div className="font-mono-tabular text-[12.5px] font-semibold text-[#0D0D0D] tabular-nums">
                      {row.amount}
                    </div>
                    <div className="text-[10.5px] text-[#0D0D0D]/50 mt-0.5">
                      {row.method[lang]}
                    </div>
                  </div>

                  <div className="text-end w-[78px] leading-tight">
                    <div className="font-mono-tabular text-[12px] font-medium text-[#0D0D0D] tabular-nums">
                      {row.time}
                    </div>
                    <div className="text-[10.5px] text-[#0D0D0D]/50 mt-0.5 truncate">
                      {row.branch[lang]}
                    </div>
                  </div>

                  <Plus className="w-3.5 h-3.5 text-[#0D0D0D]/38 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Precision SVG Studio Desktop Monitor enclosing a live-scaled Atrium WebApp viewport.
 * Monitor bezel, stand, desk ledge, and glass reflection stay razor-sharp at every zoom scale.
 */
export function AtriumDesktopMockup({
  lang,
  frameOpacity = 1,
  frameSvgRef,
  glareRef,
  interactive = false,
  screenRef,
  className = '',
}: AtriumDesktopMockupProps) {
  const localScreenRef = useRef<HTMLDivElement | null>(null);
  const resolvedScreenRef = screenRef ?? localScreenRef;
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const ids = {
    standMetal: `atrium-stand-metal-${uid}`,
    standVertical: `atrium-stand-vertical-${uid}`,
    footEdge: `atrium-foot-edge-${uid}`,
    footTop: `atrium-foot-top-${uid}`,
    bezelRim: `atrium-bezel-rim-${uid}`,
    monitorShadow: `atrium-monitor-shadow-${uid}`,
    standShadow: `atrium-stand-shadow-${uid}`,
  };

  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = resolvedScreenRef.current;
    if (!el) return;

    const update = () => {
      // clientWidth / clientHeight are untransformed layout sizes (immune to parent scale())
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setScale(Math.max(w / VIRTUAL_W, h / VIRTUAL_H));
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [resolvedScreenRef]);

  return (
    <div className={`relative w-full aspect-[1280/860] select-none ${className}`}>
      {/* Transparent-background SVG Hardware Frame — floats cleanly on unified #FFFFFF canvas */}
      <svg
        ref={frameSvgRef}
        viewBox="0 0 1280 860"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block will-change-[opacity]"
        style={{ opacity: frameOpacity }}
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
          <linearGradient id={ids.standVertical} x1="0" y1="0" x2="0" y2="1">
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
          <filter id={ids.monitorShadow} x="-15%" y="-10%" width="130%" height="135%">
            <feDropShadow dx="0" dy="26" stdDeviation="24" floodColor="#0D0D0D" floodOpacity="0.22" />
          </filter>
          <filter id={ids.standShadow} x="-25%" y="-40%" width="150%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Soft Studio Contact Shadow on White Floor */}
        <ellipse
          cx="640"
          cy="822"
          rx="196"
          ry="13"
          fill="#0D0D0D"
          opacity="0.18"
          filter={`url(#${ids.standShadow})`}
        />

        {/* Machined Aluminum Stand */}
        <g>
          <rect x="524" y="688" width="232" height="122" rx="4" fill={`url(#${ids.standMetal})`} />
          <rect x="524" y="688" width="232" height="122" rx="4" fill={`url(#${ids.standVertical})`} />
          {/* Precision cable pass-through */}
          <circle cx="640" cy="726" r="19" fill="#FFFFFF" stroke="#B6BAC0" strokeWidth="2" />
          {/* Perspective stand base plate */}
          <path d="M510 806 L770 806 L786 816 L494 816 Z" fill={`url(#${ids.footTop})`} />
          <rect x="494" y="815" width="292" height="7" rx="3" fill={`url(#${ids.footEdge})`} />
        </g>

        {/* Display Housing + Razor-Thin Black Glass Bezel */}
        <g filter={`url(#${ids.monitorShadow})`}>
          {/* Outer brushed aluminum rim */}
          <rect
            x="112"
            y="48"
            width="1056"
            height="656"
            rx="24"
            fill={`url(#${ids.bezelRim})`}
          />
          {/* Inner matte black bezel */}
          <rect
            x="116"
            y="52"
            width="1048"
            height="648"
            rx="21"
            fill="#0A0A0B"
          />
          {/* Subtle top-bezel camera module */}
          <circle cx="640" cy="64" r="3.6" fill="#1D2025" />
          <circle cx="640" cy="64" r="1.4" fill="#3B4250" />
        </g>
      </svg>

      {/* Live Crisp Atrium WebApp Viewport Locked 100% Edge-to-Edge Inside Bezel */}
      <div
        ref={resolvedScreenRef}
        className="absolute overflow-hidden bg-[#F5F3EF]"
        style={{
          left: '10.234%',
          top: '8.488%',
          width: '79.531%',
          height: '70.395%',
          borderRadius: '10px',
        }}
      >
        <div
          className="absolute top-0 left-0 will-change-transform"
          style={{
            width: `${VIRTUAL_W}px`,
            height: `${VIRTUAL_H}px`,
            transform: `scale(${scale}) translateZ(0)`,
            transformOrigin: 'top left',
            contain: 'layout style paint',
            backfaceVisibility: 'hidden',
          }}
        >
          <AtriumAppScreenContent lang={lang} interactive={interactive} />
        </div>

        {/* Subtle diagonal glass reflection — fades cleanly as camera enters the screen */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-[opacity]"
          style={{
            opacity: frameOpacity * 0.16,
            background:
              'linear-gradient(122deg, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0) 46%)',
          }}
        />
      </div>
    </div>
  );
}
