import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ContextualCursorPill } from './components/ContextualCursorPill';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlowScrollbar } from './components/GlowScrollbar';
import { IntroPreloader } from './components/IntroPreloader';
import { Layout } from './components/Layout';
import { MobilePortraitGuard } from './components/MobilePortraitGuard';
import { ScopePrefillPayload } from './components/ScopeCheck';
import {
  ScribblePageTransition,
  ScribbleTransitionHandle,
} from './components/ScribblePageTransition';
import { SEO_META, t } from './data/content';
import { SITE_CONFIG } from './data/siteConfig';
import { initAnalytics, trackEvent } from './lib/analytics';
import { PageRevealProvider } from './lib/pageReveal';
import {
  LazyPlatformPage,
  LazyProfilePage,
  LazyProofPage,
  LazyScorecardPage,
  LazyStructureIndexPage,
  LazyWhatWeDoPage,
  LazyWhoWeArePage,
  preloadRoute,
  preloadRoutesOnIdle,
} from './lib/routePreload';
import {
  initSmoothScroll,
  scrollToElement,
  snapScrollForTransition,
} from './lib/smoothScroll';
import {
  fetchUserProfileSnapshot,
  getSupabaseBrowserClient,
  isSupabaseAuthConfigured,
  mapSupabaseUser,
} from './lib/supabaseClient';
import { HomePage } from './pages/HomePage';
import { AuthUser, Language, PageRoute, UserProfileSnapshot } from './types';

function routeFromPathname(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const entries = Object.entries(SITE_CONFIG.routes) as Array<[PageRoute, string]>;
  const matched = entries.find(([, path]) => path === clean);
  return matched ? matched[0] : 'home';
}

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';
  try {
    const saved = window.localStorage.getItem('atrium_lang');
    if (saved === 'fr' || saved === 'ar' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'fr';
}

function ensureArabicFontsLoaded(): void {
  if (typeof document === 'undefined') return;
  const id = 'atrium-arabic-fonts';
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
  document.head.appendChild(link);
}

function RouteFallback({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`min-h-[60svh] flex items-center justify-center ${
        dark ? 'bg-[#000000]' : 'bg-[#FFFFFF]'
      }`}
    >
      <div
        className={`w-6 h-6 rounded-full border-2 animate-spin ${
          dark
            ? 'border-white/15 border-t-white'
            : 'border-[#0D0D0D]/15 border-t-[#0D0D0D]'
        }`}
      />
    </div>
  );
}

const PREFILL_STORAGE_KEY = 'atrium_pending_prefill';

function buildTopicSummary(topic: string, category: string | undefined, lang: Language): string {
  const scope = category ? `${topic} (${category})` : topic;
  if (lang === 'fr') return `${scope} — Je souhaite en discuter avec Atrium.`;
  if (lang === 'ar') return `${scope} — أرغب في مناقشة هذا الموضوع مع أتريوم.`;
  return `${scope} — I would like to discuss this with Atrium.`;
}

function getInitialContactPrefill(lang: Language): ScopePrefillPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic')?.trim();
    if (topicParam) {
      const categoryParam = params.get('category')?.trim() || undefined;
      const pkgParam = params.get('package')?.trim() || 'diagnostic';
      const cleaned: ScopePrefillPayload = {
        packageId: pkgParam,
        topic: topicParam.slice(0, 120),
        category: categoryParam?.slice(0, 80),
        challengeSummary: buildTopicSummary(
          topicParam.slice(0, 120),
          categoryParam?.slice(0, 80),
          lang
        ),
      };
      window.sessionStorage.setItem(PREFILL_STORAGE_KEY, JSON.stringify(cleaned));
      return cleaned;
    }
    const raw = window.sessionStorage.getItem(PREFILL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ScopePrefillPayload>;
    if (parsed && typeof parsed.challengeSummary === 'string' && parsed.challengeSummary.trim()) {
      return {
        packageId: typeof parsed.packageId === 'string' && parsed.packageId ? parsed.packageId : 'diagnostic',
        challengeSummary: parsed.challengeSummary.slice(0, 1200),
        topic: typeof parsed.topic === 'string' ? parsed.topic.slice(0, 120) : undefined,
        category: typeof parsed.category === 'string' ? parsed.category.slice(0, 80) : undefined,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? routeFromPathname(window.location.pathname) : 'home'
  );
  const [contactPrefill, setContactPrefill] = useState<ScopePrefillPayload | null>(() =>
    getInitialContactPrefill(getInitialLanguage())
  );
  const [prefilledAuthEmail, setPrefilledAuthEmail] = useState('');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authRedirectError, setAuthRedirectError] = useState<string>('');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [profileSnapshot, setProfileSnapshot] = useState<UserProfileSnapshot | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const claimedTokenRef = useRef<string | null>(null);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;
  const curtainRef = useRef<ScribbleTransitionHandle>(null);

  useEffect(() => {
    initAnalytics();
    const stopSmooth = initSmoothScroll();
    const cancelPreload = preloadRoutesOnIdle();
    return () => {
      cancelPreload();
      stopSmooth();
    };
  }, []);

  useEffect(() => {
    const orientation = (screen as Screen & { orientation?: { lock?: (mode: string) => Promise<void> } }).orientation;
    if (orientation && typeof orientation.lock === 'function') {
      orientation.lock('portrait').catch(() => {
        // Browsers ignore orientation lock outside fullscreen or installed PWA mode
      });
    }
  }, []);

  useEffect(() => {
    const isRtl = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('translate', 'no');
    document.documentElement.classList.add('notranslate');
    if (isRtl) {
      ensureArabicFontsLoaded();
    }
    const meta = SEO_META[currentPage] || SEO_META.home;
    const nextTitle = t(meta.title, lang);
    const nextDesc = t(meta.description, lang);
    document.title = nextTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', nextDesc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', nextDesc);
    try {
      window.localStorage.setItem('atrium_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, currentPage]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(routeFromPathname(window.location.pathname));
      snapScrollForTransition(0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    void trackEvent({
      eventName: 'page_view',
      page: currentPage,
      language: lang,
    });
  }, [currentPage, lang]);

  const handleLanguageChange = useCallback(
    (nextLang: Language) => {
      if (nextLang === lang) return;
      setLang(nextLang);
      void trackEvent({
        eventName: 'language_switch',
        page: currentPage,
        language: nextLang,
        label: `${lang}_to_${nextLang}`,
      });
    },
    [currentPage, lang]
  );

  const handleNavigate = useCallback(
    (
      route: PageRoute,
      sourceLabel?: string,
      sectionId?: string,
      prefill?: ScopePrefillPayload
    ) => {
      if (sourceLabel) {
        void trackEvent({
          eventName: 'cta_click',
          page: currentPage,
          language: lang,
          label: sourceLabel,
        });
      }

      if (prefill) {
        setContactPrefill(prefill);
        try {
          window.sessionStorage.setItem(PREFILL_STORAGE_KEY, JSON.stringify(prefill));
        } catch {
          // ignore storage errors
        }
      }

      const targetPath = SITE_CONFIG.routes[route] || '/';
      const params = new URLSearchParams();
      if (prefill?.topic && (route === 'profile' || route === 'contact' || route === 'auth')) {
        params.set('topic', prefill.topic);
        if (prefill.category) params.set('category', prefill.category);
        if (prefill.packageId) params.set('package', prefill.packageId);
      }
      const nextUrl = `${targetPath}${params.toString() ? `?${params.toString()}` : ''}`;
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (currentUrl !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }

      const scrollToTargetSection = () => {
        if (sectionId) {
          window.requestAnimationFrame(() => {
            window.setTimeout(() => {
              const el = document.getElementById(sectionId);
              if (el) {
                scrollToElement(el, {
                  offset: sectionId === 'wwd-deliver' ? 0 : -88,
                });
              }
            }, 80);
          });
        }
      };

      if (route === currentPage) {
        if (sectionId) {
          const el = document.getElementById(sectionId);
          if (el) {
            scrollToElement(el, {
              offset: sectionId === 'wwd-deliver' ? 0 : -88,
            });
            return;
          }
        }
        snapScrollForTransition(0);
        return;
      }

      preloadRoute(route);
      const swap = () => {
        setCurrentPage(route);
        snapScrollForTransition(0);
        scrollToTargetSection();
      };

      const routeLabels: Record<PageRoute, Record<Language, string>> = {
        home: { fr: 'Accueil', ar: 'الرئيسية', en: 'Home' },
        method: { fr: 'Méthode', ar: 'المنهجية', en: 'Method' },
        about: { fr: 'Qui sommes-nous', ar: 'من نحن', en: 'Who We Are' },
        services: { fr: 'Services', ar: 'الخدمات', en: 'Services' },
        platform: { fr: 'Plateforme', ar: 'المنصة', en: 'Platform' },
        proof: { fr: 'Scénarios', ar: 'النتائج', en: 'Scenarios' },
        scorecard: { fr: 'Diagnostic', ar: 'التقييم', en: 'Scorecard' },
        contact: { fr: 'Contact', ar: 'اتصل بنا', en: 'Contact' },
        profile: { fr: 'Profil', ar: 'حسابي', en: 'Profile' },
        auth: { fr: 'Connexion', ar: 'الدخول', en: 'Sign in' },
        index: { fr: 'L’Index', ar: 'الفهرس', en: 'Index' },
      };

      if (curtainRef.current) {
        curtainRef.current.play(swap, routeLabels[route]?.[lang] ?? 'Atrium');
      } else {
        swap();
      }
    },
    [currentPage, lang]
  );

  const handleClearContactPrefill = useCallback(() => {
    setContactPrefill(null);
    try {
      window.sessionStorage.removeItem(PREFILL_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    if (typeof window !== 'undefined' && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      if (params.has('topic') || params.has('category') || params.has('package')) {
        params.delete('topic');
        params.delete('category');
        params.delete('package');
        const nextSearch = params.toString();
        window.history.replaceState(
          {},
          '',
          `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`
        );
      }
    }
  }, []);

  const handleContinueAuthEmail = useCallback(
    (email: string) => {
      setPrefilledAuthEmail(email);
      handleNavigate('profile', 'auth_prompt_continue');
    },
    [handleNavigate]
  );

  const loadProfileForUser = useCallback(async (userId: string) => {
    setProfileLoading(true);
    try {
      const snapshot = await fetchUserProfileSnapshot(userId);
      setProfileSnapshot(snapshot);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const claimPendingQuizSession = useCallback((accessToken: string, userId: string) => {
    if (typeof window === 'undefined' || !accessToken || !userId) return;
    try {
      const pendingToken = window.localStorage.getItem('atrium_profit_leak_session_token');
      if (!pendingToken || !/^[a-f0-9]{16,64}$/i.test(pendingToken)) return;
      const claimKey = `${userId}:${pendingToken}`;
      if (claimedTokenRef.current === claimKey) return;
      claimedTokenRef.current = claimKey;
      void fetch(`/api/quiz/sessions/${encodeURIComponent(pendingToken)}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      }).catch(() => {
        // Non-blocking best-effort claim
      });
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleAuthSuccess = useCallback(
    (user: AuthUser, token: string) => {
      setAuthUser(user);
      setAuthToken(token);
      setAuthRedirectError('');
      claimPendingQuizSession(token, user.id);
      if (isSupabaseAuthConfigured) {
        void loadProfileForUser(user.id);
      }
    },
    [claimPendingQuizSession, loadProfileForUser]
  );

  const handleSignOut = useCallback(() => {
    const sb = getSupabaseBrowserClient();
    if (sb) {
      void sb.auth.signOut();
    }
    setAuthUser(null);
    setAuthToken(null);
    setIsPasswordRecovery(false);
    setProfileSnapshot(null);
    claimedTokenRef.current = null;
  }, []);

  // Subscribe to Supabase Auth session & handle Google OAuth PKCE redirect cleanly
  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;

    let active = true;
    const applySession = (session: { user: Parameters<typeof mapSupabaseUser>[0]; access_token: string } | null) => {
      if (!active) return;
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user, langRef.current);
        setAuthUser(mapped);
        setAuthToken(session.access_token);
        claimPendingQuizSession(session.access_token, mapped.id);
        void loadProfileForUser(mapped.id);
      } else {
        setAuthUser(null);
        setAuthToken(null);
        setProfileSnapshot(null);
      }
    };

    const initialParams = new URLSearchParams(window.location.search);
    if (initialParams.has('error') || initialParams.has('error_description')) {
      const desc =
        initialParams.get('error_description') ||
        initialParams.get('error') ||
        'Authentication failed';
      setAuthRedirectError(desc.replace(/\+/g, ' ').slice(0, 200));
      initialParams.delete('error');
      initialParams.delete('error_description');
      initialParams.delete('error_code');
      const cleaned = initialParams.toString();
      const targetPath = SITE_CONFIG.routes.profile || '/profil';
      window.history.replaceState({}, '', `${targetPath}${cleaned ? `?${cleaned}` : ''}`);
      setCurrentPage('profile');
    }

    sb.auth
      .getSession()
      .then(({ data }) => {
        applySession(data.session);
      })
      .catch(() => {
        // Ignore transient offline error
      });

    const { data: listener } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setCurrentPage('profile');
      }
      applySession(session);
      if (event === 'SIGNED_IN' && session?.user) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('code')) {
          params.delete('code');
          const nextSearch = params.toString();
          const targetPath = SITE_CONFIG.routes.profile || '/profil';
          window.history.replaceState({}, '', `${targetPath}${nextSearch ? `?${nextSearch}` : ''}`);
          setCurrentPage('profile');
        }
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [claimPendingQuizSession, loadProfileForUser]);

  // Verify active in-memory session token stays valid when using local server fallback auth
  useEffect(() => {
    if (isSupabaseAuthConfigured) return;
    if (
      (currentPage !== 'auth' && currentPage !== 'profile' && currentPage !== 'contact') ||
      !authToken
    ) {
      return;
    }
    let active = true;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; user?: AuthUser } | null) => {
        if (!active) return;
        if (data?.ok && data.user) {
          setAuthUser(data.user);
        } else {
          setAuthUser(null);
          setAuthToken(null);
        }
      })
      .catch(() => {
        // Keep current state on transient offline failure
      });
    return () => {
      active = false;
    };
  }, [authToken, currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'method':
      case 'services':
        return <LazyWhatWeDoPage lang={lang} onNavigate={handleNavigate} />;
      case 'about':
        return <LazyWhoWeArePage lang={lang} onNavigate={handleNavigate} />;
      case 'platform':
        return <LazyPlatformPage lang={lang} onNavigate={handleNavigate} />;
      case 'proof':
        return <LazyProofPage lang={lang} onNavigate={handleNavigate} />;
      case 'scorecard':
        return <LazyScorecardPage lang={lang} onNavigate={handleNavigate} />;
      case 'contact':
      case 'profile':
      case 'auth':
        return (
          <LazyProfilePage
            lang={lang}
            prefilledEmail={prefilledAuthEmail}
            prefill={contactPrefill}
            authToken={authToken}
            onClearPrefill={handleClearContactPrefill}
            user={authUser}
            profileSnapshot={profileSnapshot}
            profileLoading={profileLoading}
            authRedirectError={authRedirectError}
            onClearAuthRedirectError={() => setAuthRedirectError('')}
            isPasswordRecovery={isPasswordRecovery}
            onClearPasswordRecovery={() => setIsPasswordRecovery(false)}
            onAuthSuccess={handleAuthSuccess}
            onSignOut={handleSignOut}
            onNavigate={handleNavigate}
          />
        );
      case 'index':
        return <LazyStructureIndexPage lang={lang} onNavigate={handleNavigate} />;
      case 'home':
      default:
        return <HomePage lang={lang} onNavigate={handleNavigate} />;
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <PageRevealProvider>
          <Layout
            lang={lang}
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onLanguageChange={handleLanguageChange}
            isAuthenticated={Boolean(authUser)}
            onContinueAuthEmail={handleContinueAuthEmail}
          >
            <Suspense
              fallback={<RouteFallback dark={currentPage === 'method' || currentPage === 'services' || currentPage === 'about'} />}
            >
              {renderPage()}
            </Suspense>
          </Layout>
          <ScribblePageTransition ref={curtainRef} />
          <ContextualCursorPill />
          <GlowScrollbar />
          <MobilePortraitGuard lang={lang} />
          <IntroPreloader />
        </PageRevealProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
