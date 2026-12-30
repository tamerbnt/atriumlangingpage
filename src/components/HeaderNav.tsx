import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { NAV_COPY, NAV_DROPDOWNS, t } from '../data/content';
import { SITE_CONFIG } from '../data/siteConfig';
import { preloadRoute } from '../lib/routePreload';
import { subscribeScrollVelocity } from '../lib/smoothScroll';
import { DropdownRouteKey, Language, PageRoute } from '../types';

interface HeaderNavProps {
  lang: Language;
  currentPage: PageRoute;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  onNavigate: (route: PageRoute, label?: string, sectionId?: string) => void;
  mobileDrawer: React.ReactNode;
}

function isDropdownRoute(route: PageRoute): route is DropdownRouteKey {
  return route === 'method' || route === 'platform';
}

function KineticNavLabel({ text, isRtl }: { text: string; isRtl: boolean }) {
  if (isRtl) {
    return (
      <span className="kinetic-word-slot">
        <span className="kinetic-char-primary">{text}</span>
        <span aria-hidden="true" className="kinetic-char-secondary">
          {text}
        </span>
      </span>
    );
  }

  return (
    <span className="kinetic-nav-label">
      <span className="sr-only">{text}</span>
      {Array.from(text).map((char, index) => {
        const displayChar = char === ' ' ? '\u00A0' : char;
        const dir = index % 2 === 0 ? 'up' : 'down';
        return (
          <span
            key={`${char}-${index}`}
            aria-hidden="true"
            data-dir={dir}
            className="kinetic-char-slot"
            style={{ '--char-i': index } as React.CSSProperties}
          >
            <span className="kinetic-char-primary">{displayChar}</span>
            <span className="kinetic-char-secondary">{displayChar}</span>
          </span>
        );
      })}
    </span>
  );
}

const DROPDOWN_KEYS: DropdownRouteKey[] = ['method', 'platform'];

const UNIQUE_DROPDOWN_IMAGES: string[] = Array.from(
  new Set(
    DROPDOWN_KEYS.flatMap((key) => NAV_DROPDOWNS[key].items.map((item) => item.image))
  )
);

function scheduleDropdownImagePreload(): () => void {
  if (typeof window === 'undefined' || window.innerWidth < 1024) return () => {};
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  let cancelled = false;
  let idleId = 0;

  const preloadAll = () => {
    if (cancelled) return;
    for (const src of UNIQUE_DROPDOWN_IMAGES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    }
  };

  const timerId = window.setTimeout(() => {
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(preloadAll, { timeout: 3000 });
    } else {
      preloadAll();
    }
  }, 1800);

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    if (idleId && w.cancelIdleCallback) {
      w.cancelIdleCallback(idleId);
    }
  };
}

export const HeaderNav = memo(function HeaderNav({
  lang,
  currentPage,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onNavigate,
  mobileDrawer,
}: HeaderNavProps) {
  const [activeDropdown, setActiveDropdown] = useState<DropdownRouteKey | null>(null);
  const [renderedDropdown, setRenderedDropdown] = useState<DropdownRouteKey>('method');
  const [hoveredItemIndex, setHoveredItemIndex] = useState(0);
  const [scrolledHeaderMode, setScrolledHeaderMode] = useState<'top' | 'hidden' | 'floating'>('top');
  const closeTimerRef = useRef<number | null>(null);
  const preloadTimerRef = useRef<number | null>(null);
  const isDropdownOpenRef = useRef(false);

  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const dropdownOpen = activeDropdown !== null;
  const defaultDarkTop = currentPage === 'method' || currentPage === 'services' || currentPage === 'about';
  const [zoneTone, setZoneTone] = useState<'dark' | 'light'>('dark');
  const isDarkHeroTop = currentPage === 'about' ? zoneTone === 'dark' : defaultDarkTop;

  useEffect(() => {
    const syncTone = () => {
      if (currentPage !== 'about') return;
      const sampleY = 44;
      const zones = document.querySelectorAll<HTMLElement>('[data-zone-tone]');
      let matched: 'dark' | 'light' = 'dark';
      zones.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom > sampleY) {
          matched = el.dataset.zoneTone === 'light' ? 'light' : 'dark';
        }
      });
      setZoneTone((prev) => (prev === matched ? prev : matched));
    };

    const sync = (y: number, dir: 1 | -1) => {
      if (y < 90) {
        setScrolledHeaderMode((prev) => (prev === 'top' ? prev : 'top'));
      } else if (y > 200 && dir === -1) {
        setScrolledHeaderMode((prev) => (prev === 'floating' ? prev : 'floating'));
      } else if (y > 200 && dir === 1) {
        setScrolledHeaderMode((prev) => (prev === 'hidden' ? prev : 'hidden'));
      }
      syncTone();
    };
    const unsub = subscribeScrollVelocity((t) => sync(t.y, t.direction));
    sync(window.scrollY || 0, 1);
    return unsub;
  }, [currentPage]);

  useEffect(() => {
    return scheduleDropdownImagePreload();
  }, []);

  useEffect(() => {
    if (isDropdownOpenRef.current === dropdownOpen) return;
    isDropdownOpenRef.current = dropdownOpen;
    document.documentElement.dataset.navDropdownOpen = dropdownOpen ? 'true' : 'false';
    window.dispatchEvent(
      new CustomEvent('atrium-nav-dropdown', { detail: { open: dropdownOpen } })
    );
  }, [dropdownOpen]);

  useEffect(() => {
    return () => {
      document.documentElement.dataset.navDropdownOpen = 'false';
      window.dispatchEvent(
        new CustomEvent('atrium-nav-dropdown', { detail: { open: false } })
      );
    };
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearPreloadTimer = useCallback(() => {
    if (preloadTimerRef.current !== null) {
      window.clearTimeout(preloadTimerRef.current);
      preloadTimerRef.current = null;
    }
  }, []);

  const scheduleRoutePreload = useCallback(
    (route: PageRoute) => {
      clearPreloadTimer();
      preloadTimerRef.current = window.setTimeout(() => {
        preloadRoute(route);
      }, 180);
    },
    [clearPreloadTimer]
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    clearPreloadTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveDropdown(null);
    }, 130);
  }, [clearCloseTimer, clearPreloadTimer]);

  const openDropdown = useCallback(
    (key: DropdownRouteKey) => {
      clearCloseTimer();
      setActiveDropdown((prev) => {
        if (prev !== key) {
          setHoveredItemIndex(0);
          setRenderedDropdown(key);
        }
        return key;
      });
    },
    [clearCloseTimer]
  );

  useEffect(() => {
    const closeAll = () => {
      clearCloseTimer();
      clearPreloadTimer();
      setActiveDropdown(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAll();
        onCloseMobileMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearCloseTimer();
      clearPreloadTimer();
    };
  }, [clearCloseTimer, clearPreloadTimer, onCloseMobileMenu]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const closeImmediately = () => {
      clearCloseTimer();
      clearPreloadTimer();
      setActiveDropdown(null);
    };
    const onMouseLeaveViewport = () => {
      closeImmediately();
    };
    window.addEventListener('scroll', closeImmediately, { passive: true });
    window.addEventListener('blur', closeImmediately);
    document.documentElement.addEventListener('mouseleave', onMouseLeaveViewport);
    return () => {
      window.removeEventListener('scroll', closeImmediately);
      window.removeEventListener('blur', closeImmediately);
      document.documentElement.removeEventListener('mouseleave', onMouseLeaveViewport);
    };
  }, [dropdownOpen, clearCloseTimer, clearPreloadTimer]);

  const handleLinkClick = useCallback(
    (route: PageRoute, label?: string, sectionId?: string) => {
      clearCloseTimer();
      clearPreloadTimer();
      setActiveDropdown(null);
      onNavigate(route, label, sectionId);
    },
    [clearCloseTimer, clearPreloadTimer, onNavigate]
  );

  const renderedData = NAV_DROPDOWNS[renderedDropdown];
  const safeHoveredIndex =
    hoveredItemIndex < renderedData.items.length ? hoveredItemIndex : 0;
  const previewItem = renderedData.items[safeHoveredIndex] ?? renderedData.items[0];

  const backdropVisible = dropdownOpen || mobileMenuOpen;

  // Keep every item image mounted inside the active dropdown stack for instant opacity swaps
  const renderedItems = useMemo(() => renderedData.items, [renderedData]);

  return (
    <>
      <div
        aria-hidden="true"
        data-nav-backdrop="true"
        onClick={() => {
          setActiveDropdown(null);
          onCloseMobileMenu();
        }}
        className={`fixed inset-0 z-30 bg-[#0D0D0D]/15 transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          backdropVisible
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      <header
        onBlur={(e) => {
          const next = e.relatedTarget as Node | null;
          if (!next || !e.currentTarget.contains(next)) {
            clearCloseTimer();
            setActiveDropdown(null);
          }
        }}
        className={`z-40 pointer-events-none transition-[transform,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolledHeaderMode === 'top'
            ? 'absolute top-0 left-0 right-0 bg-transparent translate-y-0 opacity-100'
            : scrolledHeaderMode === 'floating' || dropdownOpen || mobileMenuOpen
              ? isDarkHeroTop
                ? 'fixed top-0 left-0 right-0 bg-[#0D0D0D]/80 backdrop-blur-md border-b border-white/[0.1] translate-y-0 opacity-100'
                : 'fixed top-0 left-0 right-0 bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#0D0D0D]/[0.06] translate-y-0 opacity-100'
              : 'fixed top-0 left-0 right-0 -translate-y-full opacity-0 bg-transparent'
        }`}
      >
        {/* Top Navigation Bar */}
        <div
          className={`relative z-20 w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 flex items-center justify-between gap-4 transition-[height] duration-200 ${
            scrolledHeaderMode === 'top' ? 'h-20' : 'h-16'
          }`}
        >
          <a
            href={SITE_CONFIG.routes.home}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'header_brand');
            }}
            aria-label={SITE_CONFIG.brandName}
            className={`pointer-events-auto inline-flex items-center py-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 ${
              isDarkHeroTop ? 'focus-visible:outline-white' : 'focus-visible:outline-[#0D0D0D]'
            }`}
          >
            <img
              src={
                isDarkHeroTop
                  ? '/brand/logo-horizontal-on-black.png'
                  : '/brand/logo-horizontal-on-white.png'
              }
              alt={SITE_CONFIG.brandName}
              className="w-[126px] sm:w-[144px] h-auto block select-none"
            />
          </a>

          {/* Desktop Nav: What We Do · Platform · Scenarios · Scorecard · Contact */}
          <nav
            aria-label={
              lang === 'fr'
                ? 'Navigation principale'
                : lang === 'ar'
                  ? 'التنقل الرئيسي'
                  : 'Primary navigation'
            }
            className={`pointer-events-auto hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium tracking-[0.005em] transition-colors duration-200 ${
              isDarkHeroTop ? 'text-white/75' : 'text-[#0D0D0D]/62'
            }`}
          >
            {NAV_COPY.links.map((item) => {
              const isActive =
                currentPage === item.route ||
                (item.route === 'method' && currentPage === 'services') ||
                (item.route === 'profile' && (currentPage === 'contact' || currentPage === 'auth'));

              if (isDropdownRoute(item.route)) {
                const dropdownKey = item.route;
                const isOpen = activeDropdown === dropdownKey;
                const highlighted = isActive || isOpen;
                return (
                  <button
                    key={item.route}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`nav-dropdown-${dropdownKey}`}
                    onMouseEnter={() => {
                      openDropdown(dropdownKey);
                      scheduleRoutePreload(dropdownKey);
                    }}
                    onMouseLeave={scheduleClose}
                    onFocus={(e) => {
                      let isFocusVisible = true;
                      try {
                        isFocusVisible = e.currentTarget.matches(':focus-visible');
                      } catch {
                        isFocusVisible = true;
                      }
                      if (isFocusVisible) {
                        openDropdown(dropdownKey);
                        preloadRoute(dropdownKey);
                      }
                    }}
                    onClick={() => {
                      if (isOpen) {
                        handleLinkClick(dropdownKey, `header_nav_${dropdownKey}`);
                      } else {
                        openDropdown(dropdownKey);
                      }
                    }}
                    data-nav-open={isOpen ? 'true' : 'false'}
                    className={`kinetic-nav-trigger relative inline-flex items-center gap-1 py-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm ${
                      isDarkHeroTop ? 'focus-visible:outline-white' : 'focus-visible:outline-[#0D0D0D]'
                    } ${
                      highlighted
                        ? isDarkHeroTop
                          ? 'text-white font-medium'
                          : 'text-[#0D0D0D] font-medium'
                        : isDarkHeroTop
                          ? 'hover:text-white'
                          : 'hover:text-[#0D0D0D]'
                    }`}
                  >
                    <KineticNavLabel text={t(item.label, lang)} isRtl={isRtl} />
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen
                          ? isDarkHeroTop
                            ? 'rotate-180 text-white'
                            : 'rotate-180 text-[#0D0D0D]'
                          : 'opacity-60'
                      }`}
                    />
                    {isActive && !isOpen && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded-full ${
                          isDarkHeroTop ? 'bg-white' : 'bg-[#0D0D0D]'
                        }`}
                      />
                    )}
                    {isOpen && (
                      <span
                        aria-hidden="true"
                        onClick={(e) => e.stopPropagation()}
                        className="hidden lg:block absolute -inset-x-2 top-full h-10 pointer-events-auto"
                      />
                    )}
                  </button>
                );
              }

              return (
                <a
                  key={item.route}
                  href={SITE_CONFIG.routes[item.route]}
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setActiveDropdown(null);
                    scheduleRoutePreload(item.route);
                  }}
                  onFocus={() => preloadRoute(item.route)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.route, `header_nav_${item.route}`);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`kinetic-nav-trigger relative inline-flex items-center py-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-sm ${
                    isDarkHeroTop ? 'focus-visible:outline-white' : 'focus-visible:outline-[#0D0D0D]'
                  } ${
                    isActive
                      ? isDarkHeroTop
                        ? 'text-white font-medium'
                        : 'text-[#0D0D0D] font-medium'
                      : isDarkHeroTop
                        ? 'hover:text-white'
                        : 'hover:text-[#0D0D0D]'
                  }`}
                >
                  <KineticNavLabel text={t(item.label, lang)} isRtl={isRtl} />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded-full ${
                        isDarkHeroTop ? 'bg-white' : 'bg-[#0D0D0D]'
                      }`}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Mobile Trigger */}
          <div className="pointer-events-auto flex items-center gap-3 shrink-0 lg:hidden">
            <button
              type="button"
              aria-label={
                mobileMenuOpen
                  ? lang === 'fr'
                    ? 'Fermer le menu'
                    : lang === 'ar'
                      ? 'إغلاق القائمة'
                      : 'Close menu'
                  : lang === 'fr'
                    ? 'Ouvrir le menu'
                    : lang === 'ar'
                      ? 'فتح القائمة'
                      : 'Open menu'
              }
              aria-expanded={mobileMenuOpen}
              onClick={onToggleMobileMenu}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-[12px] cursor-pointer transition-colors ${
                isDarkHeroTop
                  ? 'text-white hover:bg-white/20 bg-white/12'
                  : 'text-[#0D0D0D] hover:bg-[#0D0D0D]/10 bg-[#ECECEF]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Dropdown Panel — kept mounted, solid high-opacity surface, compositor-only transform/opacity */}
        <div
          className={`hidden lg:block absolute left-0 right-0 top-full z-40 pt-2 transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            dropdownOpen ? 'opacity-100 visible pointer-events-none' : 'opacity-0 invisible pointer-events-none'
          }`}
          aria-hidden={!dropdownOpen}
        >
          <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
            <div
              id={`nav-dropdown-${renderedDropdown}`}
              onMouseEnter={() => {
                if (dropdownOpen) clearCloseTimer();
              }}
              onMouseLeave={() => {
                if (dropdownOpen) scheduleClose();
              }}
              style={{
                transform: dropdownOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, -8px, 0)',
                contain: 'layout paint',
                willChange: dropdownOpen ? 'transform, opacity' : 'auto',
              }}
              className={`relative overflow-hidden rounded-[14px] bg-[#FFFFFF] border border-[#0D0D0D]/10 shadow-[0_24px_48px_-16px_rgba(13,13,13,0.12)] p-6 sm:p-8 text-[#0D0D0D] transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                dropdownOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div className="flex items-center justify-between gap-4 pb-3.5 mb-2.5 border-b border-[#0D0D0D]/10">
                <span className="font-display text-sm font-medium text-[#0D0D0D]">
                  {t(renderedData.overviewLabel, lang)}
                </span>
                <button
                  type="button"
                  tabIndex={dropdownOpen ? 0 : -1}
                  onClick={() =>
                    handleLinkClick(renderedDropdown, `dropdown_overview_${renderedDropdown}`)
                  }
                  className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#0D0D0D]/72 hover:text-[#0D0D0D] px-2.5 py-1.5 -me-2.5 rounded-full hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                >
                  <span>{t(NAV_COPY.overviewLabel, lang)}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#0D0D0D]/70 rtl:scale-x-[-1] transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>

              <div className="grid grid-cols-12 gap-8 items-center">
                <div className="col-span-7 space-y-1">
                  {renderedItems.map((subItem, idx) => {
                    const isHovered = idx === safeHoveredIndex;
                    return (
                      <button
                        key={subItem.id}
                        type="button"
                        tabIndex={dropdownOpen ? 0 : -1}
                        onMouseEnter={() => {
                          if (hoveredItemIndex !== idx) {
                            setHoveredItemIndex(idx);
                          }
                        }}
                        onFocus={() => {
                          if (hoveredItemIndex !== idx) {
                            setHoveredItemIndex(idx);
                          }
                        }}
                        onClick={() =>
                          handleLinkClick(
                            subItem.route,
                            `dropdown_${subItem.id}`,
                            subItem.sectionId
                          )
                        }
                        className={`relative group w-full text-start px-3.5 -mx-3.5 py-3 flex items-center justify-between gap-6 cursor-pointer rounded-[12px] transition-[background-color,opacity] duration-150 ${
                          isHovered
                            ? 'opacity-100 bg-[#F5F5F7]'
                            : 'opacity-72 hover:opacity-100 bg-transparent'
                        }`}
                      >
                        <div className="relative z-10 min-w-0">
                          <div className="font-display text-[15px] font-medium tracking-[-0.014em] text-[#0D0D0D]">
                            {t(subItem.title, lang)}
                          </div>
                          <p className="mt-0.5 text-[13px] leading-snug line-clamp-1 text-[#0D0D0D]/56">
                            {t(subItem.description, lang)}
                          </p>
                        </div>
                        <ArrowIcon
                          className={`relative z-10 w-4 h-4 shrink-0 transition-transform duration-150 ${
                            isHovered
                              ? 'translate-x-1 rtl:-translate-x-1 text-[#0D0D0D]'
                              : 'text-[#0D0D0D]/42'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-5">
                  <button
                    type="button"
                    tabIndex={dropdownOpen ? 0 : -1}
                    onClick={() =>
                      handleLinkClick(
                        previewItem.route,
                        `dropdown_preview_${previewItem.id}`,
                        previewItem.sectionId
                      )
                    }
                    className="group block w-full text-start rounded-[14px] overflow-hidden border border-[#0D0D0D]/10 cursor-pointer active:scale-[0.99] transition-transform duration-150"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0D0D]">
                      {renderedItems.map((subItem, idx) => {
                        const isActiveImg = idx === safeHoveredIndex;
                        return (
                          <div
                            key={subItem.id}
                            aria-hidden={!isActiveImg}
                            className={`absolute inset-0 transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isActiveImg ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
                            }`}
                          >
                            <img
                              src={subItem.image}
                              alt={t(subItem.title, lang)}
                              loading="eager"
                              decoding="async"
                              fetchPriority="low"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </div>
                        );
                      })}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                      />
                      <div className="absolute bottom-3 left-3.5 right-3.5 z-[3] flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="relative h-5 overflow-hidden">
                            {renderedItems.map((subItem, idx) => {
                              const isActiveTitle = idx === safeHoveredIndex;
                              return (
                                <div
                                  key={subItem.id}
                                  aria-hidden={!isActiveTitle}
                                  className={`absolute inset-x-0 top-0 font-display text-sm font-medium text-white truncate transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                    isActiveTitle
                                      ? 'opacity-100 translate-y-0'
                                      : 'opacity-0 translate-y-1 pointer-events-none'
                                  }`}
                                >
                                  {t(subItem.title, lang)}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-[8px] bg-white/20 group-hover:bg-[#FFFFFF] text-white group-hover:text-[#0D0D0D] shrink-0 transition-colors duration-200">
                          <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div className="pointer-events-auto">
          {mobileDrawer}
        </div>
      </header>
    </>
  );
});
