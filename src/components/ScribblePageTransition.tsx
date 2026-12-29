import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePageReveal } from '../lib/pageReveal';

export interface ScribbleTransitionHandle {
  play: (onSwap: () => void | Promise<void>, destinationLabel?: string) => void;
}

const SHUTTER_COLUMNS = [
  { name: 'col-1', hideOnMobile: true },
  { name: 'col-2', hideOnMobile: false },
  { name: 'col-3', hideOnMobile: false },
  { name: 'col-4', hideOnMobile: false },
  { name: 'col-5', hideOnMobile: true },
] as const;

const COLUMN_COUNT = SHUTTER_COLUMNS.length;
const COLUMN_COLOR_HEX = '#141414';

// Tightened mechanical choreography (~677ms desktop / ~565ms mobile)
const ENTER_DURATION_MS = 230;
const ENTER_STAGGER_MS = 34;
const HOLD_MS = 95;
const EXIT_DURATION_MS = 220;
const EXIT_STAGGER_MS = 28;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

// Unified mechanical shutter curve matching cubic-bezier(0.76, 0, 0.24, 1)
function mechanicalInOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

/**
 * Site-wide 5-column staggered vertical shutter page transition (3 columns on mobile):
 * Sweeps up left-to-right (right-to-left in RTL Arabic), briefly displays the Atrium mark
 * & destination label during the solid hold beat, swaps invisibly, and clears swiftly.
 */
export const ScribblePageTransition = forwardRef<ScribbleTransitionHandle>(
  function ScribblePageTransition(_props, ref) {
    const prefersReduced = useReducedMotion();
    const { beginPageTransition, releasePageReveal } = usePageReveal();
    const [holdLabel, setHoldLabel] = useState<string>('');

    const overlayRef = useRef<HTMLDivElement>(null);
    const veilRef = useRef<HTMLDivElement>(null);
    const markRef = useRef<HTMLDivElement>(null);
    const columnRefs = useRef<Array<HTMLDivElement | null>>([]);
    const seamRefs = useRef<Array<HTMLDivElement | null>>([]);
    const topLipRefs = useRef<Array<HTMLDivElement | null>>([]);
    const bottomLipRefs = useRef<Array<HTMLDivElement | null>>([]);

    const runningRef = useRef(false);
    const rafIdRef = useRef<number | null>(null);
    const pendingSwapRef = useRef<{
      swap: () => void | Promise<void>;
      label?: string;
    } | null>(null);

    const resetOverlay = useCallback(() => {
      if (overlayRef.current) {
        overlayRef.current.style.visibility = 'hidden';
        overlayRef.current.style.pointerEvents = 'none';
      }
      if (veilRef.current) {
        veilRef.current.style.opacity = '0';
      }
      if (markRef.current) {
        markRef.current.style.opacity = '0';
        markRef.current.style.transform = 'translate3d(0, 6px, 0) scale(0.96)';
      }
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const col = columnRefs.current[i];
        const seam = seamRefs.current[i];
        const topLip = topLipRefs.current[i];
        const bottomLip = bottomLipRefs.current[i];
        if (col) col.style.transform = 'translate3d(0, 102%, 0)';
        if (seam) seam.style.opacity = '0';
        if (topLip) topLip.style.opacity = '0';
        if (bottomLip) bottomLip.style.opacity = '0';
        if (col) col.style.willChange = 'auto';
      }
      if (veilRef.current) veilRef.current.style.willChange = 'auto';
    }, []);

    useEffect(() => {
      return () => {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        runningRef.current = false;
        resetOverlay();
        releasePageReveal();
      };
    }, [releasePageReveal, resetOverlay]);

    const getOrderedVisibleIndices = (): number[] => {
      const isDesktop = window.innerWidth >= 768;
      const visible: number[] = [];
      for (let i = 0; i < COLUMN_COUNT; i++) {
        if (isDesktop || !SHUTTER_COLUMNS[i].hideOnMobile) {
          visible.push(i);
        }
      }
      const isRtl = document.documentElement.dir === 'rtl';
      return isRtl ? visible.reverse() : visible;
    };

    const runSequence = useCallback(
      (initialSwap: () => void | Promise<void>, destinationLabel?: string) => {
        if (prefersReduced) {
          releasePageReveal();
          void initialSwap();
          return;
        }

        if (runningRef.current) {
          pendingSwapRef.current = { swap: initialSwap, label: destinationLabel };
          return;
        }

        const overlay = overlayRef.current;
        const veil = veilRef.current;
        if (!overlay) {
          releasePageReveal();
          void initialSwap();
          return;
        }

        runningRef.current = true;
        pendingSwapRef.current = null;
        setHoldLabel(destinationLabel || '');
        beginPageTransition();

        const order = getOrderedVisibleIndices();
        const visibleCount = Math.max(1, order.length);
        const enterEnd = (visibleCount - 1) * ENTER_STAGGER_MS + ENTER_DURATION_MS;
        const exitStart = enterEnd + HOLD_MS;
        const totalEnd = exitStart + (visibleCount - 1) * EXIT_STAGGER_MS + EXIT_DURATION_MS;

        let swapped = false;
        let revealReleased = false;
        const startTime = performance.now();

        if (veil) veil.style.willChange = 'opacity';
        for (let i = 0; i < COLUMN_COUNT; i++) {
          const col = columnRefs.current[i];
          if (col) col.style.willChange = 'transform';
        }
        overlay.style.visibility = 'visible';
        overlay.style.pointerEvents = 'auto';

        const step = (now: number) => {
          const elapsed = now - startTime;

          if (elapsed <= enterEnd) {
            if (veil) {
              const vp = clamp01(elapsed / (ENTER_DURATION_MS * 1.15));
              veil.style.opacity = (vp * 0.36).toFixed(3);
            }

            if (markRef.current) {
              const markIn = clamp01((elapsed - enterEnd * 0.6) / (enterEnd * 0.4));
              markRef.current.style.opacity = markIn.toFixed(3);
              markRef.current.style.transform = `translate3d(0, ${(1 - markIn) * 6}px, 0) scale(${(0.96 + markIn * 0.04).toFixed(3)})`;
            }

            for (let rank = 0; rank < order.length; rank++) {
              const idx = order[rank];
              const col = columnRefs.current[idx];
              const seam = seamRefs.current[idx];
              const topLip = topLipRefs.current[idx];
              const bottomLip = bottomLipRefs.current[idx];
              if (!col) continue;

              const local = clamp01((elapsed - rank * ENTER_STAGGER_MS) / ENTER_DURATION_MS);
              const eased = mechanicalInOut(local);
              const y = 102 * (1 - eased);
              col.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;

              const movingFade =
                local > 0.01 && local < 0.96
                  ? Math.min(1, local / 0.1) * clamp01((0.96 - local) / 0.16)
                  : 0;
              if (seam) seam.style.opacity = (movingFade * 0.16).toFixed(3);
              if (topLip) topLip.style.opacity = (movingFade * 0.85).toFixed(3);
              if (bottomLip) bottomLip.style.opacity = '0';
            }
          } else if (elapsed < exitStart) {
            for (let i = 0; i < COLUMN_COUNT; i++) {
              const col = columnRefs.current[i];
              const seam = seamRefs.current[i];
              const topLip = topLipRefs.current[i];
              const bottomLip = bottomLipRefs.current[i];
              if (col) col.style.transform = 'translate3d(0, 0%, 0)';
              if (seam) seam.style.opacity = '0';
              if (topLip) topLip.style.opacity = '0';
              if (bottomLip) bottomLip.style.opacity = '0';
            }
            if (markRef.current) {
              markRef.current.style.opacity = '1';
              markRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)';
            }
            if (!swapped) {
              swapped = true;
              const pending = pendingSwapRef.current;
              pendingSwapRef.current = null;
              void (pending?.swap ?? initialSwap)();
              if (veil) veil.style.opacity = '0';
            }
          } else if (elapsed < totalEnd) {
            if (!swapped) {
              swapped = true;
              const pending = pendingSwapRef.current;
              pendingSwapRef.current = null;
              void (pending?.swap ?? initialSwap)();
              if (veil) veil.style.opacity = '0';
            }

            if (!revealReleased) {
              revealReleased = true;
              releasePageReveal();
            }

            const exitElapsed = elapsed - exitStart;
            if (markRef.current) {
              const markOut = 1 - clamp01(exitElapsed / 85);
              markRef.current.style.opacity = markOut.toFixed(3);
              markRef.current.style.transform = `translate3d(0, ${(-(1 - markOut) * 6).toFixed(1)}px, 0) scale(${(0.96 + markOut * 0.04).toFixed(3)})`;
            }

            for (let rank = 0; rank < order.length; rank++) {
              const idx = order[rank];
              const col = columnRefs.current[idx];
              const seam = seamRefs.current[idx];
              const topLip = topLipRefs.current[idx];
              const bottomLip = bottomLipRefs.current[idx];
              if (!col) continue;

              const local = clamp01((exitElapsed - rank * EXIT_STAGGER_MS) / EXIT_DURATION_MS);
              const eased = mechanicalInOut(local);
              const y = -102 * eased;
              col.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;

              const movingFade =
                local > 0.01 && local < 0.97
                  ? Math.min(1, local / 0.1) * clamp01((0.97 - local) / 0.16)
                  : 0;
              if (seam) seam.style.opacity = (movingFade * 0.16).toFixed(3);
              if (bottomLip) bottomLip.style.opacity = (movingFade * 0.85).toFixed(3);
              if (topLip) topLip.style.opacity = '0';
            }
          } else {
            if (!swapped) {
              const pending = pendingSwapRef.current;
              pendingSwapRef.current = null;
              void (pending?.swap ?? initialSwap)();
            }
            if (!revealReleased) {
              releasePageReveal();
            }
            rafIdRef.current = null;
            runningRef.current = false;
            resetOverlay();

            if (pendingSwapRef.current) {
              const chained = pendingSwapRef.current;
              pendingSwapRef.current = null;
              runSequence(chained.swap, chained.label);
            }
            return;
          }

          rafIdRef.current = window.requestAnimationFrame(step);
        };

        rafIdRef.current = window.requestAnimationFrame(step);
      },
      [beginPageTransition, prefersReduced, releasePageReveal, resetOverlay]
    );

    useImperativeHandle(
      ref,
      () => ({
        play: (onSwap, destinationLabel) => {
          runSequence(onSwap, destinationLabel);
        },
      }),
      [runSequence]
    );

    return (
      <div
        ref={overlayRef}
        aria-hidden="true"
        data-testid="page-transition-curtain"
        className="fixed inset-0 z-[45] flex w-full h-[100dvh] pointer-events-none overflow-hidden"
        style={{ visibility: 'hidden' }}
      >
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 bg-[#0D0D0D] opacity-0"
        />

        {SHUTTER_COLUMNS.map((col, i) => (
          <div
            key={col.name}
            ref={(el) => {
              columnRefs.current[i] = el;
            }}
            className={`relative flex-1 h-full ${
              col.hideOnMobile ? 'hidden md:block' : 'block'
            }`}
            style={{
              transform: 'translate3d(0, 102%, 0)',
              backfaceVisibility: 'hidden',
            }}
          >
            <div
              className="absolute inset-y-0 -inset-x-[1px]"
              style={{ backgroundColor: COLUMN_COLOR_HEX }}
            />
            <div
              ref={(el) => {
                topLipRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-white/25 opacity-0"
            />
            <div
              ref={(el) => {
                bottomLipRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-white/25 opacity-0"
            />
            {i > 0 && (
              <div
                ref={(el) => {
                  seamRefs.current[i] = el;
                }}
                className={`pointer-events-none absolute inset-y-0 left-0 w-px bg-white/12 opacity-0 ${
                  i === 1 ? 'hidden md:block' : 'block'
                }`}
              />
            )}
          </div>
        ))}

        {/* Centered minimal mark + destination cue visible only during the brief hold beat */}
        <div
          ref={markRef}
          style={{ opacity: 0, transform: 'translate3d(0, 6px, 0) scale(0.96)' }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 will-change-[transform,opacity]"
        >
          <img
            src="/brand/mark-on-black.svg"
            alt=""
            className="w-7 h-7 object-contain select-none opacity-92"
          />
          {holdLabel && (
            <div className="flex items-center gap-2 text-[12px] font-medium text-white/88 tracking-[0.06em] uppercase rtl:normal-case rtl:tracking-normal">
              <span aria-hidden="true" className="w-1.5 h-1.5 bg-white/80" />
              <span>{holdLabel}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
);
