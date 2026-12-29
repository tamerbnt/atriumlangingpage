export type QuizLang = 'en' | 'fr' | 'ar';
export type TranslationStatus = 'approved' | 'needs_review';
export type DimensionCode =
  | 'STRAT'
  | 'CUST'
  | 'MKT'
  | 'OPS'
  | 'PEOPLE'
  | 'FIN'
  | 'DATA'
  | 'ROUT';

export interface QuizBootstrapPayload {
  categories: Array<{
    id: string;
    sortOrder: number;
    name: Record<QuizLang, string>;
    moneyEngine: Record<QuizLang, string>;
    leaksToProbe: Record<QuizLang, string>;
    atriumSupport: Record<QuizLang, string>;
    stage1TrioDefault: [string, string, string];
    sectorMultipliers: Partial<Record<DimensionCode, number>>;
    defaultTags: string[];
  }>;
  activities: Array<{
    id: string;
    categoryId: string;
    variantGroupId: string | null;
    name: Record<QuizLang, string>;
    tags: string[];
    isPlaceholder: boolean;
  }>;
  dimensions: Array<{
    code: DimensionCode;
    sortOrder: number;
    tieBreakRank: number;
    name: Record<QuizLang, string>;
    transition: Record<QuizLang, string>;
  }>;
  uiStrings: Record<
    QuizLang,
    {
      title: string;
      promise: string;
      start: string;
      progress: string;
      dontKnow: string;
      gate: string;
      bands: Record<'leaking' | 'patchy' | 'tight', string>;
    }
  >;
  resultCopy: Record<
    QuizLang,
    {
      headline: Record<'leaking' | 'patchy' | 'tight', string>;
      bottleneck: string;
      leakLine: string;
      effortText: { S: string; M: string };
      ctaPartial: string;
      partialNote: string;
      ctaFinal: string;
    }
  >;
  profileOptions: {
    teamSizes: Array<{
      id: string;
      raw: string;
      mapsTo?: 'team6';
      label: Record<QuizLang, string>;
    }>;
    salesBands: Array<{ id: string; label: Record<QuizLang, string> }>;
    branches: Array<{ id: string; label: Record<QuizLang, string> }>;
    mainPains: Array<{ id: string; label: Record<QuizLang, string> }>;
  };
  settings: {
    leak_estimate_DA: {
      show_da_estimate: boolean;
      leak_rate_default: { low: number; high: number };
    };
    offer_block: {
      en: OfferLocaleSettings;
      fr: OfferLocaleSettings;
      ar?: OfferLocaleSettings;
    };
  };
  fallbackInfo: {
    needsFallbackNotice: boolean;
    hasUnreviewedSelectedLang?: boolean;
    fallbackTargetLang: QuizLang;
    approvedCounts: Record<QuizLang, number>;
  };
}

export interface OfferLocaleSettings {
  name: string;
  price: string;
  bonuses: string[];
  credit: string;
  guarantee: string;
  capacity: string;
  showCapacity: boolean;
}

export interface ClientQuizQuestion {
  id: string;
  dimensions: DimensionCode[];
  primaryDimension: DimensionCode;
  transitionMicrocopy: string;
  servedLang: QuizLang;
  translationStatus: TranslationStatus;
  prompt: string;
  options: Array<{
    optionKey: 'A' | 'B' | 'C' | 'D';
    text: string;
  }>;
}

export interface ClientComputedScore {
  stage: 'partial' | 'full';
  overallScore: number;
  band: 'leaking' | 'patchy' | 'tight';
  dimensionScores: Record<
    DimensionCode,
    {
      score: number;
      rawScore: number;
      answeredCount: number;
      dontKnowCount: number;
      lowConfidence: boolean;
      multiplier: number;
    }
  >;
  bottleneckDimension: DimensionCode;
  leakingDimensionsCount: number;
  topLeaks: Array<{
    questionId: string;
    dimension: DimensionCode;
    effort: 'S' | 'M';
    weight: number;
    points: number;
    isDontKnow: boolean;
    optionKey: 'A' | 'B' | 'C' | 'D' | null;
    leakScore: number;
    leakLabel: string;
    quickWin: string;
    userAnswerText: string;
    servedLang: QuizLang;
  }>;
  daEstimate: { lowDa: number; highDa: number } | null;
  routingPriority: number;
  routingPath: string;
  routingMessageEn: string;
  routingPathLocalized?: Record<QuizLang, string>;
  routingMessageLocalized?: Record<QuizLang, string>;
  computedAt: string;
}

export interface ClientAssessmentSession {
  id: string;
  sessionToken: string;
  requestedLang: QuizLang;
  servedLang: QuizLang;
  fallbackNoticeShown: boolean;
  fallbackChoice: 'continue_fallback' | 'switched_fr' | 'switched_en' | null;
  status: 'started' | 'stage1_done' | 'partial_viewed' | 'stage2_started' | 'completed';
  categoryId: string | null;
  activityId: string | null;
  teamSize: 'solo' | 'team' | 'team6' | null;
  teamSizeRaw: string | null;
  salesBand: string | null;
  branches: string | null;
  mainPain: string | null;
  questionOrderStage1: string[];
  questionOrderStage2: string[];
  answers: Record<
    string,
    {
      questionId: string;
      optionKey: 'A' | 'B' | 'C' | 'D' | null;
      isDontKnow: boolean;
      points: 0 | 1 | 2 | 3;
      servedLang: QuizLang;
      timeSpentMs: number;
      answeredAt: string;
    }
  >;
  partialScore: ClientComputedScore | null;
  fullScore: ClientComputedScore | null;
  lead: {
    name: string;
    phone: string;
    email: string | null;
    whatsappResumeUrl: string;
    bookingClicked: boolean;
    createdAt: string;
  } | null;
}
