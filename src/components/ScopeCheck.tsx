import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { PACKAGES_DATA, t } from '../data/content';
import { SITE_CONFIG } from '../data/siteConfig';
import { Language, PageRoute } from '../types';
import { CountUpNumber, EDITORIAL_EASE } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';

export interface ScopePrefillPayload {
  packageId: string;
  challengeSummary: string;
}

interface ScopeCheckProps {
  lang: Language;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
  variant?: 'embedded' | 'standalone';
}

type TeamSizeKey = 'small' | 'medium' | 'large';
type SalesTrackingKey = 'paper' | 'excel' | 'tool';
type AbsenceKey = 'stops' | 'fires' | 'runs';

const TEAM_OPTIONS: Array<{
  id: TeamSizeKey;
  label: { fr: string; ar: string; en: string };
}> = [
  { id: 'small', label: { fr: '3 à 10', ar: '3 إلى 10', en: '3 to 10' } },
  { id: 'medium', label: { fr: '11 à 25', ar: '11 إلى 25', en: '11 to 25' } },
  { id: 'large', label: { fr: '26 à 50+', ar: '26 إلى 50+', en: '26 to 50+' } },
];

const SALES_TRACKING_OPTIONS: Array<{
  id: SalesTrackingKey;
  score: number;
  label: { fr: string; ar: string; en: string };
}> = [
  {
    id: 'paper',
    score: 25,
    label: {
      fr: 'Cahiers & WhatsApp sans rappel fixe',
      ar: 'دفاتر وواتساب دون موعد ثابت للرد',
      en: 'Notebooks & WhatsApp, no fixed callback',
    },
  },
  {
    id: 'excel',
    score: 55,
    label: {
      fr: 'Fichiers Excel séparés',
      ar: 'ملفات إكسل متفرقة',
      en: 'Separate Excel sheets',
    },
  },
  {
    id: 'tool',
    score: 85,
    label: {
      fr: 'Outil commun suivi chaque jour',
      ar: 'أداة مشتركة يتابعها الجميع يومياً',
      en: 'Shared tool followed every day',
    },
  },
];

const ABSENCE_OPTIONS: Array<{
  id: AbsenceKey;
  score: number;
  label: { fr: string; ar: string; en: string };
}> = [
  {
    id: 'stops',
    score: 20,
    label: {
      fr: 'Tout bloque sans vous',
      ar: 'كل شيء يتوقف دون وجودك',
      en: 'Everything waits on you',
    },
  },
  {
    id: 'fires',
    score: 55,
    label: {
      fr: 'Beaucoup d’urgences par téléphone',
      ar: 'اتصالات يومية لحل مشاكل متكررة',
      en: 'Daily phone emergencies',
    },
  },
  {
    id: 'runs',
    score: 85,
    label: {
      fr: 'L’équipe gère les règles écrites',
      ar: 'الفريق يطبق قواعد العمل المكتوبة',
      en: 'Team follows written rules',
    },
  },
];

function computeSimulator(
  team: TeamSizeKey,
  tracking: SalesTrackingKey,
  absence: AbsenceKey,
  lang: Language
) {
  const trackingScore = SALES_TRACKING_OPTIONS.find((o) => o.id === tracking)!.score;
  const absenceScore = ABSENCE_OPTIONS.find((o) => o.id === absence)!.score;
  const score = Math.round((trackingScore + absenceScore) / 2);

  let packageId: 'diagnostic' | 'social-starter' | 'restructure' | 'retainer' = 'diagnostic';
  if (team === 'small' && tracking === 'paper' && absence !== 'stops') {
    packageId = 'social-starter';
  } else if ((team === 'large' || absence === 'stops') && score < 70) {
    packageId = 'restructure';
  } else if (score >= 75) {
    packageId = 'retainer';
  }

  const pkg = PACKAGES_DATA.find((p) => p.id === packageId) || PACKAGES_DATA[0];

  const teamLabel = t(TEAM_OPTIONS.find((o) => o.id === team)!.label, lang);
  const trackingLabel = t(SALES_TRACKING_OPTIONS.find((o) => o.id === tracking)!.label, lang);
  const absenceLabel = t(ABSENCE_OPTIONS.find((o) => o.id === absence)!.label, lang);

  const challengeSummary =
    lang === 'fr'
      ? `Simulateur accueil (${score}/100) — Équipe : ${teamLabel} · Suivi ventes : ${trackingLabel} · En cas d’absence : ${absenceLabel}.`
      : lang === 'ar'
        ? `نتيجة المحاكي (${score}/100) — الفريق: ${teamLabel} · المتابعة: ${trackingLabel} · عند غيابك: ${absenceLabel}.`
        : `Home simulator (${score}/100) — Team: ${teamLabel} · Sales tracking: ${trackingLabel} · If away: ${absenceLabel}.`;

  const priorityNote =
    trackingScore <= absenceScore
      ? {
          fr: 'Priorité : installer un rappel rapide des demandes et un suivi de chaque devis.',
          ar: 'الأولوية: تثبيت الرد السريع على الطلبات ومتابعة كل عرض سعر.',
          en: 'Priority: install fast customer callbacks and tracking on every quote.',
        }
      : {
          fr: 'Priorité : écrire les rôles de chaque poste pour que le travail avance sans vous.',
          ar: 'الأولوية: كتابة مهام كل منصب حتى يستمر العمل دون تدخلك في كل تفصيل.',
          en: 'Priority: write down clear roles so daily work runs without you.',
        };

  return { score, pkg, priorityNote, challengeSummary };
}

export function ScopeCheck({ lang, onNavigate, variant = 'embedded' }: ScopeCheckProps) {
  const [team, setTeam] = useState<TeamSizeKey>('medium');
  const [tracking, setTracking] = useState<SalesTrackingKey>('paper');
  const [absence, setAbsence] = useState<AbsenceKey>('stops');
  const [resetTick, setResetTick] = useState(0);
  const prefersReduced = useReducedMotion();

  const isRtl = lang === 'ar';
  const { score, pkg, priorityNote, challengeSummary } = computeSimulator(
    team,
    tracking,
    absence,
    lang
  );

  const resetDefaults = () => {
    setTeam('medium');
    setTracking('paper');
    setAbsence('stops');
    setResetTick((prev) => prev + 1);
  };

  return (
    <div className="bg-[#FFFFFF] py-4 sm:py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-3">
        <div>
          <h3 className="font-display text-[clamp(2rem,4vw,3.6rem)] font-medium leading-[0.96] rtl:leading-[1.18] tracking-[-0.042em] text-[#0D0D0D] text-balance">
            {lang === 'fr'
              ? 'Où commencer selon votre quotidien ?'
              : lang === 'ar'
                ? 'من أين تبدأ حسب واقع شركتك؟'
                : 'Where should you start today?'}
          </h3>
        </div>

        <button
          type="button"
          onClick={resetDefaults}
          className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] transition-colors cursor-pointer active:scale-[0.96]"
        >
          <motion.span
            animate={prefersReduced ? undefined : { rotate: -resetTick * 360 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="inline-flex"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-rotate-45" />
          </motion.span>
          <span>{lang === 'fr' ? 'Réinitialiser' : lang === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
        </button>
      </div>

      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 space-y-5">
          {/* Question 1 */}
          <div>
            <div className="text-sm font-semibold text-[#0D0D0D] mb-2.5">
              {lang === 'fr'
                ? '1. Taille de votre équipe'
                : lang === 'ar'
                  ? '1. حجم فريق العمل'
                  : '1. Team size'}
            </div>
            <LayoutGroup id={`scope-team-${variant}`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TEAM_OPTIONS.map((opt) => {
                  const selected = team === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                      onClick={() => setTeam(opt.id)}
                      className={`relative px-4 py-3 rounded-[12px] text-start text-xs sm:text-[13px] font-semibold transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'text-[#FFFFFF]'
                          : 'bg-[#F5F5F7] text-[#0D0D0D] hover:bg-[#ECECEF]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={`scope-team-pill-${variant}`}
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 400, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[12px] bg-[#0D0D0D]"
                        />
                      )}
                      <span className="relative z-10">{t(opt.label, lang)}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Question 2 */}
          <div>
            <div className="text-sm font-semibold text-[#0D0D0D] mb-2.5">
              {lang === 'fr'
                ? '2. Suivi des ventes et demandes'
                : lang === 'ar'
                  ? '2. متابعة المبيعات والطلبات'
                  : '2. Sales and inquiry tracking'}
            </div>
            <LayoutGroup id={`scope-tracking-${variant}`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SALES_TRACKING_OPTIONS.map((opt) => {
                  const selected = tracking === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                      onClick={() => setTracking(opt.id)}
                      className={`relative px-4 py-3 rounded-[12px] text-start text-xs sm:text-[13px] font-semibold transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'text-[#FFFFFF]'
                          : 'bg-[#F5F5F7] text-[#0D0D0D] hover:bg-[#ECECEF]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={`scope-tracking-pill-${variant}`}
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 400, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[12px] bg-[#0D0D0D]"
                        />
                      )}
                      <span className="relative z-10">{t(opt.label, lang)}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Question 3 */}
          <div>
            <div className="text-sm font-semibold text-[#0D0D0D] mb-2.5">
              {lang === 'fr'
                ? '3. Si vous partez une semaine'
                : lang === 'ar'
                  ? '3. إذا غبت أسبوعاً كاملاً'
                  : '3. If you step away for a week'}
            </div>
            <LayoutGroup id={`scope-absence-${variant}`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ABSENCE_OPTIONS.map((opt) => {
                  const selected = absence === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                      onClick={() => setAbsence(opt.id)}
                      className={`relative px-4 py-3 rounded-[12px] text-start text-xs sm:text-[13px] font-semibold transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'text-[#FFFFFF]'
                          : 'bg-[#F5F5F7] text-[#0D0D0D] hover:bg-[#ECECEF]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={`scope-absence-pill-${variant}`}
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 400, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[12px] bg-[#0D0D0D]"
                        />
                      )}
                      <span className="relative z-10">{t(opt.label, lang)}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#141414] text-[#FFFFFF] rounded-[16px] overflow-hidden flex flex-col justify-between">
          <div>
            {/* Dynamic visual matching the recommended starting step */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/25">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pkg.id}
                  initial={prefersReduced ? false : { opacity: 0.3, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0.25 }}
                  transition={
                    prefersReduced ? { duration: 0.01 } : { duration: 0.35, ease: EDITORIAL_EASE }
                  }
                  className="absolute inset-0"
                >
                  <ResilientImage
                    src={
                      pkg.id === 'social-starter'
                        ? SITE_CONFIG.images.socialNoTracking
                        : pkg.id === 'restructure'
                          ? SITE_CONFIG.images.trainingWhiteboard
                          : pkg.id === 'retainer'
                            ? SITE_CONFIG.images.servicesMonthlyRetainer
                            : SITE_CONFIG.images.siteAnalysis
                    }
                    alt={t(pkg.name, lang)}
                    className="w-full h-full object-cover"
                    fallbackTitle={t(pkg.name, lang)}
                  />
                </motion.div>
              </AnimatePresence>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/25 to-transparent"
              />
              <div className="absolute bottom-3 inset-x-6 flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-white/80">
                  {lang === 'fr'
                    ? 'Point de départ conseillé'
                    : lang === 'ar'
                      ? 'الخطوة الأنسب لك'
                      : 'Suggested start'}
                </span>
                <span className="text-[12px] font-medium text-white tabular-nums">
                  <CountUpNumber value={score} suffix=" / 100" />
                </span>
              </div>
            </div>

            <div className="px-6 sm:px-7 pt-3">
              {/* Live Spring Score Gauge */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full rounded-full bg-white/18 overflow-hidden"
              >
                <motion.div
                  className="h-full rounded-full bg-[#FFFFFF]"
                  initial={false}
                  animate={{ width: `${score}%` }}
                  transition={
                    prefersReduced
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 260, damping: 28 }
                  }
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={pkg.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                  transition={
                    prefersReduced ? { duration: 0.01 } : { duration: 0.22, ease: EDITORIAL_EASE }
                  }
                >
                  <div className="mt-5 font-display text-2xl font-medium tracking-[-0.025em] text-[#FFFFFF]">
                    {t(pkg.name, lang)}
                  </div>
                  <p className="mt-1 text-[12.5px] font-medium text-white/60 tabular-nums">
                    {[t(pkg.price, lang), t(pkg.timeline, lang)].filter(Boolean).join(' · ')}
                  </p>

                  <p className="mt-3 text-[14.5px] text-white/80 leading-relaxed">
                    {t(priorityNote, lang)}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-6 space-y-3">
            <button
              type="button"
              onClick={() =>
                onNavigate('contact', `simulator_${pkg.id}_${score}`, undefined, {
                  packageId: pkg.id,
                  challengeSummary,
                })
              }
              className="w-full inline-flex items-center justify-center rounded-full bg-[#FFFFFF] hover:bg-[#EFEFEF] text-[#0D0D0D] px-6 py-3.5 text-[14px] font-medium tracking-[-0.01em] transition-colors cursor-pointer"
            >
              {lang === 'fr'
                ? 'Réserver un diagnostic'
                : lang === 'ar'
                  ? 'احجز تشخيصاً'
                  : 'Book a diagnostic'}
            </button>
            <div className="text-center">
              <button
                type="button"
                onClick={() => onNavigate('scorecard', 'simulator_full_scorecard')}
                className="inline-flex items-center text-[13px] font-medium text-white/70 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors cursor-pointer"
              >
                {lang === 'fr'
                  ? 'Ou faire le scorecard complet (24 questions)'
                  : lang === 'ar'
                    ? 'أو ابدأ التقييم المفصل (24 سؤالاً)'
                    : 'Or take the full 24-question scorecard'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
