import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePageReveal } from '../lib/pageReveal';

export interface ScribbleTransitionHandle {
  play: (onSwap: () => void | Promise<void>) => void;
}

const SHUTTER_COLUMNS = [
  { name: 'col-1', hideOnMobile: true },
  { name: 'col-2', hideOnMobile: false },
  { name: 'col-3', hideOnMobile: false },
  { name: 'col-4', hideOnMobile: false },
  { name: 'col-5', hideOnMobile: true },
] as const;

const COLUMN_COUNT = SHUTTER_COLUMNS.length;
const MATTE_SHUTTER_HEX = '#0A0A0A';

// Balanced cinematic pacing: poised, weighted descent (~1.2s desktop / ~1.0s mobile)
const ENTER_DURATION_MS = 380;
const ENTER_STAGGER_MS = 48;
const HOLD_MS = 85;
const EXIT_DURATION_MS = 380;
const EXIT_STAGGER_MS = 44;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

// Analytical cubic-bezier solver for weighted, filmic motion
function createCubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    const target = clamp01(x);
    if (target === 0 || target === 1) return target;
    let t = target;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - target;
      const d = sampleDerivX(t);
      if (Math.abs(err) < 1e-6 || Math.abs(d) < 1e-6) break;
      t = clamp01(t - err / d);
    }
    return sampleY(t);
  };
}

// Film-gate shutter curve: calm takeoff, smooth middle glide, settled landing
const easeShutter = createCubicBezier(0.76, 0, 0.24, 1);
const easeSoft = createCubicBezier(0.4, 0, 0.2, 1);

/**
 * Minimal cinematic 5-column matte shutter transition (3 columns on mobile):
 * Pure flat #0A0A0A columns descend sequentially from top to bottom with
 * balanced weighted timing, swap the route invisibly behind a calm hold beat
 * (displaying only the Atrium mark), then continue smoothly downward off-screen.
 */
export const ScribblePageTransition = forwardRef<ScribbleTransitionHandle>(
  function ScribblePageTransition(_props, ref) {
    const prefersReduced = useReducedMotion();
    const { beginPageTransition, releasePageReveal } = usePageReveal();

    const overlayRef = useRef<HTMLDivElement>(null);
    const veilRef = useRef<HTMLDivElement>(null);
    const columnRefs = useRef<Array<HTMLDivElement | null>>([]);

    const runningRef = useRef(false);
    const rafIdRef = useRef<number | null>(null);
    const pendingSwapRef = useRef<(() => void | Promise<void>) | null>(null);

    const resetOverlay = useCallback(() => {
      if (overlayRef.current) {
        overlayRef.current.style.visibility = 'hidden';
        overlayRef.current.style.pointerEvents = 'none';
      }
      if (veilRef.current) {
        veilRef.current.style.opacity = '0';
        veilRef.current.style.willChange = 'auto';
      }
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const col = columnRefs.current[i];
        if (col) {
          col.style.transform = 'translate3d(0, -101%, 0)';
          col.style.willChange = 'auto';
        }
      }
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
      (initialSwap: () => void | Promise<void>) => {
        if (prefersReduced) {
          releasePageReveal();
          void initialSwap();
          return;
        }

        if (runningRef.current) {
          pendingSwapRef.current = initialSwap;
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
        beginPageTransition();

        const order = getOrderedVisibleIndices();
        const visibleCount = Math.max(1, order.length);
        const enterEnd = (visibleCount - 1) * ENTER_STAGGER_MS + ENTER_DURATION_MS;
        const exitStart = enterEnd + HOLD_MS;
        const exitSpan = (visibleCount - 1) * EXIT_STAGGER_MS + EXIT_DURATION_MS;
        const totalEnd = exitStart + exitSpan;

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

        const performSwap = () => {
          if (swapped) return;
          swapped = true;
          const pending = pendingSwapRef.current;
          pendingSwapRef.current = null;
          void (pending ?? initialSwap)();
        };

        const step = (now: number) => {
          const elapsed = now - startTime;

          if (elapsed <= enterEnd) {
            if (veil) {
              const vp = easeSoft(elapsed / enterEnd);
              veil.style.opacity = (vp * 0.22).toFixed(3);
            }

            for (let rank = 0; rank < order.length; rank++) {
              const idx = order[rank];
              const col = columnRefs.current[idx];
              if (!col) continue;

              const local = clamp01((elapsed - rank * ENTER_STAGGER_MS) / ENTER_DURATION_MS);
              const eased = easeShutter(local);
              const y = -101 * (1 - eased);
              col.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
            }
          } else if (elapsed < exitStart) {
            for (let i = 0; i < COLUMN_COUNT; i++) {
              const col = columnRefs.current[i];
              if (col) col.style.transform = 'translate3d(0, 0%, 0)';
            }
            if (veil) veil.style.opacity = '0.22';
            performSwap();
          } else if (elapsed < totalEnd) {
            performSwap();

            const exitElapsed = elapsed - exitStart;
            if (!revealReleased && exitElapsed >= 40) {
              revealReleased = true;
              releasePageReveal();
            }

            if (veil) {
              const vp = 1 - easeSoft(exitElapsed / exitSpan);
              veil.style.opacity = (vp * 0.22).toFixed(3);
            }

            for (let rank = 0; rank < order.length; rank++) {
              const idx = order[rank];
              const col = columnRefs.current[idx];
              if (!col) continue;

              const local = clamp01((exitElapsed - rank * EXIT_STAGGER_MS) / EXIT_DURATION_MS);
              const eased = easeShutter(local);
              const y = 101 * eased;
              col.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
            }
          } else {
            performSwap();
            if (!revealReleased) {
              releasePageReveal();
            }
            rafIdRef.current = null;
            runningRef.current = false;
            resetOverlay();

            if (pendingSwapRef.current) {
              const chained = pendingSwapRef.current;
              pendingSwapRef.current = null;
              runSequence(chained);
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
        play: (onSwap) => {
          runSequence(onSwap);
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
        {/* Subtle matte shadow veil softens contrast behind the descending columns */}
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 bg-[#0A0A0A] opacity-0"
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
              transform: 'translate3d(0, -101%, 0)',
              backfaceVisibility: 'hidden',
            }}
          >
            {/* Pure flat matte fill with tiny horizontal overlap to prevent subpixel cracks */}
            <div
              className="absolute inset-y-0 -inset-x-[1px]"
              style={{ backgroundColor: MATTE_SHUTTER_HEX }}
            />
          </div>
        ))}

      </div>
    );
  }
);
