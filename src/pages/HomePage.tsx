import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { FieldShiftShowcase } from '../components/FieldShiftShowcase';
import { AtriumButton, AtriumTextButton } from '../components/InteractiveButton';
import { PremotioScrollShowcase } from '../components/PremotioScrollShowcase';
import { MinimalFaqSection } from '../components/MinimalFaqSection';
import {
  ArchCardItem,
  ArchTrioBand,
  FieldStoryItem,
  FloatingFieldStories,
} from '../components/RayonPrimitives';
import { ScopePrefillPayload } from '../components/ScopeCheck';
import { MethodStageShowcase } from '../components/MethodStageShowcase';
import { EditorialManifestoPortal } from '../components/EditorialManifestoPortal';
import { SectorOrbitCarousel } from '../components/SectorOrbitCarousel';
import {
  FINAL_CTA_COPY,
  HOME_COPY,
  NAV_COPY,
  t,
} from '../data/content';
import { SITE_CONFIG } from '../data/siteConfig';
import { Language, PageRoute } from '../types';

interface HomePageProps {
  lang: Language;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

export function HomePage({ lang, onNavigate }: HomePageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const closingRef = useRef<HTMLElement>(null);
  const { scrollYProgress: closingProgress } = useScroll({
    target: closingRef,
    offset: ['start end', 'center center'],
  });
  const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3);
  const closingTitleY = useTransform(closingProgress, [0.08, 0.82], ['105%', '0%'], { ease: easeOutCubic });
  const closingCtaY = useTransform(closingProgress, [0.22, 0.9], [22, 0], { ease: easeOutCubic });
  const closingCtaOpacity = useTransform(closingProgress, [0.22, 0.78], [0, 1]);

  const fieldStories: FieldStoryItem[] = [
    {
      id: 'method',
      label: lang === 'fr' ? 'Après la fermeture' : lang === 'ar' ? 'بعد الإغلاق' : 'After closing',
      quote:
        lang === 'fr'
          ? 'Quand tout passe par votre téléphone, la journée ne finit jamais vraiment.'
          : lang === 'ar'
            ? 'عندما يمرّ كل قرار بهاتفك، لا ينتهي يوم العمل أبداً.'
            : 'When every decision waits on your phone, the workday never ends.',
      ctaLabel: lang === 'fr' ? 'Phase 01' : lang === 'ar' ? 'المرحلة 01' : 'Phase 01',
      imageSrc: SITE_CONFIG.images.storyAfterClosing,
      imageAlt: lang === 'fr' ? 'Gérant au bureau après la fermeture' : lang === 'ar' ? 'صاحب شركة بعد الإغلاق' : 'Business owner after closing',
      cardBgClass: 'bg-[#141414]',
      cardTextClass: 'text-[#FFFFFF]',
      markColor: '#FFFFFF',
      sizeClass: 'w-[178px] h-[226px]',
      popSide: 'end',
    },
    {
      id: 'services',
      label: lang === 'fr' ? 'Suivi des pubs' : lang === 'ar' ? 'متابعة الإعلانات' : 'Ad follow-up',
      quote:
        lang === 'fr'
          ? 'Un message publicitaire sans rappel rapide finit toujours chez un concurrent.'
          : lang === 'ar'
            ? 'كل رسالة إعلان دون رد سريع تنتهي عند منافس آخر.'
            : 'Every ad message left unanswered quietly becomes a competitor sale.',
      ctaLabel: lang === 'fr' ? 'Voir' : lang === 'ar' ? 'التفاصيل' : 'See how',
      imageSrc: SITE_CONFIG.images.storyAdFollowup,
      imageAlt: lang === 'fr' ? 'Suivi des demandes clients' : lang === 'ar' ? 'متابعة طلبات الزبائن' : 'Customer inquiry tracking',
      cardBgClass: 'bg-[#141414]',
      cardTextClass: 'text-[#FFFFFF]',
      markColor: '#FFFFFF',
      sizeClass: 'w-[172px] h-[220px]',
      popSide: 'start',
    },
    {
      id: 'unaligned',
      label: lang === 'fr' ? 'Équipe alignée' : lang === 'ar' ? 'تناسق الفريق' : 'Team alignment',
      quote:
        lang === 'fr'
          ? 'Sans règles écrites, chacun improvise à sa manière chaque matin.'
          : lang === 'ar'
            ? 'دون قواعد مكتوبة، يجتهد كل موظف بطريقته الخاصة كل صباح.'
            : 'Without written rules, every person improvises a different process daily.',
      ctaLabel: lang === 'fr' ? 'Méthode' : lang === 'ar' ? 'المنهجية' : 'Method',
      imageSrc: SITE_CONFIG.images.unalignedTeam,
      imageAlt: lang === 'fr' ? 'Équipe en réunion d’alignement' : lang === 'ar' ? 'فريق عمل ينظم المهام' : 'Team aligning roles',
      cardBgClass: 'bg-[#FFFFFF]',
      cardTextClass: 'text-[#0D0D0D]',
      markColor: '#0D0D0D',
      sizeClass: 'w-[184px] h-[232px]',
      popSide: 'end',
    },
    {
      id: 'audit',
      label: lang === 'fr' ? 'Audit sur site' : lang === 'ar' ? 'معاينة ميدانية' : 'Floor audit',
      quote:
        lang === 'fr'
          ? 'On ne devine rien depuis un bureau : on observe vos ventes et vos stocks sur place.'
          : lang === 'ar'
            ? 'لا نخمّن عن بُعد: نراقب المبيعات والمخزون مع فريقك في الميدان.'
            : 'We never guess from a slide deck: we watch real orders and stock on your floor.',
      ctaLabel: lang === 'fr' ? 'Diagnostic' : lang === 'ar' ? 'التشخيص' : 'Diagnostic',
      imageSrc: SITE_CONFIG.images.storyFloorAudit,
      imageAlt: lang === 'fr' ? 'Audit terrain Atrium' : lang === 'ar' ? 'معاينة ميدانية أتريوم' : 'Atrium floor audit',
      cardBgClass: 'bg-[#FFFFFF]',
      cardTextClass: 'text-[#0D0D0D]',
      markColor: '#0D0D0D',
      sizeClass: 'w-[176px] h-[224px]',
      popSide: 'start',
    },
    {
      id: 'training',
      label: lang === 'fr' ? 'Formation poste' : lang === 'ar' ? 'تدريب عملي' : 'Hands-on coaching',
      quote:
        lang === 'fr'
          ? 'Un outil n’est utile que lorsque chaque employé sait exactement quoi faire.'
          : lang === 'ar'
            ? 'الأداة لا تنجح إلا حين يعرف كل موظف خطواته بدقة في منصبه.'
            : 'Software only works when every staff member knows their exact daily routine.',
      ctaLabel: lang === 'fr' ? 'Phase 03' : lang === 'ar' ? 'المرحلة 03' : 'Phase 03',
      imageSrc: SITE_CONFIG.images.storyHandsOnCoaching,
      imageAlt: lang === 'fr' ? 'Formation pratique sur poste' : lang === 'ar' ? 'تدريب عملي للفريق' : 'Team training session',
      cardBgClass: 'bg-[#FFFFFF]',
      cardTextClass: 'text-[#0D0D0D]',
      markColor: '#0D0D0D',
      sizeClass: 'w-[180px] h-[228px]',
      popSide: 'end',
    },
    {
      id: 'proof',
      label: lang === 'fr' ? 'Manuel remis' : lang === 'ar' ? 'دليل التشغيل' : 'Full handover',
      quote:
        lang === 'fr'
          ? 'Le rapport et les procédures restent à votre nom, zéro dépendance.'
          : lang === 'ar'
            ? 'التقرير ودليل التشغيل يبقيان ملكك الكامل دون أي تبعية.'
            : 'Your report and playbook stay in your name, zero lock-in.',
      ctaLabel: lang === 'fr' ? 'Preuves' : lang === 'ar' ? 'الأدلة' : 'Proof',
      imageSrc: SITE_CONFIG.images.storyManualHandover,
      imageAlt: lang === 'fr' ? 'Remise du rapport écrit Atrium' : lang === 'ar' ? 'تسليم دليل التشغيل المكتوب' : 'Written manual handover',
      cardBgClass: 'bg-[#FFFFFF]',
      cardTextClass: 'text-[#0D0D0D]',
      markColor: '#0D0D0D',
      sizeClass: 'w-[184px] h-[230px]',
      popSide: 'start',
    },
  ];

  const archItems: ArchCardItem[] = [
    {
      id: 'services',
      title: lang === 'fr' ? 'Diagnostic Terrain' : lang === 'ar' ? 'تشخيص ميداني' : 'On-Site Diagnostic',
      actionLabel: lang === 'fr' ? 'Découvrir' : lang === 'ar' ? 'اكتشف' : 'Explore',
      imageSrc: SITE_CONFIG.images.archDiagnosticWalk,
      imageAlt: lang === 'fr' ? 'Audit sur site' : lang === 'ar' ? 'معاينة ميدانية' : 'On-site audit',
      accentBgClass: 'bg-[#141414]',
      markColor: '#FFFFFF',
    },
    {
      id: 'platform',
      title: lang === 'fr' ? 'Plateforme Atrium' : lang === 'ar' ? 'منصة أتريوم' : 'Atrium Platform',
      actionLabel: lang === 'fr' ? '16 secteurs' : lang === 'ar' ? '16 قطاعاً' : '16 sectors',
      imageSrc: SITE_CONFIG.images.platformOwner,
      imageAlt: lang === 'fr' ? 'Application de gestion Atrium' : lang === 'ar' ? 'تطبيق أتريوم للتسيير' : 'Atrium management app',
      accentBgClass: 'bg-[#141414]',
      markColor: '#FFFFFF',
    },
    {
      id: 'scorecard',
      title: lang === 'fr' ? 'Test 2 Minutes' : lang === 'ar' ? 'تقييم دقيقتين' : '2-Min Scorecard',
      actionLabel: lang === 'fr' ? 'Démarrer' : lang === 'ar' ? 'ابدأ الآن' : 'Start test',
      imageSrc: SITE_CONFIG.images.archScorecardCheck,
      imageAlt: lang === 'fr' ? 'Évaluation rapide des piliers' : lang === 'ar' ? 'تقييم سريع لركائز الشركة' : 'Quick pillar assessment',
      accentBgClass: 'bg-[#141414]',
      markColor: '#FFFFFF',
    },
  ];

  const handleStorySelect = (storyId: string) => {
    if (storyId === 'services') onNavigate('method', 'home_story_services', 'family-customers');
    else if (storyId === 'proof') onNavigate('proof', 'home_story_proof');
    else if (storyId === 'unaligned') onNavigate('method', 'home_story_unaligned', 'family-owner-people');
    else if (storyId === 'audit') onNavigate('method', 'home_story_audit', 'wwd-deliver');
    else onNavigate('method', `home_story_${storyId}`, 'family-money');
  };

  return (
    <div className="relative bg-[#FFFFFF] text-[#0D0D0D]">
      {/* 1. PREMOTIO CONTINUOUS 32-IMAGE HERO -> TILTED 3D MOSAIC SCROLL TRANSITION */}
      <div className="relative z-[1]">
        <PremotioScrollShowcase lang={lang} onNavigate={onNavigate} />
      </div>

      <div className="relative z-[2]">
        {/* 2. EVERYDAY PAIN / RECOGNITION — rises seamlessly beneath the departing upward cascade */}
        <section
          data-color-zone="stories"
          data-zone-tone="light"
          className="relative bg-transparent pt-4 sm:pt-8 lg:pt-0 lg:-mt-[18vh] pb-16 sm:pb-24"
        >
          <FloatingFieldStories
            isRtl={isRtl}
            title={
              lang === 'fr'
                ? 'Des moments que vous reconnaissez.'
                : lang === 'ar'
                  ? 'مواقف يومية تعرفها جيداً.'
                  : 'Moments every owner knows.'
            }
            ctaLabel={
              lang === 'fr'
                ? 'Voir la méthode complète'
                : lang === 'ar'
                  ? 'استكشف المنهجية الكاملة'
                  : 'See the full method'
            }
            readLabel={lang === 'fr' ? 'Lire' : lang === 'ar' ? 'اقرأ' : 'Read'}
            stories={fieldStories}
            onCtaClick={() => onNavigate('method', 'home_stories_method')}
            onSelectStory={handleStorySelect}
          />
        </section>

        {/* 3. UNIFIED MANIFESTO STATEMENT + OPTICAL ZOOM-THROUGH PORTAL */}
        <EditorialManifestoPortal
          lang={lang}
          imageSrc={SITE_CONFIG.images.atriumInterior}
          imageAlt={
            lang === 'fr'
              ? 'Espace de travail calme et organisé Atrium'
              : lang === 'ar'
                ? 'مساحة عمل هادئة ومنظمة مع أتريوم'
                : 'Calm, structured Atrium workspace'
          }
          onNavigate={onNavigate}
        />

        {/* 4. TRIPOD-LOCKED OPTICAL DAYLIGHT DISSOLVE (AVANT / APRÈS) */}
        <FieldShiftShowcase
          lang={lang}
          isRtl={isRtl}
          bgClass="bg-[#FFFFFF]"
          beforeSrc={SITE_CONFIG.images.projectsShiftBefore}
          afterSrc={SITE_CONFIG.images.projectsShiftAfter}
          onExploreSector={() => onNavigate('platform', 'home_shift_projects', 'project_milestone')}
        />

        {/* 5–6. UNIFIED ORBITAL RING -> 16-SECTOR GRID -> DOSSIER PEEL -> PINNED METHOD STAGE (desktop) */}
        <SectorOrbitCarousel
          lang={lang}
          isRtl={isRtl}
          onSelectSector={(sectorId) =>
            onNavigate('platform', `home_sector_${sectorId}`, sectorId)
          }
          onExploreAll={() => onNavigate('platform', 'home_sector_explore')}
          methodBridge={{
            title:
              lang === 'fr'
                ? 'Notre méthode'
                : lang === 'ar'
                  ? 'منهجيتنا'
                  : 'Our Method',
            exploreLabel: t(HOME_COPY.phasesShort.linkLabel, lang),
            onExploreAll: () => onNavigate('method', 'home_phases_method'),
            onSelectPhase: (phaseId) => {
              const anchorMap: Record<string, string> = {
                'phase-01': 'family-money',
                'phase-02': 'family-systems-growth',
                'phase-03': 'family-owner-people',
                'phase-04': 'wwd-deliver',
              };
              onNavigate('method', `home_phase_${phaseId}`, anchorMap[phaseId] || 'wwd-deliver');
            },
          }}
          pathsBridge={{
            title:
              lang === 'fr'
                ? 'Trois façons de démarrer.'
                : lang === 'ar'
                  ? 'ثلاث طرق بسيطة للبدء.'
                  : 'Three clear ways to start.',
            items: archItems,
            onSelect: (id) => {
              if (id === 'services') onNavigate('method', 'home_arch_services', 'wwd-deliver');
              else if (id === 'platform') onNavigate('platform', 'home_arch_platform');
              else onNavigate('scorecard', 'home_arch_scorecard');
            },
          }}
        />

        {/* 6b. MOBILE / TABLET & REDUCED-MOTION VERTICAL METHOD CHAPTERS */}
        <MethodStageShowcase
          lang={lang}
          isRtl={isRtl}
          mobileOnly
          bgClass="bg-[#FFFFFF]"
          title={
            lang === 'fr'
              ? 'Notre méthode'
              : lang === 'ar'
                ? 'منهجيتنا'
                : 'Our Method'
          }
          exploreLabel={t(HOME_COPY.phasesShort.linkLabel, lang)}
          onExploreAll={() => onNavigate('method', 'home_phases_method')}
          onSelectPhase={(phaseId) => {
            const anchorMap: Record<string, string> = {
              'phase-01': 'family-money',
              'phase-02': 'family-systems-growth',
              'phase-03': 'family-owner-people',
              'phase-04': 'wwd-deliver',
            };
            onNavigate('method', `home_phase_${phaseId}`, anchorMap[phaseId] || 'wwd-deliver');
          }}
        />

        {/* 7. DECISION CHAPTER: THREE WAYS TO START (mobile/tablet & reduced-motion fallback; unified on desktop) */}
        <section
          data-color-zone="paths"
          data-zone-tone="light"
          className={
            prefersReduced
              ? 'relative bg-[#FFFFFF] py-24 sm:py-32 lg:py-40'
              : 'relative bg-[#FFFFFF] py-24 sm:py-32 lg:hidden'
          }
        >
          <ArchTrioBand
            title={
              lang === 'fr'
                ? 'Trois façons de démarrer.'
                : lang === 'ar'
                  ? 'ثلاث طرق بسيطة للبدء.'
                  : 'Three clear ways to start.'
            }
            items={archItems}
            onSelect={(id) => {
              if (id === 'services') onNavigate('method', 'home_arch_services', 'wwd-deliver');
              else if (id === 'platform') onNavigate('platform', 'home_arch_platform');
              else onNavigate('scorecard', 'home_arch_scorecard');
            }}
          />
        </section>

        {/* 8. BORDERLESS MINIMAL FAQ */}
        <MinimalFaqSection
          title={t(HOME_COPY.faq.title, lang)}
          items={HOME_COPY.faq.items.slice(0, 4)}
          lang={lang}
          bgClass="bg-[#FFFFFF]"
          dataColorZone="faq"
          hideDividers
          action={
            <>
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="md"
                onClick={() => onNavigate('contact', 'home_faq_cta')}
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
                onClick={() => onNavigate('scorecard', 'home_faq_scorecard')}
              >
                {t(NAV_COPY.scorecardCta, lang)}
              </AtriumTextButton>
            </>
          }
        />

        {/* 9. PURE WHITE MONOCHROME CLOSING BAND */}
        <section
          ref={closingRef}
          data-color-zone="closing"
          data-zone-tone="light"
          className="relative bg-[#FFFFFF] text-[#0D0D0D] py-28 sm:py-36 lg:py-44"
        >
          <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 text-center">
            <div className="overflow-hidden pb-[0.12em]">
              <motion.h2
                style={prefersReduced ? undefined : { y: closingTitleY }}
                className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] max-w-4xl mx-auto text-balance will-change-transform"
              >
                {t(FINAL_CTA_COPY.title, lang)}
              </motion.h2>
            </div>
            <motion.div
              style={prefersReduced ? undefined : { y: closingCtaY, opacity: closingCtaOpacity }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 will-change-[transform,opacity]"
            >
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                size="lg"
                onClick={() => onNavigate('contact', 'home_closing_cta')}
              >
                {t(NAV_COPY.primaryCta, lang)}
              </AtriumButton>
              <button
                type="button"
                onClick={() => onNavigate('proof', 'home_closing_sample')}
                className="inline-flex items-center text-[14.5px] font-medium tracking-[-0.01em] text-[#0D0D0D]/72 hover:text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/28 hover:decoration-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap"
              >
                {lang === 'fr'
                  ? 'Voir un exemple de rapport'
                  : lang === 'ar'
                    ? 'نموذج التقرير المكتوب'
                    : 'See sample report'}
              </button>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
