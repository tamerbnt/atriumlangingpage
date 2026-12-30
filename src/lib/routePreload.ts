import { lazy } from 'react';
import { PageRoute } from '../types';

const loadWhatWeDoPage = () => import('../pages/WhatWeDoPage');
const loadWhoWeArePage = () => import('../pages/WhoWeArePage');
const loadPlatformPage = () => import('../pages/PlatformPage');
const loadProofPage = () => import('../pages/ResultsPage');
const loadScorecardPage = () => import('../pages/ScorecardPage');
const loadProfilePage = () => import('../pages/ProfilePage');
const loadStructureIndexPage = () => import('../pages/StructureIndexPage');

export const LazyWhatWeDoPage = lazy(() =>
  loadWhatWeDoPage().then((m) => ({ default: m.WhatWeDoPage }))
);
export const LazyWhoWeArePage = lazy(() =>
  loadWhoWeArePage().then((m) => ({ default: m.WhoWeArePage }))
);
export const LazyPlatformPage = lazy(() =>
  loadPlatformPage().then((m) => ({ default: m.PlatformPage }))
);
export const LazyProofPage = lazy(() =>
  loadProofPage().then((m) => ({ default: m.ResultsPage }))
);
export const LazyScorecardPage = lazy(() =>
  loadScorecardPage().then((m) => ({ default: m.ScorecardPage }))
);
export const LazyProfilePage = lazy(() =>
  loadProfilePage().then((m) => ({ default: m.ProfilePage }))
);
export const LazyStructureIndexPage = lazy(() =>
  loadStructureIndexPage().then((m) => ({ default: m.StructureIndexPage }))
);

const preloaded = new Set<PageRoute>();

export function preloadRoute(route: PageRoute): void {
  if (route === 'home' || preloaded.has(route)) return;
  preloaded.add(route);
  switch (route) {
    case 'method':
    case 'services':
      void loadWhatWeDoPage();
      break;
    case 'about':
      void loadWhoWeArePage();
      break;
    case 'platform':
      void loadPlatformPage();
      break;
    case 'proof':
      void loadProofPage();
      break;
    case 'scorecard':
      void loadScorecardPage();
      break;
    case 'contact':
    case 'profile':
    case 'auth':
      void loadProfilePage();
      break;
    case 'index':
      void loadStructureIndexPage();
      break;
  }
}

export async function preloadAllRoutes(): Promise<void> {
  const routes: PageRoute[] = ['method', 'about', 'platform', 'proof', 'scorecard', 'profile', 'index'];
  routes.forEach((route) => preloaded.add(route));
  await Promise.allSettled([
    loadWhatWeDoPage(),
    loadWhoWeArePage(),
    loadPlatformPage(),
    loadProofPage(),
    loadScorecardPage(),
    loadProfilePage(),
    loadStructureIndexPage(),
  ]);
}

let idlePreloadScheduled = false;

export function preloadRoutesOnIdle(): () => void {
  if (idlePreloadScheduled || typeof window === 'undefined') return () => {};
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const effectiveType = nav.connection?.effectiveType;
  if (
    nav.connection?.saveData ||
    (effectiveType && effectiveType !== '4g') ||
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4)
  ) {
    return () => {};
  }

  idlePreloadScheduled = true;
  const routes: PageRoute[] = ['method', 'about', 'platform', 'proof', 'scorecard', 'profile', 'index'];
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  let idleId = 0;
  let timerId = 0;
  let idx = 0;

  const pumpNext = () => {
    while (idx < routes.length && preloaded.has(routes[idx])) {
      idx++;
    }
    if (idx < routes.length) {
      preloadRoute(routes[idx++]);
      if (idx < routes.length) {
        if (w.requestIdleCallback) {
          idleId = w.requestIdleCallback(pumpNext, { timeout: 2500 });
        } else {
          timerId = window.setTimeout(pumpNext, 260);
        }
      }
    }
  };

  const startTimer = window.setTimeout(() => {
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(pumpNext, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(pumpNext, 260);
    }
  }, 5500);

  return () => {
    window.clearTimeout(startTimer);
    window.clearTimeout(timerId);
    if (idleId && w.cancelIdleCallback) {
      w.cancelIdleCallback(idleId);
    }
  };
}
