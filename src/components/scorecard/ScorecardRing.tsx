import { motion, useReducedMotion } from 'motion/react';
import { CountUpNumber } from '../MotionPrimitives';

interface ScorecardRingProps {
  score: number;
  band: 'leaking' | 'patchy' | 'tight';
  bandLabel: string;
}

export function ScorecardRing({ score, band, bandLabel }: ScorecardRingProps) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const size = 204;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);

  // Monochrome stepped opacity ladder on dark stage
  const ringColor =
    band === 'leaking'
      ? 'rgba(255, 255, 255, 0.38)'
      : band === 'patchy'
        ? 'rgba(255, 255, 255, 0.68)'
        : '#FFFFFF';

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative w-[204px] h-[204px] flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`${clamped} / 100 — ${bandLabel}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={
              prefersReduced
                ? { strokeDashoffset: targetOffset }
                : { strokeDashoffset: circumference }
            }
            animate={{ strokeDashoffset: targetOffset }}
            transition={
              prefersReduced ? { duration: 0.01 } : { duration: 0.58, ease: [0.16, 1, 0.3, 1] }
            }
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="font-display text-[3.4rem] font-medium tracking-[-0.04em] text-[#FFFFFF] tabular-nums leading-none">
            <CountUpNumber value={clamped} />
          </div>
          <div className="mt-1.5 font-mono-tabular text-xs font-medium text-white/58" dir="ltr">
            / 100
          </div>
        </div>
      </div>

      {/* Unboxed monochrome band indicator */}
      <div className="flex items-center gap-2.5 text-center">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: ringColor }}
        />
        <span className="font-display text-base sm:text-lg font-medium tracking-[-0.02em] text-[#FFFFFF]">
          {bandLabel}
        </span>
      </div>
    </div>
  );
}
