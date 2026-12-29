import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Layers,
  MessageSquare,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { AtriumButton } from '../InteractiveButton';
import { buildWhatsAppUrl } from '../../data/siteConfig';
import { ScorecardRing } from './ScorecardRing';
import type {
  ClientAssessmentSession,
  ClientComputedScore,
  DimensionCode,
  QuizBootstrapPayload,
  QuizLang,
} from './ScorecardTypes';

interface ScorecardResultViewProps {
  mode: 'partial' | 'full';
  score: ClientComputedScore;
  session: ClientAssessmentSession;
  bootstrap: QuizBootstrapPayload;
  quizLang: QuizLang;
  isRtl: boolean;
  copiedLink: boolean;
  canToggleFullPartial: boolean;
  totalAnswered: number;
  totalQuestions: number;
  stage2Count: number;
  onDeepen?: () => void;
  onBookDiagnostic: () => void;
  onPrintReport: () => void;
  onShareWhatsapp: () => void;
  onCopyResumeLink: () => void;
  onStartOver: () => void;
  onSwitchResultView?: (target: 'partial' | 'full') => void;
  onEditStage2?: () => void;
  onExploreFamily?: (familyAnchor: string) => void;
  loadingStage2?: boolean;
  resumeUrl?: string;
}

const DIMENSION_TO_FAMILY: Record<DimensionCode, string> = {
  CUST: 'family-customers',
  MKT: 'family-customers',
  FIN: 'family-money',
  PEOPLE: 'family-owner-people',
  ROUT: 'family-owner-people',
  STRAT: 'family-systems-growth',
  OPS: 'family-systems-growth',
  DATA: 'family-systems-growth',
};

const FLUID_EASE = [0.16, 1, 0.3, 1] as const;

function interpolate(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function ScorecardResultView({
  mode,
  score,
  session,
  bootstrap,
  quizLang,
  isRtl,
  copiedLink,
  canToggleFullPartial,
  totalAnswered,
  totalQuestions,
  stage2Count,
  onDeepen,
  onBookDiagnostic,
  onPrintReport,
  onShareWhatsapp,
  onCopyResumeLink,
  onStartOver,
  onSwitchResultView,
  onEditStage2,
  onExploreFamily,
  loadingStage2 = false,
  resumeUrl = '',
}: ScorecardResultViewProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const ui = bootstrap.uiStrings[quizLang];
  const resultCopy = bootstrap.resultCopy[quizLang];
  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;

  const tr = (fr: string, ar: string, en: string) =>
    quizLang === 'fr' ? fr : quizLang === 'ar' ? ar : en;

  const getDimName = (code: DimensionCode, targetLang: QuizLang): string =>
    bootstrap.dimensions.find((d) => d.code === code)?.name[targetLang] || code;

  const orderedDimensions = bootstrap.dimensions
    .map((dim) => {
      const stats = score.dimensionScores[dim.code];
      return {
        code: dim.code,
        name: dim.name[quizLang],
        score: stats?.score ?? 0,
        answeredCount: stats?.answeredCount ?? 0,
        dontKnowCount: stats?.dontKnowCount ?? 0,
        lowConfidence: Boolean(stats?.lowConfidence),
        isBottleneck: dim.code === score.bottleneckDimension,
      };
    })
    .sort((a, b) => a.score - b.score);

  const selectedCategory = bootstrap.categories.find((c) => c.id === session.categoryId);
  const selectedActivity = bootstrap.activities.find((a) => a.id === session.activityId);
  const selectedPain = bootstrap.profileOptions.mainPains.find((p) => p.id === session.mainPain);
  const selectedBranches = bootstrap.profileOptions.branches.find((b) => b.id === session.branches);

  const visibleLeaks = mode === 'full' ? score.topLeaks.slice(0, 3) : score.topLeaks.slice(0, 2);

  // Pure monochrome stepped scale + explicit band label
  const bandLabelForScore = (value: number) => {
    if (value < 40) return { label: ui.bands.leaking, bar: 'rgba(13, 13, 13, 0.30)', text: 'text-[#0D0D0D]/56' };
    if (value < 75) return { label: ui.bands.patchy, bar: 'rgba(13, 13, 13, 0.58)', text: 'text-[#0D0D0D]/72' };
    return { label: ui.bands.tight, bar: '#0D0D0D', text: 'text-[#0D0D0D]' };
  };

  const routingPath =
    score.routingPathLocalized?.[quizLang] || score.routingPath;
  const routingMessage =
    score.routingMessageLocalized?.[quizLang] || score.routingMessageEn;

  const deltaFromPartial =
    mode === 'full' && session.partialScore
      ? score.overallScore - session.partialScore.overallScore
      : null;

  const bottleneckName = getDimName(score.bottleneckDimension, quizLang);
  const sectorLabel = [selectedCategory?.name[quizLang], selectedActivity?.name[quizLang]]
    .filter(Boolean)
    .join(' — ');
  const linkSuffix = resumeUrl
    ? tr(
        `\nMon lien : ${resumeUrl}`,
        `\nرابط النتيجة: ${resumeUrl}`,
        `\nMy report link: ${resumeUrl}`
      )
    : '';
  const directWhatsappMessage = tr(
    `Bonjour Atrium, je viens de compléter le diagnostic en ligne (${score.overallScore}/100)${sectorLabel ? ` · Secteur : ${sectorLabel}` : ''}. Priorité n°1 : ${bottleneckName}. Je souhaite échanger pour un diagnostic terrain plus précis.${linkSuffix}`,
    `مرحباً أتريوم، أنهيت للتو التقييم الأولي (${score.overallScore}/100)${sectorLabel ? ` · القطاع: ${sectorLabel}` : ''}. الأولوية #1: ${bottleneckName}. أرغب في التواصل معكم لإجراء تشخيص ميداني أدق.${linkSuffix}`,
    `Hello Atrium, I just completed the online scorecard (${score.overallScore}/100)${sectorLabel ? ` · Sector: ${sectorLabel}` : ''}. #1 Priority: ${bottleneckName}. I’d like to discuss a full on-site diagnostic.${linkSuffix}`
  );
  const directWhatsappHref = buildWhatsAppUrl(directWhatsappMessage);

  return (
    <motion.div
      key={`result_${mode}_${quizLang}`}
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: FLUID_EASE }}
      className="space-y-6"
    >
      {/* Top Report Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#0D0D0D]/62 print:text-[#0D0D0D]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tabular font-medium text-[#0D0D0D]">
            {mode === 'full'
              ? tr('Rapport complet', 'التقرير الكامل', 'Full report')
              : tr('Étape 1 sur 2', 'المرحلة 1 من 2', 'Stage 1 of 2')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular tabular-nums" dir="ltr">
            {totalAnswered} / {totalQuestions}
          </span>
          {selectedCategory && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#0D0D0D]">{selectedCategory.name[quizLang]}</span>
            </>
          )}
          {selectedActivity && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[180px] sm:max-w-xs">{selectedActivity.name[quizLang]}</span>
            </>
          )}
          {selectedBranches && mode === 'full' && (
            <>
              <span aria-hidden="true">·</span>
              <span>{selectedBranches.label[quizLang]}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          {canToggleFullPartial && onSwitchResultView && (
            <div
              className="inline-flex items-center p-1 bg-[#ECECEF] rounded-full"
              role="tablist"
              aria-label={tr('Affichage du score', 'عرض النتيجة', 'Score view')}
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'partial'}
                onClick={() => onSwitchResultView('partial')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                  mode === 'partial'
                    ? 'bg-[#1C1C1C] text-[#FFFFFF]'
                    : 'text-[#0D0D0D]/62 hover:text-[#0D0D0D]'
                }`}
              >
                {tr('Étape 1 (8)', 'المرحلة 1 (8)', 'Stage 1 (8)')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'full'}
                onClick={() => onSwitchResultView('full')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                  mode === 'full'
                    ? 'bg-[#1C1C1C] text-[#FFFFFF]'
                    : 'text-[#0D0D0D]/62 hover:text-[#0D0D0D]'
                }`}
              >
                {tr('Complet (22)', 'الكامل (22)', 'Full (22)')}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-2 text-xs font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] cursor-pointer transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{tr('Recommencer', 'إعادة التقييم', 'Start over')}</span>
          </button>
        </div>
      </div>

      {/* DARK MONOCHROME SCORE HERO */}
      <div className="bg-[#141414] border border-white/10 text-[#FFFFFF] rounded-[16px] p-6 sm:p-9 lg:p-11 grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-center">
        <div className="md:col-span-4 flex flex-col items-center gap-3">
          <ScorecardRing
            score={score.overallScore}
            band={score.band}
            bandLabel={ui.bands[score.band]}
          />

          {deltaFromPartial !== null && deltaFromPartial !== 0 && (
            <div className="text-xs font-mono-tabular text-white/58 tabular-nums" dir="ltr">
              {tr(
                `vs étape 1 (${session.partialScore!.overallScore}) : ${deltaFromPartial > 0 ? `+${deltaFromPartial}` : deltaFromPartial}`,
                `مقارنة بالمرحلة 1 (${session.partialScore!.overallScore}): ${deltaFromPartial > 0 ? `+${deltaFromPartial}` : deltaFromPartial}`,
                `vs Stage 1 (${session.partialScore!.overallScore}): ${deltaFromPartial > 0 ? `+${deltaFromPartial}` : deltaFromPartial}`
              )}
            </div>
          )}
        </div>

        <div className="md:col-span-8 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/68">
              <span className="tabular-nums">
                {tr(
                  `${score.leakingDimensionsCount} dimensions sur 8 sous le seuil sain`,
                  `${score.leakingDimensionsCount} من أصل 8 محاور تسجّل تسرّباً`,
                  `${score.leakingDimensionsCount} of 8 dimensions showing leaks`
                )}
              </span>
              {selectedPain && mode === 'full' && (
                <>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="text-white/80">{selectedPain.label[quizLang]}</span>
                </>
              )}
            </div>

            <h1
              className={`font-display font-medium text-[#FFFFFF] text-balance ${
                isRtl
                  ? 'text-xl sm:text-3xl leading-[1.28]'
                  : 'text-2xl sm:text-[2.25rem] leading-[1.04] tracking-[-0.036em]'
              }`}
            >
              {interpolate(resultCopy.headline[score.band], {
                n: score.leakingDimensionsCount,
                bottleneck: getDimName(score.bottleneckDimension, quizLang),
              })}
            </h1>

            <p className="text-sm sm:text-base text-white/78 leading-relaxed max-w-2xl">
              {interpolate(resultCopy.bottleneck, {
                dimension: getDimName(score.bottleneckDimension, quizLang),
              })}
            </p>
          </div>

          {bootstrap.settings.leak_estimate_DA.show_da_estimate && score.daEstimate && (
            <div className="pt-3 border-t border-white/10 text-xs sm:text-sm font-mono-tabular text-white/78">
              {tr(
                `Fourchette mensuelle estimée : ${score.daEstimate.lowDa.toLocaleString('fr-FR')} – ${score.daEstimate.highDa.toLocaleString('fr-FR')} DA`,
                `التقدير الشهري التقريبي: ${score.daEstimate.lowDa.toLocaleString('ar-DZ')} – ${score.daEstimate.highDa.toLocaleString('ar-DZ')} دج`,
                `Estimated monthly range: ${score.daEstimate.lowDa.toLocaleString('en-US')} – ${score.daEstimate.highDa.toLocaleString('en-US')} DA`
              )}
            </div>
          )}

          {/* Single Primary CTA */}
          <div className="pt-1 flex flex-wrap items-center gap-4 print:hidden">
            {mode === 'partial' && onDeepen ? (
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                onDark
                size="lg"
                disabled={loadingStage2}
                onClick={onDeepen}
                className="min-h-[52px] px-7 whitespace-nowrap"
              >
                {loadingStage2
                  ? tr('Préparation...', 'جاري التحضير...', 'Preparing...')
                  : tr(
                      `Approfondir (${stage2Count} questions)`,
                      `تعميق النتيجة (${stage2Count} سؤالاً)`,
                      `Deepen my score (${stage2Count} questions)`
                    )}
              </AtriumButton>
            ) : (
              <AtriumButton
                isRtl={isRtl}
                variant="obsidian"
                onDark
                size="lg"
                onClick={onBookDiagnostic}
                className="min-h-[52px] px-7 whitespace-nowrap"
              >
                {resultCopy.ctaFinal}
              </AtriumButton>
            )}

            {mode === 'partial' ? (
              <button
                type="button"
                onClick={onBookDiagnostic}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-medium text-white/78 hover:text-[#FFFFFF] underline underline-offset-4 decoration-white/30 hover:decoration-white cursor-pointer transition-colors whitespace-nowrap"
              >
                <span>{tr('Ou réserver un diagnostic', 'أو احجز تشخيصاً مباشرة', 'Or book diagnostic directly')}</span>
                <ArrowNext className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            ) : (
              onEditStage2 && (
                <button
                  type="button"
                  onClick={onEditStage2}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-medium text-white/78 hover:text-[#FFFFFF] underline underline-offset-4 decoration-white/30 hover:decoration-white cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>{tr('Revoir mes réponses', 'مراجعة الإجابات', 'Review answers')}</span>
                </button>
              )
            )}
          </div>

          {mode === 'partial' && (
            <p className="text-xs text-white/58 leading-relaxed max-w-xl">
              {resultCopy.partialNote}
            </p>
          )}
        </div>
      </div>

      {/* 8-DIMENSION BREAKDOWN + PRIORITY LEAKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 8-Dimension Horizontal Chart */}
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#0D0D0D]/10 rounded-[16px] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
              {tr('Score par dimension (8)', 'النتيجة حسب المحاور (8)', '8-Dimension Breakdown')}
            </h2>
            <span className="text-xs font-medium text-[#0D0D0D]/56">
              {tr('Du plus fragile au plus solide', 'من الأضعف إلى الأقوى', 'Weakest to strongest')}
            </span>
          </div>

          <div className="divide-y divide-[#0D0D0D]/10">
            {orderedDimensions.map((dim, idx) => {
              const info = bandLabelForScore(dim.score);
              const pct = Math.max(2, Math.min(100, dim.score));
              return (
                <div key={dim.code} className="py-3.5 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-display text-sm font-medium text-[#0D0D0D]">
                        {dim.name}
                      </span>
                      {dim.isBottleneck && (
                        <span className="text-xs font-medium text-[#0D0D0D]/64">
                          {tr('· Priorité n°1', '· الأولوية #1', '· #1 Priority')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2.5 shrink-0">
                      <span className={`text-xs font-medium ${info.text}`}>
                        {info.label}
                      </span>
                      <span
                        className="font-mono-tabular text-sm font-medium text-[#0D0D0D] tabular-nums w-12 text-end"
                        dir="ltr"
                      >
                        {dim.score}/100
                      </span>
                    </div>
                  </div>

                  <div className="relative h-2 rounded-full bg-[#0D0D0D]/8 overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? { scaleX: pct / 100 } : { scaleX: 0 }}
                      animate={{ scaleX: pct / 100 }}
                      transition={{
                        duration: prefersReduced ? 0.01 : 0.42,
                        delay: prefersReduced ? 0 : idx * 0.028,
                        ease: FLUID_EASE,
                      }}
                      style={{
                        backgroundColor: info.bar,
                        transformOrigin: isRtl ? 'right center' : 'left center',
                      }}
                      className="h-full w-full rounded-full"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#0D0D0D]/56 tabular-nums">
                    <span>
                      {tr(
                        `${dim.answeredCount} question${dim.answeredCount > 1 ? 's' : ''} évaluée${dim.answeredCount > 1 ? 's' : ''}`,
                        `${dim.answeredCount} أسئلة مقيّمة`,
                        `${dim.answeredCount} question${dim.answeredCount === 1 ? '' : 's'} scored`
                      )}
                      {dim.dontKnowCount > 0 &&
                        tr(
                          ` · ${dim.dontKnowCount} « Je ne sais pas »`,
                          ` · ${dim.dontKnowCount} «لا أعرف»`,
                          ` · ${dim.dontKnowCount} “Don't know”`
                        )}
                    </span>
                    {mode === 'partial' && dim.lowConfidence && (
                      <span className="font-medium text-[#0D0D0D]/72">
                        {tr('À affiner (Étape 2)', 'للتعميق (المرحلة 2)', 'Refined in Stage 2')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {onExploreFamily && (
            <div className="pt-4 border-t border-[#0D0D0D]/10 print:hidden">
              <button
                type="button"
                onClick={() => onExploreFamily(DIMENSION_TO_FAMILY[score.bottleneckDimension])}
                className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-medium text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/30 hover:decoration-[#0D0D0D] cursor-pointer transition-colors"
              >
                <span>
                  {tr(
                    `Comment nous réglons « ${bottleneckName} »`,
                    `كيف نعالج «${bottleneckName}» عملياً`,
                    `How we fix “${bottleneckName}” on site`
                  )}
                </span>
                <ArrowNext className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Top Leaks + Stage 2 CTA or Routing Recommendation */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#0D0D0D]/10 rounded-[16px] p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
                {mode === 'full'
                  ? tr('Vos 3 fuites prioritaires', 'أهم 3 نقاط تسرّب', 'Your top 3 priority leaks')
                  : tr('Premières fuites détectées', 'أولى نقاط التسرّب', 'First detected leaks')}
              </h2>
              <span className="text-xs font-medium text-[#0D0D0D]/56">
                {tr('Actions rapides', 'خطوات تصحيح سريعة', 'Quick fixes')}
              </span>
            </div>

            {visibleLeaks.length === 0 ? (
              <p className="text-sm text-[#0D0D0D]/64 leading-relaxed">
                {mode === 'full'
                  ? tr(
                      'Aucune fuite critique détectée sur les 22 points évalués. Concentrez-vous sur le suivi quotidien de vos indicateurs.',
                      'لم يتم رصد نقاط تسرّب حرجة في الأسئلة الـ 22. ركّز على متابعة مؤشراتك اليومية.',
                      'No critical leaks flagged across all 22 questions. Focus on daily visibility and consistent routines.'
                    )
                  : tr(
                      'Aucune fuite majeure sur ces 8 premiers points. Passez à l’étape 2 (14 questions) pour vérifier les angles morts.',
                      'لا توجد فجوات كبيرة في الأسئلة الـ 8 الأولى. انتقل للمرحلة 2 (14 سؤالاً) لفحص التفاصيل المخفية.',
                      'No major leaks in these first 8 answers. Run Stage 2 (14 questions) to uncover hidden blind spots.'
                    )}
              </p>
            ) : (
              <div className="divide-y divide-[#0D0D0D]/10">
                {visibleLeaks.map((leak, idx) => (
                  <motion.div
                    key={leak.questionId}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.24,
                      delay: prefersReduced ? 0 : 0.04 + idx * 0.045,
                      ease: FLUID_EASE,
                    }}
                    dir={leak.servedLang === 'ar' ? 'rtl' : 'ltr'}
                    className="py-4 first:pt-1 last:pb-1 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-medium text-[#0D0D0D]/56" dir="ltr">
                        0{idx + 1}.
                      </span>
                      <span className="font-display font-medium text-[#0D0D0D]">
                        {getDimName(leak.dimension, leak.servedLang)}
                      </span>
                      <span aria-hidden="true" className="text-[#0D0D0D]/40">·</span>
                      <span className="text-[#0D0D0D]/56 font-medium">
                        {
                          (
                            bootstrap.resultCopy[leak.servedLang]?.effortText ||
                            resultCopy.effortText
                          )[leak.effort]
                        }
                      </span>
                    </div>

                    <div className="text-xs text-[#0D0D0D]/56 italic leading-relaxed">
                      {leak.servedLang === 'en'
                        ? `“${leak.userAnswerText}”`
                        : `« ${leak.userAnswerText} »`}
                    </div>

                    <p className="text-sm font-medium text-[#0D0D0D] leading-relaxed">
                      {interpolate(
                        bootstrap.resultCopy[leak.servedLang]?.leakLine || resultCopy.leakLine,
                        {
                          leak: leak.leakLabel,
                          quick_win: leak.quickWin,
                          effort_text: (
                            bootstrap.resultCopy[leak.servedLang]?.effortText ||
                            resultCopy.effortText
                          )[leak.effort],
                        }
                      )}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Stage 2 Invite (Partial) OR Routing Recommendation (Full) */}
          {mode === 'partial' && onDeepen ? (
            <div className="bg-[#141414] border border-white/10 text-[#FFFFFF] rounded-[16px] p-6 sm:p-7 space-y-4 print:hidden">
              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-white/78 shrink-0 mt-0.5" strokeWidth={1.75} />
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em]">
                    {tr(
                      `Débloquez le rapport complet (${stage2Count} questions)`,
                      `افتح التقرير الكامل (${stage2Count} سؤالاً إضافياً)`,
                      `Unlock your full report (${stage2Count} more questions)`
                    )}
                  </h3>
                  <p className="text-sm text-white/68 leading-relaxed">
                    {tr(
                      '2 choix rapides (nombre de sites + frein principal) puis 14 questions ciblées sur votre activité pour fiabiliser les 8 scores et obtenir votre feuille de route.',
                      'سؤالان سريعان (عدد الفروع + التحدي الرئيسي) ثم 14 سؤالاً مخصّصاً لنشاطك للحصول على تقييم دقيق وخارطة طريق واضحة.',
                      '2 quick context picks (branch count + main pain) followed by 14 questions tailored to your business to verify all 8 dimensions and unlock your recommended path.'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <AtriumButton
                  type="button"
                  isRtl={isRtl}
                  variant="obsidian"
                  onDark
                  size="md"
                  disabled={loadingStage2}
                  onClick={onDeepen}
                >
                  {loadingStage2
                    ? tr('Préparation...', 'جاري التحضير...', 'Preparing...')
                    : tr('Lancer l’étape 2', 'ابدأ المرحلة 2', 'Start Stage 2')}
                </AtriumButton>
              </div>
            </div>
          ) : (
            <div className="bg-[#141414] border border-white/10 text-[#FFFFFF] rounded-[16px] p-6 sm:p-7 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-medium text-white/58">
                  {tr(
                    'Passer au diagnostic terrain',
                    'الانتقال إلى التشخيص الميداني',
                    'Move to an on-site diagnostic'
                  )}
                </div>
                <h3 className="font-display text-xl font-medium tracking-[-0.025em] text-balance leading-snug">
                  {routingPath}
                </h3>
                <p className="text-sm text-white/78 leading-relaxed">
                  {routingMessage}{' '}
                  {tr(
                    'Écrivez-nous sur WhatsApp ou contactez-nous pour un diagnostic sur site : en 8 à 10 jours ouvrés, nous chiffrons chaque fuite en dinars et priorisons ce qui rapporte d’abord.',
                    'راسلنا عبر واتساب أو تواصل معنا لتشخيص ميداني أدق: خلال 8 إلى 10 أيام عمل في موقعك، نقدّر كل تسرّب بالدينار ونرتّب الأولويات حسب الأثر الفعلي.',
                    'Message us on WhatsApp or get in touch for a deeper on-site diagnostic: in 8 to 10 business days, we size each leak in dinars and rank what pays back first.'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 print:hidden">
                <AtriumButton
                  type="button"
                  isRtl={isRtl}
                  variant="obsidian"
                  onDark
                  size="md"
                  onClick={onBookDiagnostic}
                >
                  {tr(
                    'Nous contacter pour un diagnostic',
                    'تواصل معنا لتشخيص أدق',
                    'Contact us for a full diagnostic'
                  )}
                </AtriumButton>

                {directWhatsappHref && (
                  <AtriumButton
                    href={directWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    isRtl={isRtl}
                    variant="outlined"
                    onDark
                    size="md"
                    icon={<MessageSquare className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
                    onClick={onShareWhatsapp}
                  >
                    {tr(
                      'Écrire sur WhatsApp',
                      'تواصل عبر واتساب',
                      'Chat on WhatsApp'
                    )}
                  </AtriumButton>
                )}
              </div>

              <div className="pt-3 border-t border-white/12 flex flex-wrap items-center gap-x-5 gap-y-2 print:hidden">
                <button
                  type="button"
                  onClick={onPrintReport}
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-white/68 hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{tr('Imprimer / PDF', 'طباعة / PDF', 'Print / Save PDF')}</span>
                </button>

                <button
                  type="button"
                  onClick={onCopyResumeLink}
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-white/68 hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#FFFFFF]" strokeWidth={2} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />}
                  <span>
                    {copiedLink
                      ? tr('Lien copié', 'تم النسخ', 'Copied')
                      : tr('Copier le lien', 'نسخ الرابط', 'Copy link')}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
