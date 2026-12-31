import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { scrollToYInstant, setScrollbarDragging } from '../lib/smoothScroll';

const MIN_THUMB_HEIGHT = 56;
const IDLE_HIDE_DELAY_MS = 1400;

interface CachedMetrics {
  scrollHeight: number;
  clientHeight: number;
  trackHeight: number;
  maxScroll: number;
  thumbHeight: number;
  maxThumbTravel: number;
}

export function GlowScrollbar() {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    grabOffset: number;
    railTop: number;
  } | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const pendingThumbTopRef = useRef<number | null>(null);

  const metricsRef = useRef<CachedMetrics>({
    scrollHeight: 0,
    clientHeight: 0,
    trackHeight: 0,
    maxScroll: 0,
    thumbHeight: MIN_THUMB_HEIGHT,
    maxThumbTravel: 0,
  });

  const pillRef = useRef<HTMLSpanElement>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const syncVisualState = useCallback(() => {
    const thumb = thumbRef.current;
    const pill = pillRef.current;
    const active = isVisibleRef.current || isHoveredRef.current || isDraggingRef.current;
    const dragging = isDraggingRef.current;
    const hovered = isHoveredRef.current;

    if (thumb) {
      thumb.style.opacity = active ? '1' : '0.36';
    }
    if (pill) {
      pill.style.transform = dragging || hovered ? 'scaleX(1.3)' : 'scaleX(1)';
      pill.style.backgroundColor = dragging
        ? '#0D0D0D'
        : active
          ? 'rgba(13, 13, 13, 0.56)'
          : 'rgba(13, 13, 13, 0.28)';
      pill.style.boxShadow = dragging
        ? '0 2px 8px rgba(13, 13, 13, 0.22)'
        : 'none';
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      isVisibleRef.current = false;
      syncVisualState();
    }, IDLE_HIDE_DELAY_MS);
  }, [clearHideTimer, syncVisualState]);

  const paintThumbPosition = useCallback(() => {
    const thumb = thumbRef.current;
    const m = metricsRef.current;
    if (!thumb || m.maxScroll <= 0) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const scrollRatio = Math.min(1, Math.max(0, scrollTop / m.maxScroll));
    const thumbTop = m.maxThumbTravel * scrollRatio;
    thumb.style.transform = `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`;
  }, []);

  const measureLayout = useCallback(() => {
    const doc = document.documentElement;
    const scrollHeight = Math.max(doc.scrollHeight, document.body?.scrollHeight ?? 0);
    const clientHeight = window.innerHeight || doc.clientHeight || 0;
    const trackHeight = railRef.current?.clientHeight ?? Math.max(0, clientHeight - 24);
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const rawThumbHeight =
      scrollHeight > 0 ? (clientHeight / scrollHeight) * trackHeight : MIN_THUMB_HEIGHT;
    const thumbHeight = Math.min(trackHeight, Math.max(MIN_THUMB_HEIGHT, rawThumbHeight));
    const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);

    metricsRef.current = {
      scrollHeight,
      clientHeight,
      trackHeight,
      maxScroll,
      thumbHeight,
      maxThumbTravel,
    };

    const htmlOverflow = window.getComputedStyle(doc).overflowY;
    const bodyOverflow = document.body ? window.getComputedStyle(document.body).overflowY : '';
    const isScrollLocked = htmlOverflow === 'hidden' || bodyOverflow === 'hidden';
    const nextOverflow = !isScrollLocked && maxScroll > 4 && trackHeight > MIN_THUMB_HEIGHT;
    setHasOverflow((prev) => (prev === nextOverflow ? prev : nextOverflow));

    if (thumbRef.current) {
      thumbRef.current.style.height = `${thumbHeight.toFixed(1)}px`;
    }
    paintThumbPosition();
  }, [paintThumbPosition]);

  useEffect(() => {
    measureLayout();

    let rafMeasureId: number | null = null;
    let resizeDebounceId: number | null = null;
    const scheduleMeasure = () => {
      if (rafMeasureId === null) {
        rafMeasureId = window.requestAnimationFrame(() => {
          rafMeasureId = null;
          measureLayout();
        });
      }
    };
    const scheduleObservedMeasure = () => {
      if (resizeDebounceId !== null) return;
      resizeDebounceId = window.setTimeout(() => {
        resizeDebounceId = null;
        scheduleMeasure();
      }, 150);
    };

    const handleScroll = () => {
      paintThumbPosition();
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        syncVisualState();
      }
      if (!dragStateRef.current) {
        scheduleHide();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleObservedMeasure);
      if (document.body) {
        resizeObserver.observe(document.body);
      }
    }

    let styleObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      styleObserver = new MutationObserver(scheduleMeasure);
      styleObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
      if (document.body) {
        styleObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] });
      }
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleMeasure);
      resizeObserver?.disconnect();
      styleObserver?.disconnect();
      if (rafMeasureId !== null) window.cancelAnimationFrame(rafMeasureId);
      if (resizeDebounceId !== null) window.clearTimeout(resizeDebounceId);
      if (dragRafRef.current !== null) {
        window.cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = null;
      }
      setScrollbarDragging(false);
      clearHideTimer();
    };
  }, [clearHideTimer, measureLayout, paintThumbPosition, scheduleHide, syncVisualState]);

  useEffect(() => {
    if (hasOverflow) {
      measureLayout();
      syncVisualState();
    }
  }, [hasOverflow, measureLayout, syncVisualState]);

  const scrollToThumbTop = useCallback((nextThumbTop: number) => {
    const { maxScroll, maxThumbTravel } = metricsRef.current;
    if (maxScroll <= 0 || maxThumbTravel <= 0) return;
    const clampedThumbTop = Math.min(maxThumbTravel, Math.max(0, nextThumbTop));
    const nextRatio = clampedThumbTop / maxThumbTravel;
    scrollToYInstant(nextRatio * maxScroll);
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rail = railRef.current;
    const m = metricsRef.current;
    if (!rail || m.maxScroll <= 0) return;

    e.preventDefault();
    clearHideTimer();
    isVisibleRef.current = true;
    isDraggingRef.current = true;
    setScrollbarDragging(true);
    syncVisualState();

    const rect = rail.getBoundingClientRect();
    const pointerY = e.clientY - rect.top;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const currentThumbTop = m.maxThumbTravel * Math.min(1, Math.max(0, scrollTop / m.maxScroll));
    const clickedOnThumb =
      pointerY >= currentThumbTop && pointerY <= currentThumbTop + m.thumbHeight;

    const grabOffset = clickedOnThumb ? pointerY - currentThumbTop : m.thumbHeight / 2;
    dragStateRef.current = {
      pointerId: e.pointerId,
      grabOffset,
      railTop: rect.top,
    };

    try {
      rail.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    if (!clickedOnThumb) {
      scrollToThumbTop(pointerY - grabOffset);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const pointerY = e.clientY - drag.railTop;
    pendingThumbTopRef.current = pointerY - drag.grabOffset;
    if (dragRafRef.current === null) {
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        if (pendingThumbTopRef.current !== null) {
          scrollToThumbTop(pendingThumbTopRef.current);
          pendingThumbTopRef.current = null;
        }
      });
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    if (pendingThumbTopRef.current !== null) {
      scrollToThumbTop(pendingThumbTopRef.current);
      pendingThumbTopRef.current = null;
    }

    dragStateRef.current = null;
    isDraggingRef.current = false;
    setScrollbarDragging(false);
    syncVisualState();

    const rail = railRef.current;
    if (rail) {
      try {
        if (rail.hasPointerCapture(e.pointerId)) {
          rail.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }

    if (!isHoveredRef.current) {
      scheduleHide();
    }
  };

  if (!hasOverflow) {
    return null;
  }

  return (
    <div
      ref={railRef}
      data-testid="glow-scrollbar-rail"
      aria-hidden="true"
      onPointerEnter={() => {
        clearHideTimer();
        isHoveredRef.current = true;
        isVisibleRef.current = true;
        syncVisualState();
      }}
      onPointerLeave={() => {
        isHoveredRef.current = false;
        syncVisualState();
        if (!dragStateRef.current) {
          scheduleHide();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      className="fixed top-3 bottom-3 end-1.5 z-40 w-5 cursor-pointer touch-none select-none bg-transparent hidden sm:block"
    >
      <div
        ref={thumbRef}
        data-testid="glow-scrollbar-thumb"
        style={{
          height: `${metricsRef.current.thumbHeight}px`,
          opacity: 0.36,
          transition: 'opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="pointer-events-none absolute top-0 end-0.5 flex items-stretch justify-end will-change-[transform,opacity]"
      >
        <span
          ref={pillRef}
          style={{
            transform: 'scaleX(1)',
            backgroundColor: 'rgba(13, 13, 13, 0.28)',
            boxShadow: 'none',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            transition:
              'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), background-color 160ms ease, box-shadow 200ms ease',
          }}
          className="relative block h-full w-[6px] rounded-full origin-right rtl:origin-left will-change-transform"
        />
      </div>
    </div>
  );
}
