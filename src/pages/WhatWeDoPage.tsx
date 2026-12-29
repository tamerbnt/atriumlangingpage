import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { ApproachFocusStage } from '../components/ApproachFocusStage';
import { AtriumButton, AtriumTextButton } from '../components/InteractiveButton';
import { MinimalFaqSection, type MinimalFaqItem } from '../components/MinimalFaqSection';
import { ResilientImage } from '../components/ResilientImage';
import { ScopePrefillPayload } from '../components/ScopeCheck';
import { VerbDetailDrawer } from '../components/VerbDetailDrawer';
import { VerbScrollShowcase } from '../components/VerbScrollShowcase';
import { WhatWeDeliverStage } from '../components/WhatWeDeliverStage';
import { FINAL_CTA_COPY, NAV_COPY, t } from '../data/content';
import {
  VerbEntry,
  VerbFamilyMeta,
  WWD_IMAGES,
} from '../data/verbsCatalog';
import { scrollToElement } from '../lib/smoothScroll';
import { Language, PageRoute } from '../types';

interface WhatWeDoPageProps {
  lang: Language;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

const HERO_BEATS: Record<Language, [string, string, string]> = {
  en: [
    'FROM INSIDE YOUR FLOOR;',
    'CLOSE ENOUGH TO SEE THE LEAK',
    'CLEAR ENOUGH TO FIX IT',
  ],
  fr: [
    'DEPUIS VOTRE TERRAIN ;',
    'ASSEZ PRÈS POUR VOIR LA FUITE',
    'ASSEZ CLAIR POUR LA RÉGLER',
  ],
  ar: [
    'من قلب الميدان؛',
    'قريبون بما يكفي لرؤية التسرب',
    'واضحون بما يكفي لإصلاحه',
  ],
};

const WWD_FAQS: MinimalFaqItem[] = [
  {
    id: 'lock-in',
    q: {
      fr: 'Y a-t-il un engagement de longue durée après le diagnostic ?',
      ar: 'هل يوجد التزام طويل بعد التشخيص؟',
      en: 'Is there any long-term lock-in after the diagnostic?',
    },
    a: {
      fr: 'Aucun. Le diagnostic est indépendant : vous recevez le rapport écrit complet et vous choisissez librement d’exécuter seul ou de poursuivre avec nous.',
      ar: 'لا يوجد أي التزام. التشخيص مستقل تماماً: تستلم التقرير المكتوب وتختار بحرية التنفيذ بنفسك أو إكمال العمل معنا.',
      en: 'None. The Diagnostic stands alone—you own the complete written report and decide freely whether to execute internally or continue with us.',
    },
  },
  {
    id: 'exclusions',
    q: {
      fr: 'Qu’est-ce qui n’est pas inclus dans nos honoraires ?',
      ar: 'ما الذي لا تشمله أتعابكم؟',
      en: 'What is explicitly excluded from your scope?',
    },
    a: {
      fr: 'Le matériel (PC, imprimantes), le budget publicitaire payé aux plateformes et le conseil juridique ou fiscal réglementé.',
      ar: 'الأجهزة (الحواسيب والطابعات)، ميزانية الإعلانات المدفوعة، والاستشارات القانونية أو الضريبية الرسمية.',
      en: 'Hardware purchases, ad spend paid to platforms, and regulated legal or tax counsel.',
    },
  },
  {
    id: 'quote-clarity',
    q: {
      fr: 'Comment est fixé le devis avant le premier jour ?',
      ar: 'كيف يُحدد السعر قبل اليوم الأول؟',
      en: 'How is the quote calculated before starting?',
    },
    a: {
      fr: 'Selon le nombre de sites, la taille de l’équipe et la complexité du stock. Un devis écrit forfaitaire et un calendrier par étape sont signés avant de démarrer.',
      ar: 'حسب عدد الفروع، حجم الفريق وتعقيد المخزون. نوقّع عرض سعر ثابت وجدول مراحل واضح قبل البداية.',
      en: 'Based on site count, team size, and inventory complexity. A fixed written quote and milestone schedule are signed before day one.',
    },
  },
  {
    id: 'payment-terms',
    q: {
      fr: 'Comment se déroulent les paiements et livrables ?',
      ar: 'كيف تتم الدفعات وتسليم المخرجات؟',
      en: 'How do payments and handovers work?',
    },
    a: {
      fr: 'Chaque étape est réglée à la validation d’un livrable écrit concret (rapport, procédures, système déployé, équipe formée). Jamais à l’heure théorique.',
      ar: 'ترتبط كل دفعة بتسليم مخرج واضح ومكتوب (تقرير، إجراءات، نظام جاهز، فريق مدرّب) وليس بساعات نظرية.',
      en: 'Payments tie directly to signed deliverables—report, procedures, live system, trained team—never open-ended hours.',
    },
  },
];

export function WhatWeDoPage({ lang, onNavigate }: WhatWeDoPageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(heroProgress, [0, 1], [1, 1.06]);
  const heroImageY = useTransform(heroProgress, [0, 1], [0, 32]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.72], [1, 0]);
  const heroBeatLeftX = useTransform(heroProgress, [0, 1], [0, isRtl ? 28 : -28]);
  const heroBeatRightX = useTransform(heroProgress, [0, 1], [0, isRtl ? -28 : 28]);

  const [activeVerb, setActiveVerb] = useState<{
    verb: VerbEntry;
    family: VerbFamilyMeta;
  } | null>(null);

  const heroBeats = HERO_BEATS[lang];

  const handleJumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) scrollToElement(el, { offset: -72 });
  };

  return (
    <div className="bg-[#000000] text-[#FFFFFF]">
      {/* 1. CINEMA LETTERBOX HERO (Kiss Branding midline micro-type grammar) */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] bg-[#000000] flex flex-col justify-center items-center px-4 sm:px-8 md:px-14 pt-20 pb-12 overflow-hidden"
      >
        {/* Sharp-edged centered 4:3 documentary plate — expands vertically from center line after text */}
        <div className="relative w-full max-w-[900px] lg:max-w-[980px] aspect-[4/3] overflow-hidden bg-transparent">
          <motion.div
            initial={prefersReduced ? false : { clipPath: 'inset(50% 0% 50% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { duration: 1.15, delay: 0.78, ease: [0.76, 0, 0.24, 1] }
            }
            className="relative w-full h-full will-change-[clip-path]"
          >
            <motion.div
              style={prefersReduced ? undefined : { scale: heroImageScale, y: heroImageY }}
              className="w-full h-full will-change-transform"
            >
              <motion.div
                initial={prefersReduced ? false : { scale: 1.1, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={
                  prefersReduced
                    ? { duration: 0.01 }
                    : { duration: 1.4, delay: 0.78, ease: [0.16, 1, 0.3, 1] }
                }
                className="w-full h-full will-change-transform"
              >
                <ResilientImage
                  src={WWD_IMAGES.hero}
                  alt={
                    lang === 'fr'
                      ? 'Consultant et dirigeant en session de travail à Alger'
                      : lang === 'ar'
                        ? 'مستشار وصاحب شركة في جلسة عمل بالجزائر العاصمة'
                        : 'Consultant and founder in a late-evening working session in Algiers'
                  }
                  priority
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="Atrium"
                />
              </motion.div>
            </motion.div>

            {/* Measured horizontal midline scrim strictly for WCAG legibility of micro-type */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-24 bg-gradient-to-b from-transparent via-black/48 to-transparent"
            />
          </motion.div>
        </div>

        {/* Floating Midline Micro-Type Sequence across the full viewport — arrives first on black */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: heroTextOpacity }}
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-10 px-5 sm:px-10 lg:px-14"
        >
          <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 items-center gap-2 sm:gap-4 text-center sm:text-start">
              <motion.span
                style={prefersReduced ? undefined : { x: heroBeatLeftX }}
                className={isRtl ? 'sm:text-start' : 'sm:text-start'}
              >
                <motion.span
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.01 }
                      : { duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }
                  }
                  className={`inline-block text-[11px] font-medium text-[#FFFFFF] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] ${
                    isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.14em]'
                  }`}
                >
                  {heroBeats[0]}
                </motion.span>
              </motion.span>
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0.01 }
                    : { duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }
                }
                className={`text-[11px] font-medium text-[#FFFFFF] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-center ${
                  isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.14em]'
                }`}
              >
                {heroBeats[1]}
              </motion.span>
              <motion.span
                style={prefersReduced ? undefined : { x: heroBeatRightX }}
                className={isRtl ? 'sm:text-end' : 'sm:text-end'}
              >
                <motion.span
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.01 }
                      : { duration: 0.65, delay: 0.42, ease: [0.16, 1, 0.3, 1] }
                  }
                  className={`inline-block text-[11px] font-medium text-[#FFFFFF] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] ${
                    isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.14em]'
                  }`}
                >
                  {heroBeats[2]}
                </motion.span>
              </motion.span>
            </div>
          </div>
        </motion.div>

        {/* Bottom Action + Scroll Cue inside black bar — arrives quietly as aperture finishes */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { duration: 0.55, delay: 1.45, ease: [0.16, 1, 0.3, 1] }
          }
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-5 sm:gap-7"
        >
          <AtriumButton
            variant="obsidian"
            onDark
            size="sm"
            isRtl={isRtl}
            onClick={() => onNavigate('contact', 'wwd_hero_cta')}
          >
            {t(NAV_COPY.primaryCta, lang)}
          </AtriumButton>
          <button
            type="button"
            onClick={() => handleJumpTo('wwd-verbs')}
            className={`inline-flex items-center gap-2 text-[11px] font-medium text-white/80 hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-white ${
              isRtl ? '' : 'font-mono-tabular uppercase tracking-[0.16em]'
            }`}
          >
            <span>{lang === 'fr' ? 'Défiler' : lang === 'ar' ? 'مرّر للأسفل' : 'Scroll'}</span>
            <ArrowDown className="w-3 h-3" />
          </button>
        </motion.div>
      </section>

      {/* 2. CONTINUOUS SCROLL-DRIVEN OPTICAL VERB SHOWCASE (ALL 32 VERBS) */}
      <VerbScrollShowcase
        lang={lang}
        onSelectVerb={(verb, family) => setActiveVerb({ verb, family })}
      />

      {/* 3. SCROLL-DRIVEN 3-BEAT OPTICAL FOCUS COMPARISON */}
      <ApproachFocusStage lang={lang} onNavigate={onNavigate} />

      {/* 4. ACT II — FULL-BLEED TERRACOTTA: WHAT WE DELIVER, FAQ & CLOSING CTA */}
      <WhatWeDeliverStage lang={lang} onNavigate={onNavigate} />

      {/* 5. FAQ — Terracotta Editorial Surface */}
      <MinimalFaqSection
        lang={lang}
        bgClass="bg-[#B8471E] text-[#FFFFFF]"
        title={
          lang === 'fr'
            ? 'Questions fréquentes.'
            : lang === 'ar'
              ? 'أسئلة شائعة.'
              : 'Common questions.'
        }
        items={WWD_FAQS}
        tone="terracotta"
        hideDividers
        action={
          <>
            <AtriumButton
              variant="obsidian"
              onDark
              size="md"
              isRtl={isRtl}
              onClick={() => onNavigate('contact', 'wwd_faq_cta')}
            >
              {lang === 'fr'
                ? 'Poser une question'
                : lang === 'ar'
                  ? 'اطرح سؤالك'
                  : 'Ask a question'}
            </AtriumButton>
            <AtriumTextButton
              tone="light"
              underlined
              isRtl={isRtl}
              onClick={() => onNavigate('scorecard', 'wwd_faq_scorecard')}
            >
              {t(NAV_COPY.scorecardCta, lang)}
            </AtriumTextButton>
          </>
        }
      />

      {/* 6. QUIET CLOSING CTA — Terracotta Surface */}
      <section
        data-zone-tone="dark"
        className="bg-[#B8471E] text-[#FFFFFF] py-24 sm:py-32"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <h2 className="font-display font-normal text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.022em] text-[#FFFFFF] max-w-2xl text-balance">
            {t(FINAL_CTA_COPY.title, lang)}
          </h2>
          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <AtriumButton
              variant="primary"
              onDark
              size="lg"
              isRtl={isRtl}
              onClick={() => onNavigate('contact', 'wwd_closing_cta')}
            >
              {t(NAV_COPY.primaryCta, lang)}
            </AtriumButton>
            <AtriumTextButton
              tone="light"
              underlined
              isRtl={isRtl}
              onClick={() => onNavigate('scorecard', 'wwd_closing_scorecard')}
            >
              {t(NAV_COPY.scorecardCta, lang)}
            </AtriumTextButton>
          </div>
        </div>
      </section>

      {/* Interactive Verb Monograph Drawer (all 144 CSV questions accessible) */}
      <VerbDetailDrawer
        verb={activeVerb?.verb ?? null}
        family={activeVerb?.family ?? null}
        lang={lang}
        onClose={() => setActiveVerb(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
