import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import { AtriumButton, AtriumTextButton } from '../components/InteractiveButton';
import { MinimalFaqSection, type MinimalFaqItem } from '../components/MinimalFaqSection';
import {
  EDITORIAL_EASE,
} from '../components/MotionPrimitives';
import { BusinessHealthSection } from '../components/BusinessHealthSection';
import { McpAgentSection } from '../components/McpAgentSection';
import { PlatformHeroIris } from '../components/PlatformHeroIris';
import {
  ScrollClosingBand,
  ScrollFloat,
  ScrollHairline,
  ScrollMaskHeading,
} from '../components/PlatformScrollMotion';
import { ResilientImage } from '../components/ResilientImage';
import { SectorScrollStage } from '../components/SectorScrollStage';
import { TeamTasksSection } from '../components/TeamTasksSection';
import {
  BackbonePreviewStage,
  OfflineContinuityLab,
  PinRolePreview,
  StructureToolSpecimenPanel,
} from '../components/SubpageSpecimens';
import { t } from '../data/content';
import {
  MANAGEMENT_APP_URL,
  MANAGEMENT_SECTORS,
  PLATFORM_CLOSING_COPY,
  PLATFORM_EXPLORER_COPY,
  SHARED_PLATFORM_PILLARS,
  STRUCTURE_TOOL_PILLARS,
  type StructureToolPillar,
} from '../data/managementAppData';
import { buildWhatsAppUrl } from '../data/siteConfig';
import type { Language, LocalizedText, PageRoute } from '../types';

interface PlatformPageProps {
  lang: Language;
  onNavigate: (route: PageRoute, sourceLabel?: string, sectionId?: string) => void;
}

type BackboneGroupId = 'sales' | 'finance' | 'team';
type ModalTabId = 'overview' | 'setup' | 'trades';

const BACKBONE_GROUPS: Array<{
  id: BackboneGroupId;
  label: LocalizedText;
  ids: string[];
}> = [
  {
    id: 'sales',
    label: { fr: 'Ventes & Clients', ar: 'المبيعات والعملاء', en: 'Sales & Clients' },
    ids: ['crm', 'website', 'boutique', 'cards'],
  },
  {
    id: 'finance',
    label: { fr: 'Finance & Stock', ar: 'المالية والمخزون', en: 'Finance & Stock' },
    ids: ['invoicing', 'accounting', 'wms', 'bi'],
  },
  {
    id: 'team',
    label: { fr: 'Équipe & Sites', ar: 'الفريق والفروع', en: 'Team & Sites' },
    ids: ['multibranch', 'hr_payroll', 'tasks_loyalty'],
  },
];

const UI_COPY = {
  tryApp: { fr: 'Essayer l’application', ar: 'جرّب التطبيق', en: 'Try the app' },
  tradesUnit: { fr: 'métiers', ar: 'نشاطاً', en: 'trades' },
  rolesUnit: { fr: 'rôles', ar: 'أدوار', en: 'roles' },
  openDetails: { fr: 'Voir les détails', ar: 'عرض التفاصيل', en: 'View details' },
  clearSearch: { fr: 'Effacer', ar: 'مسح', en: 'Clear' },
  resetFilters: { fr: 'Réinitialiser', ar: 'إعادة ضبط', en: 'Reset' },
  noMatchTitle: { fr: 'Aucun métier trouvé.', ar: 'لم يتم العثور على نشاط.', en: 'No matching trade.' },
  noMatchSub: { fr: 'Essayez un mot plus court ou parcourez les 16 secteurs.', ar: 'جرّب كلمة أبسط أو تصفّح الـ 16 قطاعاً.', en: 'Try a shorter word or browse all 16 sectors.' },
  sectorCountOne: { fr: '1 secteur', ar: 'قطاع واحد', en: '1 sector' },
  sectorCountMany: { fr: 'secteurs', ar: 'قطاعات', en: 'sectors' },
  matchedTradesHint: { fr: 'correspondance', ar: 'مطابقة', en: 'match' },
  beforeLabel: { fr: 'Avant', ar: 'قبل', en: 'Before' },
  afterLabel: { fr: 'Avec Atrium', ar: 'مع أتريوم', en: 'With Atrium' },
  screensLabel: { fr: 'Écrans quotidiens', ar: 'الشاشات اليومية', en: 'Daily screens' },
  coreLabel: { fr: 'Inclus', ar: 'مدمج', en: 'Included' },
  optionalLabel: { fr: 'Options', ar: 'خيارات', en: 'Add-ons' },
  hardwareLabel: { fr: 'Matériel', ar: 'الأجهزة', en: 'Hardware' },
  algeriaLabel: { fr: 'Réalité algérienne', ar: 'الواقع الجزائري', en: 'Algeria fit' },
  comingSoon: { fr: 'Bientôt', ar: 'قريباً', en: 'Soon' },
  trySector: { fr: 'Essayer ce secteur', ar: 'جرّب هذا القطاع', en: 'Try this sector' },
  talkSector: { fr: 'En parler', ar: 'تحدّث معنا', en: 'Talk to us' },
  prevSector: { fr: 'Secteur précédent', ar: 'القطاع السابق', en: 'Previous sector' },
  nextSector: { fr: 'Secteur suivant', ar: 'القطاع التالي', en: 'Next sector' },
  closeModal: { fr: 'Fermer', ar: 'إغلاق', en: 'Close' },
  whatsappLabel: { fr: 'Écrire sur WhatsApp', ar: 'تواصل عبر واتساب', en: 'Chat on WhatsApp' },
  whatsappMessage: {
    fr: 'Bonjour Atrium, je souhaite échanger à propos de l’application de gestion Atrium pour mon activité.',
    ar: 'السلام عليكم أتريوم، أود الاستفسار عن تطبيق التسيير أتريوم لنشاطي.',
    en: 'Hello Atrium, I would like to discuss the Atrium Management App for my business.',
  },
  heroImageAlt: {
    fr: 'Dirigeant pilotant son activité avec l’application de gestion Atrium',
    ar: 'صاحب عمل يتابع نشاطه عبر تطبيق أتريوم للتسيير',
    en: 'Business owner overseeing operations with the Atrium Management App',
  },
  allTradesSearchLabel: {
    fr: 'Rechercher parmi les 240 métiers',
    ar: 'ابحث ضمن 240 نشاطاً',
    en: 'Search across 240 trades',
  },
};

const PLATFORM_FAQS: MinimalFaqItem[] = [
  {
    id: 'offline-sync',
    q: {
      fr: 'Que se passe-t-il si Internet coupe en plein encaissement ?',
      ar: 'ماذا يحدث إذا انقطع الإنترنت أثناء البيع؟',
      en: 'What happens if the internet drops during checkout?',
    },
    a: {
      fr: 'La caisse continue de vendre, d’imprimer les tickets 80 mm et d’enregistrer les opérations localement. Dès le retour de la connexion, tout se synchronise sans doublon.',
      ar: 'يواصل الصندوق البيع وطباعة التذاكر الحرارية وحفظ العمليات محلياً. وعند عودة الشبكة تتم المزامنة تلقائياً دون أي تكرار.',
      en: 'Sales, 80 mm receipts, and entries continue locally on the device. Everything reconciles automatically when connectivity returns—no duplicates.',
    },
  },
  {
    id: 'data-ownership',
    q: {
      fr: 'Nos données clients et factures nous appartiennent-elles ?',
      ar: 'هل تبقى بيانات الزبائن والفواتير ملكاً لنا؟',
      en: 'Do we keep full ownership of our data?',
    },
    a: {
      fr: 'Oui, à 100 %. Vos clients, stocks, historiques et factures restent exportables à tout moment en formats standards (Excel/CSV/PDF).',
      ar: 'نعم، بالكامل. يمكنك تصدير قوائم الزبائن والمخزون والفواتير والتقارير في أي وقت بصيغ قياسية (Excel/CSV/PDF).',
      en: 'Yes, 100%. Clients, inventory, history, and invoices remain exportable anytime in standard formats (Excel/CSV/PDF).',
    },
  },
  {
    id: 'staff-onboarding',
    q: {
      fr: 'Combien de temps faut-il pour former une équipe non technique ?',
      ar: 'كم يحتاج الفريق للتعود على التطبيق؟',
      en: 'How fast can non-technical staff pick it up?',
    },
    a: {
      fr: 'Chaque employé ne voit que son écran utile grâce au code PIN par rôle. La prise en main de base se fait en une demi-journée sur poste réel.',
      ar: 'يرى كل موظف شاشته فقط حسب صلاحية الرمز السري. يتم التدريب العملي الأساسي خلال نصف يوم على المنصب الفعلي.',
      en: 'Role-based PIN screens hide clutter so each person only sees their daily actions. Most teams are comfortable within half a day on their workstation.',
    },
  },
  {
    id: 'bilingual-rtl',
    q: {
      fr: 'Un caissier peut-il travailler en arabe pendant que le gérant lit en français ?',
      ar: 'هل يمكن للعامل استخدام العربية بينما يتابع المدير بالفرنسية؟',
      en: 'Can staff work in Arabic while managers review in French?',
    },
    a: {
      fr: 'Oui. Chaque compte choisit sa langue (FR, AR RTL ou EN) sans affecter les données communes, les stocks ni les totaux DZD.',
      ar: 'نعم. يختار كل مستخدم لغته المفضلة (العربية أو الفرنسية أو الإنجليزية) بينما تبقى الأرقام والمخزون والفواتير موحدة.',
      en: 'Yes. Every user picks FR, AR (RTL), or EN independently while sharing the exact same live stock, invoices, and DZD ledger.',
    },
  },
];

export function PlatformPage({ lang, onNavigate }: PlatformPageProps) {
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<ModalTabId>('overview');
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [backboneGroup, setBackboneGroup] = useState<BackboneGroupId>('sales');
  const [activePillarId, setActivePillarId] = useState<string>('crm');
  const [activeStructureId, setActiveStructureId] = useState<StructureToolPillar['id']>(
    STRUCTURE_TOOL_PILLARS[0].id
  );

  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  const preloadedImagesRef = useRef<Set<string>>(new Set());
  const prefersReduced = useReducedMotion();
  const isRtl = lang === 'ar';

  const preloadFullImage = (src: string) => {
    if (typeof window === 'undefined' || preloadedImagesRef.current.has(src)) return;
    preloadedImagesRef.current.add(src);
    const img = new window.Image();
    img.src = src;
  };

  const selectedIndex = useMemo(() => {
    if (!selectedSectorId) return -1;
    return MANAGEMENT_SECTORS.findIndex((s) => s.id === selectedSectorId);
  }, [selectedSectorId]);

  const selectedSector = selectedIndex >= 0 ? MANAGEMENT_SECTORS[selectedIndex] : null;

  const activeGroupSpec = BACKBONE_GROUPS.find((g) => g.id === backboneGroup) || BACKBONE_GROUPS[0];
  const groupPillars = SHARED_PLATFORM_PILLARS.filter((p) => activeGroupSpec.ids.includes(p.id));
  const activePillar =
    groupPillars.find((p) => p.id === activePillarId) || groupPillars[0] || SHARED_PLATFORM_PILLARS[0];

  const activeStructure =
    STRUCTURE_TOOL_PILLARS.find((s) => s.id === activeStructureId) || STRUCTURE_TOOL_PILLARS[0];

  const handleSelectBackboneGroup = (groupId: BackboneGroupId) => {
    setBackboneGroup(groupId);
    const spec = BACKBONE_GROUPS.find((g) => g.id === groupId);
    if (spec && spec.ids.length > 0) {
      setActivePillarId(spec.ids[0]);
    }
  };

  const handleOpenSector = (sectorId: string) => {
    setModalTab('overview');
    setSlideDir(1);
    setSelectedSectorId(sectorId);
  };

  const handleCloseModal = () => setSelectedSectorId(null);

  const handleStepSector = (delta: 1 | -1) => {
    if (selectedIndex < 0) return;
    setSlideDir(delta);
    setModalTab('overview');
    const total = MANAGEMENT_SECTORS.length;
    const nextIdx = (selectedIndex + delta + total) % total;
    setSelectedSectorId(MANAGEMENT_SECTORS[nextIdx].id);
    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
  };

  useEffect(() => {
    if (!selectedSector) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedSectorId(null);
      } else if (e.key === 'ArrowRight') {
        const step = isRtl ? -1 : 1;
        setSlideDir(step);
        setModalTab('overview');
        setSelectedSectorId((curr) => {
          const idx = MANAGEMENT_SECTORS.findIndex((s) => s.id === curr);
          if (idx < 0) return curr;
          return MANAGEMENT_SECTORS[(idx + step + MANAGEMENT_SECTORS.length) % MANAGEMENT_SECTORS.length].id;
        });
      } else if (e.key === 'ArrowLeft') {
        const step = isRtl ? 1 : -1;
        setSlideDir(step);
        setModalTab('overview');
        setSelectedSectorId((curr) => {
          const idx = MANAGEMENT_SECTORS.findIndex((s) => s.id === curr);
          if (idx < 0) return curr;
          return MANAGEMENT_SECTORS[(idx + step + MANAGEMENT_SECTORS.length) % MANAGEMENT_SECTORS.length].id;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedSector, isRtl]);

  const whatsappHref = buildWhatsAppUrl(t(UI_COPY.whatsappMessage, lang));
  const PrevChevron = isRtl ? ChevronRight : ChevronLeft;
  const NextChevron = isRtl ? ChevronLeft : ChevronRight;
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const modalTabs: Array<{ id: ModalTabId; label: string }> = [
    { id: 'overview', label: lang === 'fr' ? 'Aperçu' : lang === 'ar' ? 'نظرة عامة' : 'Overview' },
    { id: 'setup', label: lang === 'fr' ? 'Configuration' : lang === 'ar' ? 'الإعداد' : 'Setup' },
    {
      id: 'trades',
      label: lang === 'fr' ? '15 métiers' : lang === 'ar' ? '15 نشاطاً' : '15 trades',
    },
  ];

  return (
    <div className="bg-[#FFFFFF] text-[#0D0D0D]">
      {/* 1. SPLIT HERO -> FULL-SCREEN SVG DESKTOP -> ZOOM -> DIRECT IRIS REVEAL */}
      <PlatformHeroIris lang={lang} isRtl={isRtl} />

      {/* 2. 16-SECTOR PINNED SCROLL SHOWCASE */}
      <div id="platform-sectors" className="scroll-mt-16">
        <SectorScrollStage
          sectors={MANAGEMENT_SECTORS}
          lang={lang}
          isRtl={isRtl}
          title={t(PLATFORM_EXPLORER_COPY.title, lang)}
          openDetailsLabel={t(UI_COPY.openDetails, lang)}
          onSelectSector={handleOpenSector}
          onPreloadImage={preloadFullImage}
        />
      </div>

      {/* 3. INTERACTIVE 11-PILLAR BACKBONE STUDIO */}
      <section id="platform-modules" className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance max-w-2xl">
                {lang === 'fr'
                  ? 'Une base commune. Onze modules.'
                  : lang === 'ar'
                    ? 'قاعدة واحدة. إحدى عشرة أداة.'
                    : 'One backbone. Eleven tools.'}
              </ScrollMaskHeading>
            </div>

            <LayoutGroup id="backbone-groups">
              <div
                role="tablist"
                aria-label={
                  lang === 'fr'
                    ? 'Groupes de modules de la plateforme'
                    : lang === 'ar'
                      ? 'مجموعات وحدات المنصة'
                      : 'Platform module groups'
                }
                className="flex flex-wrap items-center gap-7 border-b border-[#0D0D0D]/10"
              >
                {BACKBONE_GROUPS.map((g) => {
                  const active = backboneGroup === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectBackboneGroup(g.id)}
                      className={`relative pb-3 text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
                        active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                      }`}
                    >
                      {t(g.label, lang)}
                      {active && (
                        <motion.span
                          layoutId="backbone-group-underline"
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <ScrollHairline isRtl={isRtl} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={backboneGroup}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
                  className="divide-y divide-[#0D0D0D]/10"
                >
                  {groupPillars.map((pillar) => {
                    const active = activePillar.id === pillar.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActivePillarId(pillar.id)}
                        className="group w-full text-start py-5 sm:py-6 flex items-center justify-between gap-4 cursor-pointer transition-colors"
                      >
                        <span
                          className={`font-display text-lg sm:text-xl font-medium tracking-[-0.02em] transition-colors truncate ${
                            active
                              ? 'text-[#0D0D0D]'
                              : 'text-[#0D0D0D]/46 group-hover:text-[#0D0D0D]'
                          }`}
                        >
                          {t(pillar.title, lang)}
                        </span>
                        <ArrowIcon
                          className={`w-4 h-4 shrink-0 transition-all ${
                            active
                              ? 'text-[#0D0D0D] translate-x-0.5 rtl:-translate-x-0.5'
                              : 'text-[#0D0D0D]/32 group-hover:text-[#0D0D0D]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
              <ScrollHairline isRtl={isRtl} />
              <div className="pt-5 flex flex-wrap items-center gap-5">
                <AtriumButton
                  isRtl={isRtl}
                  variant="obsidian"
                  size="sm"
                  href={MANAGEMENT_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                >
                  {t(UI_COPY.tryApp, lang)}
                </AtriumButton>
                <AtriumTextButton
                  isRtl={isRtl}
                  underlined
                  onClick={() => {
                    const familyAnchor =
                      backboneGroup === 'sales'
                        ? 'family-customers'
                        : backboneGroup === 'finance'
                          ? 'family-money'
                          : 'family-owner-people';
                    onNavigate('method', `platform_backbone_${backboneGroup}`, familyAnchor);
                  }}
                >
                  {lang === 'fr'
                    ? 'Voir les situations traitées sur le terrain'
                    : lang === 'ar'
                      ? 'شاهد المواقف التي نعالجها ميدانياً'
                      : 'See the floor situations this fixes'}
                </AtriumTextButton>
              </div>
            </div>

            <ScrollFloat yFrom={26} yTo={0} className="lg:col-span-7">
              <BackbonePreviewStage
                pillarId={activePillar.id}
                title={t(activePillar.title, lang)}
                desc={t(activePillar.desc, lang)}
                lang={lang}
              />
            </ScrollFloat>
          </div>
        </div>
      </section>

      {/* 3B. COMPACT MCP AGENT CONNECTION DEMO */}
      <section
        id="platform-mcp"
        className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <McpAgentSection lang={lang} isRtl={isRtl} />
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ExternalLink className="w-4 h-4" />}
            >
              {lang === 'fr'
                ? 'Tester avec mes données'
                : lang === 'ar'
                  ? 'جرّبه على بياناتك'
                  : 'Try with your data'}
            </AtriumButton>
            <AtriumTextButton
              isRtl={isRtl}
              underlined
              onClick={() => onNavigate('contact', 'platform_mcp_demo')}
            >
              {lang === 'fr'
                ? 'Réserver une démo'
                : lang === 'ar'
                  ? 'احجز عرضاً عملياً'
                  : 'Book a demo'}
            </AtriumTextButton>
          </div>
        </div>
      </section>

      {/* 3C. BUSINESS HEALTH & LEADING INDICATORS SHOWCASE */}
      <section
        id="platform-health"
        className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <BusinessHealthSection lang={lang} />
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              onClick={() => onNavigate('scorecard', 'platform_health_scorecard')}
            >
              {lang === 'fr'
                ? 'Évaluer mon activité en 2 min'
                : lang === 'ar'
                  ? 'قيّم نشاطك في دقيقتين'
                  : 'Score my business in 2 min'}
            </AtriumButton>
            <AtriumTextButton
              isRtl={isRtl}
              underlined
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(UI_COPY.tryApp, lang)}
            </AtriumTextButton>
          </div>
        </div>
      </section>

      {/* 3D. LIVE TEAM TASKS & TRACEABILITY SHOWCASE */}
      <section
        id="platform-tasks"
        className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <TeamTasksSection lang={lang} />
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ExternalLink className="w-4 h-4" />}
            >
              {t(UI_COPY.tryApp, lang)}
            </AtriumButton>
            <AtriumTextButton
              isRtl={isRtl}
              underlined
              onClick={() => onNavigate('contact', 'platform_tasks_demo')}
            >
              {lang === 'fr'
                ? 'Réserver une démo'
                : lang === 'ar'
                  ? 'احجز عرضاً عملياً'
                  : 'Book a demo'}
            </AtriumTextButton>
          </div>
        </div>
      </section>

      {/* 4. STRUCTURE-TO-TOOL OPEN EDITORIAL SECTION (box-free, matched to Platform style) */}
      <section className="bg-[#FFFFFF] text-[#0D0D0D] py-24 sm:py-32">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="mb-10 sm:mb-12">
            <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] max-w-4xl text-balance">
              {lang === 'fr'
                ? 'Une structure écrite. Un outil qui la fait vivre.'
                : lang === 'ar'
                  ? 'هيكل واضح. وأداة تُبقيه حيّاً كل يوم.'
                  : 'Written structure. A tool that keeps it running.'}
            </ScrollMaskHeading>
          </div>

          <ScrollFloat yFrom={20} yTo={0}>
            <div className="border-b border-[#0D0D0D]/10 mb-10">
              <LayoutGroup id="structure-tool-tabs">
                <div
                  role="tablist"
                  aria-label={
                    lang === 'fr'
                      ? 'Piliers Atrium'
                      : lang === 'ar'
                        ? 'ركائز أتريوم'
                        : 'Atrium pillars'
                  }
                  className="flex items-center gap-7 sm:gap-10 overflow-x-auto no-scrollbar"
                >
                  {STRUCTURE_TOOL_PILLARS.map((item) => {
                    const active = activeStructureId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveStructureId(item.id)}
                        className={`relative pb-4 inline-flex items-baseline gap-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none ${
                          active
                            ? 'text-[#0D0D0D]'
                            : 'text-[#0D0D0D]/38 hover:text-[#0D0D0D]/74'
                        }`}
                      >
                        <span className="font-mono-tabular text-xs font-medium tabular-nums">
                          {item.number}
                        </span>
                        <span className="font-display text-base sm:text-lg font-medium tracking-[-0.024em]">
                          {t(item.tab, lang)}
                        </span>
                        {active && (
                          <motion.span
                            layoutId="structure-tab-underline"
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

            <StructureToolSpecimenPanel pillar={activeStructure} lang={lang} />

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="md"
                href={MANAGEMENT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                icon={<ExternalLink className="w-4 h-4" />}
              >
                {t(UI_COPY.tryApp, lang)}
              </AtriumButton>
              <AtriumTextButton
                isRtl={isRtl}
                underlined
                onClick={() => onNavigate('method', 'platform_structure_method')}
              >
                {lang === 'fr'
                  ? 'Voir la méthode complète'
                  : lang === 'ar'
                    ? 'استكشف المنهجية الكاملة'
                    : 'See the full method'}
              </AtriumTextButton>
            </div>
          </ScrollFloat>
        </div>
      </section>

      {/* 5. CONTROL & OFFLINE CONTINUITY MICRO-LAB */}
      <section className="bg-[#FFFFFF] py-24 sm:py-32">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="max-w-2xl mb-12">
            <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
              {lang === 'fr'
                ? 'Sérénité, contrôle et hors-ligne.'
                : lang === 'ar'
                  ? 'أمان وسيطرة وعمل مستمر.'
                  : 'Protected, tracked, and offline-ready.'}
            </ScrollMaskHeading>
          </div>

          <ScrollHairline isRtl={isRtl} className="mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            <ScrollFloat yFrom={22} yTo={0}>
              <OfflineContinuityLab lang={lang} />
            </ScrollFloat>
            <ScrollFloat yFrom={22} yTo={0}>
              <PinRolePreview lang={lang} />
            </ScrollFloat>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              icon={<ExternalLink className="w-4 h-4" />}
            >
              {lang === 'fr'
                ? 'Tester en mode hors-ligne'
                : lang === 'ar'
                  ? 'جرّب العمل دون إنترنت'
                  : 'Test offline mode'}
            </AtriumButton>
            <AtriumTextButton
              isRtl={isRtl}
              underlined
              onClick={() => onNavigate('contact', 'platform_offline_demo')}
            >
              {lang === 'fr'
                ? 'Réserver une démo'
                : lang === 'ar'
                  ? 'احجز عرضاً عملياً'
                  : 'Book a demo'}
            </AtriumTextButton>
          </div>
        </div>
      </section>

      {/* 6B. CONTEXTUAL PLATFORM FAQ */}
      <MinimalFaqSection
        lang={lang}
        bgClass="bg-[#FFFFFF]"
        title={
          lang === 'fr'
            ? 'Questions fréquentes.'
            : lang === 'ar'
              ? 'أسئلة شائعة.'
              : 'Common questions.'
        }
        items={PLATFORM_FAQS}
        action={
          <>
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              onClick={() => onNavigate('contact', 'platform_faq_cta')}
            >
              {lang === 'fr'
                ? 'Poser une question'
                : lang === 'ar'
                  ? 'اطرح سؤالك'
                  : 'Ask a question'}
            </AtriumButton>
            <AtriumTextButton
              isRtl={isRtl}
              underlined
              href={MANAGEMENT_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(UI_COPY.tryApp, lang)}
            </AtriumTextButton>
          </>
        }
      />

      {/* 7. CLOSING PURE-WHITE SCROLL-RISING FINALE (MATCHED TO HOME PAGE) */}
      <ScrollClosingBand
        title={t(PLATFORM_CLOSING_COPY.title, lang)}
        actions={
          <>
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
            {whatsappHref && (
              <AtriumTextButton
                isRtl={isRtl}
                underlined
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(UI_COPY.whatsappLabel, lang)}
              </AtriumTextButton>
            )}
          </>
        }
      />

      {/* 8. TABBED DIRECTIONAL SECTOR DETAIL MODAL */}
      <AnimatePresence>
        {selectedSector && (
          <motion.div
            key="sector-detail-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sector-modal-title"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              key="sector-modal-shell"
              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[90dvh] bg-[#FFFFFF] text-[#0D0D0D] rounded-[16px] border border-[#0D0D0D]/10 overflow-hidden flex flex-col shadow-[0_32px_90px_-20px_rgba(0,0,0,0.45)]"
            >
              <div className="shrink-0 flex items-center justify-end gap-2 px-5 sm:px-8 py-4 border-b border-[#0D0D0D]/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepSector(-1)}
                    aria-label={t(UI_COPY.prevSector, lang)}
                    className="w-9 h-9 rounded-[10px] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <PrevChevron className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSector(1)}
                    aria-label={t(UI_COPY.nextSector, lang)}
                    className="w-9 h-9 rounded-[10px] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <NextChevron className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    aria-label={t(UI_COPY.closeModal, lang)}
                    className="ms-1 w-9 h-9 rounded-[10px] bg-[#1C1C1C] text-[#FFFFFF] hover:bg-[#0D0D0D] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div ref={modalScrollRef} className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={selectedSector.id}
                    initial={prefersReduced ? false : { opacity: 0, x: slideDir * (isRtl ? -20 : 20) }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: slideDir * (isRtl ? 20 : -20) }}
                    transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-5">
                        <div className="relative aspect-[4/3] w-full rounded-[14px] overflow-hidden bg-[#0D0D0D]/[0.03]">
                          <img
                            src={selectedSector.thumb}
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                          <ResilientImage
                            src={selectedSector.image}
                            alt={t(selectedSector.name, lang)}
                            priority
                            className="relative z-10 w-full h-full object-cover"
                            fallbackTitle={t(selectedSector.name, lang)}
                          />
                        </div>
                      </div>
                      <div className="md:col-span-7">
                        <h2
                          id="sector-modal-title"
                          className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.036em] leading-tight text-[#0D0D0D]"
                        >
                          {t(selectedSector.name, lang)}
                        </h2>
                        <p className="mt-2 font-display text-lg font-medium text-[#0D0D0D]/56">
                          {t(selectedSector.tagline, lang)}
                        </p>

                        <LayoutGroup id="sector-modal-tabs">
                          <div className="mt-6 flex items-center gap-6 border-b border-[#0D0D0D]/10">
                            {modalTabs.map((tab) => {
                              const active = modalTab === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  type="button"
                                  onClick={() => setModalTab(tab.id)}
                                  className={`relative pb-2.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                                    active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                                  }`}
                                >
                                  {tab.label}
                                  {active && (
                                    <motion.span
                                      layoutId="sector-modal-tab-underline"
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
                    </div>

                    <div className="mt-7 pt-6 border-t border-[#0D0D0D]/10 min-h-[210px]">
                      <AnimatePresence mode="wait" initial={false}>
                        {modalTab === 'overview' && (
                          <motion.div
                            key="tab-overview"
                            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                            transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: EDITORIAL_EASE }}
                            className="space-y-6"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                              <div>
                                <span className="font-display text-xs font-medium text-[#0D0D0D]/52">
                                  {t(UI_COPY.beforeLabel, lang)}
                                </span>
                                <p className="mt-2 text-sm text-[#0D0D0D]/64 leading-relaxed">
                                  {t(selectedSector.pain, lang)}
                                </p>
                              </div>
                              <div>
                                <span className="font-display text-xs font-medium text-[#0D0D0D]">
                                  {t(UI_COPY.afterLabel, lang)}
                                </span>
                                <p className="mt-2 text-sm font-medium text-[#0D0D0D] leading-relaxed">
                                  {t(selectedSector.relief, lang)}
                                </p>
                              </div>
                            </div>
                            <div className="bg-[#141414] border border-white/10 text-[#FFFFFF] rounded-[14px] p-5">
                              <span className="font-display text-xs font-medium text-white/62">
                                {t(UI_COPY.algeriaLabel, lang)}
                              </span>
                              <p className="mt-1.5 text-sm text-white/82 leading-relaxed">
                                {t(selectedSector.algeriaFit, lang)}
                              </p>
                            </div>
                          </motion.div>
                        )}

                        {modalTab === 'setup' && (
                          <motion.div
                            key="tab-setup"
                            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                            transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: EDITORIAL_EASE }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-7"
                          >
                            <div>
                              <h3 className="font-display text-sm font-medium text-[#0D0D0D]">
                                {t(UI_COPY.screensLabel, lang)}
                              </h3>
                              <ul className="mt-3 space-y-2">
                                {selectedSector.screens[lang].map((screen) => (
                                  <li key={screen} className="text-sm text-[#0D0D0D]/72 flex items-start gap-2">
                                    <Check className="w-3.5 h-3.5 text-[#0D0D0D] shrink-0 mt-1" />
                                    <span>{screen}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h3 className="font-display text-sm font-medium text-[#0D0D0D]">
                                {t(UI_COPY.coreLabel, lang)}
                              </h3>
                              <ul className="mt-3 space-y-2">
                                {selectedSector.coreModules[lang].map((mod) => (
                                  <li key={mod} className="text-sm text-[#0D0D0D]/72 flex items-start gap-2">
                                    <Check className="w-3.5 h-3.5 text-[#0D0D0D] shrink-0 mt-1" />
                                    <span>{mod}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h3 className="font-display text-sm font-medium text-[#0D0D0D]">
                                {t(UI_COPY.optionalLabel, lang)}
                              </h3>
                              <ul className="mt-3 space-y-2">
                                {selectedSector.optionalModules[lang].map((opt) => (
                                  <li key={opt} className="text-sm text-[#0D0D0D]/72 flex items-start gap-2">
                                    <span className="text-[#0D0D0D] font-medium">+</span>
                                    <span>{opt}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h3 className="font-display text-sm font-medium text-[#0D0D0D]">
                                {t(UI_COPY.hardwareLabel, lang)}
                              </h3>
                              <ul className="mt-3 space-y-2">
                                {selectedSector.hardware[lang].map((hw) => (
                                  <li key={hw} className="text-sm text-[#0D0D0D]/72">
                                    {hw}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </motion.div>
                        )}

                        {modalTab === 'trades' && (
                          <motion.div
                            key="tab-trades"
                            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                            transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: EDITORIAL_EASE }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6"
                          >
                            {selectedSector.activities.map((activity) => (
                              <div
                                key={activity.en}
                                className="py-2.5 border-b border-[#0D0D0D]/8 flex items-start justify-between gap-2 text-[#0D0D0D]/72"
                              >
                                <span className="text-sm leading-snug min-w-0">{activity[lang]}</span>
                                {activity.comingSoon && (
                                  <span className="text-[11px] font-medium text-[#0D0D0D]/46 whitespace-nowrap shrink-0">
                                    {t(UI_COPY.comingSoon, lang)}
                                  </span>
                                )}
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-t border-[#0D0D0D]/10 bg-[#FFFFFF]">
                <div className="flex flex-wrap items-center gap-3">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="primary"
                    size="sm"
                    href={MANAGEMENT_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                  >
                    {t(UI_COPY.trySector, lang)}
                  </AtriumButton>
                  <AtriumTextButton
                    isRtl={isRtl}
                    underlined
                    onClick={() => {
                      const label = `platform-sector-${selectedSector.id}`;
                      handleCloseModal();
                      onNavigate('contact', label);
                    }}
                  >
                    {t(UI_COPY.talkSector, lang)}
                  </AtriumTextButton>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-xs font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] cursor-pointer px-2 py-1"
                >
                  {t(UI_COPY.closeModal, lang)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
