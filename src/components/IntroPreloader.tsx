import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import heroAtlasHiResUrl from '../assets/images/hero_atlas_32.webp';
import { usePageReveal } from '../lib/pageReveal';

const MIN_DISPLAY_MS = 760;
const EXIT_DURATION_S = 0.56;
const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

const MARK_PETALS = [
  {
    id: 'tr',
    dx: 38,
    dy: -38,
    d: 'M0.26,-167.66L116.97,-284.37A40,40 0 0 1 173.53,-284.37L300.62,-157.28A40,40 0 0 1 300.62,-100.72L227.23,-27.33A26,26 0 0 1 190.46,-27.33L108.89,-108.89A154,154 0 0 0 5.91,-153.89A8,8 0 0 1 0.26,-167.66Z',
  },
  {
    id: 'br',
    dx: 38,
    dy: 38,
    d: 'M167.66,0.26L284.37,116.97A40,40 0 0 1 284.37,173.53L157.28,300.62A40,40 0 0 1 100.72,300.62L27.33,227.23A26,26 0 0 1 27.33,190.46L108.89,108.89A154,154 0 0 0 153.89,5.91A8,8 0 0 1 167.66,0.26Z',
  },
  {
    id: 'bl',
    dx: -38,
    dy: 38,
    d: 'M-0.26,167.66L-116.97,284.37A40,40 0 0 1 -173.53,284.37L-300.62,157.28A40,40 0 0 1 -300.62,100.72L-227.23,27.33A26,26 0 0 1 -190.46,27.33L-108.89,108.89A154,154 0 0 0 -5.91,153.89A8,8 0 0 1 -0.26,167.66Z',
  },
  {
    id: 'tl',
    dx: -38,
    dy: -38,
    d: 'M-167.66,-0.26L-284.37,-116.97A40,40 0 0 1 -284.37,-173.53L-157.28,-300.62A40,40 0 0 1 -100.72,-300.62L-27.33,-227.23A26,26 0 0 1 -27.33,-190.46L-108.89,-108.89A154,154 0 0 0 -153.89,-5.91A8,8 0 0 1 -167.66,-0.26Z',
  },
] as const;

const CENTER_DIAMOND_PATH =
  'M-19.80,-93.34A28,28 0 0 1 19.80,-93.34L93.34,-19.80A28,28 0 0 1 93.34,19.80L19.80,93.34A28,28 0 0 1 -19.80,93.34L-93.34,19.80A28,28 0 0 1 -93.34,-19.80Z';

function collectCriticalAssets(): string[] {
  return [
    '/hero-atlas-2k.webp',
    heroAtlasHiResUrl,
    '/brand/logo-horizontal-on-white.png',
    '/brand/logo-horizontal-on-black.png',
    '/brand/mark-on-black.svg',
    '/brand/mark-on-orange.svg',
  ].filter((url) => Boolean(url) && !url.startsWith('data:'));
}

// Keep decoded critical hero textures warm in memory
const retainedImages: HTMLImageElement[] = [];

function loadAndDecodeImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const decodeAndFinish = () => {
      retainedImages.push(img);
      if (typeof img.decode === 'function') {
        const guard = window.setTimeout(finish, 1200);
        img.decode().then(
          () => {
            window.clearTimeout(guard);
            finish();
          },
          () => {
            window.clearTimeout(guard);
            finish();
          }
        );
      } else {
        finish();
      }
    };

    img.onload = decodeAndFinish;
    img.onerror = finish;
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      decodeAndFinish();
    }
  });
}

interface IntroPreloaderProps {
  onComplete?: () => void;
}

export function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { releaseHeroReady } = usePageReveal();
  const [visible, setVisible] = useState(() => !prefersReduced);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (prefersReduced) {
      releaseHeroReady();
      setVisible(false);
      onCompleteRef.current?.();
    }
  }, [prefersReduced, releaseHeroReady]);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (prefersReduced) return;

    let cancelled = false;
    const startedAt = performance.now();
    const urls = collectCriticalAssets();
    const totalSteps = urls.length + 1;
    let doneSteps = 0;

    const bump = () => {
      if (cancelled) return;
      doneSteps += 1;
      const pct = Math.min(1, doneSteps / totalSteps);
      setProgress((prev) => Math.max(prev, pct));
    };

    const finish = () => {
      if (cancelled || finishedRef.current) return;
      finishedRef.current = true;
      setProgress(1);
      const elapsed = performance.now() - startedAt;
      const delay = Math.max(0, MIN_DISPLAY_MS - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        setExiting(true);
        window.setTimeout(() => {
          if (!cancelled) releaseHeroReady();
        }, 140);
        setVisible(false);
        window.setTimeout(() => {
          onCompleteRef.current?.();
        }, EXIT_DURATION_S * 1000);
      }, delay + 140);
    };

    const fontPromise =
      typeof document.fonts?.ready?.then === 'function'
        ? document.fonts.ready.catch(() => {}).finally(bump)
        : Promise.resolve().finally(bump);

    const assetPromises = urls.map((url) => loadAndDecodeImage(url).finally(bump));

    const safetyTimer = window.setTimeout(finish, 3200);

    Promise.all([fontPromise, ...assetPromises]).then(() => {
      window.clearTimeout(safetyTimer);
      finish();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReduced, releaseHeroReady]);

  if (prefersReduced) {
    return null;
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="atrium-intro-preloader"
          role="status"
          aria-live="polite"
          aria-busy={!exiting}
          aria-label="Atrium"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: { duration: EXIT_DURATION_S, ease: EDITORIAL_EASE },
          }}
          className="fixed inset-0 z-[9990] bg-[#FFFFFF] flex flex-col items-center justify-center select-none will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              y: -16,
              scale: 0.95,
              transition: { duration: 0.3, ease: EDITORIAL_EASE },
            }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="flex items-center justify-center"
          >
            {/* Exact canonical Atrium mark: 4 architectural blocks + full-size center diamond (pure monochrome, zero clutter) */}
            <motion.svg
              viewBox="-80 -80 785 785"
              fill="none"
              aria-hidden="true"
              initial={{ rotate: -22 }}
              animate={{ rotate: progress >= 1 ? 0 : -14 * (1 - progress) }}
              transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
              className="w-16 h-16 sm:w-20 sm:h-20 overflow-visible will-change-transform"
            >
              <g transform="translate(312.5 312.5)">
                {MARK_PETALS.map((petal, idx) => (
                  <motion.path
                    key={petal.id}
                    d={petal.d}
                    fill="#141414"
                    initial={{
                      x: petal.dx * 1.45,
                      y: petal.dy * 1.45,
                      opacity: 0,
                    }}
                    animate={{
                      x: petal.dx * (1 - progress) * 0.75,
                      y: petal.dy * (1 - progress) * 0.75,
                      opacity: 1,
                    }}
                    transition={{
                      duration: 0.62,
                      delay: idx * 0.04,
                      ease: EDITORIAL_EASE,
                    }}
                    style={{ willChange: 'transform, opacity' }}
                  />
                ))}
                <motion.path
                  d={CENTER_DIAMOND_PATH}
                  fill="#141414"
                  initial={{ scale: 0.86, opacity: 0.12 }}
                  animate={{
                    scale: 1,
                    opacity: 0.18 + progress * 0.82,
                  }}
                  transition={{ duration: 0.56, ease: EDITORIAL_EASE }}
                  style={{ transformOrigin: '0px 0px', willChange: 'transform, opacity' }}
                />
              </g>
            </motion.svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
