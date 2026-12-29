import { RotateCcw } from 'lucide-react';
import { Language } from '../types';

const COPY: Record<Language, { title: string; body: string }> = {
  fr: {
    title: 'Tournez votre téléphone',
    body: 'Pour une lecture optimale, utilisez Atrium en mode portrait.',
  },
  ar: {
    title: 'أدِر هاتفك عمودياً',
    body: 'لعرض أفضل، يُرجى استخدام أتريوم في الوضع العمودي.',
  },
  en: {
    title: 'Rotate your phone',
    body: 'For the best experience, view Atrium in portrait mode.',
  },
};

export function MobilePortraitGuard({ lang }: { lang: Language }) {
  const copy = COPY[lang];
  return (
    <div
      role="dialog"
      aria-live="polite"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="mobile-landscape-guard fixed inset-0 z-[9999] bg-[#FFFFFF] text-[#0D0D0D] hidden flex-col items-center justify-center gap-4 px-8 text-center"
    >
      <div className="w-12 h-12 rounded-full bg-[#0D0D0D]/[0.06] flex items-center justify-center">
        <RotateCcw className="w-5 h-5 text-[#0D0D0D]" aria-hidden="true" />
      </div>
      <p className="font-display text-2xl font-medium tracking-[-0.03em] text-[#0D0D0D]">
        {copy.title}
      </p>
      <p className="text-sm text-[#0D0D0D]/62 max-w-xs leading-relaxed">
        {copy.body}
      </p>
    </div>
  );
}
