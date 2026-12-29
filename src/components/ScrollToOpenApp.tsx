import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, ExternalLink } from 'lucide-react';
import { MANAGEMENT_APP_URL } from '../data/managementAppData';
import { SITE_CONFIG } from '../data/siteConfig';
import { trackEvent } from '../lib/analytics';
import type { Language } from '../types';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface ScrollToOpenAppFooterProps {
  lang: Language;
}

const REQUIRED_PULL_PX = 220;
const MAX_SINGLE_DELTA_PX = 120;
const DECAY_GRACE_MS = 700;
const BOTTOM_THRESHOLD_PX = 64;
const AUTO_REDIRECT_DELAY_MS = 300;
const APP_DISPLAY_HOST = 'atriumwebapp-production.up.railway.app';

const COPY = {
  prompt: {
    fr: 'Continuez à défiler pour ouvrir Atrium',
    ar: 'واصل التمرير لفتح تطبيق أتريوم',
    en: 'Keep scrolling to open Atrium',
  },
  openLink: {
    fr: 'Ouvrir',
    ar: 'فتح',
    en: 'Open',
  },
  launchingTitle: {
    fr: 'Ouverture d’Atrium',
    ar: 'جاري فتح تطبيق أتريوم',
    en: 'Opening Atrium',
  },
  iframeNote: {
    fr: 'Si l’onglet ne s’est pas ouvert automatiquement, cliquez ci-dessous pour accéder à Atrium.',
    ar: 'إذا لم تُفتح علامة التبويب تلقائياً، اضغط أدناه لفتح تطبيق أتريوم.',
    en: 'If the new tab didn’t open automatically, click below to launch Atrium.',
  },
  openNow: {
    fr: 'Ouvrir l’application',
    ar: 'افتح التطبيق',
    en: 'Open the app',
  },
  stayHere: {
    fr: 'Rester ici',
    ar: 'البقاء هنا',
    en: 'Stay here',
  },
  promptHintReduced: {
    fr: 'Ouvrir l’application de gestion Atrium',
    ar: 'افتح تطبيق التسيير أتريوم',
    en: 'Open the Atrium Management App',
  },
};

function isEmbeddedFrame(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function openExternalViaAnchor(url: string): void {
  if (typeof document === 'undefined') return;
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function isAtPageBottom(): boolean {
  if (typeof window === 'undefined') return false;
  const docHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight
  );
  const viewportHeight = window.visualViewport?.height || window.innerHeight;
  const maxScroll = Math.max(0, docHeight - viewportHeight);
  const remaining = maxScroll - window.scrollY;
  return maxScroll > 40 && remaining <= BOTTOM_THRESHOLD_PX;
}

function isOverlayBlocking(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.body.style.overflow === 'hidden' ||
    Boolean(document.querySelector('[role="dialog"]'))
  );
}

/**
 * Premotio-inspired footer overscroll trigger scoped to the Platform page.
 * Lives cleanly inside the dark footer card while rendering its viewport veil,
 * bottom progress rail, and launch curtain in document.body to escape card transforms.
 */
export function ScrollToOpenAppFooter({ lang }: ScrollToOpenAppFooterProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isRtl = lang === 'ar';

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'opening'>('idle');
  const [mounted, setMounted] = useState(false);

  const inIframe = mounted ? isEmbeddedFrame() : false;

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastInputTimeRef = useRef(0);
  const lastTouchYRef = useRef<number | null>(null);
  const phaseRef = useRef<'idle' | 'opening'>('idle');
  const redirectTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevReportedRef = useRef(0);
  const launchButtonRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cancelLaunch = useCallback(() => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    phaseRef.current = 'idle';
    targetProgressRef.current = 0;
    smoothProgressRef.current = 0;
    prevReportedRef.current = 0;
    setPhase('idle');
    setProgress(0);
  }, []);

  const triggerLaunch = useCallback(() => {
    if (phaseRef.current === 'opening') return;
    phaseRef.current = 'opening';
    targetProgressRef.current = 1;
    smoothProgressRef.current = 1;
    prevReportedRef.current = 1;
    setProgress(1);
    setPhase('opening');

    void trackEvent({
      eventName: 'cta_click',
      page: 'platform',
      language: lang,
      label: 'footer_scroll_open_app',
    });

    if (!isEmbeddedFrame()) {
      redirectTimerRef.current = window.setTimeout(() => {
        redirectTimerRef.current = null;
        window.location.assign(MANAGEMENT_APP_URL);
      }, AUTO_REDIRECT_DELAY_MS);
    } else {
      // Target host sends X-Frame-Options: DENY / frame-ancestors 'none', so attempt
      // a native new-tab launch synchronously (no window.open); keep curtain fallback if blocked.
      openExternalViaAnchor(MANAGEMENT_APP_URL);
    }
  }, [lang]);

  useEffect(() => {
    const onPageShow = () => {
      if (phaseRef.current === 'opening') {
        cancelLaunch();
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [cancelLaunch]);

  useEffect(() => {
    if (phase === 'opening') {
      const id = window.requestAnimationFrame(() => {
        launchButtonRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== 'opening') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelLaunch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, cancelLaunch]);

  useEffect(() => {
    let lastTime = performance.now();

    const addPull = (rawDeltaPx: number) => {
      if (phaseRef.current === 'opening') return;
      if (isOverlayBlocking()) return;

      if (rawDeltaPx > 0) {
        if (!isAtPageBottom()) return;
        const clamped = Math.min(MAX_SINGLE_DELTA_PX, rawDeltaPx);
        lastInputTimeRef.current = performance.now();
        targetProgressRef.current = Math.min(
          1,
          targetProgressRef.current + clamped / REQUIRED_PULL_PX
        );
        if (targetProgressRef.current >= 1) {
          triggerLaunch();
        }
      } else if (rawDeltaPx < -4 && targetProgressRef.current > 0) {
        const relief = Math.min(MAX_SINGLE_DELTA_PX * 1.4, Math.abs(rawDeltaPx));
        targetProgressRef.current = Math.max(
          0,
          targetProgressRef.current - (relief / REQUIRED_PULL_PX) * 1.65
        );
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (phaseRef.current === 'opening') {
        if (e.deltaY < -20) {
          cancelLaunch();
        }
        return;
      }
      const normalized =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      addPull(normalized);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || lastTouchYRef.current === null) return;
      const currentY = e.touches[0].clientY;
      const deltaY = lastTouchYRef.current - currentY; // positive when dragging upward (scrolling down)
      lastTouchYRef.current = currentY;
      addPull(deltaY * 1.5);
    };

    const onTouchEnd = () => {
      lastTouchYRef.current = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'opening') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
        addPull(e.key === 'ArrowDown' ? 96 : 140);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        addPull(-120);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (phaseRef.current === 'idle') {
        // Decay smoothly if user paused pulling or scrolled away from bottom
        if (!isAtPageBottom() && targetProgressRef.current > 0) {
          targetProgressRef.current = Math.max(0, targetProgressRef.current - dt * 2.4);
        } else if (
          targetProgressRef.current > 0 &&
          now - lastInputTimeRef.current > DECAY_GRACE_MS
        ) {
          targetProgressRef.current = Math.max(0, targetProgressRef.current - dt * 0.45);
        }

        const alpha = 1 - Math.exp(-dt * 14);
        const next =
          smoothProgressRef.current + (targetProgressRef.current - smoothProgressRef.current) * alpha;
        const snapped = next < 0.002 ? 0 : next > 0.998 ? 1 : next;
        smoothProgressRef.current = snapped;

        if (Math.abs(snapped - prevReportedRef.current) >= 0.002 || (snapped === 0 && prevReportedRef.current !== 0)) {
          prevReportedRef.current = snapped;
          setProgress(snapped);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, [triggerLaunch, cancelLaunch]);

  const pct = Math.round(progress * 100);
  const isPulling = progress > 0.01;
  const transformOrigin = isRtl ? 'right center' : 'left center';

  return (
    <>
      {/* Footer integrated trigger strip */}
      <div className="mt-6 pt-5 border-t border-white/10">
        <a
          href={MANAGEMENT_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void trackEvent({
              eventName: 'cta_click',
              page: 'platform',
              language: lang,
              label: 'footer_scroll_open_click',
            });
          }}
          className="group relative flex items-center justify-between gap-4 pb-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <div className="flex items-center gap-3 min-w-0">
            <motion.span
              aria-hidden="true"
              animate={
                prefersReduced
                  ? undefined
                  : isPulling
                    ? { y: Math.min(5, progress * 6) }
                    : { y: [0, 3.5, 0] }
              }
              transition={
                isPulling
                  ? { duration: 0.1 }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className={`shrink-0 transition-colors ${
                isPulling ? 'text-[#FFFFFF]' : 'text-white/56 group-hover:text-[#FFFFFF]'
              }`}
            >
              <ArrowDown className="w-4 h-4" />
            </motion.span>
            <span
              className={`font-display text-sm sm:text-[15px] font-medium tracking-[-0.018em] truncate transition-colors ${
                isPulling ? 'text-[#FFFFFF]' : 'text-white/76 group-hover:text-[#FFFFFF]'
              }`}
            >
              {prefersReduced ? COPY.promptHintReduced[lang] : COPY.prompt[lang]}
            </span>
          </div>

          <div className="relative shrink-0 flex items-center justify-end min-w-[68px]">
            {isPulling && !prefersReduced ? (
              <span className="font-mono-tabular text-xs font-medium text-[#FFFFFF] tabular-nums">
                {String(pct).padStart(2, '0')}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-white/56 group-hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                <span>{COPY.openLink[lang]}</span>
                <ArrowUpRight className="w-3.5 h-3.5 rtl:scale-x-[-1] transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            )}
          </div>

          {/* Hairline scroll-progress rail along the bottom edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-white/12 overflow-hidden"
          >
            <span
              className="block h-full w-full bg-[#FFFFFF] will-change-transform"
              style={{
                transformOrigin,
                transform: `scaleX(${prefersReduced ? 0 : progress})`,
              }}
            />
          </span>
        </a>
      </div>

      {/* Viewport overlays rendered in document.body to bypass footer card transform containment */}
      {mounted &&
        createPortal(
          <>
            {/* Ambient dark curtain rising from the bottom as overscroll builds */}
            {!prefersReduced && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-[45] bg-[#0D0D0D] will-change-opacity"
                style={{
                  opacity: phase === 'opening' ? 0 : Math.min(0.72, progress * 0.72),
                }}
              />
            )}

            {/* Razor-thin fixed bottom viewport rail + crisp readout active only during overscroll */}
            {!prefersReduced && isPulling && phase === 'idle' && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 bottom-0 z-[60]"
              >
                <div
                  className="flex items-center justify-center gap-3 pb-5 will-change-opacity"
                  style={{ opacity: Math.min(1, Math.max(0, (progress - 0.08) / 0.25)) }}
                >
                  <span className="font-display text-sm font-medium tracking-[-0.02em] text-[#FFFFFF]">
                    {COPY.launchingTitle[lang]}
                  </span>
                  <span className="font-mono-tabular text-xs text-white/70 tabular-nums">
                    {String(pct).padStart(2, '0')}%
                  </span>
                </div>
                <div className="h-[2px] w-full bg-white/12">
                  <div
                    className="h-full w-full bg-[#FFFFFF] will-change-transform"
                    style={{
                      transformOrigin,
                      transform: `scaleX(${progress})`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Full-viewport monochrome launch overlay when progress reaches 100% */}
            <AnimatePresence>
              {phase === 'opening' && (
                <motion.div
                  key="app-launch-curtain"
                  role="dialog"
                  aria-modal="true"
                  aria-label={COPY.launchingTitle[lang]}
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="fixed inset-0 z-[80] bg-[#0D0D0D] text-[#FFFFFF] flex flex-col items-center justify-center px-6 text-center"
                >
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                    className="w-full max-w-md flex flex-col items-center"
                  >
                    <img
                      src="/brand/logo-horizontal-on-black.png"
                      alt={SITE_CONFIG.brandName}
                      className="w-[168px] sm:w-[196px] h-auto select-none mb-8"
                    />

                    <h2 className="font-display font-medium text-2xl sm:text-3xl tracking-[-0.03em] text-[#FFFFFF] text-balance">
                      {COPY.launchingTitle[lang]}
                    </h2>

                    <p
                      dir="ltr"
                      className="mt-2 font-mono-tabular text-xs text-white/50 tracking-[0.01em]"
                    >
                      {APP_DISPLAY_HOST}
                    </p>

                    <div
                      aria-hidden="true"
                      className="mt-7 w-48 h-[1.5px] bg-white/15 overflow-hidden"
                    >
                      <motion.div
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: inIframe ? 0.45 : AUTO_REDIRECT_DELAY_MS / 1000, ease: EDITORIAL_EASE }}
                        style={{ transformOrigin }}
                        className="h-full w-full bg-[#FFFFFF]"
                      />
                    </div>

                    {inIframe && (
                      <p className="mt-5 text-sm text-white/68 max-w-xs leading-relaxed">
                        {COPY.iframeNote[lang]}
                      </p>
                    )}

                    <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                      <a
                        ref={launchButtonRef}
                        href={MANAGEMENT_APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFFFFF] text-[#0D0D0D] px-6 py-3 text-sm font-medium hover:bg-white/90 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white whitespace-nowrap"
                      >
                        <span>{COPY.openNow[lang]}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={cancelLaunch}
                        className="text-xs font-medium text-white/56 hover:text-[#FFFFFF] px-3 py-2 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        {COPY.stayHere[lang]}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body
        )}
    </>
  );
}
