import { FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { PACKAGES_DATA, t } from '../../data/content';
import type { Language } from '../../types';
import type { ScopePrefillPayload } from '../ScopeCheck';

interface ProfileInquiryCardProps {
  lang: Language;
  prefill: ScopePrefillPayload | null;
  authToken?: string | null;
  defaultName?: string;
  defaultEmail?: string;
  defaultBusiness?: string;
  compact?: boolean;
  onDismiss?: () => void;
  onSubmitted?: () => void;
}

const ALLOWED_PACKAGE_IDS = new Set(['diagnostic', 'social-starter', 'restructure', 'retainer']);

const COPY = {
  heading: {
    fr: 'Réserver un diagnostic',
    ar: 'احجز تشخيصاً',
    en: 'Book a diagnostic',
  },
  headingPrefill: {
    fr: 'Votre demande',
    ar: 'طلبك',
    en: 'Your request',
  },
  subtitlePrefill: {
    fr: 'Sujet sélectionné pré-rempli. Ajustez le message avant l’envoi.',
    ar: 'تمت تعبئة الموضوع المختار مسبقاً. يمكنك تعديل الرسالة قبل الإرسال.',
    en: 'Selected topic pre-filled below. Adjust your message before sending.',
  },
  subtitleDefault: {
    fr: 'Décrivez votre priorité. Notre équipe vous répond rapidement.',
    ar: 'اشرح أولويتك وسيتواصل معك فريقنا قريباً.',
    en: 'Share your priority and our team will get back to you shortly.',
  },
  nameLabel: { fr: 'Nom complet', ar: 'الاسم الكامل', en: 'Full name' },
  businessLabel: { fr: 'Entreprise', ar: 'الشركة / النشاط', en: 'Business' },
  phoneLabel: { fr: 'Téléphone / WhatsApp', ar: 'الهاتف / واتساب', en: 'Phone / WhatsApp' },
  emailLabel: { fr: 'E-mail (optionnel)', ar: 'البريد الإلكتروني (اختياري)', en: 'Email (optional)' },
  packageLabel: { fr: 'Formule', ar: 'الباقة', en: 'Focus' },
  messageLabel: { fr: 'Message', ar: 'الرسالة', en: 'Message' },
  messagePlaceholder: {
    fr: 'Décrivez ce que vous souhaitez améliorer...',
    ar: 'اشرح ما ترغب في تحسينه...',
    en: 'Describe what you would like to improve...',
  },
  submit: { fr: 'Envoyer la demande', ar: 'إرسال الطلب', en: 'Send request' },
  submitting: { fr: 'Envoi...', ar: 'جارٍ الإرسال...', en: 'Sending...' },
  close: { fr: 'Fermer', ar: 'إغلاق', en: 'Close' },
  errorFields: {
    fr: 'Complétez votre nom, entreprise, téléphone et message.',
    ar: 'يرجى إكمال الاسم واسم الشركة ورقم الهاتف والرسالة.',
    en: 'Please fill in your name, business, phone, and message.',
  },
  errorRate: {
    fr: 'Trop de tentatives. Réessayez dans quelques minutes.',
    ar: 'محاولات كثيرة. حاول بعد بضع دقائق.',
    en: 'Too many attempts. Please try again in a few minutes.',
  },
  errorNetwork: {
    fr: 'Impossible d’envoyer la demande pour le moment.',
    ar: 'تعذّر إرسال الطلب حالياً.',
    en: 'Could not send your request right now.',
  },
  successTitle: {
    fr: 'Demande envoyée.',
    ar: 'تم إرسال طلبك.',
    en: 'Request sent.',
  },
  successBody: {
    fr: 'Référence enregistrée. Notre équipe vous recontacte très vite.',
    ar: 'تم تسجيل طلبك وسيتواصل معك فريقنا قريباً.',
    en: 'Reference logged. Our team will reach out shortly.',
  },
  whatsappCta: {
    fr: 'Continuer sur WhatsApp',
    ar: 'المتابعة عبر واتساب',
    en: 'Continue on WhatsApp',
  },
  newRequest: {
    fr: 'Envoyer un autre message',
    ar: 'إرسال رسالة أخرى',
    en: 'Send another message',
  },
} as const;

export function ProfileInquiryCard({
  lang,
  prefill,
  authToken,
  defaultName = '',
  defaultEmail = '',
  defaultBusiness = '',
  compact = false,
  onDismiss,
  onSubmitted,
}: ProfileInquiryCardProps) {
  const isRtl = lang === 'ar';

  const [name, setName] = useState(defaultName);
  const [business, setBusiness] = useState(defaultBusiness);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [packageInterest, setPackageInterest] = useState(
    prefill?.packageId && ALLOWED_PACKAGE_IDS.has(prefill.packageId)
      ? prefill.packageId
      : 'diagnostic'
  );
  const [challenge, setChallenge] = useState(prefill?.challengeSummary || '');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState<{
    bookingId: string;
    whatsappUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (defaultName && !name) setName(defaultName);
  }, [defaultName, name]);

  useEffect(() => {
    if (defaultEmail && !email) setEmail(defaultEmail);
  }, [defaultEmail, email]);

  useEffect(() => {
    if (defaultBusiness && !business) setBusiness(defaultBusiness);
  }, [defaultBusiness, business]);

  useEffect(() => {
    if (prefill) {
      setChallenge(prefill.challengeSummary);
      setPackageInterest(
        ALLOWED_PACKAGE_IDS.has(prefill.packageId) ? prefill.packageId : 'diagnostic'
      );
      setSubmittedBooking(null);
      setError('');
    }
  }, [prefill]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanBusiness = business.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanChallenge = challenge.trim();
    const phoneDigits = cleanPhone.replace(/[^\d]/g, '');

    if (
      cleanName.length < 2 ||
      cleanBusiness.length < 2 ||
      phoneDigits.length < 7 ||
      cleanChallenge.length < 5
    ) {
      setError(COPY.errorFields[lang]);
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: cleanName,
          business: cleanBusiness,
          phone: cleanPhone,
          email: cleanEmail || undefined,
          challenge: cleanChallenge,
          packageInterest,
          language: lang,
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        bookingId?: string;
        whatsappUrl?: string;
      };

      if (!res.ok || !data.ok || !data.bookingId) {
        if (data.error === 'RATE_LIMITED') {
          setError(COPY.errorRate[lang]);
        } else if (data.error === 'INVALID_FIELDS') {
          setError(COPY.errorFields[lang]);
        } else {
          setError(COPY.errorNetwork[lang]);
        }
        return;
      }

      setSubmittedBooking({
        bookingId: data.bookingId,
        whatsappUrl: data.whatsappUrl,
      });
      onSubmitted?.();
    } catch {
      setError(COPY.errorNetwork[lang]);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedBooking) {
    return (
      <div
        id="profile-inquiry"
        dir={isRtl ? 'rtl' : 'ltr'}
        className="rounded-[16px] bg-[#F5F5F7] text-[#0D0D0D] p-7 sm:p-10"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#0D0D0D] shrink-0" aria-hidden="true" />
            <h2 className="font-display font-medium text-[clamp(1.45rem,2.2vw,1.9rem)] leading-[1.1] tracking-[-0.028em] text-[#0D0D0D]">
              {COPY.successTitle[lang]}
            </h2>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label={COPY.close[lang]}
              className="w-9 h-9 rounded-[10px] text-[#0D0D0D]/52 hover:text-[#0D0D0D] hover:bg-[#ECECEF] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="mt-3 font-sans text-[14.5px] leading-[1.55] text-[#0D0D0D]/70">
          {COPY.successBody[lang]}{' '}
          <span dir="ltr" className="font-medium text-[#0D0D0D] tabular-nums">
            ({submittedBooking.bookingId})
          </span>
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {submittedBooking.whatsappUrl && (
            <a
              href={submittedBooking.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] px-6 py-3 text-[14px] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap"
            >
              <span>{COPY.whatsappCta[lang]}</span>
              <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmittedBooking(null);
              setChallenge('');
            }}
            className="inline-flex items-center justify-center rounded-full bg-[#FFFFFF] hover:bg-[#ECECEF] text-[#0D0D0D] px-6 py-3 text-[14px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
          >
            {COPY.newRequest[lang]}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="profile-inquiry"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`rounded-[16px] bg-[#F5F5F7] text-[#0D0D0D] ${
        compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display font-medium text-[clamp(1.45rem,2.2vw,1.9rem)] leading-[1.1] rtl:leading-[1.24] tracking-[-0.028em] text-[#0D0D0D]">
            {prefill?.topic ? prefill.topic : prefill ? COPY.headingPrefill[lang] : COPY.heading[lang]}
          </h2>
          <p className="mt-1.5 font-sans text-[13.5px] leading-[1.5] text-[#0D0D0D]/62">
            {prefill ? COPY.subtitlePrefill[lang] : COPY.subtitleDefault[lang]}
          </p>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={COPY.close[lang]}
            className="w-9 h-9 rounded-[10px] text-[#0D0D0D]/52 hover:text-[#0D0D0D] hover:bg-[#ECECEF] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="inquiry-website">Website</label>
          <input
            id="inquiry-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="inquiry-message"
            className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
          >
            {COPY.messageLabel[lang]}
          </label>
          <textarea
            id="inquiry-message"
            rows={compact ? 3 : 4}
            value={challenge}
            onChange={(e) => {
              setChallenge(e.target.value);
              if (error) setError('');
            }}
            placeholder={COPY.messagePlaceholder[lang]}
            className="w-full px-4 py-3 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14.5px] leading-[1.5] text-[#0D0D0D] placeholder:text-[#0D0D0D]/36 resize-y transition-shadow"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="inquiry-name"
              className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
            >
              {COPY.nameLabel[lang]}
            </label>
            <input
              id="inquiry-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              className="w-full h-11 px-4 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14.5px] text-[#0D0D0D] transition-shadow"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-business"
              className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
            >
              {COPY.businessLabel[lang]}
            </label>
            <input
              id="inquiry-business"
              type="text"
              autoComplete="organization"
              value={business}
              onChange={(e) => {
                setBusiness(e.target.value);
                if (error) setError('');
              }}
              className="w-full h-11 px-4 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14.5px] text-[#0D0D0D] transition-shadow"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-phone"
              className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
            >
              {COPY.phoneLabel[lang]}
            </label>
            <input
              id="inquiry-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError('');
              }}
              placeholder="+213 ..."
              className="w-full h-11 px-4 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14.5px] text-[#0D0D0D] placeholder:text-[#0D0D0D]/36 text-start transition-shadow"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-email"
              className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
            >
              {COPY.emailLabel[lang]}
            </label>
            <input
              id="inquiry-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder={lang === 'fr' ? 'vous@entreprise.com' : 'you@company.com'}
              className="w-full h-11 px-4 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14.5px] text-[#0D0D0D] placeholder:text-[#0D0D0D]/36 text-start transition-shadow"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
          <div className="w-full sm:w-auto sm:min-w-[240px]">
            <label
              htmlFor="inquiry-package"
              className="block font-sans text-[13px] font-medium text-[#0D0D0D]/72 mb-1.5"
            >
              {COPY.packageLabel[lang]}
            </label>
            <select
              id="inquiry-package"
              value={packageInterest}
              onChange={(e) => setPackageInterest(e.target.value)}
              className="w-full h-11 px-4 rounded-[12px] bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]/20 font-sans text-[14px] text-[#0D0D0D] cursor-pointer transition-shadow"
            >
              {PACKAGES_DATA.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {t(pkg.name, lang)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] disabled:opacity-60 text-[#FFFFFF] px-7 py-3 text-[14px] font-medium tracking-[-0.01em] transition-colors cursor-pointer whitespace-nowrap"
          >
            {submitting ? COPY.submitting[lang] : COPY.submit[lang]}
          </button>
        </div>

        {error && (
          <p role="alert" className="font-sans text-[13px] text-[#B8471E]">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
