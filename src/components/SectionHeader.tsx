import { ReactNode } from 'react';
import { MaskedBlock, MaskedText } from './MotionPrimitives';

interface SectionHeaderProps {
  /** Accepted for API compatibility — intentionally omitted visually for eyebrow-free editorial clarity. */
  eyebrow?: string;
  title: string;
  /** Accepted for API compatibility — headlines render in solid crisp ink for cohesive graphic punch. */
  highlight?: string;
  subtitle?: string;
  index?: string;
  as?: 'h1' | 'h2';
  theme?: 'light' | 'dark' | 'adaptive';
  align?: 'start' | 'center';
  isRtl?: boolean;
  immediate?: boolean;
  action?: ReactNode;
  withDivider?: boolean;
  className?: string;
}

export function SectionHeader({
  title,
  highlight,
  subtitle,
  as = 'h2',
  theme = 'light',
  align = 'start',
  isRtl = false,
  immediate = false,
  action,
  withDivider = false,
  className = '',
}: SectionHeaderProps) {
  const isAdaptive = theme === 'adaptive';
  const isDark = theme === 'dark';
  const isCenter = align === 'center';

  const titleClasses = isAdaptive
    ? 'text-[var(--stage-heading)] stage-color-sync'
    : isDark
      ? 'text-[#FFFFFF]'
      : 'text-[#0D0D0D]';

  const highlightClasses = isAdaptive
    ? 'text-[var(--stage-heading)] stage-color-sync'
    : isDark
      ? 'text-[#FFFFFF]'
      : 'text-[#0D0D0D]';

  const subtitleClasses = isAdaptive
    ? 'text-[var(--stage-muted)] stage-color-sync'
    : isDark
      ? 'text-white/68'
      : 'text-[#0D0D0D]/62';

  const headingScaleClass = as === 'h1' ? 'type-h1' : 'type-h2';

  if (isCenter) {
    return (
      <div className={`text-center max-w-3xl mx-auto ${className}`}>
        <MaskedText
          key={`${as}-${title}`}
          as={as}
          text={title}
          highlight={highlight}
          highlightClassName={highlightClasses}
          isRtl={isRtl}
          immediate={immediate}
          delay={0.04}
          wordStagger={0.022}
          className={`font-display font-medium ${headingScaleClass} text-balance ${titleClasses}`}
        />

        {subtitle && (
          <MaskedBlock immediate={immediate} delay={0.12}>
            <p className={`mt-5 type-lead max-w-xl mx-auto ${subtitleClasses}`}>
              {subtitle}
            </p>
          </MaskedBlock>
        )}

        {action && (
          <MaskedBlock immediate={immediate} delay={0.18} className="mt-8 flex justify-center">
            {action}
          </MaskedBlock>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${
        withDivider ? 'pb-3 md:pb-4 stage-color-sync' : ''
      } ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-12">
        <div className="flex-1 min-w-0">
          <MaskedText
            key={`${as}-${title}`}
            as={as}
            text={title}
            highlight={highlight}
            highlightClassName={highlightClasses}
            isRtl={isRtl}
            immediate={immediate}
            delay={0.04}
            wordStagger={0.022}
            className={`font-display font-medium max-w-4xl ${headingScaleClass} text-balance ${titleClasses}`}
          />

          {subtitle && (
            <MaskedBlock immediate={immediate} delay={0.12}>
              <p className={`mt-5 type-lead max-w-2xl ${subtitleClasses}`}>
                {subtitle}
              </p>
            </MaskedBlock>
          )}
        </div>

        {action && (
          <MaskedBlock immediate={immediate} delay={0.18} className="shrink-0 lg:pb-1">
            {action}
          </MaskedBlock>
        )}
      </div>
    </div>
  );
}
