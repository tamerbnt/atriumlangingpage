import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let activeLang: 'fr' | 'ar' | 'en' = 'fr';
      if (typeof window !== 'undefined') {
        const docLang = document.documentElement.lang;
        if (docLang === 'fr' || docLang === 'ar' || docLang === 'en') {
          activeLang = docLang;
        } else {
          try {
            const saved = window.localStorage.getItem('atrium_lang');
            if (saved === 'fr' || saved === 'ar' || saved === 'en') {
              activeLang = saved;
            }
          } catch {
            // ignore storage errors
          }
        }
      }
      const copy = {
        fr: {
          title: 'Une erreur inattendue est survenue',
          body: 'Veuillez recharger la page pour reprendre votre navigation.',
          cta: 'Recharger la page',
        },
        ar: {
          title: 'حدث خطأ غير متوقع',
          body: 'يرجى إعادة تحميل الصفحة لمتابعة التصفح.',
          cta: 'إعادة تحميل الصفحة',
        },
        en: {
          title: 'Something went wrong',
          body: 'Please reload the page to continue browsing.',
          cta: 'Reload page',
        },
      }[activeLang];

      return (
        <div
          dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
          className="min-h-screen bg-[#FFFFFF] text-[#0D0D0D] flex items-center justify-center px-6 py-16"
        >
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#0D0D0D]/10 rounded-[16px] p-8 text-center space-y-5">
            <img
              src="/brand/logo-horizontal-on-white.png"
              alt="Atrium"
              className="w-36 h-auto mx-auto select-none"
            />
            <h1 className="font-display text-xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
              {copy.title}
            </h1>
            <p className="text-sm text-[#0D0D0D]/64 leading-relaxed">
              {copy.body}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#1C1C1C] hover:bg-[#0D0D0D] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              {copy.cta}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
