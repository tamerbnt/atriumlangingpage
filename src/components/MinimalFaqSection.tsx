import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { Language } from '../types';

const easeOutCubicFn = (t: number) => 1 - Math.pow(1 - t, 3);

export interface MinimalFaqItem {
  id?: string;
  q: Record<Language, string>;
  a: Record<Language, string>;
}

interface MinimalFaqSectionProps {
  title: string;
  items: MinimalFaqItem[];
  lang: Language;
  bgClass?: string;
  dataColorZone?: string;
  tone?: 'light' | 'dark' | 'terracotta';
  hideDividers?: boolean;
  action?: React.ReactNode;
}

export function MinimalFaqSection({
  title,
  items,
  lang,
  bgClass = 'bg-[#FFFFFF]',
  dataColorZone,
  tone = 'light',
  hideDividers = false,
  action,
}: MinimalFaqSectionProps) {
  const prefersReduced = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const faqY = useTransform(scrollYProgress, [0.04, 0.28, 0.8, 0.98], [22, 0, 0, -10], { ease: easeOutCubicFn });
  const ruleScale0 = useTransform(scrollYProgress, [0.08, 0.34], [0, 1], { ease: easeOutCubicFn });
  const ruleScale1 = useTransform(scrollYProgress, [0.14, 0.4], [0, 1], { ease: easeOutCubicFn });
  const ruleScale2 = useTransform(scrollYProgress, [0.2, 0.46], [0, 1], { ease: easeOutCubicFn });
  const ruleScale3 = useTransform(scrollYProgress, [0.26, 0.52], [0, 1], { ease: easeOutCubicFn });
  const ruleScales = [ruleScale0, ruleScale1, ruleScale2, ruleScale3];
  const isRtl = lang === 'ar';
  const isTerracotta = tone === 'terracotta';
  const isDark = tone === 'dark' || isTerracotta;

  return (
    <section
      ref={sectionRef}
      data-color-zone={dataColorZone}
      data-zone-tone={isDark ? 'dark' : 'light'}
      className={`relative ${bgClass} py-24 sm:py-32 lg:py-40`}
    >
      <motion.div
        style={prefersReduced ? undefined : { y: faqY }}
        className="max-w-4xl mx-auto px-6 sm:px-10 will-change-transform"
      >
        <h2
          className={`font-display font-medium text-[clamp(2.2rem,4.4vw,4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-center text-balance ${
            isDark ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]'
          }`}
        >
          {title}
        </h2>

        <div className="mt-14 space-y-1">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            const ruleScale = ruleScales[Math.min(idx, ruleScales.length - 1)];
            return (
              <div
                key={item.id ?? idx}
                className={`relative px-6 sm:px-8 transition-colors duration-200 ${
                  isTerracotta
                    ? isOpen
                      ? 'bg-black/14'
                      : 'bg-transparent hover:bg-black/8'
                    : isDark
                      ? isOpen
                        ? 'bg-white/[0.04]'
                        : 'bg-transparent hover:bg-white/[0.025]'
                      : isOpen
                        ? 'rounded-[14px] bg-transparent'
                        : 'rounded-[14px] bg-transparent'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full py-6 text-start flex items-center justify-between gap-6 cursor-pointer group"
                >
                  <span
                    className={`font-display text-lg sm:text-[1.3rem] font-medium tracking-[-0.02em] ${
                      isDark ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]'
                    }`}
                  >
                    {item.q[lang]}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors duration-200 ${
                      isTerracotta
                        ? isOpen
                          ? 'bg-[#FFFFFF] text-[#B8471E]'
                          : 'bg-white/18 text-[#FFFFFF] group-hover:bg-white/28'
                        : isDark
                          ? isOpen
                            ? 'bg-[#FFFFFF] text-[#000000]'
                            : 'bg-white/10 text-[#FFFFFF] group-hover:bg-white/20'
                          : isOpen
                            ? 'bg-[#1C1C1C] text-[#FFFFFF]'
                            : 'bg-[#0D0D0D]/[0.07] text-[#0D0D0D] group-hover:bg-[#0D0D0D]/14'
                    }`}
                  >
                    <span className="block w-3 h-[1.5px] rounded-full bg-current" />
                    <span
                      className={`absolute block w-[1.5px] h-3 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'rotate-90 scale-y-0' : 'rotate-0 scale-y-100'
                      }`}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : { duration: 0.24, ease: EDITORIAL_EASE }
                      }
                      className="overflow-hidden"
                    >
                      <p
                        className={`pb-6 text-[15px] sm:text-base font-medium leading-relaxed max-w-2xl ${
                          isTerracotta
                            ? 'text-white/95'
                            : isDark
                              ? 'text-white/65'
                              : 'text-[#0D0D0D]/64'
                        }`}
                      >
                        {item.a[lang]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!hideDividers && (
                  <motion.span
                    aria-hidden="true"
                    style={
                      prefersReduced
                        ? undefined
                        : { scaleX: ruleScale, transformOrigin: isRtl ? 'right center' : 'left center' }
                    }
                    className={`pointer-events-none block h-[1px] w-full will-change-transform ${
                      isDark ? 'bg-white/12' : 'bg-[#0D0D0D]/12'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {action && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-5">
            {action}
          </div>
        )}
      </motion.div>
    </section>
  );
}
