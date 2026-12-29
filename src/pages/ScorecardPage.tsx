import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  Copy,
  Dumbbell,
  Factory,
  GraduationCap,
  HardHat,
  KeyRound,
  Laptop,
  MessageSquare,
  Scale,
  Search,
  Sprout,
  Stethoscope,
  Truck,
  Utensils,
  Wrench,
} from 'lucide-react';
import { AtriumButton } from '../components/InteractiveButton';
import { ScopePrefillPayload } from '../components/ScopeCheck';
import { ScorecardResultView } from '../components/scorecard/ScorecardResultView';
import type {
  ClientAssessmentSession,
  ClientComputedScore,
  ClientQuizQuestion,
  DimensionCode,
  QuizBootstrapPayload,
  QuizLang,
} from '../components/scorecard/ScorecardTypes';
import { usePageReveal } from '../lib/pageReveal';
import { Language, PageRoute } from '../types';

interface ScorecardPageProps {
  lang: Language;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

type QuizScreen =
  | 'intro'
  | 'fallback_notice'
  | 'p1_category'
  | 'p2_activity'
  | 'p3_team'
  | 'question'
  | 'phone_gate'
  | 'p5_sales'
  | 'partial_result'
  | 'p4_branches'
  | 'p6_pain'
  | 'stage2_question'
  | 'full_result';

const SESSION_STORAGE_KEY = 'atrium_profit_leak_session_token';

const CATEGORY_ICON_MAP: Record<string, typeof Dumbbell> = {
  membership_session: Dumbbell,
  appointment_service: CalendarClock,
  pos_inventory: Utensils,
  project_milestone: Briefcase,
  rental_booking: KeyRound,
  education_cohort: GraduationCap,
  freelance_solo: Laptop,
  b2b_wholesale: Boxes,
  medical_clinic: Stethoscope,
  auto_garage: Wrench,
  real_estate: Building2,
  manufacturing: Factory,
  legal_accounting: Scale,
  logistics_delivery: Truck,
  construction_site: HardHat,
  agriculture_farm: Sprout,
};

// Crisp, low-latency motion curves (zero rubbery layout morphing or slow drag)
const SNAPPY_EASE = [0.16, 1, 0.3, 1] as const;
const TAP_ADVANCE_MS = 115;
const QUICK_SPRING = { type: 'spring' as const, stiffness: 460, damping: 32, mass: 0.65 };
const PROGRESS_SPRING = { type: 'spring' as const, stiffness: 320, damping: 34, mass: 0.7 };

const stepVariants = {
  enter: (custom: { dir: 1 | -1; rtl: boolean; reduced: boolean }) => {
    if (custom.reduced) return { opacity: 1, x: 0 };
    const sign = custom.rtl ? -custom.dir : custom.dir;
    return { opacity: 0, x: sign * 18 };
  },
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, ease: SNAPPY_EASE },
  },
  exit: (custom: { dir: 1 | -1; rtl: boolean; reduced: boolean }) => {
    if (custom.reduced) return { opacity: 0 };
    const sign = custom.rtl ? -custom.dir : custom.dir;
    return {
      opacity: 0,
      x: -sign * 14,
      transition: { duration: 0.12, ease: [0.4, 0, 1, 1] as const },
    };
  },
};

function interpolate(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function mapRoutingToPackageId(priority: number): string {
  if (priority === 2) return 'social-starter';
  if (priority === 4) return 'retainer';
  return 'diagnostic';
}

export function ScorecardPage({ lang, onNavigate }: ScorecardPageProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { revealReady } = usePageReveal();

  const [quizLang, setQuizLang] = useState<QuizLang>(lang);
  const [bootstrap, setBootstrap] = useState<QuizBootstrapPayload | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [apiError, setApiError] = useState('');

  const [screen, setScreen] = useState<QuizScreen>('intro');
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const [session, setSession] = useState<ClientAssessmentSession | null>(null);
  const [stage1Questions, setStage1Questions] = useState<ClientQuizQuestion[]>([]);
  const [stage2Questions, setStage2Questions] = useState<ClientQuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [q2Index, setQ2Index] = useState(0);

  const [startingSession, setStartingSession] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [loadingStage2, setLoadingStage2] = useState(false);
  const [computingFinal, setComputingFinal] = useState(false);
  const [computingPartial, setComputingPartial] = useState(false);

  const [lockedKey, setLockedKey] = useState<string | null>(null);
  const [storedResumeToken, setStoredResumeToken] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [activitySearch, setActivitySearch] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [gateError, setGateError] = useState('');
  const [submittingGate, setSubmittingGate] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const questionStartRef = useRef<number>(Date.now());
  const advanceTimerRef = useRef<number | null>(null);
  const pendingSavesRef = useRef<Set<Promise<unknown>>>(new Set());
  const sessionRef = useRef<ClientAssessmentSession | null>(null);
  sessionRef.current = session;

  const isRtl = quizLang === 'ar';
  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const ArrowPrev = isRtl ? ArrowRight : ArrowLeft;

  const tr = useCallback(
    (fr: string, ar: string, en: string) =>
      quizLang === 'fr' ? fr : quizLang === 'ar' ? ar : en,
    [quizLang]
  );

  const trackSave = useCallback((promise: Promise<unknown>) => {
    pendingSavesRef.current.add(promise);
    promise.finally(() => {
      pendingSavesRef.current.delete(promise);
    });
    return promise;
  }, []);

  const flushPendingSaves = useCallback(async () => {
    if (pendingSavesRef.current.size === 0) return;
    await Promise.allSettled(Array.from(pendingSavesRef.current));
  }, []);

  const scheduleStep = useCallback(
    (fn: () => void) => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      if (prefersReduced) {
        setLockedKey(null);
        fn();
        return;
      }
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        setLockedKey(null);
        fn();
      }, TAP_ADVANCE_MS);
    },
    [prefersReduced]
  );

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const goScreen = useCallback((next: QuizScreen, dir: 1 | -1 = 1) => {
    setApiError('');
    setLockedKey(null);
    setNavDirection(dir);
    setScreen(next);
  }, []);

  useEffect(() => {
    setQuizLang(lang);
  }, [lang]);

  useEffect(() => {
    if (quizLang !== 'ar' || typeof document === 'undefined') return;
    const id = 'atrium-arabic-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }, [quizLang]);

  useEffect(() => {
    const noindex =
      screen === 'partial_result' ||
      screen === 'full_result' ||
      (typeof window !== 'undefined' && window.location.search.includes('resume='));
    window.dispatchEvent(new CustomEvent('atrium-scorecard-robots', { detail: { noindex } }));
  }, [screen]);

  useEffect(() => {
    if (screen === 'question' || screen === 'stage2_question') {
      questionStartRef.current = Date.now();
    }
  }, [screen, qIndex, q2Index]);

  const loadBootstrap = useCallback(async (targetLang: QuizLang) => {
    setLoadingBootstrap(true);
    try {
      const res = await fetch(`/api/quiz/bootstrap?lang=${encodeURIComponent(targetLang)}`);
      const data = (await res.json()) as { ok: boolean } & QuizBootstrapPayload;
      if (data.ok) {
        setBootstrap(data);
      }
    } catch {
      setApiError(
        targetLang === 'fr'
          ? 'Impossible de charger la configuration du diagnostic.'
          : targetLang === 'ar'
            ? 'تعذّر تحميل إعدادات أداة التقييم.'
            : 'Unable to load scorecard configuration.'
      );
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  const restoreSessionByToken = useCallback(async (token: string) => {
    try {
      const res = await fetch(`/api/quiz/sessions/${encodeURIComponent(token)}`);
      if (!res.ok) return false;
      const data = (await res.json()) as {
        ok: boolean;
        assessment: ClientAssessmentSession;
        questions: ClientQuizQuestion[];
        stage2Questions?: ClientQuizQuestion[];
      };
      if (!data.ok || !data.assessment) return false;

      const a = data.assessment;
      const s1 = data.questions || [];
      const s2 = data.stage2Questions || [];

      setSession(a);
      setStage1Questions(s1);
      setStage2Questions(s2);
      setQuizLang(a.requestedLang);
      try {
        window.localStorage.setItem(SESSION_STORAGE_KEY, a.sessionToken);
        setStoredResumeToken(a.sessionToken);
      } catch {
        // Ignore storage errors
      }

      setNavDirection(1);
      if (a.fullScore) {
        setScreen('full_result');
      } else if (s2.length > 0) {
        const firstUnanswered = s2.findIndex((q) => !a.answers[q.id]);
        setQ2Index(firstUnanswered === -1 ? s2.length - 1 : firstUnanswered);
        setScreen('stage2_question');
      } else if (a.partialScore) {
        setScreen('partial_result');
      } else if (a.lead && !a.salesBand) {
        setScreen('p5_sales');
      } else if (s1.length > 0) {
        const firstUnanswered = s1.findIndex((q) => !a.answers[q.id]);
        if (firstUnanswered === -1) {
          setScreen(a.lead ? 'p5_sales' : 'phone_gate');
        } else {
          setQIndex(firstUnanswered);
          setScreen('question');
        }
      } else if (a.categoryId && a.activityId) {
        setScreen('p3_team');
      } else if (a.categoryId) {
        setScreen('p2_activity');
      } else {
        setScreen('p1_category');
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    void loadBootstrap(quizLang);
  }, [loadBootstrap, quizLang]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resumeToken = params.get('resume');
    if (resumeToken) {
      void restoreSessionByToken(resumeToken);
    }
  }, [restoreSessionByToken]);

  const logEvent = useCallback((eventName: string, metadata?: Record<string, unknown>) => {
    const active = sessionRef.current;
    if (!active) return;
    void fetch(`/api/quiz/sessions/${encodeURIComponent(active.sessionToken)}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventName, metadata: metadata || {} }),
    });
  }, []);

  const startFreshSession = async (targetLang: QuizLang, bypassFallbackNotice = false) => {
    if (startingSession) return;
    setApiError('');
    setStartingSession(true);
    try {
      const res = await fetch('/api/quiz/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestedLang: targetLang }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        assessment: ClientAssessmentSession;
        fallbackInfo: QuizBootstrapPayload['fallbackInfo'];
      };
      if (!data.ok) {
        setApiError(
          targetLang === 'fr'
            ? 'Impossible de démarrer la session. Veuillez réessayer.'
            : targetLang === 'ar'
              ? 'تعذّر بدء الجلسة. يرجى المحاولة مجدداً.'
              : 'Could not start session. Please retry.'
        );
        return;
      }

      setSession(data.assessment);
      setStage1Questions([]);
      setStage2Questions([]);
      setQIndex(0);
      setQ2Index(0);
      try {
        window.localStorage.setItem(SESSION_STORAGE_KEY, data.assessment.sessionToken);
        setStoredResumeToken(data.assessment.sessionToken);
      } catch {
        // Ignore
      }

      if (!bypassFallbackNotice && targetLang === 'ar' && data.fallbackInfo.needsFallbackNotice) {
        goScreen('fallback_notice', 1);
      } else {
        goScreen('p1_category', 1);
      }
    } catch {
      setApiError(
        targetLang === 'fr'
          ? 'Erreur réseau lors du démarrage de la session.'
          : targetLang === 'ar'
            ? 'خطأ في الاتصال أثناء بدء الجلسة.'
            : 'Network error starting session.'
      );
    } finally {
      setStartingSession(false);
    }
  };

  const handleFallbackDecision = (choice: 'continue_fallback' | 'switched_en') => {
    const active = sessionRef.current;
    if (!active) return;
    const nextLang: QuizLang = choice === 'switched_en' ? 'en' : quizLang;
    if (choice === 'switched_en') setQuizLang('en');
    trackSave(
      fetch(`/api/quiz/sessions/${encodeURIComponent(active.sessionToken)}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestedLang: nextLang, fallbackChoice: choice }),
      }).catch(() => undefined)
    );
    goScreen('p1_category', 1);
  };

  const patchProfile = useCallback(
    async (
      patch: Partial<{
        categoryId: string;
        activityId: string;
        teamSize: 'solo' | 'team' | 'team6';
        teamSizeRaw: string;
        salesBand: string;
        branches: string;
        mainPain: string;
      }>,
      syncLocalQuestions = false
    ) => {
      const active = sessionRef.current;
      if (!active) return null;
      const req = fetch(
        `/api/quiz/sessions/${encodeURIComponent(active.sessionToken)}/profile`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        }
      )
        .then((r) => r.json())
        .then(
          (data: {
            ok: boolean;
            assessment: ClientAssessmentSession;
            questions: ClientQuizQuestion[];
            stage2Questions?: ClientQuizQuestion[];
          }) => {
            if (!data.ok) return null;
            if (syncLocalQuestions) {
              setSession(data.assessment);
              setStage1Questions(data.questions || []);
              if (Array.isArray(data.stage2Questions)) {
                setStage2Questions(data.stage2Questions);
              }
            }
            return data;
          }
        )
        .catch(() => null);
      return trackSave(req);
    },
    [trackSave]
  );

  // Optimistic instant selection for profile steps (zero lag!)
  const handleSelectCategory = (categoryId: string) => {
    if (lockedKey || !session) return;
    setLockedKey(categoryId);
    setActivitySearch('');
    setSession((prev) => (prev ? { ...prev, categoryId, activityId: null } : prev));
    void patchProfile({ categoryId, activityId: '' }, false);
    scheduleStep(() => goScreen('p2_activity', 1));
  };

  const handleSelectActivity = (activityId: string) => {
    if (lockedKey || !session) return;
    setLockedKey(activityId);
    setSession((prev) => (prev ? { ...prev, activityId } : prev));
    void patchProfile({ activityId }, false);
    scheduleStep(() => goScreen('p3_team', 1));
  };

  const handleSelectTeamSize = async (
    id: string,
    raw: string,
    mappedSize: 'solo' | 'team' | 'team6'
  ) => {
    if (lockedKey || !session || loadingQuestions) return;
    setLockedKey(id);
    setLoadingQuestions(true);
    setSession((prev) => (prev ? { ...prev, teamSize: mappedSize, teamSizeRaw: raw } : prev));
    try {
      await flushPendingSaves();
      const res = (await patchProfile(
        {
          categoryId: sessionRef.current?.categoryId || undefined,
          activityId: sessionRef.current?.activityId || '',
          teamSize: mappedSize,
          teamSizeRaw: raw,
        },
        true
      )) as { questions?: ClientQuizQuestion[] } | null;

      if (res && res.questions && res.questions.length > 0) {
        setQIndex(0);
        setLockedKey(null);
        goScreen('question', 1);
      } else {
        setApiError(
          tr(
            'Impossible de charger les questions. Veuillez réessayer.',
            'تعذّر تحميل الأسئلة. يرجى المحاولة مجدداً.',
            'Unable to load questions. Please retry.'
          )
        );
        setLockedKey(null);
      }
    } finally {
      setLoadingQuestions(false);
    }
  };

  const computeAndOpenFullScore = useCallback(async () => {
    const active = sessionRef.current;
    if (!active) return;
    setComputingFinal(true);
    try {
      await flushPendingSaves();
      const res = await fetch(
        `/api/quiz/sessions/${encodeURIComponent(active.sessionToken)}/score`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: 'full' }),
        }
      );
      const data = (await res.json()) as { ok: boolean; score?: ClientComputedScore };
      if (data.ok && data.score) {
        setSession((prev) =>
          prev ? { ...prev, fullScore: data.score!, status: 'completed' } : prev
        );
        goScreen('full_result', 1);
      } else {
        setApiError(
          tr(
            'Impossible de calculer le score complet. Veuillez réessayer.',
            'تعذّر حساب النتيجة الكاملة. يرجى المحاولة مجدداً.',
            'Could not compute full score. Please retry.'
          )
        );
      }
    } finally {
      setComputingFinal(false);
    }
  }, [flushPendingSaves, goScreen, tr]);

  // Optimistic instant tap-to-advance on ALL 22 questions!
  const handleTapAnswer = useCallback(
    (optionKey: 'A' | 'B' | 'C' | 'D' | null, isDontKnow: boolean) => {
      if (!session || lockedKey || computingFinal) return;
      const isStage2 = screen === 'stage2_question';
      const activeList = isStage2 ? stage2Questions : stage1Questions;
      const activeIdx = isStage2 ? q2Index : qIndex;
      const currentQ = activeList[activeIdx];
      if (!currentQ) return;

      const elapsedMs = Math.max(0, Date.now() - questionStartRef.current);
      const visualKey = isDontKnow ? 'IDK' : optionKey || 'IDK';
      setLockedKey(visualKey);

      // Optimistically save answer into local session state
      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          answers: {
            ...prev.answers,
            [currentQ.id]: {
              questionId: currentQ.id,
              optionKey: isDontKnow ? null : optionKey,
              isDontKnow,
              points: prev.answers[currentQ.id]?.points ?? 0,
              servedLang: currentQ.servedLang,
              timeSpentMs: elapsedMs,
              answeredAt: new Date().toISOString(),
            },
          },
        };
      });

      // Persist asynchronously in background without blocking the UI transition!
      trackSave(
        fetch(`/api/quiz/sessions/${encodeURIComponent(session.sessionToken)}/answers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQ.id,
            optionKey,
            isDontKnow,
            timeSpentMs: elapsedMs,
            servedLang: currentQ.servedLang,
          }),
        }).catch(() => undefined)
      );

      scheduleStep(() => {
        setNavDirection(1);
        if (activeIdx + 1 < activeList.length) {
          if (isStage2) setQ2Index((prev) => prev + 1);
          else setQIndex((prev) => prev + 1);
        } else if (isStage2) {
          void computeAndOpenFullScore();
        } else {
          setScreen('phone_gate');
        }
      });
    },
    [
      computeAndOpenFullScore,
      computingFinal,
      lockedKey,
      q2Index,
      qIndex,
      scheduleStep,
      screen,
      session,
      stage1Questions,
      stage2Questions,
      trackSave,
    ]
  );

  useEffect(() => {
    if (screen !== 'question' && screen !== 'stage2_question') return;
    const isStage2 = screen === 'stage2_question';
    const activeList = isStage2 ? stage2Questions : stage1Questions;
    const activeIdx = isStage2 ? q2Index : qIndex;
    const currentQ = activeList[activeIdx];
    if (!currentQ) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (lockedKey || computingFinal) return;

      if (e.key === '1' && currentQ.options[0]) {
        e.preventDefault();
        handleTapAnswer(currentQ.options[0].optionKey, false);
      } else if (e.key === '2' && currentQ.options[1]) {
        e.preventDefault();
        handleTapAnswer(currentQ.options[1].optionKey, false);
      } else if (e.key === '3' && currentQ.options[2]) {
        e.preventDefault();
        handleTapAnswer(currentQ.options[2].optionKey, false);
      } else if (e.key === '4' && currentQ.options[3]) {
        e.preventDefault();
        handleTapAnswer(currentQ.options[3].optionKey, false);
      } else if (e.key === '5' || e.key === '0') {
        e.preventDefault();
        handleTapAnswer(null, true);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setNavDirection(-1);
        if (isStage2) {
          if (q2Index === 0) setScreen('p6_pain');
          else setQ2Index((i) => i - 1);
        } else {
          if (qIndex === 0) setScreen('p3_team');
          else setQIndex((i) => i - 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    computingFinal,
    handleTapAnswer,
    lockedKey,
    q2Index,
    qIndex,
    screen,
    stage1Questions,
    stage2Questions,
  ]);

  const handlePhoneGateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setGateError('');

    const phoneDigits = leadPhone.replace(/[^\d]/g, '');
    if (leadName.trim().length < 2 || phoneDigits.length < 7) {
      setGateError(
        tr(
          'Veuillez saisir votre nom et un numéro de téléphone / WhatsApp valide.',
          'يرجى كتابة الاسم ورقم هاتف / واتساب صحيح.',
          'Please enter your name and a valid phone / WhatsApp number.'
        )
      );
      return;
    }

    setSubmittingGate(true);
    try {
      const res = await fetch(
        `/api/quiz/sessions/${encodeURIComponent(session.sessionToken)}/lead`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: leadName.trim(),
            phone: leadPhone.trim(),
            email: leadEmail.trim() || undefined,
            website: honeypot,
          }),
        }
      );
      const data = (await res.json()) as {
        ok: boolean;
        lead?: ClientAssessmentSession['lead'];
      };
      if (!data.ok) {
        setGateError(
          tr(
            'Veuillez vérifier votre numéro de téléphone et réessayer.',
            'يرجى التحقق من رقم الهاتف والمحاولة مجدداً.',
            'Please verify your phone number and retry.'
          )
        );
        return;
      }
      if (data.lead) {
        setSession((prev) => (prev ? { ...prev, lead: data.lead! } : prev));
      }
      goScreen('p5_sales', 1);
    } finally {
      setSubmittingGate(false);
    }
  };

  const handleSelectSalesBand = async (bandId: string) => {
    if (!session || lockedKey || computingPartial) return;
    setLockedKey(bandId);
    setComputingPartial(true);
    setSession((prev) => (prev ? { ...prev, salesBand: bandId } : prev));
    try {
      await flushPendingSaves();
      await patchProfile({ salesBand: bandId }, false);
      const scoreRes = await fetch(
        `/api/quiz/sessions/${encodeURIComponent(session.sessionToken)}/score`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: 'partial' }),
        }
      );
      const scoreData = (await scoreRes.json()) as {
        ok: boolean;
        score?: ClientComputedScore;
      };
      if (scoreData.ok && scoreData.score) {
        setSession((prev) => (prev ? { ...prev, partialScore: scoreData.score! } : prev));
        goScreen('partial_result', 1);
      }
    } finally {
      setLockedKey(null);
      setComputingPartial(false);
    }
  };

  const handleStartStage2Flow = () => {
    if (!session) return;
    logEvent('deepen_clicked');
    if (stage2Questions.length > 0 && session.branches && session.mainPain) {
      const nextUnanswered = stage2Questions.findIndex((q) => !session.answers[q.id]);
      setQ2Index(nextUnanswered === -1 ? 0 : nextUnanswered);
      goScreen('stage2_question', 1);
      return;
    }
    goScreen('p4_branches', 1);
  };

  const handleSelectBranches = (branchId: string) => {
    if (lockedKey || !session) return;
    setLockedKey(branchId);
    setSession((prev) => (prev ? { ...prev, branches: branchId } : prev));
    void patchProfile({ branches: branchId }, false);
    scheduleStep(() => goScreen('p6_pain', 1));
  };

  const handleSelectMainPainAndLaunchStage2 = async (painId: string) => {
    if (!session || lockedKey || loadingStage2) return;
    setLockedKey(painId);
    setLoadingStage2(true);
    setSession((prev) => (prev ? { ...prev, mainPain: painId } : prev));
    try {
      await flushPendingSaves();
      await patchProfile(
        { branches: sessionRef.current?.branches || undefined, mainPain: painId },
        false
      );
      const res = await fetch(
        `/api/quiz/sessions/${encodeURIComponent(session.sessionToken)}/stage2`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        }
      );
      const data = (await res.json()) as {
        ok: boolean;
        assessment: ClientAssessmentSession;
        questions: ClientQuizQuestion[];
        stage2Questions: ClientQuizQuestion[];
      };
      if (data.ok && data.stage2Questions?.length > 0) {
        setSession(data.assessment);
        setStage1Questions(data.questions || stage1Questions);
        setStage2Questions(data.stage2Questions);
        const firstUnanswered = data.stage2Questions.findIndex(
          (q) => !data.assessment.answers[q.id]
        );
        setQ2Index(firstUnanswered === -1 ? 0 : firstUnanswered);
        goScreen('stage2_question', 1);
      } else {
        setApiError(
          tr(
            'Impossible de charger l’étape 2. Veuillez réessayer.',
            'تعذّر تحميل المرحلة الثانية. يرجى المحاولة مجدداً.',
            'Unable to load Stage 2 questions. Please retry.'
          )
        );
      }
    } finally {
      setLockedKey(null);
      setLoadingStage2(false);
    }
  };

  const selectedCategory = useMemo(
    () => bootstrap?.categories.find((c) => c.id === session?.categoryId) || null,
    [bootstrap?.categories, session?.categoryId]
  );

  const selectedActivity = useMemo(
    () => bootstrap?.activities.find((a) => a.id === session?.activityId) || null,
    [bootstrap?.activities, session?.activityId]
  );

  const filteredActivities = useMemo(() => {
    if (!bootstrap || !session?.categoryId) return [];
    const list = bootstrap.activities.filter((a) => a.categoryId === session.categoryId);
    const q = normalizeSearchText(activitySearch);
    const matched = q
      ? list.filter(
          (a) =>
            normalizeSearchText(a.name.en).includes(q) ||
            normalizeSearchText(a.name.fr).includes(q) ||
            normalizeSearchText(a.name.ar).includes(q)
        )
      : list;
    return [...matched].sort((a, b) => Number(a.isPlaceholder) - Number(b.isPlaceholder));
  }, [activitySearch, bootstrap, session?.categoryId]);

  const resumeUrl = useMemo(() => {
    if (!session) return '';
    return `${window.location.origin}/scorecard?resume=${encodeURIComponent(session.sessionToken)}`;
  }, [session]);

  const whatsappResumeHref = useMemo(() => {
    if (!resumeUrl) return '#';
    const text =
      quizLang === 'fr'
        ? `Reprendre mon Score Fuites de Profit Atrium : ${resumeUrl}`
        : quizLang === 'ar'
          ? `استكمال مؤشر تسرّب الأرباح من أتريوم: ${resumeUrl}`
          : `Resume my Atrium Profit Leak Score: ${resumeUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [quizLang, resumeUrl]);

  const handleCopyResumeLink = async () => {
    if (!resumeUrl) return;
    try {
      await navigator.clipboard.writeText(resumeUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShareSummaryWhatsapp = () => {
    if (!session || !bootstrap) return;
    const scoreObj = session.fullScore || session.partialScore;
    if (!scoreObj) return;
    logEvent('whatsapp_shared', { stage: scoreObj.stage, score: scoreObj.overallScore });
  };

  const handlePrintReport = () => {
    logEvent('pdf_downloaded');
    window.print();
  };

  const handleBookDiagnostic = () => {
    if (!session || !bootstrap) return;
    const scoreObj = session.fullScore || session.partialScore;
    if (!scoreObj) {
      onNavigate('contact', 'scorecard');
      return;
    }
    logEvent('diagnostic_booking_clicked', {
      stage: scoreObj.stage,
      score: scoreObj.overallScore,
      routingPriority: scoreObj.routingPriority,
    });
    const bn =
      bootstrap.dimensions.find((d) => d.code === scoreObj.bottleneckDimension)?.name[quizLang] ||
      scoreObj.bottleneckDimension;
    const topLeakLabels = scoreObj.topLeaks.slice(0, 3).map((l) => l.leakLabel).join(' / ');
    const summary = tr(
      `Scorecard (${scoreObj.stage === 'full' ? '22/22' : '8/22'}) : ${scoreObj.overallScore}/100. Secteur : ${selectedCategory?.name.fr || '-'} (${selectedActivity?.name.fr || '-'}). Priorité n°1 : ${bn}. Fuites : ${topLeakLabels || '-'}.`,
      `التقييم (${scoreObj.stage === 'full' ? '22/22' : '8/22'}): ${scoreObj.overallScore}/100. القطاع: ${selectedCategory?.name.ar || '-'} (${selectedActivity?.name.ar || '-'}). الأولوية #1: ${bn}. النقاط: ${topLeakLabels || '-'}.`,
      `Scorecard (${scoreObj.stage === 'full' ? '22/22' : '8/22'}): ${scoreObj.overallScore}/100. Sector: ${selectedCategory?.name.en || '-'} (${selectedActivity?.name.en || '-'}). #1 Priority: ${bn}. Leaks: ${topLeakLabels || '-'}.`
    );

    onNavigate('contact', 'scorecard-result', undefined, {
      packageId: mapRoutingToPackageId(scoreObj.routingPriority),
      challengeSummary: summary,
    });
  };

  const getDimName = (code: DimensionCode, targetLang: QuizLang): string =>
    bootstrap?.dimensions.find((d) => d.code === code)?.name[targetLang] || code;

  const ui = bootstrap?.uiStrings[quizLang];
  const isQuestionScreen = screen === 'question' || screen === 'stage2_question';
  const isStage2Screen =
    screen === 'p4_branches' || screen === 'p6_pain' || screen === 'stage2_question';

  const activeQuestions = screen === 'stage2_question' ? stage2Questions : stage1Questions;
  const activeQIndex = screen === 'stage2_question' ? q2Index : qIndex;
  const currentQuestion = isQuestionScreen ? activeQuestions[activeQIndex] : undefined;
  const previousQuestion =
    isQuestionScreen && activeQIndex > 0 ? activeQuestions[activeQIndex - 1] : undefined;

  const showTransitionMicrocopy =
    Boolean(currentQuestion?.transitionMicrocopy) &&
    (activeQIndex === 0 ||
      currentQuestion?.primaryDimension !== previousQuestion?.primaryDimension);

  const totalStage1Taps = 11;
  const stage1StepCount =
    screen === 'p1_category'
      ? 1
      : screen === 'p2_activity'
        ? 2
        : screen === 'p3_team'
          ? 3
          : screen === 'question'
            ? 4 + qIndex
            : totalStage1Taps;
  const stage1Pct = Math.round((stage1StepCount / totalStage1Taps) * 100);

  const stage2ExpectedTotal = stage2Questions.length || 14;
  const stage2StepCount =
    screen === 'p4_branches'
      ? 1
      : screen === 'p6_pain'
        ? 2
        : screen === 'stage2_question'
          ? 3 + q2Index
          : 0;
  const stage2TotalSteps = stage2ExpectedTotal + 2;
  const stage2Pct = Math.round((stage2StepCount / stage2TotalSteps) * 100);

  const totalAnswered = session ? Object.keys(session.answers).length : 0;
  const totalQuizQuestions = (stage1Questions.length || 8) + (stage2Questions.length || 14);

  const isWideContainer =
    screen === 'intro' ||
    screen === 'partial_result' ||
    screen === 'full_result' ||
    screen === 'p1_category' ||
    screen === 'p2_activity';

  const isPersistentCardStep =
    screen === 'p1_category' ||
    screen === 'p2_activity' ||
    screen === 'p3_team' ||
    screen === 'question' ||
    screen === 'phone_gate' ||
    screen === 'p5_sales' ||
    screen === 'p4_branches' ||
    screen === 'p6_pain' ||
    screen === 'stage2_question' ||
    screen === 'fallback_notice';

  const showStageProgressBar =
    screen === 'p1_category' ||
    screen === 'p2_activity' ||
    screen === 'p3_team' ||
    screen === 'question' ||
    screen === 'p4_branches' ||
    screen === 'p6_pain' ||
    screen === 'stage2_question';

  const slideCustom = { dir: navDirection, rtl: isRtl, reduced: prefersReduced };

  const handleBackClick = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
      setLockedKey(null);
    }
    if (screen === 'p1_category') goScreen('intro', -1);
    else if (screen === 'p2_activity') goScreen('p1_category', -1);
    else if (screen === 'p3_team') goScreen('p2_activity', -1);
    else if (screen === 'question') {
      setNavDirection(-1);
      if (qIndex === 0) setScreen('p3_team');
      else setQIndex((i) => i - 1);
    } else if (screen === 'p4_branches') {
      goScreen('partial_result', -1);
    } else if (screen === 'p6_pain') {
      goScreen('p4_branches', -1);
    } else if (screen === 'stage2_question') {
      setNavDirection(-1);
      if (q2Index === 0) setScreen('p6_pain');
      else setQ2Index((i) => i - 1);
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-[#0D0D0D]">
      <section className="bg-[#FFFFFF]">
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          style={isRtl ? { fontFamily: 'var(--font-arabic)' } : undefined}
          className={`mx-auto px-4 sm:px-8 lg:px-12 xl:px-14 pt-24 pb-14 md:pt-28 md:pb-20 min-h-[100dvh] flex flex-col justify-center ${
            isWideContainer ? 'max-w-[1600px]' : 'max-w-4xl'
          }`}
        >
          {loadingBootstrap || !bootstrap || !ui ? (
            <div className="bg-[#FFFFFF] border border-[#0D0D0D]/8 rounded-[16px] p-8 text-center text-sm font-medium text-[#0D0D0D]/62">
              {apiError ||
                tr(
                  'Chargement de votre Score Fuites de Profit...',
                  'جاري تحميل مؤشر تسرّب الأرباح...',
                  'Loading Profit Leak Score...'
                )}
            </div>
          ) : (
            <div className="space-y-4 w-full">
              {apiError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-[12px] bg-[#0D0D0D]/[0.06] border border-[#0D0D0D]/20 text-xs sm:text-sm font-medium text-[#0D0D0D]"
                >
                  {apiError}
                </div>
              )}

              {/* MINIMAL SINGLE-LINE PROGRESS HEADER */}
              {showStageProgressBar && (
                <div className="space-y-3">
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleBackClick}
                      className="group inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-medium text-[#0D0D0D]/56 hover:text-[#0D0D0D] cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <ArrowPrev className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5" strokeWidth={1.75} />
                      <span>{tr('Retour', 'السابق', 'Back')}</span>
                    </button>
                  </div>

                  <div className="relative h-[2px] w-full bg-[#0D0D0D]/10 overflow-hidden" aria-hidden="true">
                    <motion.div
                      initial={false}
                      animate={{
                        scaleX: isStage2Screen
                          ? (40 + stage2Pct * 0.6) / 100
                          : (stage1Pct * 0.4) / 100,
                      }}
                      transition={prefersReduced ? { duration: 0.01 } : PROGRESS_SPRING}
                      style={{ transformOrigin: isRtl ? 'right center' : 'left center' }}
                      className="h-full w-full bg-[#0D0D0D]"
                    />
                  </div>
                </div>
              )}

              {/* MINIMAL PURE-WHITE CENTERED INTRO */}
              {screen === 'intro' && (
                <motion.div
                  key={`intro_${quizLang}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={revealReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  transition={{ duration: 0.28, ease: SNAPPY_EASE }}
                  className="max-w-3xl mx-auto py-12 sm:py-20 text-center flex flex-col items-center gap-8"
                >
                  <div
                    className="inline-flex items-center gap-6 border-b border-[#0D0D0D]/10"
                    role="group"
                    aria-label={tr(
                      'Langue du diagnostic',
                      'لغة التقييم',
                      'Quiz language'
                    )}
                  >
                    {(
                      [
                        { code: 'fr', label: 'Français' },
                        { code: 'ar', label: 'العربية' },
                        { code: 'en', label: 'English' },
                      ] as const
                    ).map((item) => {
                      const active = quizLang === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => setQuizLang(item.code)}
                          className={`relative pb-2.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                            active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/40 hover:text-[#0D0D0D]/76'
                          }`}
                        >
                          {item.label}
                          {active && (
                            <motion.span
                              layoutId={prefersReduced ? undefined : 'scorecard-lang-underline'}
                              transition={QUICK_SPRING}
                              className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#0D0D0D]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-5">
                    <h1
                      className={`font-display font-medium text-[#0D0D0D] text-balance ${
                        isRtl
                          ? 'text-[2.2rem] sm:text-[3.4rem] leading-[1.2]'
                          : 'text-[2.6rem] sm:text-[4rem] leading-[0.94] tracking-[-0.044em]'
                      }`}
                    >
                      {ui.title}
                    </h1>
                    <p
                      className={`text-base sm:text-lg font-medium text-[#0D0D0D]/60 max-w-xl mx-auto ${
                        isRtl ? 'leading-[1.78]' : 'leading-[1.6]'
                      }`}
                    >
                      {ui.promise}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-4 pt-2">
                    <AtriumButton
                      isRtl={isRtl}
                      variant="obsidian"
                      size="lg"
                      disabled={startingSession}
                      onClick={() => void startFreshSession(quizLang)}
                      className="min-h-[54px] px-10 whitespace-nowrap"
                    >
                      {startingSession
                        ? tr('Démarrage...', 'جاري البدء...', 'Starting...')
                        : ui.start}
                    </AtriumButton>

                    {storedResumeToken && (
                      <button
                        type="button"
                        onClick={() => void restoreSessionByToken(storedResumeToken)}
                        className="text-sm font-medium text-[#0D0D0D]/60 hover:text-[#0D0D0D] underline underline-offset-4 decoration-[#0D0D0D]/24 hover:decoration-[#0D0D0D] cursor-pointer transition-colors"
                      >
                        {tr('Reprendre la session sauvegardée', 'استكمال الجلسة المحفوظة', 'Resume saved session')}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* INTERACTIVE QUIZ CARD */}
              {isPersistentCardStep && (
                <div className="relative overflow-hidden bg-[#FFFFFF] border border-[#0D0D0D]/10 rounded-[16px] p-5 sm:p-8 md:p-9">
                  <AnimatePresence mode="wait" custom={slideCustom} initial={false}>
                    {/* FALLBACK NOTICE */}
                    {screen === 'fallback_notice' && (
                      <motion.div
                        key="fallback_notice"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-5"
                      >
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-[#0D0D0D] shrink-0 mt-1" strokeWidth={1.75} />
                          <div className="space-y-1.5">
                            <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
                              تنبيه بخصوص لغة الأسئلة
                            </h2>
                            <p className="text-sm text-[#0D0D0D]/72 leading-relaxed">
                              واجهة الاختبار واختيارات القطاع باللغة العربية، بينما لا تزال بعض الأسئلة قيد المراجعة.
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => handleFallbackDecision('continue_fallback')}
                            className="min-h-[52px] p-4 text-start rounded-[12px] bg-[#1C1C1C] text-[#FFFFFF] font-medium text-sm cursor-pointer hover:bg-[#0D0D0D] transition-colors"
                          >
                            متابعة التقييم
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFallbackDecision('switched_en')}
                            className="min-h-[52px] p-4 text-start rounded-[12px] bg-[#FFFFFF] text-[#0D0D0D] border border-[#0D0D0D]/14 font-medium text-sm cursor-pointer hover:border-[#0D0D0D] transition-colors"
                          >
                            Switch full quiz to English
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* P1: 16 CATEGORIES */}
                    {screen === 'p1_category' && (
                      <motion.div
                        key="p1_category"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-5"
                      >
                        <div className="space-y-1">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-2xl leading-[1.3]'
                                : 'text-xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {tr(
                              'Quel est votre secteur principal ?',
                              'ما هو قطاع نشاطك الرئيسي؟',
                              'Which category matches your business?'
                            )}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {bootstrap.categories.map((cat) => {
                            const Icon = CATEGORY_ICON_MAP[cat.id] || Briefcase;
                            const isTapped = lockedKey === cat.id;
                            return (
                              <motion.button
                                key={cat.id}
                                whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                                type="button"
                                onClick={() => handleSelectCategory(cat.id)}
                                className={`relative overflow-hidden group min-h-[72px] sm:min-h-[78px] px-3.5 py-3 text-start rounded-[12px] border transition-all duration-150 flex items-center gap-3 cursor-pointer ${
                                  isTapped
                                    ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                    : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D] hover:-translate-y-0.5'
                                }`}
                              >
                                <span
                                  className={`w-9 h-9 rounded-[10px] inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                                    isTapped
                                      ? 'bg-[#FFFFFF] text-[#0D0D0D]'
                                      : 'bg-[#FFFFFF] text-[#0D0D0D] group-hover:bg-[#1C1C1C] group-hover:text-[#FFFFFF]'
                                  }`}
                                >
                                  {isTapped ? (
                                    <motion.span
                                      initial={{ scale: 0.5, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={QUICK_SPRING}
                                    >
                                      <Check className="w-4 h-4" strokeWidth={2} />
                                    </motion.span>
                                  ) : (
                                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="font-display text-[14px] font-medium leading-tight truncate">
                                    {cat.name[quizLang]}
                                  </div>
                                  <div
                                    className={`text-[11px] truncate ${
                                      isTapped ? 'text-white/68' : 'text-[#0D0D0D]/56'
                                    }`}
                                  >
                                    {cat.moneyEngine[quizLang]}
                                  </div>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* P2: ACTIVITY PICKER */}
                    {screen === 'p2_activity' && (
                      <motion.div
                        key="p2_activity"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-5"
                      >
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div className="space-y-1">
                            <h2
                              className={`font-display font-medium text-[#0D0D0D] text-balance ${
                                isRtl
                                  ? 'text-xl sm:text-2xl leading-[1.3]'
                                  : 'text-xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                              }`}
                            >
                              {tr(
                                'Précisez votre activité exacte',
                                'حدّد نشاطك بدقة',
                                'Pick your exact activity'
                              )}
                            </h2>
                          </div>
                          <div className="text-xs font-medium text-[#0D0D0D]/56 tabular-nums">
                            {tr(
                              `${filteredActivities.length} activités`,
                              `${filteredActivities.length} نشاطاً`,
                              `${filteredActivities.length} activities`
                            )}
                          </div>
                        </div>

                        <div className="relative">
                          <Search className="w-4 h-4 text-[#0D0D0D]/56 absolute start-4 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                          <input
                            type="text"
                            value={activitySearch}
                            onChange={(e) => setActivitySearch(e.target.value)}
                            placeholder={tr(
                              'Filtrer votre activité (ex: restaurant, clinique, école)...',
                              'ابحث عن نشاطك (مثال: مطعم، عيادة، مدرسة)...',
                              'Filter your activity...'
                            )}
                            className="w-full min-h-[48px] ps-11 pe-4 py-2.5 text-sm bg-[#FFFFFF] text-[#0D0D0D] placeholder:text-[#0D0D0D]/42 border border-[#0D0D0D]/14 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] focus:border-[#0D0D0D] transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[min(360px,calc(100dvh-310px))] overflow-y-auto pe-1">
                          {filteredActivities.length === 0 ? (
                            <div className="sm:col-span-2 lg:col-span-3 p-5 rounded-[12px] bg-[#FFFFFF] border border-[#0D0D0D]/10 text-sm font-medium text-[#0D0D0D]/62 text-center">
                              {tr(
                                'Aucune activité trouvée. Essayez un autre mot-clé.',
                                'لم يتم العثور على نشاط مطابق.',
                                'No matching activity found.'
                              )}
                            </div>
                          ) : (
                            filteredActivities.map((act) => {
                              const isTapped = lockedKey === act.id;
                              return (
                                <motion.button
                                  key={act.id}
                                  whileTap={prefersReduced ? undefined : { scale: 0.978 }}
                                  type="button"
                                  onClick={() => handleSelectActivity(act.id)}
                                  className={`group min-h-[54px] px-4 py-2.5 text-start rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-2.5 cursor-pointer ${
                                    isTapped
                                      ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                      : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D]'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="font-display font-medium text-xs sm:text-sm leading-snug truncate">
                                      {act.name[quizLang]}
                                    </div>
                                    {act.variantGroupId && (
                                      <div
                                        className={`text-[11px] font-medium ${
                                          isTapped ? 'text-white/68' : 'text-[#0D0D0D]/56'
                                        }`}
                                      >
                                        {tr('Questions dédiées', 'أسئلة مخصّصة', 'Tailored questions')}
                                      </div>
                                    )}
                                  </div>
                                  {isTapped ? (
                                    <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" strokeWidth={2} />
                                  ) : (
                                    <ArrowNext className="w-3.5 h-3.5 text-[#0D0D0D]/42 group-hover:text-[#0D0D0D] transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 shrink-0" strokeWidth={1.75} />
                                  )}
                                </motion.button>
                              );
                            })
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* P3: TEAM SIZE */}
                    {screen === 'p3_team' && (
                      <motion.div
                        key="p3_team"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-6"
                      >
                        <div className="space-y-1.5">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-3xl leading-[1.3]'
                                : 'text-2xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {tr(
                              'Combien de personnes travaillent dans l’entreprise ?',
                              'كم عدد الأشخاص العاملين في المؤسسة؟',
                              'How many people work in the business?'
                            )}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {bootstrap.profileOptions.teamSizes.map((opt, idx) => {
                            const mapped: 'solo' | 'team' | 'team6' =
                              opt.id === 'solo' ? 'solo' : opt.id === 'team' ? 'team' : 'team6';
                            const isTapped = lockedKey === opt.id;
                            return (
                              <motion.button
                                key={opt.id}
                                whileTap={prefersReduced ? undefined : { scale: 0.978 }}
                                type="button"
                                disabled={loadingQuestions}
                                onClick={() => void handleSelectTeamSize(opt.id, opt.raw, mapped)}
                                className={`group min-h-[70px] p-5 text-start rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer disabled:opacity-75 ${
                                  isTapped
                                    ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                    : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D] hover:-translate-y-0.5'
                                }`}
                              >
                                <div className="flex items-center gap-3.5">
                                  <span
                                    dir="ltr"
                                    className={`w-7 h-7 rounded-[8px] inline-flex items-center justify-center font-mono-tabular text-xs font-medium transition-colors ${
                                      isTapped
                                        ? 'bg-[#FFFFFF] text-[#0D0D0D]'
                                        : 'bg-[#FFFFFF] border border-[#0D0D0D]/12 text-[#0D0D0D]/72 group-hover:bg-[#1C1C1C] group-hover:border-[#1C1C1C] group-hover:text-[#FFFFFF]'
                                    }`}
                                  >
                                    {isTapped ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : idx + 1}
                                  </span>
                                  <span className="font-display text-lg font-medium tracking-[-0.02em]">
                                    {opt.label[quizLang]}
                                  </span>
                                </div>
                                <ArrowNext
                                  className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${
                                    isTapped ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]/56 group-hover:text-[#0D0D0D]'
                                  }`}
                                  strokeWidth={1.75}
                                />
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* STAGE 1 & STAGE 2 SHARED QUESTION VIEW */}
                    {isQuestionScreen && currentQuestion && (
                      <motion.div
                        key={`${screen}_${currentQuestion.id}_${activeQIndex}`}
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                      >
                        {computingFinal ? (
                          <div className="py-14 flex flex-col items-center justify-center text-center gap-4">
                            <div className="flex items-center gap-1.5" aria-hidden="true">
                              {[0, 1, 2].map((bar) => (
                                <motion.span
                                  key={bar}
                                  animate={{ scaleY: [0.4, 1, 0.4] }}
                                  transition={{
                                    duration: 0.7,
                                    repeat: Infinity,
                                    delay: bar * 0.14,
                                    ease: 'easeInOut',
                                  }}
                                  className="w-1.5 h-7 rounded-full bg-[#0D0D0D]"
                                />
                              ))}
                            </div>
                            <div className="space-y-1">
                              <div className="font-display text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
                                {tr(
                                  'Génération de votre rapport complet...',
                                  'جاري إعداد تقريرك الكامل...',
                                  'Building your complete report...'
                                )}
                              </div>
                              <p className="text-sm font-medium text-[#0D0D0D]/56">
                                {tr(
                                  'Analyse des 22 réponses sur les 8 dimensions.',
                                  'تحليل الإجابات الـ 22 عبر المحاور الثمانية.',
                                  'Scoring all 22 answers across 8 dimensions.'
                                )}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div
                              dir={currentQuestion.servedLang === 'ar' ? 'rtl' : 'ltr'}
                              style={
                                currentQuestion.servedLang === 'ar'
                                  ? { fontFamily: 'var(--font-arabic)' }
                                  : undefined
                              }
                            >
                              <div className="space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#0D0D0D]/56">
                                  <span className="font-medium text-[#0D0D0D]">
                                    {getDimName(
                                      currentQuestion.primaryDimension,
                                      currentQuestion.servedLang
                                    )}
                                  </span>
                                  {showTransitionMicrocopy && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-medium text-[#0D0D0D]/72">
                                        {currentQuestion.transitionMicrocopy}
                                      </span>
                                    </>
                                  )}
                                </div>

                                <h2
                                  className={`font-display font-medium text-[#0D0D0D] text-balance ${
                                    currentQuestion.servedLang === 'ar'
                                      ? 'text-[1.4rem] sm:text-[1.8rem] md:text-[1.95rem] leading-[1.38]'
                                      : 'text-[1.45rem] sm:text-[1.85rem] md:text-[2.1rem] leading-[1.08] tracking-[-0.032em]'
                                  }`}
                                >
                                  {currentQuestion.prompt}
                                </h2>
                              </div>

                              <div className="mt-6 sm:mt-7 grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                                {currentQuestion.options.map((opt, idx) => {
                                  const previouslyAnswered =
                                    session?.answers[currentQuestion.id]?.optionKey ===
                                    opt.optionKey;
                                  const isLocked = lockedKey === opt.optionKey;
                                  const isActive = isLocked || (!lockedKey && previouslyAnswered);

                                  return (
                                    <motion.button
                                      key={opt.optionKey}
                                      whileTap={prefersReduced ? undefined : { scale: 0.978 }}
                                      type="button"
                                      onClick={() => handleTapAnswer(opt.optionKey, false)}
                                      className={`relative overflow-hidden group min-h-[64px] sm:min-h-[76px] px-4 py-3.5 sm:px-5 sm:py-4 text-start rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                                        isActive
                                          ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                          : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D] hover:-translate-y-0.5'
                                      }`}
                                    >
                                      {/* Crisp confirmation beam on tap */}
                                      {isLocked && !prefersReduced && (
                                        <motion.span
                                          initial={{ scaleX: 0 }}
                                          animate={{ scaleX: 1 }}
                                          transition={{ duration: 0.11, ease: SNAPPY_EASE }}
                                          style={{
                                            transformOrigin:
                                              currentQuestion.servedLang === 'ar'
                                                ? 'right center'
                                                : 'left center',
                                          }}
                                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FFFFFF] pointer-events-none"
                                        />
                                      )}

                                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                                        <span
                                          dir="ltr"
                                          className={`w-7 h-7 rounded-[8px] inline-flex items-center justify-center font-mono-tabular text-xs font-medium shrink-0 transition-colors duration-150 ${
                                            isActive
                                              ? 'bg-[#FFFFFF] text-[#0D0D0D]'
                                              : 'bg-[#FFFFFF] border border-[#0D0D0D]/12 text-[#0D0D0D]/72 group-hover:bg-[#1C1C1C] group-hover:border-[#1C1C1C] group-hover:text-[#FFFFFF]'
                                          }`}
                                        >
                                          {isActive ? (
                                            <motion.span
                                              initial={{ scale: 0.4, opacity: 0 }}
                                              animate={{ scale: 1, opacity: 1 }}
                                              transition={QUICK_SPRING}
                                            >
                                              <Check className="w-3.5 h-3.5" strokeWidth={2} />
                                            </motion.span>
                                          ) : (
                                            idx + 1
                                          )}
                                        </span>
                                        <span
                                          className={`text-sm sm:text-[15px] font-medium ${
                                            currentQuestion.servedLang === 'ar'
                                              ? 'leading-[1.62]'
                                              : 'leading-[1.42]'
                                          }`}
                                        >
                                          {opt.text}
                                        </span>
                                      </div>

                                      <ArrowNext
                                        strokeWidth={1.75}
                                        className={`relative z-10 w-4 h-4 shrink-0 transition-all duration-150 ${
                                          isActive
                                            ? 'text-[#FFFFFF] opacity-100'
                                            : 'text-[#0D0D0D] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
                                        }`}
                                      />
                                    </motion.button>
                                  );
                                })}

                                <div className="md:col-span-2 pt-1">
                                  <motion.button
                                    whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                                    type="button"
                                    onClick={() => handleTapAnswer(null, true)}
                                    className={`w-full min-h-[48px] px-4 py-2.5 text-start rounded-[12px] border border-dashed transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                                      lockedKey === 'IDK' ||
                                      (!lockedKey &&
                                        session?.answers[currentQuestion.id]?.isDontKnow)
                                        ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                        : 'bg-transparent text-[#0D0D0D]/62 border-[#0D0D0D]/20 hover:border-[#0D0D0D] hover:text-[#0D0D0D] hover:bg-[#0D0D0D]/[0.03]'
                                    }`}
                                  >
                                    <span className="text-xs sm:text-sm font-medium">
                                      {bootstrap.uiStrings[currentQuestion.servedLang]?.dontKnow ||
                                        ui.dontKnow}
                                    </span>
                                    {(lockedKey === 'IDK' ||
                                      (!lockedKey &&
                                        session?.answers[currentQuestion.id]?.isDontKnow)) && (
                                      <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" strokeWidth={2} />
                                    )}
                                  </motion.button>
                                </div>
                              </div>
                            </div>

                            <div className="mt-5 pt-3.5 border-t border-[#0D0D0D]/10 flex flex-wrap items-center justify-end gap-4 text-xs">
                              <div className="flex flex-wrap items-center gap-4">
                                <a
                                  href={whatsappResumeHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 min-h-[36px] text-[#0D0D0D]/62 hover:text-[#0D0D0D] font-medium transition-colors whitespace-nowrap"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  <span>
                                    {tr('Sauvegarder', 'حفظ عبر واتساب', 'Save on WhatsApp')}
                                  </span>
                                </a>

                                <button
                                  type="button"
                                  onClick={() => void handleCopyResumeLink()}
                                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2 text-[#0D0D0D]/62 hover:text-[#0D0D0D] font-medium cursor-pointer transition-colors whitespace-nowrap"
                                >
                                  {copiedLink ? (
                                    <Check className="w-3.5 h-3.5 text-[#0D0D0D]" strokeWidth={2} />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  )}
                                  <span>
                                    {copiedLink
                                      ? tr('Copié', 'تم النسخ', 'Copied')
                                      : tr('Copier', 'نسخ الرابط', 'Copy link')}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </motion.div>
                    )}

                    {/* PHONE CAPTURE GATE */}
                    {screen === 'phone_gate' && (
                      <motion.div
                        key="phone_gate"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-5"
                      >
                        <div className="space-y-1.5">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-3xl leading-[1.3]'
                                : 'text-2xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {ui.gate}
                          </h2>
                        </div>

                        <form onSubmit={handlePhoneGateSubmit} className="space-y-4">
                          {gateError && (
                            <div
                              role="alert"
                              className="p-3 rounded-[12px] bg-[#0D0D0D]/[0.06] border border-[#0D0D0D]/20 text-xs sm:text-sm font-medium text-[#0D0D0D]"
                            >
                              {gateError}
                            </div>
                          )}
                          <div aria-hidden="true" className="hidden">
                            <input
                              type="text"
                              tabIndex={-1}
                              autoComplete="off"
                              value={honeypot}
                              onChange={(e) => setHoneypot(e.target.value)}
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label
                                htmlFor="quiz-name"
                                className="block text-xs font-medium text-[#0D0D0D] mb-1.5"
                              >
                                {tr('Votre nom *', 'الاسم الكامل *', 'Your name *')}
                              </label>
                              <input
                                id="quiz-name"
                                type="text"
                                required
                                value={leadName}
                                onChange={(e) => setLeadName(e.target.value)}
                                className="w-full min-h-[48px] px-4 py-2.5 text-sm sm:text-base bg-[#FFFFFF] text-[#0D0D0D] border border-[#0D0D0D]/14 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] focus:border-[#0D0D0D] transition-colors"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="quiz-phone"
                                className="block text-xs font-medium text-[#0D0D0D] mb-1.5"
                              >
                                {tr(
                                  'Téléphone / WhatsApp *',
                                  'رقم الهاتف / واتساب *',
                                  'Phone / WhatsApp *'
                                )}
                              </label>
                              <input
                                id="quiz-phone"
                                type="tel"
                                dir="ltr"
                                required
                                placeholder={tr(
                                  'Votre numéro',
                                  'رقم هاتفك',
                                  'Your phone number'
                                )}
                                value={leadPhone}
                                onChange={(e) => setLeadPhone(e.target.value)}
                                className="w-full min-h-[48px] px-4 py-2.5 text-sm sm:text-base bg-[#FFFFFF] text-[#0D0D0D] placeholder:text-[#0D0D0D]/42 border border-[#0D0D0D]/14 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] focus:border-[#0D0D0D] transition-colors"
                              />
                            </div>
                          </div>
                          <div>
                            <label
                              htmlFor="quiz-email"
                              className="block text-xs font-medium text-[#0D0D0D]/62 mb-1.5"
                            >
                              {tr(
                                'Email (optionnel)',
                                'البريد الإلكتروني (اختياري)',
                                'Email (optional)'
                              )}
                            </label>
                            <input
                              id="quiz-email"
                              type="email"
                              dir="ltr"
                              placeholder={tr(
                                'vous@entreprise.com',
                                'you@company.com',
                                'you@company.com'
                              )}
                              value={leadEmail}
                              onChange={(e) => setLeadEmail(e.target.value)}
                              className="w-full min-h-[48px] px-4 py-2.5 text-sm sm:text-base bg-[#FFFFFF] text-[#0D0D0D] placeholder:text-[#0D0D0D]/42 border border-[#0D0D0D]/14 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] focus:border-[#0D0D0D] transition-colors"
                            />
                          </div>
                          <div className="pt-2 flex justify-end">
                            <AtriumButton
                              type="submit"
                              disabled={submittingGate}
                              isRtl={isRtl}
                              variant="obsidian"
                              size="lg"
                              className="min-h-[52px] w-full sm:w-auto px-8"
                            >
                              {submittingGate
                                ? tr('Enregistrement...', 'جاري الحفظ...', 'Saving...')
                                : tr('Voir mon résultat', 'عرض النتيجة', 'See my score')}
                            </AtriumButton>
                          </div>
                        </form>
                      </motion.div>
                    )}

                    {/* P5: SALES BAND */}
                    {screen === 'p5_sales' && (
                      <motion.div
                        key="p5_sales"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-5"
                      >
                        <div className="space-y-1.5">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-3xl leading-[1.3]'
                                : 'text-2xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {tr(
                              'Quel est votre chiffre d’affaires mensuel moyen ?',
                              'ما هو متوسط رقم أعمالك الشهري؟',
                              'What is your average monthly sales band?'
                            )}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {bootstrap.profileOptions.salesBands.map((band, idx) => {
                            const isTapped = lockedKey === band.id;
                            return (
                              <motion.button
                                key={band.id}
                                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                                type="button"
                                disabled={computingPartial}
                                onClick={() => void handleSelectSalesBand(band.id)}
                                className={`group min-h-[56px] px-4 py-3.5 rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer text-start ${
                                  idx === bootstrap.profileOptions.salesBands.length - 1
                                    ? 'sm:col-span-2'
                                    : ''
                                } ${
                                  isTapped
                                    ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                    : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D]'
                                }`}
                              >
                                <span className="font-display text-sm sm:text-base font-medium">
                                  {band.label[quizLang]}
                                </span>
                                {isTapped ? (
                                  <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" strokeWidth={2} />
                                ) : (
                                  <ArrowNext className="w-4 h-4 text-[#0D0D0D]/56 group-hover:text-[#0D0D0D] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" strokeWidth={1.75} />
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* STAGE 2 CONTEXT: P4 BRANCHES */}
                    {screen === 'p4_branches' && (
                      <motion.div
                        key="p4_branches"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-6"
                      >
                        <div className="space-y-1.5">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-3xl leading-[1.3]'
                                : 'text-2xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {tr(
                              'Combien de sites ou d’agences gérez-vous ?',
                              'كم عدد الفروع أو المواقع التي تديرها؟',
                              'How many sites or branches do you operate?'
                            )}
                          </h2>
                          <p className="text-xs sm:text-sm font-medium text-[#0D0D0D]/56">
                            {tr(
                              'Active des questions dédiées si vous avez plusieurs points de vente.',
                              'يُفعّل أسئلة مخصّصة تلقائياً إذا كنت تدير أكثر من فرع واحد.',
                              'Unlocks multi-site control questions automatically when you have 2+ branches.'
                            )}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {bootstrap.profileOptions.branches.map((branch) => {
                            const isTapped = lockedKey === branch.id;
                            return (
                              <motion.button
                                key={branch.id}
                                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                                type="button"
                                onClick={() => handleSelectBranches(branch.id)}
                                className={`group min-h-[64px] px-5 py-4 rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer text-start ${
                                  isTapped
                                    ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                    : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D] hover:-translate-y-0.5'
                                }`}
                              >
                                <span className="font-display text-base sm:text-lg font-medium">
                                  {branch.label[quizLang]}
                                </span>
                                {isTapped ? (
                                  <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" strokeWidth={2} />
                                ) : (
                                  <ArrowNext className="w-4 h-4 text-[#0D0D0D]/56 group-hover:text-[#0D0D0D] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" strokeWidth={1.75} />
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* STAGE 2 CONTEXT: P6 MAIN PAIN */}
                    {screen === 'p6_pain' && (
                      <motion.div
                        key="p6_pain"
                        custom={slideCustom}
                        variants={stepVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="space-y-6"
                      >
                        <div className="space-y-1.5">
                          <h2
                            className={`font-display font-medium text-[#0D0D0D] text-balance ${
                              isRtl
                                ? 'text-xl sm:text-3xl leading-[1.3]'
                                : 'text-2xl sm:text-3xl leading-[1.04] tracking-[-0.036em]'
                            }`}
                          >
                            {tr(
                              'Qu’est-ce qui vous pèse le plus aujourd’hui ?',
                              'ما هو التحدي الأكثر إلحاحاً اليوم؟',
                              'What hurts most in the business right now?'
                            )}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {bootstrap.profileOptions.mainPains.map((pain) => {
                            const isTapped = lockedKey === pain.id;
                            return (
                              <motion.button
                                key={pain.id}
                                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                                type="button"
                                disabled={loadingStage2}
                                onClick={() => void handleSelectMainPainAndLaunchStage2(pain.id)}
                                className={`group min-h-[60px] px-5 py-3.5 rounded-[12px] border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer text-start disabled:opacity-75 ${
                                  isTapped
                                    ? 'bg-[#141414] text-[#FFFFFF] border-[#141414]'
                                    : 'bg-[#FFFFFF] border-[#0D0D0D]/12 hover:border-[#0D0D0D] hover:-translate-y-0.5'
                                }`}
                              >
                                <span className="font-display text-sm sm:text-base font-medium">
                                  {pain.label[quizLang]}
                                </span>
                                {isTapped ? (
                                  <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" strokeWidth={2} />
                                ) : (
                                  <ArrowNext className="w-4 h-4 text-[#0D0D0D]/56 group-hover:text-[#0D0D0D] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" strokeWidth={1.75} />
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* PARTIAL RESULT (STAGE 1 COMPLETE) */}
              {screen === 'partial_result' && session?.partialScore && (
                <ScorecardResultView
                  mode="partial"
                  score={session.partialScore}
                  session={session}
                  bootstrap={bootstrap}
                  quizLang={quizLang}
                  isRtl={isRtl}
                  copiedLink={copiedLink}
                  canToggleFullPartial={Boolean(session.fullScore)}
                  totalAnswered={totalAnswered}
                  totalQuestions={totalQuizQuestions}
                  stage2Count={stage2Questions.length || 14}
                  loadingStage2={loadingStage2}
                  onDeepen={handleStartStage2Flow}
                  onBookDiagnostic={handleBookDiagnostic}
                  onPrintReport={handlePrintReport}
                  onShareWhatsapp={handleShareSummaryWhatsapp}
                  onCopyResumeLink={() => void handleCopyResumeLink()}
                  resumeUrl={resumeUrl}
                  onStartOver={() => {
                    setSession(null);
                    setStage1Questions([]);
                    setStage2Questions([]);
                    setQIndex(0);
                    setQ2Index(0);
                    goScreen('intro', -1);
                  }}
                  onSwitchResultView={(target) =>
                    goScreen(target === 'full' ? 'full_result' : 'partial_result', 1)
                  }
                  onExploreFamily={(familyAnchor) =>
                    onNavigate('method', `scorecard_partial_${familyAnchor}`, familyAnchor)
                  }
                />
              )}

              {/* FULL RESULT (ALL 22 QUESTIONS COMPLETE) */}
              {screen === 'full_result' && session?.fullScore && (
                <ScorecardResultView
                  mode="full"
                  score={session.fullScore}
                  session={session}
                  bootstrap={bootstrap}
                  quizLang={quizLang}
                  isRtl={isRtl}
                  copiedLink={copiedLink}
                  canToggleFullPartial={Boolean(session.partialScore)}
                  totalAnswered={totalAnswered}
                  totalQuestions={totalQuizQuestions}
                  stage2Count={stage2Questions.length || 14}
                  onBookDiagnostic={handleBookDiagnostic}
                  onPrintReport={handlePrintReport}
                  onShareWhatsapp={handleShareSummaryWhatsapp}
                  onCopyResumeLink={() => void handleCopyResumeLink()}
                  resumeUrl={resumeUrl}
                  onStartOver={() => {
                    setSession(null);
                    setStage1Questions([]);
                    setStage2Questions([]);
                    setQIndex(0);
                    setQ2Index(0);
                    goScreen('intro', -1);
                  }}
                  onSwitchResultView={(target) =>
                    goScreen(target === 'full' ? 'full_result' : 'partial_result', -1)
                  }
                  onEditStage2={() => {
                    setQ2Index(0);
                    goScreen('stage2_question', -1);
                  }}
                  onExploreFamily={(familyAnchor) =>
                    onNavigate('method', `scorecard_full_${familyAnchor}`, familyAnchor)
                  }
                />
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
