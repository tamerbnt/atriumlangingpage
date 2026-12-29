import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';

interface PageRevealContextValue {
  /** True when initial load is active or when the page transition has begun uncovering the new page */
  revealReady: boolean;
  /** True once the intro preloader curtain begins lifting (or immediately under reduced motion) */
  heroReady: boolean;
  /** Increments on each cross-page reveal so immediate primitives mount cleanly in sync */
  revealEpoch: number;
  /** Called when scribble starts covering the outgoing page */
  beginPageTransition: () => void;
  /** Called right as the scribble parts to reveal the incoming page */
  releasePageReveal: () => void;
  /** Called right as the intro preloader begins its curtain lift */
  releaseHeroReady: () => void;
}

const PageRevealContext = createContext<PageRevealContextValue>({
  revealReady: true,
  heroReady: true,
  revealEpoch: 0,
  beginPageTransition: () => {},
  releasePageReveal: () => {},
  releaseHeroReady: () => {},
});

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function PageRevealProvider({ children }: { children: ReactNode }) {
  const [revealReady, setRevealReady] = useState(true);
  const [heroReady, setHeroReady] = useState<boolean>(() => isReducedMotionPreferred());
  const [revealEpoch, setRevealEpoch] = useState(0);
  const releasedRef = useRef(true);
  const heroReleasedRef = useRef(isReducedMotionPreferred());

  const beginPageTransition = useCallback(() => {
    releasedRef.current = false;
    setRevealReady(false);
  }, []);

  const releasePageReveal = useCallback(() => {
    if (releasedRef.current) {
      setRevealReady(true);
      return;
    }
    releasedRef.current = true;
    setRevealEpoch((prev) => prev + 1);
    setRevealReady(true);
  }, []);

  const releaseHeroReady = useCallback(() => {
    if (heroReleasedRef.current) {
      setHeroReady(true);
      return;
    }
    heroReleasedRef.current = true;
    setHeroReady(true);
  }, []);

  const value = useMemo(
    () => ({
      revealReady,
      heroReady,
      revealEpoch,
      beginPageTransition,
      releasePageReveal,
      releaseHeroReady,
    }),
    [revealReady, heroReady, revealEpoch, beginPageTransition, releasePageReveal, releaseHeroReady]
  );

  return <PageRevealContext.Provider value={value}>{children}</PageRevealContext.Provider>;
}

export function usePageReveal(): PageRevealContextValue {
  return useContext(PageRevealContext);
}
