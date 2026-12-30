import { FormEvent, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Eye, EyeOff, LogOut, X } from 'lucide-react';
import { MANAGEMENT_APP_URL } from '../data/managementAppData';
import { SITE_CONFIG } from '../data/siteConfig';
import { scrollToElement } from '../lib/smoothScroll';
import {
  getSupabaseBrowserClient,
  isSupabaseAuthConfigured,
  mapSupabaseUser,
} from '../lib/supabaseClient';
import { AuthUser, Language, PageRoute, UserProfileSnapshot } from '../types';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import { ProfileInquiryCard } from '../components/profile/ProfileInquiryCard';
import { SignOutConfirmModal } from '../components/profile/SignOutConfirmModal';
import { ResilientImage } from '../components/ResilientImage';
import type { ScopePrefillPayload } from '../components/ScopeCheck';

type AuthMode = 'login' | 'register' | 'forgot';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COPY = {
  signedOutTitle: {
    fr: 'Votre compte.',
    ar: 'حسابك.',
    en: 'Your account.',
  },
  tabLogin: {
    fr: 'Connexion',
    ar: 'دخول',
    en: 'Sign in',
  },
  tabRegister: {
    fr: 'Inscription',
    ar: 'تسجيل',
    en: 'Sign up',
  },
  googleCta: {
    fr: 'Continuer avec Google',
    ar: 'المتابعة عبر Google',
    en: 'Continue with Google',
  },
  nameLabel: {
    fr: 'Nom',
    ar: 'الاسم',
    en: 'Name',
  },
  namePlaceholder: {
    fr: 'Nom complet',
    ar: 'الاسم الكامل',
    en: 'Full name',
  },
  emailLabel: {
    fr: 'E-mail',
    ar: 'البريد الإلكتروني',
    en: 'Email',
  },
  passwordLabel: {
    fr: 'Mot de passe',
    ar: 'كلمة المرور',
    en: 'Password',
  },
  submitLogin: {
    fr: 'Se connecter',
    ar: 'تسجيل الدخول',
    en: 'Sign in',
  },
  submitRegister: {
    fr: 'Créer le compte',
    ar: 'إنشاء الحساب',
    en: 'Create account',
  },
  submitting: {
    fr: 'En cours...',
    ar: 'جارٍ...',
    en: 'Loading...',
  },
  signOut: {
    fr: 'Se déconnecter',
    ar: 'تسجيل الخروج',
    en: 'Sign out',
  },
  openScorecard: {
    fr: 'Scorecard',
    ar: 'التقييم',
    en: 'Scorecard',
  },
  bookDiagnostic: {
    fr: 'Réserver un diagnostic',
    ar: 'احجز تشخيصاً',
    en: 'Book a diagnostic',
  },
  tryManagementApp: {
    fr: 'Essayer l’application de gestion',
    ar: 'جرّب تطبيق التسيير',
    en: 'Try Management App',
  },
  pendingTopicHint: {
    fr: 'Connectez-vous ou créez un compte pour envoyer votre demande.',
    ar: 'سجّل الدخول أو أنشئ حساباً لإرسال طلبك.',
    en: 'Sign in or create an account to send your request.',
  },
  clearTopic: {
    fr: 'Retirer',
    ar: 'إزالة',
    en: 'Remove',
  },
  confirmEmailNotice: {
    fr: 'Vérifiez votre boîte e-mail.',
    ar: 'تحقق من بريدك الإلكتروني.',
    en: 'Check your email inbox.',
  },
  forgotPassword: {
    fr: 'Mot de passe oublié ?',
    ar: 'نسيت كلمة المرور؟',
    en: 'Forgot password?',
  },
  backToLogin: {
    fr: 'Retour à la connexion',
    ar: 'العودة لتسجيل الدخول',
    en: 'Back to sign in',
  },
  submitReset: {
    fr: 'Envoyer le lien',
    ar: 'إرسال الرابط',
    en: 'Send reset link',
  },
  resetSentNotice: {
    fr: 'Si ce compte existe, un lien de réinitialisation a été envoyé.',
    ar: 'إذا كان الحساب موجوداً، فقد تم إرسال رابط إعادة التعيين.',
    en: 'If this account exists, a reset link has been sent.',
  },
  recoveryTitle: {
    fr: 'Nouveau mot de passe',
    ar: 'كلمة مرور جديدة',
    en: 'New password',
  },
  recoverySave: {
    fr: 'Mettre à jour',
    ar: 'تحديث كلمة المرور',
    en: 'Update password',
  },
  recoveryDoneNotice: {
    fr: 'Mot de passe mis à jour.',
    ar: 'تم تحديث كلمة المرور.',
    en: 'Password updated.',
  },
  labels: {
    client: { fr: 'Client Atrium', ar: 'عميل أتريوم', en: 'Atrium client' },
    webApp: { fr: 'Application de gestion', ar: 'تطبيق التسيير', en: 'Management App' },
    plan: { fr: 'Plan', ar: 'الباقة', en: 'Plan' },
    email: { fr: 'E-mail', ar: 'البريد', en: 'Email' },
    language: { fr: 'Langue', ar: 'اللغة', en: 'Language' },
    createdAt: { fr: 'Créé le', ar: 'تاريخ الإنشاء', en: 'Created' },
    score: { fr: 'Dernier score', ar: 'آخر نتيجة', en: 'Latest score' },
    branches: { fr: 'Agences', ar: 'الفروع', en: 'Branches' },
    diagnostics: { fr: 'Diagnostics', ar: 'التشخيصات', en: 'Diagnostics' },
  },
  states: {
    notAssigned: { fr: 'Non assigné', ar: 'غير معيّن', en: 'Not assigned' },
    assigned: { fr: 'Actif', ar: 'نشط', en: 'Active' },
    paused: { fr: 'En pause', ar: 'متوقف مؤقتاً', en: 'Paused' },
    completed: { fr: 'Terminé', ar: 'مكتمل', en: 'Completed' },
    prospect: { fr: 'En étude', ar: 'قيد الدراسة', en: 'In review' },
    notActive: { fr: 'Non activée', ar: 'غير مفعّل', en: 'Not active' },
    active: { fr: 'Active', ar: 'مفعّل', en: 'Active' },
    noPlan: { fr: 'Aucun plan', ar: 'بدون باقة', en: 'No plan' },
    lifetime: { fr: 'À vie', ar: 'مدى الحياة', en: 'Lifetime' },
    loading: { fr: '...', ar: '...', en: '...' },
  },
  langNames: {
    fr: 'Français',
    ar: 'العربية',
    en: 'English',
  },
  showPassword: {
    fr: 'Afficher',
    ar: 'إظهار',
    en: 'Show',
  },
  hidePassword: {
    fr: 'Masquer',
    ar: 'إخفاء',
    en: 'Hide',
  },
  errors: {
    invalidFields: {
      fr: 'Vérifiez vos informations.',
      ar: 'تحقق من البيانات.',
      en: 'Check your details.',
    },
    passwordShort: {
      fr: '8 caractères minimum.',
      ar: '8 أحرف على الأقل.',
      en: 'Minimum 8 characters.',
    },
    emailExists: {
      fr: 'Compte existant.',
      ar: 'الحساب موجود بالفعل.',
      en: 'Account already exists.',
    },
    invalidCreds: {
      fr: 'Identifiants incorrects.',
      ar: 'بيانات الدخول غير صحيحة.',
      en: 'Invalid credentials.',
    },
    rateLimited: {
      fr: 'Trop de tentatives.',
      ar: 'محاولات كثيرة.',
      en: 'Too many attempts.',
    },
    network: {
      fr: 'Connexion impossible.',
      ar: 'تعذّر الاتصال.',
      en: 'Connection failed.',
    },
    googleUnavailable: {
      fr: 'Google non configuré.',
      ar: 'تسجيل Google غير مفعّل.',
      en: 'Google sign-in unavailable.',
    },
  },
} as const;

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatClientState(snapshot: UserProfileSnapshot | null, lang: Language): string {
  if (!snapshot?.client.assigned) return COPY.states.notAssigned[lang];
  switch (snapshot.client.status) {
    case 'active':
      return COPY.states.assigned[lang];
    case 'paused':
      return COPY.states.paused[lang];
    case 'completed':
      return COPY.states.completed[lang];
    case 'prospect':
      return COPY.states.prospect[lang];
    default:
      return COPY.states.assigned[lang];
  }
}

function formatPlanLabel(snapshot: UserProfileSnapshot | null, lang: Language): string {
  if (!snapshot?.plan.hasPlan) return COPY.states.noPlan[lang];
  if (snapshot.plan.isLifetime && !snapshot.plan.name) return COPY.states.lifetime[lang];
  return snapshot.plan.name || COPY.states.active[lang];
}

interface ProfilePageProps {
  lang: Language;
  prefilledEmail?: string;
  prefill?: ScopePrefillPayload | null;
  authToken?: string | null;
  onClearPrefill?: () => void;
  user: AuthUser | null;
  profileSnapshot?: UserProfileSnapshot | null;
  profileLoading?: boolean;
  authRedirectError?: string;
  onClearAuthRedirectError?: () => void;
  isPasswordRecovery?: boolean;
  onClearPasswordRecovery?: () => void;
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onSignOut: () => void;
  onNavigate: (route: PageRoute, sourceLabel?: string) => void;
}

export function ProfilePage({
  lang,
  prefilledEmail = '',
  prefill = null,
  authToken = null,
  onClearPrefill,
  user,
  profileSnapshot = null,
  profileLoading = false,
  authRedirectError = '',
  onClearAuthRedirectError,
  isPasswordRecovery = false,
  onClearPasswordRecovery,
  onAuthSuccess,
  onSignOut,
  onNavigate,
}: ProfilePageProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isRtl = lang === 'ar';

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(Boolean(prefill));

  useEffect(() => {
    if (prefilledEmail) {
      setEmail(prefilledEmail);
    }
  }, [prefilledEmail]);

  useEffect(() => {
    if (prefill) {
      setInquiryOpen(true);
    }
  }, [prefill]);

  useEffect(() => {
    if (!user || !prefill) return;
    setInquiryOpen(true);
    const timer = window.setTimeout(() => {
      const el = document.getElementById('profile-inquiry');
      if (el) {
        scrollToElement(el, { offset: -96 });
      }
      const msgInput = document.getElementById('inquiry-message') as HTMLTextAreaElement | null;
      msgInput?.focus({ preventScroll: true });
    }, 160);
    return () => window.clearTimeout(timer);
  }, [user, prefill]);

  useEffect(() => {
    if (authRedirectError) {
      setError(authRedirectError);
    }
  }, [authRedirectError]);

  const handlePasswordUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 8) {
      setError(COPY.errors.passwordShort[lang]);
      return;
    }
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError(COPY.errors.network[lang]);
      return;
    }
    setSubmitting(true);
    try {
      const { error: updErr } = await sb.auth.updateUser({ password });
      if (updErr) {
        setError(COPY.errors.network[lang]);
        return;
      }
      setPassword('');
      setNotice(COPY.recoveryDoneNotice[lang]);
      onClearPasswordRecovery?.();
    } catch {
      setError(COPY.errors.network[lang]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSignOut = () => {
    setSignOutModalOpen(false);
    setInquiryOpen(false);
    setError('');
    setNotice('');
    setPassword('');
    onSignOut();
  };

  const handleOpenDiagnosticForm = () => {
    setInquiryOpen(true);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const el = document.getElementById('profile-inquiry');
        if (el) {
          scrollToElement(el, { offset: -96 });
        }
        const msgInput = document.getElementById('inquiry-message') as HTMLTextAreaElement | null;
        msgInput?.focus({ preventScroll: true });
      }, 60);
    });
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError(COPY.errors.googleUnavailable[lang]);
      return;
    }

    setGoogleLoading(true);
    try {
      const redirectTo = `${window.location.origin}${SITE_CONFIG.routes.profile || '/profil'}`;
      const { error: oauthErr } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (oauthErr) {
        setError(COPY.errors.network[lang]);
        setGoogleLoading(false);
      }
    } catch {
      setError(COPY.errors.network[lang]);
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setNotice('');
    onClearAuthRedirectError?.();

    const cleanedEmail = email.trim().toLowerCase();
    const cleanedName = name.trim();

    if (mode === 'forgot') {
      if (!EMAIL_RE.test(cleanedEmail)) {
        setError(COPY.errors.invalidFields[lang]);
        return;
      }
      const sb = getSupabaseBrowserClient();
      if (!sb || !isSupabaseAuthConfigured) {
        setError(COPY.errors.network[lang]);
        return;
      }
      setSubmitting(true);
      try {
        const redirectTo = `${window.location.origin}${SITE_CONFIG.routes.profile || '/profil'}`;
        const { error: resetErr } = await sb.auth.resetPasswordForEmail(cleanedEmail, {
          redirectTo,
        });
        if (resetErr && resetErr.message.toLowerCase().includes('rate')) {
          setError(COPY.errors.rateLimited[lang]);
          return;
        }
        setNotice(COPY.resetSentNotice[lang]);
      } catch {
        setError(COPY.errors.network[lang]);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!EMAIL_RE.test(cleanedEmail) || (mode === 'register' && cleanedName.length < 2)) {
      setError(COPY.errors.invalidFields[lang]);
      return;
    }

    if (mode === 'register' && password.length < 8) {
      setError(COPY.errors.passwordShort[lang]);
      return;
    }

    if (mode === 'login' && password.length < 1) {
      setError(COPY.errors.invalidCreds[lang]);
      return;
    }

    setSubmitting(true);
    try {
      const sb = getSupabaseBrowserClient();
      if (sb && isSupabaseAuthConfigured) {
        if (mode === 'register') {
          const { data, error: signUpErr } = await sb.auth.signUp({
            email: cleanedEmail,
            password,
            options: {
              data: {
                full_name: cleanedName,
                language: lang,
              },
              emailRedirectTo: `${window.location.origin}${SITE_CONFIG.routes.profile || '/profil'}`,
            },
          });

          if (signUpErr) {
            const msg = signUpErr.message.toLowerCase();
            if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
              setError(COPY.errors.emailExists[lang]);
              setMode('login');
            } else if (msg.includes('rate')) {
              setError(COPY.errors.rateLimited[lang]);
            } else if (msg.includes('password')) {
              setError(COPY.errors.passwordShort[lang]);
            } else {
              setError(COPY.errors.invalidFields[lang]);
            }
            return;
          }

          setPassword('');
          if (data.session?.user) {
            onAuthSuccess(mapSupabaseUser(data.session.user, lang), data.session.access_token);
          } else {
            setNotice(COPY.confirmEmailNotice[lang]);
          }
          return;
        }

        const { data, error: signInErr } = await sb.auth.signInWithPassword({
          email: cleanedEmail,
          password,
        });

        if (signInErr || !data.session?.user) {
          const msg = (signInErr?.message || '').toLowerCase();
          if (msg.includes('rate')) {
            setError(COPY.errors.rateLimited[lang]);
          } else if (msg.includes('confirm')) {
            setNotice(COPY.confirmEmailNotice[lang]);
          } else {
            setError(COPY.errors.invalidCreds[lang]);
          }
          return;
        }

        setPassword('');
        onAuthSuccess(mapSupabaseUser(data.session.user, lang), data.session.access_token);
        return;
      }

      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { name: cleanedName, email: cleanedEmail, password, language: lang, website }
          : { email: cleanedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        user?: AuthUser;
        token?: string;
      };

      if (!res.ok || !data.ok || !data.user || !data.token) {
        if (data.error === 'EMAIL_EXISTS') {
          setError(COPY.errors.emailExists[lang]);
          setMode('login');
        } else if (data.error === 'PASSWORD_TOO_SHORT') {
          setError(COPY.errors.passwordShort[lang]);
        } else if (data.error === 'RATE_LIMITED') {
          setError(COPY.errors.rateLimited[lang]);
        } else if (data.error === 'INVALID_CREDENTIALS') {
          setError(COPY.errors.invalidCreds[lang]);
        } else {
          setError(COPY.errors.invalidFields[lang]);
        }
        return;
      }

      setPassword('');
      onAuthSuccess(data.user, data.token);
    } catch {
      setError(COPY.errors.network[lang]);
    } finally {
      setSubmitting(false);
    }
  };

  if (isPasswordRecovery && user) {
    return (
      <section
        dir={isRtl ? 'rtl' : 'ltr'}
        className="relative w-full min-h-[100svh] bg-[#FFFFFF] text-[#0D0D0D] pt-28 sm:pt-36 pb-24 sm:pb-32 flex items-center"
      >
        <div className="w-full max-w-[460px] mx-auto px-6">
          <div className="rounded-[16px] bg-[#141414] text-[#FFFFFF] p-7 sm:p-10">
            <h1 className="font-display font-normal text-[24px] tracking-[-0.015em] mb-6">
              {COPY.recoveryTitle[lang]}
            </h1>
            <form onSubmit={handlePasswordUpdate} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="recovery-password"
                  className="block font-sans text-[13px] font-medium text-[#FFFFFF]/72 mb-2"
                >
                  {COPY.passwordLabel[lang]}
                </label>
                <div className="relative">
                  <input
                    id="recovery-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full h-12 ps-4 pe-12 rounded-[12px] bg-[#FFFFFF]/[0.08] focus:bg-[#FFFFFF]/[0.12] focus:outline-none focus:ring-2 focus:ring-[#FFFFFF]/35 font-sans text-[14.5px] text-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? COPY.hidePassword[lang] : COPY.showPassword[lang]}
                    className="absolute inset-y-0 end-0 w-11 flex items-center justify-center text-[#FFFFFF]/55 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              {notice && (
                <p role="status" className="font-sans text-[13px] text-[#FFFFFF]/82">
                  {notice}
                </p>
              )}
              {error && (
                <p role="alert" className="font-sans text-[13px] text-[#FFB4A2]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-full bg-[#FFFFFF] hover:bg-[#ECECEF] disabled:opacity-60 text-[#0D0D0D] font-sans font-medium text-[14.5px] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {submitting ? COPY.submitting[lang] : COPY.recoverySave[lang]}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  if (user) {
    const displayName = profileSnapshot?.displayName || user.name;
    const effectiveLang = profileSnapshot?.preferredLanguage || user.language;
    const planLabel = profileLoading ? COPY.states.loading[lang] : formatPlanLabel(profileSnapshot, lang);
    const clientLabel = profileLoading
      ? COPY.states.loading[lang]
      : formatClientState(profileSnapshot, lang);
    const webAppLabel = profileLoading
      ? COPY.states.loading[lang]
      : profileSnapshot?.webApp.active
        ? COPY.states.active[lang]
        : COPY.states.notActive[lang];
    const latestScore = profileSnapshot?.diagnostics.latestScore;
    const branchesCount = profileSnapshot?.webApp.branchesCount;
    const assessmentsCount = profileSnapshot?.diagnostics.assessmentsCount ?? 0;
    const isAssignedClient = Boolean(profileSnapshot?.client.assigned);
    const isUsingManagementApp = Boolean(profileSnapshot?.webApp.active);
    const showBookDiagnosticBtn = !profileLoading && !isAssignedClient;
    const showTryAppBtn = !profileLoading && !isUsingManagementApp;

    return (
      <section
        dir={isRtl ? 'rtl' : 'ltr'}
        className="relative w-full min-h-[100svh] bg-[#FFFFFF] text-[#0D0D0D] pt-28 sm:pt-36 pb-24 sm:pb-32"
      >
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReduced ? { duration: 0.01 } : { duration: 0.5, ease: EDITORIAL_EASE }}
          >
            <h1 className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.2] tracking-[-0.044em] text-[#0D0D0D] text-balance">
              {displayName}
            </h1>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.55, delay: 0.06, ease: EDITORIAL_EASE }
            }
            className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            <div className="rounded-[16px] bg-[#141414] text-[#FFFFFF] p-7 sm:p-9 flex flex-col justify-between min-h-[210px]">
              <span className="font-sans text-[13px] font-medium text-[#FFFFFF]/60">
                {COPY.labels.plan[lang]}
              </span>
              <p className="mt-10 font-display font-medium text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.036em] text-[#FFFFFF]">
                {planLabel}
              </p>
            </div>

            <div className="rounded-[16px] bg-[#F5F5F7] text-[#0D0D0D] p-7 sm:p-9 flex flex-col justify-between min-h-[210px]">
              <span className="font-sans text-[13px] font-medium text-[#0D0D0D]/56">
                {COPY.labels.client[lang]}
              </span>
              <p className="mt-10 font-display font-medium text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.036em] text-[#0D0D0D]">
                {clientLabel}
              </p>
            </div>

            <div className="rounded-[16px] bg-[#F5F5F7] text-[#0D0D0D] p-7 sm:p-9 flex flex-col justify-between min-h-[210px]">
              <span className="font-sans text-[13px] font-medium text-[#0D0D0D]/56">
                {COPY.labels.webApp[lang]}
              </span>
              <p className="mt-10 font-display font-medium text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02] rtl:leading-[1.2] tracking-[-0.036em] text-[#0D0D0D]">
                {webAppLabel}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.55, delay: 0.12, ease: EDITORIAL_EASE }
            }
            className="mt-6 rounded-[16px] bg-[#F5F5F7] p-7 sm:p-10"
          >
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-10 gap-y-8">
              <div>
                <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                  {COPY.labels.email[lang]}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D] text-start break-all"
                >
                  {user.email}
                </dd>
              </div>

              <div>
                <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                  {COPY.labels.language[lang]}
                </dt>
                <dd className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D]">
                  {COPY.langNames[effectiveLang] || COPY.langNames[lang]}
                </dd>
              </div>

              <div>
                <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                  {COPY.labels.createdAt[lang]}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums text-start"
                >
                  {formatDate(user.createdAt)}
                </dd>
              </div>

              {branchesCount !== null && branchesCount !== undefined && (
                <div>
                  <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                    {COPY.labels.branches[lang]}
                  </dt>
                  <dd className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
                    {branchesCount}
                  </dd>
                </div>
              )}

              {latestScore && (
                <div>
                  <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                    {COPY.labels.score[lang]}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums text-start"
                  >
                    {Math.round(latestScore.overallScore)}/100
                  </dd>
                </div>
              )}

              {assessmentsCount > 0 && (
                <div>
                  <dt className="font-sans text-[13px] font-medium text-[#0D0D0D]/52">
                    {COPY.labels.diagnostics[lang]}
                  </dt>
                  <dd className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
                    {assessmentsCount}
                  </dd>
                </div>
              )}
            </dl>
          </motion.div>

          <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scorecard', 'profile_open_scorecard')}
                className="inline-flex items-center justify-center rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-8 py-4 text-[14.5px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {COPY.openScorecard[lang]}
              </button>

              {showBookDiagnosticBtn && (
                <button
                  type="button"
                  onClick={handleOpenDiagnosticForm}
                  className="inline-flex items-center justify-center rounded-full bg-[#F5F5F7] hover:bg-[#ECECEF] text-[#0D0D0D] px-7 py-4 text-[14.5px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {COPY.bookDiagnostic[lang]}
                </button>
              )}

              {showTryAppBtn && (
                <a
                  href={MANAGEMENT_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5F5F7] hover:bg-[#ECECEF] text-[#0D0D0D] px-7 py-4 text-[14.5px] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{COPY.tryManagementApp[lang]}</span>
                  <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSignOutModalOpen(true)}
              className="inline-flex items-center gap-2 text-[14.5px] font-medium text-[#0D0D0D]/62 hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{COPY.signOut[lang]}</span>
            </button>
          </div>

          {inquiryOpen && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={prefersReduced ? { duration: 0.01 } : { duration: 0.4, ease: EDITORIAL_EASE }}
              className="mt-10 sm:mt-12"
            >
              <ProfileInquiryCard
                lang={lang}
                prefill={prefill}
                authToken={authToken}
                defaultName={displayName}
                defaultEmail={user.email}
                defaultBusiness={profileSnapshot?.webApp.businessName || ''}
                onDismiss={() => {
                  setInquiryOpen(false);
                  onClearPrefill?.();
                }}
                onSubmitted={() => {
                  onClearPrefill?.();
                }}
              />
            </motion.div>
          )}
        </div>

        <SignOutConfirmModal
          open={signOutModalOpen}
          lang={lang}
          onCancel={() => setSignOutModalOpen(false)}
          onConfirm={handleConfirmSignOut}
        />
      </section>
    );
  }

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative w-full min-h-[100svh] bg-[#FFFFFF] text-[#0D0D0D] pt-28 sm:pt-36 pb-24 sm:pb-32 flex items-center"
    >
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReduced ? { duration: 0.01 } : { duration: 0.55, ease: EDITORIAL_EASE }}
            className="lg:col-span-7 flex flex-col justify-between gap-10"
          >
            <h1 className="font-display font-medium text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[0.94] rtl:leading-[1.2] tracking-[-0.044em] text-[#0D0D0D] text-balance">
              {COPY.signedOutTitle[lang]}
            </h1>

            <div className="flex flex-col gap-5">
              {prefill && (
                <div
                  id="profile-inquiry"
                  className="rounded-[16px] bg-[#F5F5F7] text-[#0D0D0D] px-6 py-5 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-display font-medium text-[clamp(1.2rem,1.7vw,1.45rem)] leading-[1.15] rtl:leading-[1.3] tracking-[-0.024em] text-[#0D0D0D] break-words">
                      {prefill.topic || prefill.challengeSummary}
                    </p>
                    <p className="mt-1.5 font-sans text-[13.5px] leading-[1.45] text-[#0D0D0D]/62">
                      {COPY.pendingTopicHint[lang]}
                    </p>
                  </div>
                  {onClearPrefill && (
                    <button
                      type="button"
                      onClick={() => {
                        setInquiryOpen(false);
                        onClearPrefill();
                      }}
                      aria-label={COPY.clearTopic[lang]}
                      className="w-8 h-8 rounded-[10px] text-[#0D0D0D]/50 hover:text-[#0D0D0D] hover:bg-[#ECECEF] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <div className="rounded-[16px] overflow-hidden bg-[#F5F5F7] aspect-[16/10] w-full">
                <ResilientImage
                  src={SITE_CONFIG.images.atriumInterior}
                  alt="Atrium"
                  priority
                  className="w-full h-full object-cover"
                  fallbackTitle="Atrium"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.6, delay: 0.06, ease: EDITORIAL_EASE }
            }
            className="lg:col-span-5 rounded-[16px] bg-[#141414] text-[#FFFFFF] p-7 sm:p-10 flex flex-col justify-center"
          >
            <div
              role="tablist"
              className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#FFFFFF]/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setNotice('');
                }}
                className={`h-10 rounded-full font-sans text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[#FFFFFF] text-[#0D0D0D]'
                    : 'text-[#FFFFFF]/68 hover:text-[#FFFFFF]'
                }`}
              >
                {COPY.tabLogin[lang]}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setNotice('');
                }}
                className={`h-10 rounded-full font-sans text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[#FFFFFF] text-[#0D0D0D]'
                    : 'text-[#FFFFFF]/68 hover:text-[#FFFFFF]'
                }`}
              >
                {COPY.tabRegister[lang]}
              </button>
            </div>

            <button
              type="button"
              disabled={googleLoading || submitting}
              onClick={handleGoogleSignIn}
              className="mt-6 w-full h-12 rounded-full bg-[#FFFFFF]/[0.1] hover:bg-[#FFFFFF]/[0.16] disabled:opacity-60 text-[#FFFFFF] font-sans font-medium text-[14.5px] inline-flex items-center justify-center gap-3 transition-colors cursor-pointer whitespace-nowrap"
            >
              <GoogleMark />
              <span>{googleLoading ? COPY.submitting[lang] : COPY.googleCta[lang]}</span>
            </button>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="profile-website">Website</label>
                <input
                  id="profile-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block font-sans text-[13px] font-medium text-[#FFFFFF]/72 mb-2"
                  >
                    {COPY.nameLabel[lang]}
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={COPY.namePlaceholder[lang]}
                    className="w-full h-12 px-4 rounded-[12px] bg-[#FFFFFF]/[0.08] focus:bg-[#FFFFFF]/[0.12] focus:outline-none focus:ring-2 focus:ring-[#FFFFFF]/35 font-sans text-[14.5px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/32 transition-colors"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="profile-email"
                  className="block font-sans text-[13px] font-medium text-[#FFFFFF]/72 mb-2"
                >
                  {COPY.emailLabel[lang]}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={
                    lang === 'fr'
                      ? 'vous@entreprise.com'
                      : 'you@company.com'
                  }
                  className="w-full h-12 px-4 rounded-[12px] bg-[#FFFFFF]/[0.08] focus:bg-[#FFFFFF]/[0.12] focus:outline-none focus:ring-2 focus:ring-[#FFFFFF]/35 font-sans text-[14.5px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/32 transition-colors"
                />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <label
                    htmlFor="profile-password"
                    className="block font-sans text-[13px] font-medium text-[#FFFFFF]/72 mb-2"
                  >
                    {COPY.passwordLabel[lang]}
                  </label>
                  <div className="relative">
                    <input
                      id="profile-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      dir="ltr"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      className="w-full h-12 ps-4 pe-12 rounded-[12px] bg-[#FFFFFF]/[0.08] focus:bg-[#FFFFFF]/[0.12] focus:outline-none focus:ring-2 focus:ring-[#FFFFFF]/35 font-sans text-[14.5px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/32 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? COPY.hidePassword[lang] : COPY.showPassword[lang]}
                      className="absolute inset-y-0 end-0 w-11 flex items-center justify-center text-[#FFFFFF]/55 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'login' && isSupabaseAuthConfigured && (
                <div className="flex justify-end -mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setNotice('');
                      onClearAuthRedirectError?.();
                    }}
                    className="font-sans text-[12.5px] text-[#FFFFFF]/65 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    {COPY.forgotPassword[lang]}
                  </button>
                </div>
              )}

              {notice && (
                <p role="status" className="font-sans text-[13px] text-[#FFFFFF]/82">
                  {notice}
                </p>
              )}

              {error && (
                <p role="alert" className="font-sans text-[13px] text-[#FFB4A2]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="w-full h-12 mt-2 rounded-full bg-[#FFFFFF] hover:bg-[#ECECEF] disabled:opacity-60 text-[#0D0D0D] font-sans font-medium text-[14.5px] inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting
                  ? COPY.submitting[lang]
                  : mode === 'forgot'
                    ? COPY.submitReset[lang]
                    : mode === 'login'
                      ? COPY.submitLogin[lang]
                      : COPY.submitRegister[lang]}
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setNotice('');
                  }}
                  className="w-full font-sans text-[13px] text-[#FFFFFF]/68 hover:text-[#FFFFFF] transition-colors cursor-pointer pt-1"
                >
                  {COPY.backToLogin[lang]}
                </button>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
