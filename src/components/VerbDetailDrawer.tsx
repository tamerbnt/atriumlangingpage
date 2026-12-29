import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { t } from '../data/content';
import { VerbEntry, VerbFamilyMeta } from '../data/verbsCatalog';
import { Language, PageRoute } from '../types';
import { AtriumButton } from './InteractiveButton';
import { ScopePrefillPayload } from './ScopeCheck';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { pauseSmoothScroll, resumeSmoothScroll } from '../lib/smoothScroll';

interface VerbDetailDrawerProps {
  verb: VerbEntry | null;
  family: VerbFamilyMeta | null;
  lang: Language;
  onClose: () => void;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

export function VerbDetailDrawer({
  verb,
  family,
  lang,
  onClose,
  onNavigate,
}: VerbDetailDrawerProps) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const [checkedQuestions, setCheckedQuestions] = useState<number[]>([]);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCheckedQuestions([]);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [verb?.id]);

  useEffect(() => {
    if (!verb) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    pauseSmoothScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      resumeSmoothScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [verb, onClose]);

  const toggleQuestion = (idx: number) => {
    setCheckedQuestions((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleBookWithContext = () => {
    if (!verb || !family) return;
    const verbLabel = t(verb.verb, lang);
    const familyLabel = t(family.title, lang);
    const picked = checkedQuestions
      .map((idx) => verb.questions[idx])
      .filter(Boolean)
      .map((q) => t(q, lang));

    const summaryLines =
      lang === 'fr'
        ? [
            `Sujet prioritaire : ${familyLabel} — ${verbLabel}`,
            picked.length > 0
              ? `Points reconnus : ${picked.join(' / ')}`
              : `Objectif : ${t(verb.solution, lang)}`,
          ]
        : lang === 'ar'
          ? [
              `الأولوية: ${familyLabel} — ${verbLabel}`,
              picked.length > 0
                ? `النقاط المطابقة: ${picked.join(' / ')}`
                : `الهدف: ${t(verb.solution, lang)}`,
            ]
          : [
              `Priority focus: ${familyLabel} — ${verbLabel}`,
              picked.length > 0
                ? `Matched symptoms: ${picked.join(' / ')}`
                : `Goal: ${t(verb.solution, lang)}`,
            ];

    onClose();
    onNavigate('contact', `wwd_verb_${verb.id}`, undefined, {
      packageId: verb.suggestedPackage,
      challengeSummary: summaryLines.join('\n'),
    });
  };

  return (
    <AnimatePresence>
      {verb && family && (
        <div
          className="fixed inset-0 z-50 flex justify-end overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verb-drawer-title"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.2 }}
            onClick={onClose}
            data-lenis-prevent
            className="absolute inset-0 bg-black/78 touch-none"
          />

          <motion.aside
            initial={prefersReduced ? false : { x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? undefined : { x: isRtl ? '-100%' : '100%' }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.34, ease: EDITORIAL_EASE }
            }
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="relative z-10 h-full w-full max-w-[540px] bg-[#0B0B0B] text-[#FFFFFF] flex flex-col overflow-hidden overscroll-contain"
          >
            {/* Top Drawer Bar */}
            <div className="flex items-center justify-between gap-4 px-6 sm:px-8 h-16 shrink-0">
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-white/55 truncate">
                <span>
                  {family.number}. {t(family.title, lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{verb.index}</span>
                {verb.sectorNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{t(verb.sectorNote, lang)}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'fr' ? 'Fermer' : lang === 'ar' ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-white/70 hover:text-[#FFFFFF] hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollBodyRef}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain touch-pan-y px-6 sm:px-8 py-8 space-y-9"
            >
              <div>
                <h2
                  id="verb-drawer-title"
                  className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.04em] leading-[1.02] rtl:leading-[1.2] text-[#FFFFFF]"
                >
                  {t(verb.verb, lang)}
                </h2>
                <p className="mt-4 text-base sm:text-lg text-white/78 leading-relaxed">
                  {t(verb.solution, lang)}
                </p>
              </div>

              {/* Interactive Symptom Checklist (All CSV questions for this verb) */}
              <div className="pt-2">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h3 className="text-xs font-medium text-white/55">
                    {lang === 'fr'
                      ? 'Reconnaissez-vous ces situations ?'
                      : lang === 'ar'
                        ? 'هل تمر بهذه المواقف؟'
                        : 'Sound familiar? Check what applies.'}
                  </h3>
                  {checkedQuestions.length > 0 && (
                    <span className="font-mono-tabular text-xs text-white/75 tabular-nums shrink-0">
                      {checkedQuestions.length}/{verb.questions.length}
                    </span>
                  )}
                </div>

                <ul className="space-y-1">
                  {verb.questions.map((question, idx) => {
                    const checked = checkedQuestions.includes(idx);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleQuestion(idx)}
                          aria-pressed={checked}
                          className="w-full py-4 flex items-start gap-3.5 text-start cursor-pointer group transition-colors hover:bg-white/[0.03] px-2 -mx-2 focus-visible:outline-2 focus-visible:outline-white"
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 shrink-0 border inline-flex items-center justify-center transition-colors ${
                              checked
                                ? 'bg-[#FFFFFF] border-[#FFFFFF] text-[#0B0B0B]'
                                : 'border-white/35 text-transparent group-hover:border-white/70'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </span>
                          <span
                            className={`text-[15px] leading-snug transition-colors ${
                              checked ? 'text-[#FFFFFF]' : 'text-white/78 group-hover:text-white'
                            }`}
                          >
                            {t(question, lang)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Concrete Deliverable (owner_gets) */}
              <div className="pt-2">
                <div className="text-xs font-medium text-white/55">
                  {lang === 'fr'
                    ? 'Ce que vous repartez avec'
                    : lang === 'ar'
                      ? 'ما تستلمه فعلياً'
                      : 'What you walk away with'}
                </div>
                <p className="mt-2.5 text-base font-medium text-[#FFFFFF] leading-relaxed">
                  {t(verb.ownerGets, lang)}
                </p>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="px-6 sm:px-8 py-5 bg-[#0B0B0B] shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <AtriumButton
                variant="primary"
                onDark
                size="md"
                isRtl={isRtl}
                onClick={handleBookWithContext}
                className="flex-1"
              >
                {checkedQuestions.length > 0
                  ? lang === 'fr'
                    ? `Régler ces ${checkedQuestions.length} points`
                    : lang === 'ar'
                      ? `عالِج هذه النقاط (${checkedQuestions.length})`
                      : `Fix these ${checkedQuestions.length} points`
                  : lang === 'fr'
                    ? 'En parler sur site'
                    : lang === 'ar'
                      ? 'ناقش هذا معنا'
                      : 'Fix this with us'}
              </AtriumButton>

              <AtriumButton
                variant="outlined"
                onDark
                size="md"
                hideArrow
                isRtl={isRtl}
                onClick={() => {
                  onClose();
                  onNavigate('scorecard', `wwd_drawer_scorecard_${verb.id}`);
                }}
              >
                {lang === 'fr' ? 'Scorecard gratuit' : lang === 'ar' ? 'التقييم المجاني' : 'Free scorecard'}
              </AtriumButton>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
