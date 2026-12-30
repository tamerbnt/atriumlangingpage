import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MinimalFaqSection } from './MinimalFaqSection';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ScrollFloat, ScrollMaskHeading } from './PlatformScrollMotion';
import { scrollTelemetry } from '../lib/smoothScroll';
import { Language } from '../types';

/* ───────────────────────────────────────────────────────────────────────────
 * 1. HONEST STANDARDS & HARDWARE MARQUEE (zero fake logos)
 * ─────────────────────────────────────────────────────────────────────────── */

const STANDARDS_ITEMS: Record<Language, string[]> = {
  fr: [
    '58 wilayas',
    'Norme comptable SCF',
    'Algérie Poste CCP',
    'Mode hors-ligne natif',
    'FR / AR (RTL) / EN',
    'Ticket thermique 80 mm',
    'Étiquette AWB 100×150',
    'Badges CR80 & NFC',
    'Dinar algérien (DZD)',
    'Export G50 mensuel',
  ],
  ar: [
    '58 ولاية',
    'النظام المحاسبي SCF',
    'بريد الجزائر CCP',
    'عمل دون إنترنت',
    'عربي / فرنسي / إنجليزي',
    'تذكرة حرارية 80 مم',
    'ملصق شحن 100×150',
    'بطاقات CR80 و NFC',
    'الدينار الجزائري',
    'ملخص G50 شهري',
  ],
  en: [
    '58 wilayas',
    'SCF accounting',
    'Algérie Poste CCP',
    'Offline-first sync',
    'FR / AR (RTL) / EN',
    '80 mm thermal receipts',
    'AWB 100×150 labels',
    'CR80 & NFC badges',
    'Algerian dinar (DZD)',
    'Monthly G50 helper',
  ],
};

export function StandardsMarquee({
  lang,
  tone = 'sand',
}: {
  lang: Language;
  tone?: 'sand' | 'ivory' | 'sky';
}) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const items = STANDARDS_ITEMS[lang];
  const bgClass =
    tone === 'ivory'
      ? 'bg-[#FFFFFF] border-[#0D0D0D]/10'
      : 'bg-[#F5F5F7] border-[#0D0D0D]/10';

  useEffect(() => {
    if (prefersReduced) return;
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offsetPct = 0;
    let smoothBoost = 0;
    let inView = true;

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(track);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (inView && !pausedRef.current) {
        const clampedVel = Math.max(-22, Math.min(22, scrollTelemetry.velocity));
        smoothBoost += (clampedVel - smoothBoost) * Math.min(1, dt * 6);
        // Base gentle leftward drift (~1.5% / sec) + subtle velocity boost
        const speedPct = 1.45 + Math.abs(smoothBoost) * 0.18;
        const dir = smoothBoost < -2 ? -1 : 1;
        offsetPct = (offsetPct + speedPct * dir * dt) % 50;
        if (offsetPct < 0) offsetPct += 50;
        track.style.transform = `translate3d(-${offsetPct.toFixed(3)}%, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [prefersReduced]);

  if (prefersReduced) {
    return (
      <div className={`${bgClass} border-y py-5`}>
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-sm font-display font-medium text-[#0D0D0D]/72">
          {items.map((label) => (
            <span key={label} className="whitespace-nowrap">
              {label}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${bgClass} border-y py-5 overflow-hidden select-none group`}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      aria-label={
        lang === 'fr'
          ? 'Standards et matériels pris en charge'
          : lang === 'ar'
            ? 'المعايير والأجهزة المدعومة'
            : 'Supported standards and hardware'
      }
    >
      <div
        ref={trackRef}
        dir="ltr"
        className="flex w-max items-center gap-10 will-change-transform"
      >
        {[...items, ...items].map((label, i) => (
          <div key={`${label}-${i}`} className="flex items-center gap-10 shrink-0">
            <span className="font-display text-sm sm:text-[15px] font-medium tracking-[-0.015em] text-[#0D0D0D]/78 whitespace-nowrap">
              {label}
            </span>
            <span
              aria-hidden="true"
              className="w-1 h-1 bg-[#0D0D0D]/30 shrink-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 2. DZD NUMBER-TO-WORDS HELPER (compact exact formatter for interactive sandbox)
 * ─────────────────────────────────────────────────────────────────────────── */

function numberToWordsFr(n: number): string {
  if (n === 0) return 'zéro dinar algérien';
  const units = [
    '',
    'un',
    'deux',
    'trois',
    'quatre',
    'cinq',
    'six',
    'sept',
    'huit',
    'neuf',
    'dix',
    'onze',
    'douze',
    'treize',
    'quatorze',
    'quinze',
    'seize',
  ];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

  const underHundred = (num: number): string => {
    if (num < 17) return units[num];
    if (num < 20) return `dix-${units[num - 10]}`;
    if (num < 70) {
      const t = Math.floor(num / 10);
      const u = num % 10;
      if (u === 0) return tens[t];
      return u === 1 ? `${tens[t]} et un` : `${tens[t]}-${units[u]}`;
    }
    if (num < 80) {
      const u = num - 60;
      return u === 11 ? 'soixante et onze' : `soixante-${underHundred(u)}`;
    }
    const u = num - 80;
    if (u === 0) return 'quatre-vingts';
    return `quatre-vingt-${underHundred(u)}`;
  };

  const underThousand = (num: number): string => {
    const h = Math.floor(num / 100);
    const r = num % 100;
    if (h === 0) return underHundred(r);
    const hLabel = h === 1 ? 'cent' : `${units[h]} cent${r === 0 ? 's' : ''}`;
    return r === 0 ? hLabel : `${hLabel} ${underHundred(r)}`;
  };

  const parts: string[] = [];
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  if (millions > 0) parts.push(`${underThousand(millions)} million${millions > 1 ? 's' : ''}`);
  if (thousands > 0) parts.push(thousands === 1 ? 'mille' : `${underThousand(thousands)} mille`);
  if (rest > 0) parts.push(underThousand(rest));
  const text = `${parts.join(' ')} dinars algériens`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function numberToWordsEn(n: number): string {
  if (n === 0) return 'Zero Algerian dinars';
  const units = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const underThousand = (num: number): string => {
    const h = Math.floor(num / 100);
    const r = num % 100;
    const hPart = h > 0 ? `${units[h]} hundred` : '';
    let rPart = '';
    if (r > 0 && r < 20) rPart = units[r];
    else if (r >= 20) {
      rPart = r % 10 === 0 ? tens[Math.floor(r / 10)] : `${tens[Math.floor(r / 10)]}-${units[r % 10]}`;
    }
    return [hPart, rPart].filter(Boolean).join(' ');
  };
  const parts: string[] = [];
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  if (millions > 0) parts.push(`${underThousand(millions)} million`);
  if (thousands > 0) parts.push(`${underThousand(thousands)} thousand`);
  if (rest > 0) parts.push(underThousand(rest));
  const text = `${parts.join(' ')} Algerian dinars`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDzd(amount: number, locale = 'fr-FR'): string {
  return `${amount.toLocaleString(locale).replace(/\u202f/g, ' ')} DZD`;
}

/* ───────────────────────────────────────────────────────────────────────────
 * 3. LIVE INTERACTIVE DZD & FR↔AR RTL WORKSPACE SANDBOX (Platform Page)
 * ─────────────────────────────────────────────────────────────────────────── */

const WILAYA_ROUTES = [
  { code: '16', fr: 'Alger', ar: 'الجزائر', en: 'Algiers', hub: 'ALG-01', fee: 400 },
  { code: '31', fr: 'Oran', ar: 'وهران', en: 'Oran', hub: 'ORN-02', fee: 650 },
  { code: '19', fr: 'Sétif', ar: 'سطيف', en: 'Setif', hub: 'STF-04', fee: 600 },
  { code: '25', fr: 'Constantine', ar: 'قسنطينة', en: 'Constantine', hub: 'CST-03', fee: 650 },
];

export function LiveWorkspaceSandbox({ lang }: { lang: Language }) {
  const prefersReduced = useReducedMotion();
  const [docLang, setDocLang] = useState<'fr' | 'ar'>(lang === 'ar' ? 'ar' : 'fr');
  const [qty, setQty] = useState(4);
  const [unitPrice, setUnitPrice] = useState(12500);
  const [wilayaIdx, setWilayaIdx] = useState(0);

  useEffect(() => {
    setDocLang(lang === 'ar' ? 'ar' : 'fr');
  }, [lang]);

  const isDocAr = docLang === 'ar';
  const numLocale = isDocAr ? 'ar-DZ' : lang === 'en' ? 'en-US' : 'fr-FR';
  const wilaya = WILAYA_ROUTES[wilayaIdx];
  const subtotal = qty * unitPrice;
  const tva = Math.round(subtotal * 0.19);
  const grandTotal = subtotal + tva + wilaya.fee;

  const amountWords = isDocAr
    ? `${grandTotal.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} دينار جزائري`
    : lang === 'en'
      ? numberToWordsEn(grandTotal)
      : numberToWordsFr(grandTotal);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left Interactive Controls */}
      <ScrollFloat yFrom={16} yTo={0} className="lg:col-span-5">
      <div className="space-y-8">
        <div>
          <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {lang === 'fr'
              ? 'Testez le document en direct.'
              : lang === 'ar'
                ? 'جرّب المستند مباشرة.'
                : 'Test a live document.'}
          </ScrollMaskHeading>
        </div>

        {/* Language Direction Toggle */}
        <div className="pt-5 border-t border-[#0D0D0D]/10 flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-[#0D0D0D]">
            {lang === 'fr' ? 'Direction du document' : lang === 'ar' ? 'اتجاه المستند' : 'Document direction'}
          </span>
          <LayoutGroup id="sandbox-dir-toggle">
            <div className="flex items-center gap-5 border-b border-[#0D0D0D]/10">
              {(['fr', 'ar'] as const).map((code) => {
                const active = docLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setDocLang(code)}
                    className={`relative pb-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      active ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                    }`}
                  >
                    {code === 'fr' ? 'FR (LTR)' : 'AR (RTL)'}
                    {active && (
                      <motion.span
                        layoutId="sandbox-dir-underline"
                        transition={
                          prefersReduced
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 38 }
                        }
                        className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#0D0D0D]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Quantity */}
        <div className="pt-5 border-t border-[#0D0D0D]/10 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-medium text-[#0D0D0D]">
            {lang === 'fr' ? 'Quantité' : lang === 'ar' ? 'الكمية' : 'Quantity'}
          </span>
          <div className="inline-flex items-center gap-3">
            <button
              type="button"
              aria-label={lang === 'fr' ? 'Diminuer la quantité' : lang === 'ar' ? 'إنقاص الكمية' : 'Decrease quantity'}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-[12px] bg-[#FFFFFF] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-mono-tabular text-base font-medium tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              aria-label={lang === 'fr' ? 'Augmenter la quantité' : lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
              onClick={() => setQty((q) => Math.min(25, q + 1))}
              className="w-10 h-10 rounded-[12px] bg-[#FFFFFF] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Unit Price Switch */}
        <div className="pt-5 border-t border-[#0D0D0D]/10 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#0D0D0D]">
            {lang === 'fr' ? 'Tarif unitaire' : lang === 'ar' ? 'سعر الوحدة' : 'Unit rate'}
          </span>
          <div className="inline-flex items-center gap-2">
            {[8500, 12500, 24000].map((price) => (
              <button
                key={price}
                type="button"
                onClick={() => setUnitPrice(price)}
                className={`px-3.5 py-2 text-xs font-mono-tabular font-medium rounded-full border cursor-pointer transition-colors tabular-nums ${
                  unitPrice === price
                    ? 'bg-[#1C1C1C] border-[#1C1C1C] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] border-[#0D0D0D]/14 text-[#0D0D0D]/72 hover:border-[#0D0D0D] hover:text-[#0D0D0D]'
                }`}
              >
                {price.toLocaleString('fr-FR').replace(/\u202f/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Wilaya Selector */}
        <div className="pt-5 border-t border-[#0D0D0D]/10 space-y-3">
          <span className="block text-sm font-medium text-[#0D0D0D]">
            {lang === 'fr' ? 'Wilaya de livraison' : lang === 'ar' ? 'ولاية التوصيل' : 'Delivery wilaya'}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
            {WILAYA_ROUTES.map((w, idx) => {
              const active = wilayaIdx === idx;
              return (
                <button
                  key={w.code}
                  type="button"
                  onClick={() => setWilayaIdx(idx)}
                  className={`rounded-[12px] border px-3.5 py-2.5 text-start flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1C1C1C] border-[#1C1C1C] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] border-[#0D0D0D]/12 text-[#0D0D0D] hover:border-[#0D0D0D]'
                  }`}
                >
                  <span className="text-xs font-medium truncate">{w[lang]}</span>
                  <span className="font-mono-tabular text-xs font-medium tabular-nums opacity-70">
                    {w.code}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </ScrollFloat>

      {/* Right Live Flippable DZD Invoice Canvas */}
      <ScrollFloat yFrom={40} yTo={-10} className="lg:col-span-7">
        <div
          dir={isDocAr ? 'rtl' : 'ltr'}
          className="rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/12 p-6 sm:p-10 transition-colors"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#0D0D0D]/10">
            <div>
              <div className="font-display text-2xl font-medium tracking-[-0.028em] text-[#0D0D0D]">
                {isDocAr ? 'فاتورة تجارية' : 'Facture commerciale'}
              </div>
              <div className="mt-1 font-mono-tabular text-xs text-[#0D0D0D]/56 tabular-nums">
                FAC-2026-042
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#0D0D0D]/62">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{isDocAr ? 'عربي RTL' : 'Français LTR'}</span>
            </div>
          </div>

          {/* Seller / Route Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b border-[#0D0D0D]/10 text-sm">
            <div>
              <div className="text-xs text-[#0D0D0D]/56">
                {isDocAr ? 'إلى العميل' : 'Client'}
              </div>
              <div className="mt-1 font-display font-medium text-[#0D0D0D]">
                {isDocAr ? 'مؤسسة التوزيع السريع' : 'Distribution Exemple SARL'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#0D0D0D]/56">
                {isDocAr ? 'مركز الشحن' : 'Destination'}
              </div>
              <div className="mt-1 font-display font-medium text-[#0D0D0D] tabular-nums">
                {wilaya.code} {isDocAr ? wilaya.ar : wilaya.fr} ({wilaya.hub})
              </div>
            </div>
          </div>

          {/* Line Item Table */}
          <div className="py-5 border-b border-[#0D0D0D]/10">
            <div className="grid grid-cols-12 text-xs text-[#0D0D0D]/56 pb-2.5 border-b border-[#0D0D0D]/8">
              <span className="col-span-6">{isDocAr ? 'البيان' : 'Désignation'}</span>
              <span className="col-span-2 text-center">{isDocAr ? 'الكمية' : 'Qté'}</span>
              <span className="col-span-4 text-end">{isDocAr ? 'المبلغ' : 'Montant HT'}</span>
            </div>
            <div className="grid grid-cols-12 items-center pt-3.5 text-sm font-medium text-[#0D0D0D]">
              <span className="col-span-6 font-display font-medium">
                {isDocAr ? 'حزمة تجهيز نقطة بيع' : 'Pack mise en route poste'}
              </span>
              <span className="col-span-2 text-center font-mono-tabular tabular-nums">{qty}</span>
              <span className="col-span-4 text-end font-mono-tabular font-medium tabular-nums">
                {formatDzd(subtotal, numLocale)}
              </span>
            </div>
          </div>

          {/* Totals */}
          <div className="pt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-[#0D0D0D]/62">
              <span>{isDocAr ? 'المجموع قبل الرسم' : 'Total HT'}</span>
              <span className="font-mono-tabular tabular-nums">{formatDzd(subtotal, numLocale)}</span>
            </div>
            <div className="flex items-center justify-between text-[#0D0D0D]/62">
              <span>{isDocAr ? 'الرسم على القيمة المضافة 19%' : 'TVA 19 %'}</span>
              <span className="font-mono-tabular tabular-nums">{formatDzd(tva, numLocale)}</span>
            </div>
            <div className="flex items-center justify-between text-[#0D0D0D]/62">
              <span>
                {isDocAr ? `التوصيل (${wilaya.ar})` : `Livraison (${wilaya.fr})`}
              </span>
              <span className="font-mono-tabular tabular-nums">{formatDzd(wilaya.fee, numLocale)}</span>
            </div>
            <div className="pt-4 border-t border-[#0D0D0D]/12 flex items-baseline justify-between gap-4">
              <span className="font-display text-lg font-medium text-[#0D0D0D]">
                {isDocAr ? 'الإجمالي المستحق' : 'Total TTC'}
              </span>
              <span className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0D0D0D] tabular-nums">
                {formatDzd(grandTotal, numLocale)}
              </span>
            </div>
            <p className="pt-2 text-xs text-[#0D0D0D]/56 leading-relaxed">
              {amountWords}
            </p>
          </div>
        </div>
      </ScrollFloat>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 4. OUTPUT SHOWCASE & ZOOMABLE INSPECTION LIGHTBOX (Results + Method)
 * ─────────────────────────────────────────────────────────────────────────── */

type ArtifactKind = 'invoice' | 'dossier' | 'manual' | 'app';

interface DeliverableItem {
  id: ArtifactKind;
  title: Record<Language, string>;
  format: Record<Language, string>;
  summary: Record<Language, string>;
}

const DELIVERABLE_ITEMS: DeliverableItem[] = [
  {
    id: 'dossier',
    title: { fr: 'Dossier de Diagnostic', ar: 'ملف التشخيص الميداني', en: 'Diagnostic Dossier' },
    format: { fr: 'PDF & imprimé', ar: 'PDF ومطبوع', en: 'PDF & printed' },
    summary: {
      fr: 'Priorités classées par impact avec plan 30 / 90 jours.',
      ar: 'أولويات مرتبة حسب الأثر مع خطة 30 / 90 يوماً.',
      en: 'Ranked profit leaks with a 30 / 90-day action sheet.',
    },
  },
  {
    id: 'invoice',
    title: { fr: 'Facture DZD conforme', ar: 'فاتورة بالدينار', en: 'Compliant DZD Invoice' },
    format: { fr: 'A4 bilingue', ar: 'A4 بلغتين', en: 'Bilingual A4' },
    summary: {
      fr: 'Numérotation séquentielle, TVA et somme en lettres.',
      ar: 'ترقيم تسلسلي، ضريبة القيمة المضافة والمبلغ بالحروف.',
      en: 'Sequential series, tax lines, and amount in words.',
    },
  },
  {
    id: 'manual',
    title: { fr: 'Manuel d’exploitation', ar: 'دليل التشغيل المكتوب', en: 'Operating Manual' },
    format: { fr: 'Phase 4', ar: 'المرحلة 4', en: 'Phase 4' },
    summary: {
      fr: 'Fiches de poste, ouverture/clôture caisse et règles stock.',
      ar: 'مهام كل منصب، فتح وإغلاق الصندوق وقواعد المخزون.',
      en: 'Role cards, cash-close checklist, and stock rules.',
    },
  },
  {
    id: 'app',
    title: { fr: 'Application de gestion', ar: 'تطبيق التسيير', en: 'Management App' },
    format: { fr: 'Web, tablette & mobile', ar: 'ويب، لوحي وهاتف', en: 'Web, tablet & mobile' },
    summary: {
      fr: 'Ventes, stocks, équipe et suivi multi-sites synchronisés.',
      ar: 'المبيعات، المخزون، الفريق ومتابعة الفروع متزامنة.',
      en: 'Sales, inventory, team, and multi-branch control in sync.',
    },
  },
];

function ArtifactGraphic({ kind, lang, expanded = false }: { kind: ArtifactKind; lang: Language; expanded?: boolean }) {
  const pad = expanded ? 'p-8 sm:p-10' : 'p-5 sm:p-6';

  if (kind === 'app') {
    const branches = [
      { name: lang === 'ar' ? 'حيدرة' : 'Hydra', value: '94 000 DZD', width: '92%' },
      { name: lang === 'ar' ? 'الشراقة' : 'Cheraga', value: '61 500 DZD', width: '64%' },
      { name: lang === 'ar' ? 'باب الزوار' : 'Bab Ezzouar', value: '41 000 DZD', width: '44%' },
    ];
    return (
      <div className={`bg-[#F5F5F7] border border-[#0D0D0D]/8 text-[#0D0D0D] rounded-[12px] ${pad} space-y-5`}>
        <div className="flex items-center justify-between gap-3 pb-1">
          <div className="font-display font-medium text-sm tracking-[-0.02em]">
            {lang === 'fr'
              ? 'Application de gestion'
              : lang === 'ar'
                ? 'تطبيق التسيير'
                : 'Management App'}
          </div>
          <div className="font-mono-tabular text-xs text-[#0D0D0D]/52 tabular-nums">
            {lang === 'fr' ? '3 agences' : lang === 'ar' ? '3 فروع' : '3 branches'}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="font-mono-tabular text-base sm:text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
              196 500
            </div>
            <div className="mt-0.5 text-[11px] text-[#0D0D0D]/54">
              {lang === 'fr' ? 'Encaissé DZD' : lang === 'ar' ? 'المداخيل دج' : 'Collected DZD'}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-base sm:text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
              48
            </div>
            <div className="mt-0.5 text-[11px] text-[#0D0D0D]/54">
              {lang === 'fr' ? 'Commandes' : lang === 'ar' ? 'الطلبات' : 'Orders'}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-base sm:text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
              98 %
            </div>
            <div className="mt-0.5 text-[11px] text-[#0D0D0D]/54">
              {lang === 'fr' ? 'Stock suivi' : lang === 'ar' ? 'تتبع المخزون' : 'Stock synced'}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          {branches.map((b) => (
            <div key={b.name} className="grid grid-cols-12 items-center gap-3 text-[11.5px]">
              <span className="col-span-4 sm:col-span-3 font-medium text-[#0D0D0D]/76 truncate">
                {b.name}
              </span>
              <div className="col-span-4 sm:col-span-6 h-1.5 rounded-full bg-[#0D0D0D]/[0.08] overflow-hidden">
                <div style={{ width: b.width }} className="h-full rounded-full bg-[#0D0D0D]" />
              </div>
              <span className="col-span-4 sm:col-span-3 text-end font-mono-tabular text-[#0D0D0D]/62 tabular-nums">
                {b.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'manual') {
    return (
      <div className={`bg-[#141414] text-[#FFFFFF] rounded-[12px] ${pad} flex flex-col justify-between min-h-[180px]`}>
        <div className="font-display font-medium text-2xl sm:text-3xl leading-[1.06] tracking-[-0.03em] whitespace-pre-line">
          {lang === 'fr' ? 'Manuel\nd’exploitation' : lang === 'ar' ? 'دليل\nالتشغيل' : 'Operating\nManual'}
        </div>
        <div className="pt-4 text-xs text-white/62">
          <span>{lang === 'fr' ? 'Clôture caisse & rôles' : lang === 'ar' ? 'إغلاق الصندوق والأدوار' : 'Cash close & roles'}</span>
        </div>
      </div>
    );
  }

  if (kind === 'invoice') {
    return (
      <div className={`bg-[#FFFFFF] border border-[#0D0D0D]/8 text-[#0D0D0D] rounded-[12px] ${pad} space-y-3`}>
        <div className="flex items-center justify-between pb-1">
          <span className="font-display font-medium text-sm">
            {lang === 'fr' ? 'Facture' : lang === 'ar' ? 'فاتورة' : 'Invoice'}
          </span>
          <span className="font-mono-tabular text-xs text-[#0D0D0D]/56 tabular-nums">FAC-042</span>
        </div>
        <div className="space-y-2">
          <div className="h-2.5 w-3/4 rounded-full bg-[#0D0D0D]/10" />
          <div className="h-2.5 w-1/2 rounded-full bg-[#0D0D0D]/6" />
        </div>
        <div className="pt-3 flex items-baseline justify-between">
          <span className="text-xs text-[#0D0D0D]/56">
            {lang === 'ar' ? 'الصافي' : lang === 'en' ? 'Total' : 'TTC'}
          </span>
          <span className="font-mono-tabular text-lg font-medium text-[#0D0D0D] tabular-nums">59 500 DZD</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-[#FFFFFF] border border-[#0D0D0D]/8 text-[#0D0D0D] rounded-[12px] ${pad} space-y-3.5`}>
      <div className="font-display font-medium text-sm pb-1">
        {lang === 'fr' ? 'Priorités 30 / 90 j' : lang === 'ar' ? 'أولويات 30 / 90 يوماً' : '30 / 90-day priorities'}
      </div>
      {[
        { w: '88%', c: 'bg-[#0D0D0D]' },
        { w: '64%', c: 'bg-[#0D0D0D]/58' },
        { w: '42%', c: 'bg-[#0D0D0D]/30' },
      ].map((b, i) => (
        <div key={i} className="h-2.5 rounded-full bg-[#0D0D0D]/[0.07] overflow-hidden">
          <div style={{ width: b.w }} className={`h-full rounded-full ${b.c}`} />
        </div>
      ))}
    </div>
  );
}

export function DeliverableShowcase({
  lang,
  tone = 'sand',
}: {
  lang: Language;
  tone?: 'sand' | 'ivory';
}) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const activeItem = activeIdx !== null ? DELIVERABLE_ITEMS[activeIdx] : null;

  const closeModal = () => {
    setActiveIdx(null);
    setZoomed(false);
    triggerRef.current?.focus();
  };

  const stepItem = (delta: number) => {
    setZoomed(false);
    setActiveIdx((prev) => {
      if (prev === null) return null;
      return (prev + delta + DELIVERABLE_ITEMS.length) % DELIVERABLE_ITEMS.length;
    });
  };

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight') stepItem(isRtl ? -1 : 1);
      if (e.key === 'ArrowLeft') stepItem(isRtl ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, isRtl]);

  const bgClass = tone === 'ivory' ? 'bg-[#FFFFFF]' : 'bg-[#FFFFFF]';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section className={`${bgClass} py-24 sm:py-32`}>
      <div className="max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14">
        <div className="mb-12">
          <h2 className="font-display font-medium text-[clamp(2.1rem,3.8vw,3.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance max-w-2xl">
            {lang === 'fr'
              ? 'Ce que vous recevez concrètement.'
              : lang === 'ar'
                ? 'ما تستلمه فعلياً.'
                : 'What you actually walk away with.'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DELIVERABLE_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setActiveIdx(idx);
              }}
              className={`group text-start rounded-[16px] bg-[#FFFFFF] border border-[#0D0D0D]/10 hover:border-[#0D0D0D]/26 p-6 flex flex-col justify-between gap-6 transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 cursor-pointer ${
                idx === 0 || item.id === 'app' ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="w-full">
                <ArtifactGraphic kind={item.id} lang={lang} />
              </div>

              <div className="flex items-end justify-between gap-4 pt-2">
                <div>
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[#0D0D0D]">
                    {item.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#0D0D0D]/62 leading-relaxed">
                    {item.summary[lang]}
                  </p>
                </div>
                <Maximize2 className="w-4 h-4 text-[#0D0D0D]/36 group-hover:text-[#0D0D0D] shrink-0 mb-1 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Inspection Lightbox */}
      <AnimatePresence>
        {activeItem && activeIdx !== null && (
          <motion.div
            key="artifact-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title[lang]}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#FFFFFF] text-[#0D0D0D] rounded-[16px] border border-[#0D0D0D]/10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between gap-4 px-6 py-4">
                <div>
                  <div className="font-display font-medium text-lg tracking-[-0.02em]">{activeItem.title[lang]}</div>
                  <div className="text-xs text-[#0D0D0D]/56">{activeItem.format[lang]}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={
                      zoomed
                        ? lang === 'fr'
                          ? 'Ajuster'
                          : lang === 'ar'
                            ? 'ملاءمة'
                            : 'Fit'
                        : lang === 'fr'
                          ? 'Agrandir'
                          : lang === 'ar'
                            ? 'تكبير'
                            : 'Zoom in'
                    }
                    className="w-9 h-9 rounded-[10px] bg-[#FFFFFF] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepItem(-1)}
                    aria-label={lang === 'fr' ? 'Précédent' : lang === 'ar' ? 'السابق' : 'Previous'}
                    className="w-9 h-9 rounded-[10px] bg-[#FFFFFF] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <PrevIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepItem(1)}
                    aria-label={lang === 'fr' ? 'Suivant' : lang === 'ar' ? 'التالي' : 'Next'}
                    className="w-9 h-9 rounded-[10px] bg-[#FFFFFF] border border-[#0D0D0D]/14 hover:bg-[#1C1C1C] hover:border-[#1C1C1C] hover:text-[#FFFFFF] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <NextIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label={lang === 'fr' ? 'Fermer' : lang === 'ar' ? 'إغلاق' : 'Close'}
                    className="w-9 h-9 rounded-[10px] bg-[#1C1C1C] text-[#FFFFFF] hover:bg-[#0D0D0D] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-10 overflow-auto flex-1 bg-[#FFFFFF]">
                <div
                  className={`transition-transform duration-250 origin-top ${
                    zoomed ? 'scale-[1.18]' : 'scale-100'
                  }`}
                >
                  <ArtifactGraphic kind={activeItem.id} lang={lang} expanded />
                </div>
                <p className="mt-6 text-sm text-[#0D0D0D]/64 text-center max-w-md mx-auto leading-relaxed">
                  {activeItem.summary[lang]}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 5. DAY-1 STARTER TEMPLATES STRIP
 * ─────────────────────────────────────────────────────────────────────────── */

export type TemplateCategory = 'all' | 'sales' | 'operations' | 'finance';

interface StarterTemplate {
  id: string;
  category: Exclude<TemplateCategory, 'all'>;
  sectorId: string;
  title: Record<Language, string>;
  outcome: Record<Language, string>;
  tone: 'light' | 'soft' | 'dark';
}

const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'clinic-desk',
    category: 'operations',
    sectorId: 'medical_clinic',
    title: { fr: 'Accueil clinique', ar: 'استقبال العيادة', en: 'Clinic front desk' },
    outcome: { fr: 'File patients & rappels RDV', ar: 'قائمة المرضى وتذكير المواعيد', en: 'Patient queue & reminders' },
    tone: 'soft',
  },
  {
    id: 'wholesale-route',
    category: 'sales',
    sectorId: 'trading_commercial',
    title: { fr: 'Tournée gros', ar: 'مسار التوزيع', en: 'Wholesale route sheet' },
    outcome: { fr: 'Commandes & encaissements chauffeurs', ar: 'الطلبات وتحصيل السائقين', en: 'Orders & driver cash close' },
    tone: 'light',
  },
  {
    id: 'auto-bin',
    category: 'operations',
    sectorId: 'auto_garage',
    title: { fr: 'Stock pièces auto', ar: 'مخزون قطع الغيار', en: 'Auto-parts bin card' },
    outcome: { fr: 'Références OEM & alertes rupture', ar: 'رموز القطع وتنبيهات النفاد', en: 'OEM codes & reorder alerts' },
    tone: 'soft',
  },
  {
    id: 'daily-cash',
    category: 'finance',
    sectorId: 'pos_inventory',
    title: { fr: 'Clôture caisse', ar: 'إغلاق الصندوق اليومي', en: 'Daily cash close' },
    outcome: { fr: 'Écarts calculés en fin de journée', ar: 'كشف الفروقات نهاية اليوم', en: 'Variance check every night' },
    tone: 'dark',
  },
  {
    id: 'cod-slip',
    category: 'sales',
    sectorId: 'logistics_delivery',
    title: { fr: 'Expédition COD', ar: 'شحن الدفع عند الاستلام', en: 'COD courier slip' },
    outcome: { fr: 'Bordereaux 58 wilayas & retours', ar: 'بوليصات 58 ولاية والمرتجعات', en: '58-wilaya labels & returns' },
    tone: 'light',
  },
  {
    id: 'workshop-job',
    category: 'operations',
    sectorId: 'manufacturing_production',
    title: { fr: 'Fiche d’atelier', ar: 'بطاقة الورشة', en: 'Workshop job ticket' },
    outcome: { fr: 'Suivi lot, temps & matière', ar: 'تتبع الدفعة والوقت والمواد', en: 'Batch, time & material log' },
    tone: 'soft',
  },
  {
    id: 'shift-roster',
    category: 'operations',
    sectorId: 'membership_session',
    title: { fr: 'Planning & présence', ar: 'الجدول والحضور', en: 'Staff shift roster' },
    outcome: { fr: 'Pointage relié à la paie CNAS', ar: 'الحضور مربوط بالرواتب و CNAS', en: 'Attendance linked to payroll' },
    tone: 'light',
  },
  {
    id: 'g50-pack',
    category: 'finance',
    sectorId: 'legal_accounting',
    title: { fr: 'Suivi factures & G50', ar: 'الفواتير وملخص G50', en: 'Invoice & G50 pack' },
    outcome: { fr: 'Recouvrement & échéances propres', ar: 'التحصيل وتواريخ الاستحقاق', en: 'Receivables & monthly pack' },
    tone: 'soft',
  },
];

export function StarterTemplatesStrip({
  lang,
  onSelectSectorId,
}: {
  lang: Language;
  onSelectSectorId: (sectorId: string) => void;
}) {
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<TemplateCategory>('all');
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const tabs: Array<{ id: TemplateCategory; label: string }> = [
    { id: 'all', label: lang === 'fr' ? 'Tous' : lang === 'ar' ? 'الكل' : 'All' },
    { id: 'sales', label: lang === 'fr' ? 'Ventes' : lang === 'ar' ? 'المبيعات' : 'Sales' },
    { id: 'operations', label: lang === 'fr' ? 'Terrain' : lang === 'ar' ? 'الميدان' : 'Operations' },
    { id: 'finance', label: lang === 'fr' ? 'Finance' : lang === 'ar' ? 'المالية' : 'Finance' },
  ];

  const visible =
    filter === 'all'
      ? STARTER_TEMPLATES
      : STARTER_TEMPLATES.filter((item) => item.category === filter);

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="font-display font-medium text-[clamp(2.1rem,3.8vw,3.4rem)] leading-[0.94] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {lang === 'fr'
              ? 'Démarrez avec un modèle prêt.'
              : lang === 'ar'
                ? 'ابدأ بقالب جاهز لعملك.'
                : 'Start from a ready template.'}
          </h2>
          <p className="mt-4 text-base font-medium text-[#0D0D0D]/62 leading-relaxed">
            {lang === 'fr'
              ? 'Choisissez un modèle pour voir le secteur correspondant.'
              : lang === 'ar'
                ? 'اختر قالباً لفتح إعدادات القطاع المرتبط به.'
                : 'Pick a template to open its matching sector setup.'}
          </p>
        </div>

        <LayoutGroup id="starter-templates-tabs">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#ECECEF] w-fit">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative px-4 py-2 text-xs font-medium rounded-full cursor-pointer whitespace-nowrap transition-colors ${
                    active ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]/62 hover:text-[#0D0D0D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="starter-template-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-[#1C1C1C]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <AnimatePresence mode="popLayout">
          {visible.map((tpl) => {
            const isDark = tpl.tone === 'dark';
            const surfaceClass = isDark
              ? 'bg-[#141414] text-[#FFFFFF] border-white/10'
              : tpl.tone === 'soft'
                ? 'bg-[#F5F5F7] text-[#0D0D0D] border-[#0D0D0D]/10'
                : 'bg-[#FFFFFF] text-[#0D0D0D] border-[#0D0D0D]/10';
            return (
              <motion.button
                key={tpl.id}
                layout
                type="button"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                onClick={() => onSelectSectorId(tpl.sectorId)}
                className={`group ${surfaceClass} border rounded-[16px] p-6 text-start flex flex-col justify-between min-h-[172px] transition-transform duration-200 hover:-translate-y-1 cursor-pointer`}
              >
                <div>
                  <h3 className={`font-display text-lg font-medium tracking-[-0.022em] leading-snug ${isDark ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]'}`}>
                    {tpl.title[lang]}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${isDark ? 'text-white/62' : 'text-[#0D0D0D]/62'}`}>
                    {tpl.outcome[lang]}
                  </p>
                </div>
                <div className={`mt-6 flex items-center justify-between text-xs font-medium ${isDark ? 'text-[#FFFFFF]' : 'text-[#0D0D0D]'}`}>
                  <span>
                    {lang === 'fr' ? 'Ouvrir' : lang === 'ar' ? 'معاينة' : 'Open setup'}
                  </span>
                  <ArrowIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
 * 6. MINIMAL FAQ ACCORDION (delegates to shared MinimalFaqSection)
 * ─────────────────────────────────────────────────────────────────────────── */

export interface FaqEntry {
  id: string;
  q: Record<Language, string>;
  a: Record<Language, string>;
}

export function HairlineFaqSection({
  title,
  items,
  lang,
  bgClass = 'bg-[#FFFFFF]',
}: {
  title: string;
  items: FaqEntry[];
  lang: Language;
  bgClass?: string;
}) {
  return (
    <MinimalFaqSection
      title={title}
      items={items}
      lang={lang}
      bgClass={bgClass}
    />
  );
}
