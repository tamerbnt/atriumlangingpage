import { AnalyticsEventPayload } from '../types';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
    __atriumGaInitialized?: boolean;
  }
}

const GA_MEASUREMENT_ID = ((import.meta.env.VITE_GA_MEASUREMENT_ID as string) || '').trim();
const VALID_GA_ID = /^G-[A-Z0-9]{6,16}$/;

export function initAnalytics(): void {
  if (typeof window === 'undefined' || window.__atriumGaInitialized) return;
  if (!VALID_GA_ID.test(GA_MEASUREMENT_ID)) return;

  window.__atriumGaInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export async function trackEvent(payload: AnalyticsEventPayload): Promise<void> {
  try {
    if (typeof window !== 'undefined') {
      initAnalytics();
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: payload.eventName,
        page: payload.page,
        language: payload.language,
        label: payload.label,
        ...payload.metadata,
        timestamp: new Date().toISOString(),
      });

      if (typeof window.gtag === 'function') {
        window.gtag('event', payload.eventName, {
          page_location: payload.page,
          language: payload.language,
          event_label: payload.label,
        });
      }
    }

    await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Non-blocking analytics dispatch
  }
}
