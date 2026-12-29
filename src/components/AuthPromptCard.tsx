import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { Language, PageRoute } from '../types';
import { EDITORIAL_EASE } from './MotionPrimitives';

const DISMISS_STORAGE_KEY = 'atrium_auth_prompt_dismissed_at';
const DISMISS_COOLDOWN_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COPY = {
  title: {
    fr: 'Pas prêt aujourd’hui ? Créez votre espace.',
    en: 'Not ready today? Stay close.',
    ar: 'لست جاهزاً اليوم؟ أنشئ حسابك.',
  },
  body: {
    fr: 'Entrez votre e-mail pour accéder à votre inscription ou vous connecter en un instant.',
    en: 'Enter your email to continue to registration or sign in to your Atrium space.',
    ar: 'أدخل بريدك الإلكتروني للمتابعة إلى التسجيل أو تسجيل الدخول إلى مساحتك.',
  },
  placeholder: {
    fr: 'vous@entreprise.com',
    en: 'you@company.com',
    ar: 'you@company.com',
  },
  cta: {
    fr: 'Continuer',
    en: 'Continue',
    ar: 'متابعة',
  },
  invalid: {
    fr: 'Veuillez saisir une adresse e-mail valide.',
    en: 'Please enter a valid email address.',
    ar: 'يرجى إدخال بريد إلكتروني صحيح.',
  },
  close: {
    fr: 'Fermer',
    en: 'Close',
    ar: 'إغلاق',
  },
} as const;

function isDismissedRecently(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

interface AuthPromptCardProps {
  lang: Language;
  currentPage: PageRoute;
  isAuthenticated: boolean;
  mobileMenuOpen: boolean;
  onContinueWithEmail: (email: string) => void;
}

export function AuthPromptCard({
  lang,
  currentPage,
  isAuthenticated,
  mobileMenuOpen,
  onContinueWithEmail,
}: AuthPromptCardProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [dismissed, setDismissed] = useState<boolean>(() => isDismissedRecently());
  const [pastHero, setPastHero] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (
      dismissed ||
      isAuthenticated ||
      currentPage === 'auth' ||
      currentPage === 'profile' ||
      currentPage === 'contact' ||
      currentPage === 'scorecard'
    ) {
      setPastHero(false);
      return;
    }

    let rafId = 0;

    const evaluate = () => {
      rafId = 0;
      const heroRoot = document.querySelector<HTMLElement>('[data-hero-root="true"]');
      if (heroRoot) {
        const rect = heroRoot.getBoundingClientRect();
        // Appear cleanly once the visitor scrolls past the pinned hero showcase
        setPastHero(rect.bottom <= window.innerHeight * 0.92);
      } else {
        setPastHero(window.scrollY >= window.innerHeight * 0.65);
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    };

    evaluate();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [currentPage, dismissed, isAuthenticated]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleaned)) {
      setError(COPY.invalid[lang]);
      return;
    }
    setError('');
    onContinueWithEmail(cleaned);
  };

  const visible =
    pastHero &&
    !dismissed &&
    !isAuthenticated &&
    !mobileMenuOpen &&
    currentPage !== 'auth' &&
    currentPage !== 'profile' &&
    currentPage !== 'contact' &&
    currentPage !== 'scorecard';

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="atrium-auth-prompt"
          dir={isRtl ? 'rtl' : 'ltr'}
          aria-label={COPY.title[lang]}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { duration: 0.38, ease: EDITORIAL_EASE }
          }
          className="fixed z-40 bottom-5 md:bottom-6 inset-x-4 md:inset-x-auto md:start-6 md:w-[404px] rounded-[14px] bg-[#141414] text-[#FFFFFF] border border-[#FFFFFF]/10 shadow-[0_24px_48px_-14px_rgba(13,13,13,0.32)] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display font-medium text-[18px] leading-[1.2] rtl:leading-[1.35] tracking-[-0.022em] text-[#FFFFFF]">
              {COPY.title[lang]}
            </h3>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={COPY.close[lang]}
              className="shrink-0 w-7 h-7 rounded-[8px] bg-[#ECECEF] hover:bg-[#FFFFFF] text-[#0D0D0D] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2 font-sans text-[13px] leading-[1.48] text-[#FFFFFF]/68">
            {COPY.body[lang]}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-4">
            <div className="flex items-center gap-2">
              <label htmlFor="atrium-prompt-email" className="sr-only">
                {COPY.placeholder[lang]}
              </label>
              <input
                id="atrium-prompt-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder={COPY.placeholder[lang]}
                className="flex-1 min-w-0 h-10 px-3.5 rounded-[10px] bg-[#FFFFFF]/[0.06] border border-[#FFFFFF]/14 focus:border-[#FFFFFF]/42 focus:outline-none font-sans text-[13px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/40 transition-colors"
              />
              <button
                type="submit"
                className="shrink-0 h-10 px-4 rounded-[10px] bg-[#FFFFFF] hover:bg-[#ECECEF] text-[#0D0D0D] font-sans font-medium text-[13px] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{COPY.cta[lang]}</span>
                <ArrowIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 font-sans text-[12px] text-[#FFB4A2]">
                {error}
              </p>
            )}
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
