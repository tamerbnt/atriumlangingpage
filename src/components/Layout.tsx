import {
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, MessageSquare } from 'lucide-react';
import { NAV_COPY, NAV_DROPDOWNS, t } from '../data/content';
import { buildWhatsAppUrl, SITE_CONFIG } from '../data/siteConfig';
import { DropdownRouteKey, Language, PageRoute } from '../types';
import { HeaderNav } from './HeaderNav';
import { AuthPromptCard } from './AuthPromptCard';
import { AtriumButton } from './InteractiveButton';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ScopePrefillPayload } from './ScopeCheck';
import { ScrollToOpenAppFooter } from './ScrollToOpenApp';

interface LayoutProps {
  lang: Language;
  currentPage: PageRoute;
  onNavigate: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
  onLanguageChange: (lang: Language) => void;
  isAuthenticated?: boolean;
  onContinueAuthEmail?: (email: string) => void;
  children: ReactNode;
}

function isDropdownRoute(route: PageRoute): route is DropdownRouteKey {
  return route === 'method' || route === 'platform';
}

export function Layout({
  lang,
  currentPage,
  onNavigate,
  onLanguageChange,
  isAuthenticated = false,
  onContinueAuthEmail,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<DropdownRouteKey | null>(null);
  const closingStageRef = useRef<HTMLDivElement>(null);
  const closingInView = useInView(closingStageRef, { margin: '260px 0px' });
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: closingProgress } = useScroll({
    target: closingStageRef,
    offset: ['start end', 'end end'],
  });
  const smoothClosing = useSpring(closingProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.42,
  });

  const logoY = useTransform(smoothClosing, [0, 0.42, 1], [32, 0, -28]);
  const logoScale = useTransform(smoothClosing, [0, 0.42, 1], [0.92, 1, 0.94]);
  const logoOpacity = useTransform(smoothClosing, [0, 0.36, 0.56, 1], [0.4, 1, 1, 0.72]);
  const footerCardY = useTransform(smoothClosing, [0.45, 1], [56, 0]);
  const footerCardScale = useTransform(smoothClosing, [0.45, 1], [0.97, 1]);

  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleNavClick = useCallback(
    (route: PageRoute, label?: string, sectionId?: string) => {
      setMobileMenuOpen(false);
      onNavigate(route, label, sectionId);
    },
    [onNavigate]
  );

  const mobileDrawer = useMemo(
    () => (
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.2, ease: EDITORIAL_EASE }
            }
            className="lg:hidden relative z-30 mx-4 mt-1.5 rounded-[14px] overflow-hidden bg-[#FFFFFF] border border-[#0D0D0D]/10 shadow-[0_24px_48px_-14px_rgba(13,13,13,0.16)] text-[#0D0D0D]"
          >
            <div className="no-scrollbar p-4 max-h-[76dvh] overflow-y-auto space-y-4">
              {/* Language Switcher Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#0D0D0D]/10">
                <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#0D0D0D]/56">
                  {lang === 'fr' ? 'Langue' : lang === 'ar' ? 'اللغة' : 'Language'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['fr', 'ar', 'en'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onLanguageChange(code)}
                      className={`text-xs cursor-pointer px-2.5 py-1 rounded-full transition-colors ${
                        lang === code
                          ? 'bg-[#1C1C1C] text-[#FFFFFF] font-medium'
                          : 'text-[#0D0D0D]/62 hover:bg-[#F5F5F7]'
                      }`}
                    >
                      {code === 'fr' ? 'Français' : code === 'ar' ? 'العربية' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Nav Links */}
              <nav
                aria-label={
                  lang === 'fr'
                    ? 'Navigation mobile'
                    : lang === 'ar'
                      ? 'التنقل عبر الهاتف'
                      : 'Mobile navigation'
                }
                className="space-y-1"
              >
                {NAV_COPY.links.map((item) => {
                  const isActive =
                    currentPage === item.route ||
                    (item.route === 'method' && currentPage === 'services') ||
                    (item.route === 'profile' && (currentPage === 'contact' || currentPage === 'auth'));
                  if (isDropdownRoute(item.route)) {
                    const dropdownKey = item.route;
                    const subData = NAV_DROPDOWNS[dropdownKey];
                    const isExpanded = expandedMobileGroup === dropdownKey;
                    return (
                      <div key={item.route} className="py-1">
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={SITE_CONFIG.routes[item.route]}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavClick(item.route, `mobile_nav_${item.route}`);
                            }}
                            className={`flex-1 py-2 text-[15px] font-medium ${
                              isActive ? 'text-[#0D0D0D] underline underline-offset-4' : 'text-[#0D0D0D]/72'
                            }`}
                          >
                            {t(item.label, lang)}
                          </a>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-label={
                              lang === 'fr'
                                ? `Afficher ${t(item.label, lang)}`
                                : lang === 'ar'
                                  ? `عرض ${t(item.label, lang)}`
                                  : `Toggle ${t(item.label, lang)}`
                            }
                            onClick={() =>
                              setExpandedMobileGroup((prev) =>
                                prev === dropdownKey ? null : dropdownKey
                              )
                            }
                            className="p-2 text-[#0D0D0D]/56 cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-150 ${
                                isExpanded ? 'rotate-180 text-[#0D0D0D]' : ''
                              }`}
                            />
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                              transition={
                                prefersReduced
                                  ? { duration: 0.01 }
                                  : { duration: 0.2, ease: EDITORIAL_EASE }
                              }
                              className="overflow-hidden"
                            >
                              <div className="ps-3 pb-2 space-y-1">
                                {subData.items.map((subItem) => (
                                  <button
                                    key={subItem.id}
                                    type="button"
                                    onClick={() =>
                                      handleNavClick(
                                        subItem.route,
                                        `mobile_dropdown_${subItem.id}`,
                                        subItem.sectionId
                                      )
                                    }
                                    className="w-full text-start py-1.5 px-2 rounded-[8px] text-xs font-medium text-[#0D0D0D]/72 hover:text-[#0D0D0D] hover:bg-[#F5F5F7] cursor-pointer flex items-center justify-between gap-2"
                                  >
                                    <span>{t(subItem.title, lang)}</span>
                                    <ArrowIcon className="w-3 h-3 text-[#0D0D0D]/56 shrink-0" />
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={item.route}
                      href={SITE_CONFIG.routes[item.route]}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.route, `mobile_nav_${item.route}`);
                      }}
                      className={`block py-2.5 text-[15px] font-medium ${
                        isActive ? 'text-[#0D0D0D] underline underline-offset-4' : 'text-[#0D0D0D]/72'
                      }`}
                    >
                      {t(item.label, lang)}
                    </a>
                  );
                })}
              </nav>

              <div className="pt-2 flex flex-col gap-2">
                <AtriumButton
                  fullWidth
                  isRtl={isRtl}
                  variant="ember"
                  size="md"
                  onClick={() => handleNavClick('profile', 'mobile_drawer_cta')}
                >
                  {lang === 'fr' ? 'Profil' : lang === 'ar' ? 'حسابي' : 'Profile'}
                </AtriumButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    ),
    [
      ArrowIcon,
      currentPage,
      expandedMobileGroup,
      handleNavClick,
      isRtl,
      lang,
      mobileMenuOpen,
      onLanguageChange,
      prefersReduced,
    ]
  );

  const closingRectRef = useRef<{ rect: DOMRect; scrollY: number } | null>(null);
  const footerGlowOuterRef = useRef<HTMLDivElement>(null);
  const glowRafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const invalidate = () => {
      closingRectRef.current = null;
    };
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidate);
      if (glowRafRef.current !== null) {
        window.cancelAnimationFrame(glowRafRef.current);
      }
    };
  }, []);

  const handleClosingPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    pendingPointerRef.current = { x: e.clientX, y: e.clientY };
    if (glowRafRef.current !== null) return;

    const stageEl = e.currentTarget;
    glowRafRef.current = window.requestAnimationFrame(() => {
      glowRafRef.current = null;
      const pt = pendingPointerRef.current;
      if (!pt) return;
      const curScrollY = window.scrollY || 0;
      if (!closingRectRef.current || closingRectRef.current.scrollY !== curScrollY) {
        closingRectRef.current = { rect: stageEl.getBoundingClientRect(), scrollY: curScrollY };
      }
      const rect = closingRectRef.current.rect;
      const x = pt.x - rect.left;
      const y = pt.y - rect.top;
      if (footerGlowOuterRef.current) {
        footerGlowOuterRef.current.style.transform = `translate3d(${(x - 340).toFixed(1)}px, ${(y - 340).toFixed(1)}px, 0)`;
      }
    });
  };

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-clip ${
        currentPage === 'method' || currentPage === 'services' || currentPage === 'about'
          ? 'bg-[#000000] text-[#FFFFFF]'
          : 'bg-[#FFFFFF] text-[#0D0D0D]'
      }`}
    >
      <div className="relative z-10 flex-1 flex flex-col bg-transparent">
        <HeaderNav
          lang={lang}
          currentPage={currentPage}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={toggleMobileMenu}
          onCloseMobileMenu={closeMobileMenu}
          onNavigate={handleNavClick}
          mobileDrawer={mobileDrawer}
        />

        <main className="flex-1">{children}</main>
      </div>

      {/* Closing Dark Stage: Pinned official Atrium logo veiled by a rising frosted glass footer curtain */}
      <div
        ref={closingStageRef}
        onPointerMove={handleClosingPointerMove}
        className="relative overflow-x-clip bg-[#0D0D0D] text-[#FFFFFF]"
      >
        {/* Pinned Background Layer: Subtle monochrome ambient light + Official Atrium Logo */}
        <div
          className={`${
            prefersReduced
              ? 'relative py-16 sm:py-24 px-6 sm:px-10'
              : 'sticky top-0 z-0 h-[86svh] sm:h-[90svh] w-full flex items-end justify-center pb-[18svh] sm:pb-[20svh] px-6 sm:px-10'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div
              ref={footerGlowOuterRef}
              className={`absolute top-0 left-0 w-[680px] h-[680px] rounded-full ${
                closingInView ? 'will-change-transform' : ''
              }`}
              style={{
                transform: 'translate3d(20vw, 40px, 0)',
                background:
                  'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.025) 42%, transparent 72%)',
              }}
            />
            <div
              className="absolute -top-44 start-[4%] w-[680px] h-[680px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 255, 255, 0.045) 0%, transparent 70%)',
              }}
            />
            <div
              className="absolute -bottom-24 end-[2%] w-[720px] h-[720px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 255, 255, 0.04) 0%, transparent 70%)',
              }}
            />
            <div
              className="absolute inset-0 opacity-[0.022]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 255, 255, 0.5) 0.5px, transparent 0.5px)',
                backgroundSize: '18px 18px',
                maskImage:
                  'radial-gradient(ellipse 68% 48% at 50% 58%, transparent 18%, black 85%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 68% 48% at 50% 58%, transparent 18%, black 85%)',
              }}
            />
          </div>

          <section
            aria-label={SITE_CONFIG.brandName}
            className="relative z-10 w-full max-w-5xl mx-auto"
          >
            <motion.a
              href={SITE_CONFIG.routes.home}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home', 'footer_monumental_logo');
              }}
              aria-label={SITE_CONFIG.brandName}
              style={
                prefersReduced
                  ? undefined
                  : { y: logoY, scale: logoScale, opacity: logoOpacity }
              }
              className="group block w-full max-w-3xl lg:max-w-4xl mx-auto select-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white will-change-transform"
            >
              <img
                src="/brand/logo-horizontal-on-black.png"
                alt={SITE_CONFIG.brandName}
                className="w-full h-auto block select-none transition-opacity duration-200 group-hover:opacity-92"
              />
            </motion.a>
          </section>
        </div>

        {/* Matte Monochrome Editorial Footer Sheet aligned to the 1600px page grid */}
        <footer className="relative z-10 px-6 sm:px-10 lg:px-12 xl:px-14 pt-6 pb-10">
          <div className="relative w-full max-w-[1600px] mx-auto">
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { y: footerCardY, scale: footerCardScale }
              }
              className="relative overflow-hidden rounded-[16px] bg-[#141414] border border-white/10 p-7 sm:p-10 lg:p-14 text-white/78 will-change-transform"
            >
              <div className="relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Brand Logo, Positioning & Practice */}
              <div className="md:col-span-6">
                <a
                  href={SITE_CONFIG.routes.home}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'footer_card_logo');
                  }}
                  aria-label={SITE_CONFIG.brandName}
                  className="inline-block mb-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <img
                    src="/brand/logo-horizontal-on-black.png"
                    alt={SITE_CONFIG.brandName}
                    className="w-[144px] sm:w-[164px] h-auto block select-none"
                  />
                </a>
                <p className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#FFFFFF] max-w-md leading-[1.18]">
                  {lang === 'fr'
                    ? 'Pilotez votre entreprise avec des décisions, pas des tendances.'
                    : lang === 'ar'
                      ? 'أدِر شركتك بقرارات واضحة، لا بالتقليد.'
                      : 'Run your business on decisions, not trends.'}
                </p>
                <p className="mt-3 text-sm text-white/62 max-w-md leading-relaxed">
                  {lang === 'fr'
                    ? 'Diagnostic terrain, règles écrites et plateforme pour 16 secteurs.'
                    : lang === 'ar'
                      ? 'تشخيص ميداني، قواعد مكتوبة ومنصة مدمجة لـ 16 قطاعاً.'
                      : 'On-site diagnostic, written rules, and platform for 16 sectors.'}
                </p>
                <p className="mt-4 text-xs text-white/50">
                  {lang === 'fr' ? '16 secteurs prêts' : lang === 'ar' ? '16 قطاعاً جاهزاً' : '16 ready sectors'}
                </p>
              </div>

              {/* Navigation */}
              <div className="md:col-span-3">
                <h3 className="text-xs font-medium text-white/50">
                  {lang === 'fr' ? 'Navigation' : lang === 'ar' ? 'الصفحات' : 'Navigation'}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <a
                      href={SITE_CONFIG.routes.home}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('home', 'footer_home');
                      }}
                      className={`group inline-flex items-center gap-1.5 text-[15px] font-medium transition-colors ${
                        currentPage === 'home' ? 'text-[#FFFFFF]' : 'text-white/62 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <span>{lang === 'fr' ? 'Accueil' : lang === 'ar' ? 'الرئيسية' : 'Home'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white rtl:scale-x-[-1] transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                  {NAV_COPY.links.map((item) => (
                    <li key={item.route}>
                      <a
                        href={SITE_CONFIG.routes[item.route]}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(item.route, `footer_${item.route}`);
                        }}
                        className={`group inline-flex items-center gap-1.5 text-[15px] font-medium transition-colors ${
                          currentPage === item.route ||
                          (item.route === 'method' && currentPage === 'services') ||
                          (item.route === 'profile' && (currentPage === 'contact' || currentPage === 'auth'))
                            ? 'text-[#FFFFFF]'
                            : 'text-white/62 hover:text-[#FFFFFF]'
                        }`}
                      >
                        <span>{t(item.label, lang)}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white rtl:scale-x-[-1] transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Direct Contact */}
              <div className="md:col-span-3">
                <h3 className="text-xs font-medium text-white/50">
                  {lang === 'fr' ? 'Contact' : lang === 'ar' ? 'اتصل بنا' : 'Contact'}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {SITE_CONFIG.contact.contactEmail && (
                    <li className="text-sm text-white/72">
                      {SITE_CONFIG.contact.contactEmail}
                    </li>
                  )}
                  {SITE_CONFIG.contact.whatsappNumber ? (
                    <li className={SITE_CONFIG.contact.contactEmail ? 'pt-2' : ''}>
                      <AtriumButton
                        href={buildWhatsAppUrl(
                          lang === 'fr'
                            ? 'Bonjour Atrium, je souhaite échanger sur un diagnostic.'
                            : lang === 'ar'
                              ? 'مرحباً أتريوم، أود الاستفسار حول التشخيص الميداني.'
                              : 'Hello Atrium, I would like to discuss a diagnostic.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        isRtl={isRtl}
                        variant="primary"
                        onDark
                        size="sm"
                        icon={<MessageSquare className="w-3.5 h-3.5" />}
                      >
                        WhatsApp
                      </AtriumButton>
                    </li>
                  ) : (
                    <li className={SITE_CONFIG.contact.contactEmail ? 'pt-2' : ''}>
                      <AtriumButton
                        isRtl={isRtl}
                        variant="primary"
                        onDark
                        size="sm"
                        onClick={() => onNavigate('scorecard', 'footer_diagnostic')}
                      >
                        {lang === 'fr'
                          ? 'Faire le diagnostic'
                          : lang === 'ar'
                            ? 'ابدأ التشخيص'
                            : 'Start diagnostic'}
                      </AtriumButton>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Bottom Legal & Language Switcher */}
            <div
              className={`mt-10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50 ${
                currentPage === 'home' ? '' : 'border-t border-white/10'
              }`}
            >
              <span>
                © {new Date().getFullYear()} {SITE_CONFIG.brandName}.{' '}
                {lang === 'fr'
                  ? 'Cabinet de service.'
                  : lang === 'ar'
                    ? 'مكتب مرافقة وهيكلة.'
                    : 'SME restructuring firm.'}
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onLanguageChange('fr')}
                  className={`cursor-pointer transition-colors ${
                    lang === 'fr' ? 'text-[#FFFFFF] font-medium' : 'hover:text-white'
                  }`}
                >
                  Français
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('ar')}
                  className={`cursor-pointer transition-colors ${
                    lang === 'ar' ? 'text-[#FFFFFF] font-medium' : 'hover:text-white'
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`cursor-pointer transition-colors ${
                    lang === 'en' ? 'text-[#FFFFFF] font-medium' : 'hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
            {currentPage === 'platform' && <ScrollToOpenAppFooter lang={lang} />}
            </div>
            </motion.div>
          </div>
        </footer>
      </div>

      {onContinueAuthEmail && (
        <AuthPromptCard
          lang={lang}
          currentPage={currentPage}
          isAuthenticated={isAuthenticated}
          mobileMenuOpen={mobileMenuOpen}
          onContinueWithEmail={onContinueAuthEmail}
        />
      )}
    </div>
  );
}
