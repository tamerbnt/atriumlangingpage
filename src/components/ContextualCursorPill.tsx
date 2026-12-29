import { useEffect, useRef, useState } from 'react';

/**
 * Desktop-only contextual morphing cursor pill.
 * - Activates strictly on fine-pointer hover-capable viewports.
 * - Automatically disabled on touch devices and under prefers-reduced-motion.
 * - Driven via GPU translate3d + rAF smoothing with zero React re-renders per mousemove.
 * - Triggered declaratively by adding `data-cursor-label="..."` to any interactive element.
 */
export function ContextualCursorPill() {
  const pillRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setEnabled(pointerMq.matches && !motionMq.matches);
    };
    sync();

    pointerMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      pointerMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let isVisible = false;
    let activeEl: Element | null = null;

    const applyVisual = (show: boolean) => {
      const el = pillRef.current;
      if (!el) return;
      el.style.opacity = show ? '1' : '0';
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -145%) scale(${show ? '1' : '0.82'})`;
    };

    const tick = () => {
      rafId = 0;
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.24;
      curY += dy * 0.24;
      applyVisual(isVisible);

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const hide = () => {
      if (!isVisible) return;
      isVisible = false;
      activeEl = null;
      applyVisual(false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        hide();
        return;
      }
      if (!isVisible) {
        curX = e.clientX;
        curY = e.clientY;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (isVisible) ensureLoop();
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element | null;
      const trigger = target?.closest?.('[data-cursor-label]') ?? null;
      if (!trigger) {
        hide();
        return;
      }
      const nextLabel = trigger.getAttribute('data-cursor-label')?.trim() ?? '';
      if (!nextLabel) {
        hide();
        return;
      }
      if (trigger !== activeEl) {
        activeEl = trigger;
        setLabel(nextLabel);
      }
      if (!isVisible) {
        curX = e.clientX;
        curY = e.clientY;
        targetX = e.clientX;
        targetY = e.clientY;
      }
      isVisible = true;
      ensureLoop();
    };

    const onScrollOrBlur = () => {
      hide();
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', onScrollOrBlur, { passive: true });
    window.addEventListener('blur', onScrollOrBlur);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('scroll', onScrollOrBlur);
      window.removeEventListener('blur', onScrollOrBlur);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        transform: 'translate3d(-100px, -100px, 0) translate(-50%, -145%) scale(0.82)',
        transition: 'opacity 160ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="pointer-events-none fixed top-0 left-0 z-[9000] inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] text-[#FFFFFF] px-3.5 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] whitespace-nowrap shadow-[0_10px_28px_-8px_rgba(0,0,0,0.4)] will-change-[transform,opacity]"
    >
      <span aria-hidden="true" className="w-1.5 h-1.5 bg-white/80 shrink-0" />
      <span>{label}</span>
    </div>
  );
}
