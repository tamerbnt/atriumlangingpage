import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LogOut, X } from 'lucide-react';
import { EDITORIAL_EASE } from '../MotionPrimitives';
import type { Language } from '../../types';

interface SignOutConfirmModalProps {
  open: boolean;
  lang: Language;
  onCancel: () => void;
  onConfirm: () => void;
}

const MODAL_COPY = {
  title: {
    fr: 'Se déconnecter ?',
    ar: 'تسجيل الخروج؟',
    en: 'Sign out?',
  },
  description: {
    fr: 'Vous devrez vous reconnecter pour accéder à votre espace et à vos diagnostics.',
    ar: 'ستحتاج إلى تسجيل الدخول مرة أخرى للوصول إلى حسابك وتشخيصاتك.',
    en: 'You will need to sign back in to access your profile and saved diagnostics.',
  },
  cancel: {
    fr: 'Annuler',
    ar: 'إلغاء',
    en: 'Cancel',
  },
  confirm: {
    fr: 'Se déconnecter',
    ar: 'تسجيل الخروج',
    en: 'Sign out',
  },
  close: {
    fr: 'Fermer',
    ar: 'إغلاق',
    en: 'Close',
  },
} as const;

export function SignOutConfirmModal({
  open,
  lang,
  onCancel,
  onConfirm,
}: SignOutConfirmModalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const isRtl = lang === 'ar';
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      cancelBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="signout-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-modal-title"
          aria-describedby="signout-modal-desc"
          dir={isRtl ? 'rtl' : 'ltr'}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.18 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            key="signout-modal-panel"
            initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] bg-[#FFFFFF] text-[#0D0D0D] rounded-[16px] border border-[#0D0D0D]/10 p-7 sm:p-9 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.45)]"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label={MODAL_COPY.close[lang]}
              className="absolute top-5 end-5 w-9 h-9 rounded-[10px] text-[#0D0D0D]/55 hover:text-[#0D0D0D] hover:bg-[#F5F5F7] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <h2
              id="signout-modal-title"
              className="font-display font-medium text-[clamp(1.6rem,2.4vw,2rem)] leading-[1.08] rtl:leading-[1.24] tracking-[-0.03em] text-[#0D0D0D] pe-8"
            >
              {MODAL_COPY.title[lang]}
            </h2>

            <p
              id="signout-modal-desc"
              className="mt-3 font-sans text-[14.5px] leading-[1.55] text-[#0D0D0D]/66"
            >
              {MODAL_COPY.description[lang]}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={onCancel}
                className="inline-flex items-center justify-center rounded-full bg-[#F5F5F7] hover:bg-[#ECECEF] text-[#0D0D0D] px-6 py-3 text-[14px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
              >
                {MODAL_COPY.cancel[lang]}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-6 py-3 text-[14px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{MODAL_COPY.confirm[lang]}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
