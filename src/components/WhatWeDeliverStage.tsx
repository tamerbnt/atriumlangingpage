import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { t } from '../data/content';
import { WWD_IMAGES } from '../data/verbsCatalog';
import { Language, LocalizedText, PageRoute } from '../types';

interface DeliverPillar {
  id: 'clarity' | 'control' | 'autonomy';
  word: LocalizedText;
  description: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  objectPosition: string;
  scenarioId: string;
}

const ANCHOR_LABEL: Record<Language, string> = {
  fr: 'Ce qu’on livre',
  en: 'What we deliver',
  ar: 'ما نُسلّمه',
};

const ACTION_SCENARIO: Record<Language, string> = {
  fr: 'Voir un scénario',
  en: 'View scenario',
  ar: 'شاهد سيناريو',
};

const ACTION_SCORECARD: Record<Language, string> = {
  fr: 'Faire le scorecard',
  en: 'Take scorecard',
  ar: 'ابدأ التقييم',
};

const DELIVER_PILLARS: DeliverPillar[] = [
  {
    id: 'clarity',
    word: {
      fr: 'CLARTÉ',
      en: 'CLARITY',
      ar: 'الوضوح',
    },
    description: {
      fr: 'Savoir enfin où chaque dinar entre et sort.',
      en: 'See where every dinar enters, stays, and leaks.',
      ar: 'اعرف أين يدخل كل دينار وأين يتسرب.',
    },
    image: WWD_IMAGES.money,
    imageAlt: {
      fr: 'Deux responsables vérifiant caisse, reçus et registre le soir',
      en: 'Two managers checking a steel cashbox, receipts, and ledger at night',
      ar: 'مسؤولان يراجعان صندوق المال والإيصالات والسجل ليلاً',
    },
    objectPosition: '55% 55%',
    scenarioId: 'scenario-dist',
  },
  {
    id: 'control',
    word: {
      fr: 'CONTRÔLE',
      en: 'CONTROL',
      ar: 'التحكم',
    },
    description: {
      fr: 'Un seul chiffre juste entre stock, caisse et agences.',
      en: 'One true number across stock, cash, and branches.',
      ar: 'رقم واحد صحيح بين المخزون والصندوق والفروع.',
    },
    image: WWD_IMAGES.systemsGrowth,
    imageAlt: {
      fr: 'Responsable des opérations organisant classeurs et tablette de suivi',
      en: 'Operations manager organizing binders beside a matte tracking tablet',
      ar: 'مدير عمليات يرتب الملفات بجانب جهاز لوحي للمتابعة',
    },
    objectPosition: '54% 26%',
    scenarioId: 'scenario-industry',
  },
  {
    id: 'autonomy',
    word: {
      fr: 'AUTONOMIE',
      en: 'AUTONOMY',
      ar: 'الاستقلالية',
    },
    description: {
      fr: 'Une équipe qui tourne sans vous appeler.',
      en: 'A team that runs without calling you.',
      ar: 'فريق يعمل بانتظام دون انتظار مكالمتك.',
    },
    image: WWD_IMAGES.ownerPeople,
    imageAlt: {
      fr: 'Équipe réunie autour des procédures et plans de travail en atelier',
      en: 'Team gathered around written plans in a workshop at dusk',
      ar: 'فريق مجتمع حول خطط العمل داخل الورشة مساءً',
    },
    objectPosition: '58% 20%',
    scenarioId: 'scenario-health',
  },
];

const SHUTTER_EASE = [0.16, 1, 0.3, 1] as const;

interface WhatWeDeliverStageProps {
  lang: Language;
  onNavigate: (route: PageRoute, sourceLabel?: string, sectionId?: string) => void;
}

export function WhatWeDeliverStage({ lang, onNavigate }: WhatWeDeliverStageProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.28 });
  const hasEntered = Boolean(prefersReduced || isInView);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const selectPillar = (idx: number) => {
    setHasInteracted(true);
    setActiveIndex(idx);
  };

  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section
      id="wwd-deliver"
      ref={sectionRef}
      aria-label={ANCHOR_LABEL[lang]}
      data-zone-tone="dark"
      className="relative bg-[#B8471E] text-[#FFFFFF] min-h-[100svh] flex items-center py-24 lg:py-28 px-6 sm:px-10 xl:px-14 overflow-x-clip"
    >
      <div className="max-w-[1600px] mx-auto w-full">
        {/* Desktop layout: Fixed left anchor + 3 equal columns, pure GPU transform/clip-path motion */}
        <div className="hidden lg:flex items-center gap-10 xl:gap-16 pb-24">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.7, ease: SHUTTER_EASE }}
            className="w-[21%] xl:w-[22%] shrink-0 flex items-center gap-4"
          >
            <img
              src="/brand/mark-on-orange.svg"
              alt=""
              aria-hidden="true"
              className="w-9 h-9 xl:w-10 xl:h-10 object-contain shrink-0 select-none"
            />
            <h2
              className={`font-display font-normal text-[#FFFFFF] whitespace-nowrap ${
                isRtl
                  ? 'text-[clamp(1.65rem,2.1vw,2.3rem)] leading-[1.18]'
                  : 'text-[clamp(1.65rem,2.1vw,2.4rem)] leading-[1.04] tracking-[-0.02em]'
              }`}
            >
              {ANCHOR_LABEL[lang]}
            </h2>
          </motion.div>

          <div className="flex-1 min-w-0 grid grid-cols-3 gap-5 xl:gap-7 pe-4 xl:pe-8">
            {DELIVER_PILLARS.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              const isLast = idx === DELIVER_PILLARS.length - 1;
              const entryDelay = hasInteracted || prefersReduced ? 0 : idx * 0.075;
              const shutterDuration = hasInteracted ? 0.6 : 0.85;

              const targetClip = !hasEntered
                ? 'inset(50% 0% 50% 0%)'
                : isActive
                  ? 'inset(0% 0% 0% 0%)'
                  : 'inset(29% 0% 29% 0%)';

              // Pure transform-only shift — zero font-size animation, zero subpixel vibration
              const activeShiftX = isLast
                ? isRtl
                  ? '-4%'
                  : '4%'
                : isRtl
                  ? '-18%'
                  : '18%';

              return (
                <div
                  key={pillar.id}
                  onMouseEnter={() => selectPillar(idx)}
                  className={`relative min-w-0 ${isActive ? 'z-20' : 'z-10'}`}
                >
                  <button
                    type="button"
                    onClick={() => selectPillar(idx)}
                    onFocus={() => selectPillar(idx)}
                    aria-expanded={isActive}
                    aria-label={t(pillar.word, lang)}
                    className="group relative block w-full h-[360px] xl:h-[430px] text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {/* Masked vertical shutter frame — column width stays fixed */}
                    <motion.div
                      initial={false}
                      animate={{ clipPath: targetClip }}
                      transition={{
                        duration: prefersReduced ? 0.01 : shutterDuration,
                        delay: entryDelay,
                        ease: SHUTTER_EASE,
                      }}
                      className="absolute inset-0 bg-[#141414] overflow-hidden will-change-[clip-path]"
                    >
                      <motion.div
                        initial={false}
                        animate={{
                          scale: !hasEntered ? 1.1 : isActive ? 1 : 1.07,
                        }}
                        transition={{
                          duration: prefersReduced ? 0.01 : shutterDuration + 0.14,
                          delay: entryDelay,
                          ease: SHUTTER_EASE,
                        }}
                        className="w-full h-full will-change-transform"
                      >
                        <ResilientImage
                          src={pillar.image}
                          alt={t(pillar.imageAlt, lang)}
                          className="w-full h-full object-cover"
                          style={{ objectPosition: pillar.objectPosition }}
                          fallbackTitle={t(pillar.word, lang)}
                        />
                      </motion.div>

                      {/* Smooth compositor-only scrim fade */}
                      <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{ opacity: isActive ? 0.36 : 0.56 }}
                        transition={{
                          duration: prefersReduced ? 0.01 : 0.45,
                          ease: SHUTTER_EASE,
                        }}
                        className="absolute inset-0 bg-[#0D0D0D]"
                      />
                    </motion.div>

                    {/* Fixed-size GPU-scaled word — zero reflow, zero hover jitter */}
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                      <motion.span
                        initial={false}
                        animate={{
                          opacity: hasEntered ? 1 : 0,
                          x: isActive ? activeShiftX : '0%',
                          scale: isActive ? 1 : 0.52,
                        }}
                        transition={{
                          duration: prefersReduced ? 0.01 : 0.58,
                          delay: entryDelay,
                          ease: SHUTTER_EASE,
                        }}
                        style={{ transformOrigin: 'center center' }}
                        className={`block whitespace-nowrap will-change-transform font-display font-bold text-[#FFFFFF] drop-shadow-[0_2px_20px_rgba(0,0,0,0.42)] ${
                          isRtl
                            ? 'text-[clamp(2.2rem,3.35vw,3.6rem)] leading-[1.08]'
                            : 'uppercase tracking-[0.025em] text-[clamp(2.25rem,3.3vw,3.75rem)] leading-[1.0]'
                        }`}
                      >
                        {t(pillar.word, lang)}
                      </motion.span>
                    </div>
                  </button>

                  {/* Short, punchy subtitle (subtle editorial indent) + proof links */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: hasEntered && isActive ? 1 : 0,
                      y: hasEntered && isActive ? 0 : 10,
                    }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.38,
                      delay: hasEntered && isActive ? 0.1 : 0,
                      ease: SHUTTER_EASE,
                    }}
                    aria-hidden={!isActive}
                    className={`absolute inset-x-0 top-full pt-8 ${
                      hasEntered && isActive ? 'pointer-events-auto' : 'pointer-events-none select-none'
                    }`}
                  >
                    <p className="text-[15.5px] xl:text-[17px] font-medium leading-[1.48] text-[#FFFFFF] indent-9 xl:indent-11 max-w-[29ch] text-pretty">
                      {t(pillar.description, lang)}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() =>
                          onNavigate('proof', `wwd_deliver_scenario_${pillar.id}`, pillar.scenarioId)
                        }
                        className={`min-h-[36px] inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#FFFFFF] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                          isRtl ? '' : 'uppercase tracking-[0.09em]'
                        }`}
                      >
                        <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{ACTION_SCENARIO[lang]}</span>
                      </button>

                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onNavigate('scorecard', `wwd_deliver_scorecard_${pillar.id}`)}
                        className={`min-h-[36px] inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#FFFFFF] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                          isRtl ? '' : 'uppercase tracking-[0.09em]'
                        }`}
                      >
                        <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{ACTION_SCORECARD[lang]}</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / tablet layout: clean stacked editorial blocks on terracotta */}
        <div className="lg:hidden">
          <div className="flex items-center gap-3.5 mb-12 sm:mb-16">
            <img
              src="/brand/mark-on-orange.svg"
              alt=""
              aria-hidden="true"
              className="w-8 h-8 object-contain shrink-0 select-none"
            />
            <h2
              className={`font-display font-normal text-[#FFFFFF] ${
                isRtl
                  ? 'text-[30px] sm:text-[36px] leading-[1.18]'
                  : 'text-[30px] sm:text-[38px] leading-[1.04] tracking-[-0.02em]'
              }`}
            >
              {ANCHOR_LABEL[lang]}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-7">
            {DELIVER_PILLARS.map((pillar) => (
              <article key={pillar.id} className="group flex flex-col">
                <div className="relative aspect-[4/4.2] w-full bg-[#141414] overflow-hidden">
                  <ResilientImage
                    src={pillar.image}
                    alt={t(pillar.imageAlt, lang)}
                    style={{ objectPosition: pillar.objectPosition }}
                    fallbackTitle={t(pillar.word, lang)}
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/62 via-black/18 to-transparent"
                  />
                  <div className="pointer-events-none absolute inset-x-5 bottom-5">
                    <h3
                      className={`font-display font-bold text-[#FFFFFF] ${
                        isRtl
                          ? 'text-[clamp(2rem,6vw,2.6rem)] leading-[1.08]'
                          : 'uppercase tracking-[0.025em] text-[clamp(2.1rem,5.8vw,2.7rem)] leading-[1.0]'
                      }`}
                    >
                      {t(pillar.word, lang)}
                    </h3>
                  </div>
                </div>

                <p className="mt-5 text-[16px] font-medium leading-[1.5] text-white/95 max-w-[28ch]">
                  {t(pillar.description, lang)}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('proof', `wwd_deliver_scenario_${pillar.id}`, pillar.scenarioId)
                    }
                    className={`min-h-[40px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FFFFFF] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                      isRtl ? '' : 'uppercase tracking-[0.08em]'
                    }`}
                  >
                    <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{ACTION_SCENARIO[lang]}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('scorecard', `wwd_deliver_scorecard_${pillar.id}`)}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FFFFFF] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                      isRtl ? '' : 'uppercase tracking-[0.08em]'
                    }`}
                  >
                    <ChevronIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{ACTION_SCORECARD[lang]}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
