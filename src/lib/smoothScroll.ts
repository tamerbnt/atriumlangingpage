import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenisInstance: Lenis | null = null;
let isScrollbarDragging = false;
let bypassUntil = 0;

export interface ScrollTelemetry {
  y: number;
  velocity: number;
  direction: 1 | -1;
  progress: number;
}

export const scrollTelemetry: ScrollTelemetry = {
  y: 0,
  velocity: 0,
  direction: 1,
  progress: 0,
};

type ScrollTelemetryListener = (telemetry: ScrollTelemetry) => void;
const telemetryListeners = new Set<ScrollTelemetryListener>();

export function subscribeScrollVelocity(listener: ScrollTelemetryListener): () => void {
  telemetryListeners.add(listener);
  return () => {
    telemetryListeners.delete(listener);
  };
}

function notifyTelemetry() {
  telemetryListeners.forEach((fn) => fn(scrollTelemetry));
}

/**
 * Initialize responsive smooth scrolling via Lenis's built-in autoRaf loop,
 * serving as the single inertia source across the application.
 * Exports live velocity telemetry without triggering React re-renders.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  let lastY = window.scrollY || 0;
  let lastT = performance.now();

  const updateFallback = () => {
    const now = performance.now();
    const y = window.scrollY || 0;
    const dt = Math.max(0.008, (now - lastT) * 0.001);
    const dy = y - lastY;
    lastY = y;
    lastT = now;
    const maxScroll = Math.max(
      1,
      Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0) -
        window.innerHeight
    );
    scrollTelemetry.y = y;
    scrollTelemetry.progress = Math.min(1, Math.max(0, y / maxScroll));
    if (Math.abs(dy) > 0.25) {
      scrollTelemetry.direction = dy >= 0 ? 1 : -1;
    }
    scrollTelemetry.velocity = reducedMotion ? 0 : dy / (dt * 60);
    notifyTelemetry();
  };

  if (reducedMotion) {
    window.addEventListener('scroll', updateFallback, { passive: true });
    updateFallback();
    return () => {
      window.removeEventListener('scroll', updateFallback);
    };
  }

  if (lenisInstance) {
    return () => {};
  }

  const lenis = new Lenis({
    autoRaf: true,
    lerp: 0.1,
    wheelMultiplier: 0.85,
    smoothWheel: true,
    syncTouch: false,
  });

  lenisInstance = lenis;

  const offScroll = lenis.on('scroll', (instance: Lenis) => {
    const y = instance.scroll || 0;
    const maxScroll = Math.max(1, instance.limit || 1);
    const vel = Number.isFinite(instance.velocity) ? instance.velocity : 0;
    scrollTelemetry.y = y;
    scrollTelemetry.velocity = vel;
    scrollTelemetry.progress = Math.min(1, Math.max(0, y / maxScroll));
    if (Math.abs(vel) > 0.08) {
      scrollTelemetry.direction = vel >= 0 ? 1 : -1;
    }
    notifyTelemetry();
  });

  updateFallback();

  return () => {
    offScroll();
    lenis.destroy();
    if (lenisInstance === lenis) {
      lenisInstance = null;
    }
  };
}

export function setScrollbarDragging(dragging: boolean): void {
  isScrollbarDragging = dragging;
  if (!dragging) {
    bypassUntil = Math.max(bypassUntil, performance.now() + 180);
  }
}

export function isBoundaryBypassActive(): boolean {
  return isScrollbarDragging || performance.now() < bypassUntil;
}

function flushLenisAt(y: number): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(y, { immediate: true, force: true });
    return;
  }
  window.scrollTo({ top: y, behavior: 'auto' });
}

export function pauseSmoothScroll(pinY?: number): void {
  if (typeof window === 'undefined') return;
  if (typeof pinY === 'number') {
    flushLenisAt(pinY);
  }
  lenisInstance?.stop();
}

export function resumeSmoothScroll(syncY?: number): void {
  if (typeof window === 'undefined') return;
  if (typeof syncY === 'number') {
    flushLenisAt(syncY);
  }
  lenisInstance?.start();
}

/** Internal instant jump used by the curtain swap (does not flag external bypass). */
export function snapScrollForTransition(y: number): void {
  if (typeof window === 'undefined') return;
  flushLenisAt(y);
}

export function scrollToYInstant(y: number): void {
  if (typeof window === 'undefined') return;
  bypassUntil = Math.max(bypassUntil, performance.now() + 260);
  flushLenisAt(y);
}

export function scrollToTopInstant(): void {
  scrollToYInstant(0);
}

export function scrollToYSmooth(y: number): void {
  if (typeof window === 'undefined') return;
  const target = Math.max(0, y);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  bypassUntil = Math.max(bypassUntil, performance.now() + (reducedMotion ? 220 : 1200));

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      immediate: Boolean(reducedMotion),
      duration: reducedMotion ? 0 : 0.85,
      onComplete: () => {
        bypassUntil = Math.max(performance.now() + 180, 0);
      },
    });
    return;
  }

  window.scrollTo({
    top: target,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
}

export function scrollToElement(
  el: HTMLElement,
  options: { offset?: number; immediate?: boolean; block?: 'start' | 'center' } = {}
): void {
  if (typeof window === 'undefined') return;
  const { offset = -88, immediate = false, block = 'start' } = options;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const shouldBeImmediate = Boolean(immediate || reducedMotion);

  const computedOffset =
    block === 'center'
      ? Math.round(-(window.innerHeight - el.getBoundingClientRect().height) * 0.5)
      : offset;

  bypassUntil = Math.max(bypassUntil, performance.now() + (shouldBeImmediate ? 260 : 1400));

  if (lenisInstance) {
    lenisInstance.scrollTo(el, {
      offset: computedOffset,
      immediate: shouldBeImmediate,
      force: shouldBeImmediate,
      onComplete: () => {
        bypassUntil = Math.max(performance.now() + 180, 0);
      },
    });
    return;
  }

  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + computedOffset);
  window.scrollTo({
    top,
    behavior: shouldBeImmediate ? 'auto' : 'smooth',
  });
}
