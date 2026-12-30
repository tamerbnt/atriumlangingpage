export type Language = 'fr' | 'ar' | 'en';

export type PageRoute =
  | 'home'
  | 'method'
  | 'about'
  | 'services'
  | 'platform'
  | 'proof'
  | 'scorecard'
  | 'contact'
  | 'profile'
  | 'auth'
  | 'index';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  language: Language;
  createdAt: string;
  provider?: string;
}

export interface UserProfileSnapshot {
  accountId: string | null;
  displayName: string | null;
  preferredLanguage: Language | null;
  webApp: {
    active: boolean;
    role: string | null;
    businessName: string | null;
    businessesCount: number | null;
    branchesCount: number | null;
    staffCount: number | null;
  };
  plan: {
    hasPlan: boolean;
    name: string | null;
    status: string | null;
    billingCycle: string | null;
    isLifetime: boolean;
    periodEnd: string | null;
  };
  client: {
    assigned: boolean;
    status: string | null;
    packageCode: string | null;
    referenceCode: string | null;
    consultant: string | null;
  };
  diagnostics: {
    assessmentsCount: number;
    bookingsCount: number;
    latestScore: {
      overallScore: number;
      band: string;
      stage: string;
      bottleneckDimension: string | null;
      computedAt: string | null;
    } | null;
  };
}

export type DropdownRouteKey = 'method' | 'platform';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface NavDropdownItem {
  id: string;
  route: PageRoute;
  sectionId?: string;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
}

export interface PhaseItem {
  id: string;
  number: string;
  shortTitle: LocalizedText;
  shortSummary: LocalizedText;
  title: LocalizedText;
  questionAnswered: LocalizedText;
  summary: LocalizedText;
  activities: LocalizedText[];
  deliverableLabel: LocalizedText;
  deliverable: LocalizedText;
  signOffLabel: LocalizedText;
  signOff: LocalizedText;
  scopeNote?: LocalizedText;
}

export interface PackageItem {
  id: 'diagnostic' | 'social-starter' | 'restructure' | 'retainer';
  name: LocalizedText;
  price: LocalizedText;
  timeline: LocalizedText;
  featured?: boolean;
  whoItIsFor: LocalizedText;
  included: LocalizedText[];
  notIncluded: LocalizedText[];
  whyNote?: {
    title: LocalizedText;
    body: LocalizedText;
  };
  nextStep: LocalizedText;
  ctaLabel: LocalizedText;
}

export interface VerticalItem {
  id: string;
  category: 'commerce' | 'services' | 'industry' | 'health-edu';
  name: LocalizedText;
  workflowFocus: LocalizedText;
}

export interface ProofCaseTemplateItem {
  id: string;
  tag: LocalizedText;
  sector: LocalizedText;
  problem: LocalizedText;
  action: LocalizedText;
  result: LocalizedText;
  testimonial: LocalizedText;
}

export interface TeamRolePlaceholderItem {
  id: string;
  namePlaceholder: LocalizedText;
  rolePlaceholder: LocalizedText;
  scope: LocalizedText;
}

export interface AnalyticsEventPayload {
  eventName:
    | 'cta_click'
    | 'form_submit'
    | 'language_switch'
    | 'whatsapp_click'
    | 'page_view'
    | 'scorecard_start'
    | 'scorecard_complete'
    | 'sample_report_view';
  page: PageRoute;
  language: Language;
  label?: string;
  metadata?: Record<string, string>;
}
