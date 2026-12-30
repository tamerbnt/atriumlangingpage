import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FileText } from 'lucide-react';
import { AtriumButton, AtriumTextButton } from '../components/InteractiveButton';
import {
  ClipRevealMedia,
  EDITORIAL_EASE,
  MaskedBlock,
  StaggerReveal,
} from '../components/MotionPrimitives';
import { ResilientImage } from '../components/ResilientImage';
import { DeliverableShowcase } from '../components/RayonUpgrades';
import { SectionHeader } from '../components/SectionHeader';
import { FINAL_CTA_COPY, NAV_COPY, PHASES_DATA, PROOF_COPY, t } from '../data/content';
import { SITE_CONFIG } from '../data/siteConfig';
import { trackEvent } from '../lib/analytics';
import { Language, PageRoute } from '../types';

interface ResultsPageProps {
  lang: Language;
  onNavigate: (route: PageRoute, sourceLabel?: string, sectionId?: string) => void;
}

export function ResultsPage({ lang, onNavigate }: ResultsPageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const [expandedPreview, setExpandedPreview] = useState(true);

  const toggleReportPreview = () => {
    const next = !expandedPreview;
    setExpandedPreview(next);
    if (next) {
      void trackEvent({
        eventName: 'sample_report_view',
        page: 'proof',
        language: lang,
        label: 'proof_sample_report_toggle',
      });
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-[#0D0D0D]">
      {/* 1. WIDE EDITORIAL HERO */}
      <section className="bg-[#FFFFFF] pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionHeader
                as="h1"
                immediate
                theme="light"
                isRtl={isRtl}
                title={t(PROOF_COPY.h1, lang)}
                highlight={t(PROOF_COPY.h1Highlight, lang)}
              />
              <MaskedBlock immediate delay={0.2}>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <AtriumButton
                    isRtl={isRtl}
                    variant="obsidian"
                    size="lg"
                    onClick={() => onNavigate('contact', 'proof_hero_diagnostic')}
                  >
                    {t(NAV_COPY.primaryCta, lang)}
                  </AtriumButton>
                </div>
              </MaskedBlock>
            </div>

            <div className="lg:col-span-6">
              <ClipRevealMedia
                immediate
                delay={0.14}
                className="group/hero aspect-[4/3] lg:aspect-auto lg:h-full min-h-[300px] rounded-[16px] overflow-hidden bg-[#0D0D0D]/[0.03]"
              >
                <ResilientImage
                  src={SITE_CONFIG.images.resultsHandoverHero}
                  alt={
                    lang === 'fr'
                      ? 'Rapport écrit et validation signée remis au dirigeant'
                      : lang === 'ar'
                        ? 'تسليم تقرير مكتوب وخطة عمل مرقمة'
                        : 'Written report and phase approval sheet'
                  }
                  priority
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/hero:scale-[1.04]"
                  fallbackTitle="Atrium Proof"
                />
              </ClipRevealMedia>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ZOOMABLE OUTPUT SHOWCASE */}
      <DeliverableShowcase lang={lang} tone="ivory" />

      {/* 3. ANONYMISED ONE-PAGE SAMPLE REPORT */}
      <section id="sample-report" className="scroll-mt-24 bg-[#FFFFFF] py-20 sm:py-28">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <SectionHeader
            theme="light"
            isRtl={isRtl}
            title={t(PROOF_COPY.sampleReport.title, lang)}
            action={
              <AtriumTextButton
                isRtl={isRtl}
                underlined
                onClick={toggleReportPreview}
              >
                {expandedPreview
                  ? lang === 'fr'
                    ? 'Masquer le détail'
                    : lang === 'ar'
                      ? 'إخفاء التفاصيل'
                      : 'Hide preview'
                  : lang === 'fr'
                    ? 'Voir le détail d’une page'
                    : lang === 'ar'
                      ? 'عرض تفاصيل النموذج'
                      : 'Expand 1-page sample'}
              </AtriumTextButton>
            }
          />

          <AnimatePresence initial={false}>
            {expandedPreview && (
              <motion.div
                key="sample-report-card"
                initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0.01 }
                    : { duration: 0.34, ease: EDITORIAL_EASE }
                }
                className="overflow-hidden"
              >
                <div className="mt-10">
                  <div className="bg-[#FFFFFF] border border-[#0D0D0D]/10 rounded-[16px] p-6 sm:p-10 lg:p-12">
                    <div className="flex items-center gap-3 pb-4">
                      <FileText className="w-5 h-5 text-[#0D0D0D]" strokeWidth={1.75} />
                      <span className="font-display text-lg font-medium tracking-[-0.02em] text-[#0D0D0D]">
                        {lang === 'fr'
                          ? 'Dossier de Diagnostic (8 à 10 jours ouvrés)'
                          : lang === 'ar'
                            ? 'ملف التشخيص الميداني (8 إلى 10 أيام عمل)'
                            : 'Diagnostic Report (8–10 working days)'}
                      </span>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                      {PROOF_COPY.sampleReport.sections.map((sec, sIdx) => (
                        <StaggerReveal
                          key={sec.code}
                          index={sIdx}
                        >
                          <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[#0D0D0D]">
                            {t(sec.title, lang)}
                          </h3>
                          <p className="mt-2 text-sm text-[#0D0D0D]/64 leading-relaxed">
                            {t(sec.note, lang)}
                          </p>
                        </StaggerReveal>
                      ))}
                    </div>

                    <div className="mt-10 flex flex-wrap items-center gap-5">
                      <AtriumButton
                        isRtl={isRtl}
                        variant="obsidian"
                        size="md"
                        onClick={() => onNavigate('contact', 'proof_sample_report_cta')}
                      >
                        {t(NAV_COPY.primaryCta, lang)}
                      </AtriumButton>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 4. WRITTEN SIGN-OFF CHECKLIST */}
      <section className="bg-[#FFFFFF] py-20 sm:py-28">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <SectionHeader
            theme="light"
            isRtl={isRtl}
            title={
              lang === 'fr'
                ? 'Validé par écrit à chaque étape.'
                : lang === 'ar'
                  ? 'مصادقة خطية قبل كل مرحلة.'
                  : 'Signed off before every next step.'
            }
          />

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PHASES_DATA.map((phase, idx) => (
              <StaggerReveal key={phase.id} index={idx}>
                <button
                  type="button"
                  onClick={() => {
                    const anchorMap: Record<string, string> = {
                      'phase-01': 'family-money',
                      'phase-02': 'family-systems-growth',
                      'phase-03': 'family-owner-people',
                      'phase-04': 'wwd-deliver',
                    };
                    onNavigate('method', `proof_phase_${phase.id}`, anchorMap[phase.id] || 'wwd-deliver');
                  }}
                  className="group text-start w-full cursor-pointer"
                >
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] group-hover:underline underline-offset-4">
                    {t(phase.shortTitle, lang)}
                  </h3>
                  <p className="mt-2 text-sm text-[#0D0D0D]/64 leading-relaxed">
                    {t(phase.signOff, lang)}
                  </p>
                </button>
              </StaggerReveal>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <AtriumButton
              isRtl={isRtl}
              variant="obsidian"
              size="md"
              onClick={() => onNavigate('contact', 'proof_signoff_cta')}
            >
              {t(NAV_COPY.primaryCta, lang)}
            </AtriumButton>
          </div>
        </div>
      </section>

      {/* 5. PILOT OFFER */}
      <section className="bg-[#FFFFFF] py-20 sm:py-28">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="rounded-[16px] bg-[#141414] text-[#FFFFFF] border border-white/10 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#FFFFFF]">
                {t(PROOF_COPY.pilotOffer.title, lang)}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-white/74 leading-relaxed">
                {t(PROOF_COPY.pilotOffer.desc, lang)}
              </p>
            </div>
            <div className="shrink-0">
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                onDark
                size="md"
                onClick={() => onNavigate('contact', 'proof_pilot_diagnostic')}
              >
                {t(NAV_COPY.primaryCta, lang)}
              </AtriumButton>
            </div>
          </div>
        </div>
      </section>

      {/* 6. MONOCHROME CLOSING BAND */}
      <section className="bg-[#FFFFFF] pb-20 sm:pb-28">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <div className="bg-[#141414] border border-white/10 text-[#FFFFFF] rounded-[16px] px-7 py-16 sm:px-12 sm:py-24 text-center">
            <h2 className="font-display font-medium text-[clamp(2.2rem,4.6vw,4.25rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#FFFFFF] max-w-3xl mx-auto text-balance">
              {t(FINAL_CTA_COPY.title, lang)}
            </h2>
            <div className="mt-10 flex items-center justify-center">
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                onDark
                size="lg"
                onClick={() => onNavigate('contact', 'proof_closing_cta')}
              >
                {t(NAV_COPY.primaryCta, lang)}
              </AtriumButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
