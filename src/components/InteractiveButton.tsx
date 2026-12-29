import {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useRef,
} from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export type AtriumButtonVariant = 'primary' | 'ember' | 'obsidian' | 'glass' | 'outlined';

interface AtriumButtonProps {
  children: ReactNode;
  onClick?: (e: ReactMouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  href?: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
  isRtl?: boolean;
  variant?: AtriumButtonVariant;
  onDark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  hideArrow?: boolean;
  icon?: ReactNode;
  className?: string;
  'aria-label'?: string;
}

function canUseMagnetic(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Architectural monochrome pill button upgraded with:
 * - Bounded GPU magnetic pointer drift on desktop fine-pointer devices
 * - Dual-arrow pass-through slide on hover (RTL-mirrored)
 * - Clean vertical whole-label roll (Arabic cursive ligature-safe)
 */
export function AtriumButton({
  children,
  onClick,
  type = 'button',
  href,
  target,
  rel,
  disabled = false,
  isRtl = false,
  variant = 'obsidian',
  onDark = false,
  size = 'md',
  fullWidth = false,
  hideArrow = false,
  icon,
  className = '',
  'aria-label': ariaLabel,
}: AtriumButtonProps) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const elRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (disabled || !canUseMagnetic() || !elRef.current) return;
    const rect = elRef.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(1, rect.width * 0.5);
    const relY = (e.clientY - (rect.top + rect.height * 0.5)) / Math.max(1, rect.height * 0.5);
    const tx = Math.max(-5, Math.min(5, relX * 5));
    const ty = Math.max(-3.5, Math.min(3.5, relY * 3.5));
    elRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
  };

  const handlePointerLeave = () => {
    if (!elRef.current) return;
    elRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const sizeStyles = {
    sm: 'px-5 py-2.5 text-[13px] gap-2',
    md: 'px-7 py-3.5 text-[14px] gap-2.5',
    lg: 'px-8 py-4 text-[14.5px] gap-2.5',
  }[size];

  const isPrimarySolid = variant === 'primary' || variant === 'ember' || variant === 'obsidian';

  const colorClasses = isPrimarySolid
    ? onDark
      ? 'bg-[#FFFFFF] text-[#0D0D0D] hover:bg-[#EFEFEF] focus-visible:outline-white'
      : 'bg-[#1C1C1C] text-[#FFFFFF] hover:bg-[#0D0D0D] focus-visible:outline-[#0D0D0D]'
    : variant === 'outlined'
      ? onDark
        ? 'bg-transparent text-[#FFFFFF] border border-white/28 hover:border-white hover:bg-white/10 focus-visible:outline-white'
        : 'bg-transparent text-[#0D0D0D] border border-[#0D0D0D]/20 hover:border-[#0D0D0D] hover:bg-[#0D0D0D]/[0.04] focus-visible:outline-[#0D0D0D]'
      : onDark
        ? 'bg-white/12 text-[#FFFFFF] hover:bg-white/20 focus-visible:outline-white'
        : 'bg-[#ECECEF] text-[#0D0D0D] hover:bg-[#1C1C1C] hover:text-[#FFFFFF] focus-visible:outline-[#0D0D0D]';

  const sharedClasses = `group inline-flex items-center justify-center ${
    fullWidth ? 'w-full' : ''
  } ${sizeStyles} rounded-full font-medium tracking-[0.005em] select-none cursor-pointer whitespace-nowrap shrink-0 transition-[background-color,color,border-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 will-change-transform ${colorClasses} ${className}`;

  const content = (
    <>
      <span className="relative inline-flex overflow-hidden leading-[1.48] h-[1.48em]">
        <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-full inline-block transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full"
        >
          {children}
        </span>
      </span>
      {icon ? (
        <span className="inline-flex items-center justify-center shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
          {icon}
        </span>
      ) : (
        !hideArrow && (
          <span
            aria-hidden="true"
            className="relative inline-flex w-4 h-4 overflow-hidden items-center justify-center shrink-0"
          >
            <ArrowIcon
              strokeWidth={1.75}
              className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-[135%] rtl:group-hover:-translate-x-[135%]"
            />
            <ArrowIcon
              strokeWidth={1.75}
              className="w-4 h-4 absolute top-0 left-0 -translate-x-[135%] rtl:translate-x-[135%] transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-0"
            />
          </span>
        )
      )}
    </>
  );

  if (href) {
    return (
      <a
        ref={elRef}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={sharedClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={elRef}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={sharedClasses}
    >
      {content}
    </button>
  );
}

interface AtriumTextButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  isRtl?: boolean;
  tone?: 'adaptive' | 'emberLight' | 'light';
  underlined?: boolean;
  className?: string;
}

export function AtriumTextButton({
  children,
  onClick,
  href,
  target,
  rel,
  isRtl = false,
  tone = 'adaptive',
  underlined = false,
  className = '',
}: AtriumTextButtonProps) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const isLight = tone === 'light' || tone === 'emberLight';

  const toneClasses = isLight
    ? 'text-white/78 hover:text-[#FFFFFF] focus-visible:outline-white'
    : 'text-[#0D0D0D]/72 hover:text-[#0D0D0D] focus-visible:outline-[#0D0D0D]';

  const underlineClasses = underlined
    ? isLight
      ? 'underline underline-offset-4 decoration-white/32 hover:decoration-white'
      : 'underline underline-offset-4 decoration-[#0D0D0D]/28 hover:decoration-[#0D0D0D]'
    : '';

  const sharedClasses = `group inline-flex items-center gap-1.5 py-1 text-[14px] font-medium tracking-[0.005em] cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${toneClasses} ${underlineClasses} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      <span className="relative inline-flex w-3.5 h-3.5 overflow-hidden items-center justify-center shrink-0">
        <ArrowIcon
          strokeWidth={1.75}
          className="w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-[135%] rtl:group-hover:-translate-x-[135%]"
        />
        <ArrowIcon
          strokeWidth={1.75}
          className="w-3.5 h-3.5 absolute top-0 left-0 -translate-x-[135%] rtl:translate-x-[135%] transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-0"
        />
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} onClick={onClick} className={sharedClasses}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClasses}>
      {content}
    </button>
  );
}
