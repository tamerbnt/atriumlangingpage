import { useEffect, useMemo, useRef } from 'react';
import { MANAGEMENT_SECTORS, SHARED_PLATFORM_PILLARS } from '../data/managementAppData';
import type { Language } from '../types';

export interface SpiralFrameState {
  /** 0 = contained inside monitorScreenRect, 1 = covers 100% of viewport */
  expandP: number;
  /** Continuous rotation angle in radians for the concentric vortex */
  angleRad: number;
  /** Scale zoom multiplier for the vortex texture */
  zoom: number;
  /** 0 = no center white point, 1 = crisp bright pinhole dot */
  pinholeDotAlpha: number;
  /** Aperture hole radius in CSS px cut out with destination-out (0 = closed) */
  holeRadiusPx: number;
  /** Exact monitor screen rect in viewport coordinates at expandP = 0 */
  screenRect: { x: number; y: number; w: number; h: number; r: number };
  /** Master canvas opacity (1 = visible, 0 = hidden) */
  opacity: number;
}

interface AtriumSpiralCanvasProps {
  lang: Language;
  /** Mutable controller ref so parent can call renderFrame() directly in rAF with zero React re-renders */
  drawApiRef: React.MutableRefObject<((state: SpiralFrameState) => void) | null>;
  className?: string;
}

const OFFSCREEN_SIZE = 1920;

// Deterministic hash so fading letters feel organic and editorial like a crafted print vortex
function hashNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Single pre-baked offscreen <canvas> spiral texture containing:
 * - Atrium identity & proof metrics
 * - ALL 11 real platform features
 * - ALL 16 real business sectors/categories
 *
 * Rendered ONCE per language switch; each scroll frame only blits the cached texture
 * via drawImage() + optional destination-out circle hole (~0.3ms/frame, locked 60-120fps).
 */
export function AtriumSpiralCanvas({
  lang,
  drawApiRef,
  className = '',
}: AtriumSpiralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const lastStateRef = useRef<SpiralFrameState | null>(null);
  const isRtl = lang === 'ar';

  const ringStrings = useMemo(() => {
    const identity =
      lang === 'fr'
        ? 'ATRIUM · APPLICATION DE GESTION · 16 SECTEURS · 240 MÉTIERS · 144 RÔLES · 58 WILAYAS · '
        : lang === 'ar'
          ? 'أتريوم · تطبيق التسيير · 16 قطاعاً · 240 نشاطاً · 144 دوراً · 58 ولاية · '
          : 'ATRIUM · MANAGEMENT APP · 16 SECTORS · 240 TRADES · 144 ROLES · 58 WILAYAS · ';

    const features =
      SHARED_PLATFORM_PILLARS.map((p) =>
        isRtl ? p.title.ar : p.title[lang].toUpperCase()
      ).join(' · ') + ' · ';

    const sectors =
      MANAGEMENT_SECTORS.map((s) =>
        isRtl ? s.name.ar : s.name[lang].toUpperCase()
      ).join(' · ') + ' · ';

    // Interleave rings evenly from innermost core out to the wide viewport corners
    return [
      identity,
      features,
      sectors,
      identity,
      features,
      sectors,
      identity,
      features,
      sectors,
      features,
      sectors,
      identity,
      sectors,
    ];
  }, [lang, isRtl]);

  // Bake high-resolution concentric spiral texture once when language changes
  useEffect(() => {
    const bake = () => {
      const off = document.createElement('canvas');
      off.width = OFFSCREEN_SIZE;
      off.height = OFFSCREEN_SIZE;
      const ctx = off.getContext('2d');
      if (!ctx) return;

      const cx = OFFSCREEN_SIZE / 2;
      const cy = OFFSCREEN_SIZE / 2;

      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, OFFSCREEN_SIZE, OFFSCREEN_SIZE);

      // Subtle optical radial depth glow
      const glow = ctx.createRadialGradient(cx, cy, 40, cx, cy, OFFSCREEN_SIZE * 0.5);
      glow.addColorStop(0, 'rgba(255,255,255,0.035)');
      glow.addColorStop(0.55, 'rgba(255,255,255,0.01)');
      glow.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, OFFSCREEN_SIZE, OFFSCREEN_SIZE);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseRadius = 74;
      const ringStep = 64;

      ringStrings.forEach((rawStr, ringIdx) => {
        const radius = baseRadius + ringIdx * ringStep;
        const circumference = 2 * Math.PI * radius;

        // 1. Subtle calibrated dotted track orbiting inside every text ring
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${ringIdx < 3 ? 0.20 : 0.14})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([2, 16]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius - ringStep * 0.44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 2. Render text along circular track
        const fontSize = Math.round(13.5 + Math.min(ringIdx, 8) * 1.15);
        const fontFamily = isRtl
          ? '"IBM Plex Sans Arabic", "Alexandria", system-ui, sans-serif'
          : '"IBM Plex Mono", ui-monospace, monospace';
        ctx.font = `500 ${fontSize}px ${fontFamily}`;

        if (isRtl) {
          // Arabic cursive safety: draw complete phrase chunks rather than splitting single characters
          const parts = rawStr.split(' · ').filter(Boolean);
          const repeats = Math.max(1, Math.round(circumference / (parts.length * 165)));
          const tokens: string[] = [];
          for (let r = 0; r < repeats; r++) {
            for (const p of parts) tokens.push(p);
          }
          const stepAngle = (Math.PI * 2) / tokens.length;
          tokens.forEach((token, i) => {
            const angle = i * stepAngle + ringIdx * 0.42;
            const n = hashNoise(ringIdx * 31 + i * 7);
            const alpha = n < 0.18 ? 0.22 : n < 0.42 ? 0.52 : 0.88;
            ctx.save();
            ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
            ctx.rotate(angle + Math.PI / 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
            ctx.fillText(token, 0, 0);
            ctx.restore();
          });
        } else {
          // Latin monospace: exact per-character curved spacing with organic editorial fades
          const charWidth = fontSize * 0.72;
          const totalChars = Math.max(24, Math.floor(circumference / charWidth));
          const repeated = rawStr.repeat(Math.ceil(totalChars / rawStr.length) + 1);
          const chars = Array.from(repeated).slice(0, totalChars);
          const stepAngle = (Math.PI * 2) / totalChars;

          for (let i = 0; i < totalChars; i++) {
            const ch = chars[i];
            if (!ch || ch === ' ') continue;

            // Smooth burst-fade wave echoing contentarchitecture.dev concentric spiral aesthetic
            const wave = Math.sin(i * 0.23 + ringIdx * 1.47);
            const jitter = hashNoise(ringIdx * 97 + i * 13);
            let alpha = 0.86;
            if (ch === '·') {
              alpha = 0.34;
            } else if (wave < -0.58 || jitter < 0.12) {
              alpha = 0.08;
            } else if (wave < -0.18 || jitter < 0.26) {
              alpha = 0.32;
            } else if (wave < 0.28) {
              alpha = 0.68;
            }

            const angle = i * stepAngle + ringIdx * 0.58;
            ctx.save();
            ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
            ctx.rotate(angle + Math.PI / 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
            ctx.fillText(ch, 0, 0);
            ctx.restore();
          }
        }
      });

      offscreenRef.current = off;
      if (lastStateRef.current && drawApiRef.current) {
        drawApiRef.current(lastStateRef.current);
      }
    };

    bake();

    // Re-bake cleanly once webfonts finish loading so glyph metrics stay razor sharp
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) bake();
      });
    }

    return () => {
      cancelled = true;
    };
  }, [ringStrings, isRtl, drawApiRef]);

  // Expose synchronous GPU blit API to parent scroll controller
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const draw = (state: SpiralFrameState) => {
      lastStateRef.current = state;
      const w = window.innerWidth;
      const h = window.innerHeight;

      canvas.style.opacity = state.opacity.toFixed(3);
      if (state.opacity <= 0.004) return;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // Compute clipped frame rect: interpolates cleanly from monitor screen rect -> 100% full viewport
      const sr = state.screenRect;
      const e = state.expandP;
      const rx = sr.x + (0 - sr.x) * e;
      const ry = sr.y + (0 - sr.y) * e;
      const rw = sr.w + (w - sr.w) * e;
      const rh = sr.h + (h - sr.h) * e;
      const rr = sr.r * (1 - e);

      ctx.save();
      if (e < 0.999) {
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, Math.max(0, rr));
        ctx.clip();
      }

      // Solid dark base guarantees zero white bleed at corners while rotating
      ctx.fillStyle = '#141414';
      ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4);

      const off = offscreenRef.current;
      if (off) {
        // Center vortex inside the expanding screen rect until full-screen
        const cx = rx + rw / 2;
        const cy = ry + rh / 2;
        const coverDim = Math.hypot(rw, rh);
        const drawSize = coverDim * state.zoom * 1.12;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(state.angleRad);
        ctx.drawImage(off, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      // Subtle glowing white pinhole point right before the lens opens (Screenshot 521!)
      if (state.pinholeDotAlpha > 0.01 && state.holeRadiusPx < 16) {
        const cx = w / 2;
        const cy = h / 2;
        const dotR = 3.5 + state.pinholeDotAlpha * 6.5;
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${state.pinholeDotAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Clean circular lens opening cut straight out of the canvas (zero CSS clip-path cost!)
      if (state.holeRadiusPx > 0.5) {
        const cx = w / 2;
        const cy = h / 2;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(cx, cy, state.holeRadiusPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Crisp subtle luminous lens rim right around the expanding circle
        if (state.holeRadiusPx < Math.hypot(w, h) * 0.56) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(cx, cy, state.holeRadiusPx + 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    };

    drawApiRef.current = draw;
    if (lastStateRef.current) {
      draw(lastStateRef.current);
    }

    const onResize = () => {
      resize();
      if (lastStateRef.current) draw(lastStateRef.current);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      drawApiRef.current = null;
    };
  }, [drawApiRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
}
