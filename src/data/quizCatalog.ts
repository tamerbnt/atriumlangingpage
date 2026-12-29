import masterQuestionsRaw from './quizQuestionsMaster.json' with { type: 'json' };
import { CATEGORY_TRANSLATIONS_A } from './quizTranslationsCategoriesA.ts';
import { CATEGORY_TRANSLATIONS_B } from './quizTranslationsCategoriesB.ts';
import {
  UNIVERSAL_MODIFIER_VARIANT_TRANSLATIONS,
  type QuestionLocalePack,
} from './quizTranslationsUniversal.ts';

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

export interface QuizDimensionSpec {
  code: DimensionCode;
  sortOrder: number;
  tieBreakRank: number;
  name: Record<QuizLang, string>;
  transition: Record<QuizLang, string>;
}

export interface QuizCategorySpec {
  id: string;
  sortOrder: number;
  name: Record<QuizLang, string>;
  moneyEngine: Record<QuizLang, string>;
  leaksToProbe: Record<QuizLang, string>;
  atriumSupport: Record<QuizLang, string>;
  stage1TrioDefault: [string, string, string];
  sectorMultipliers: Partial<Record<DimensionCode, number>>;
  defaultTags: string[];
}

export interface QuizActivitySpec {
  id: string;
  categoryId: string;
  variantGroupId: string | null;
  name: Record<QuizLang, string>;
  tags: string[];
  isPlaceholder: boolean;
}

export interface QuizQuestionOptionRecord {
  key: 'A' | 'B' | 'C' | 'D';
  points: 0 | 1 | 2 | 3;
  text: Record<QuizLang, string>;
  status: Record<QuizLang, TranslationStatus>;
}

export interface QuizQuestionRecord {
  id: string;
  scope: 'universal' | 'category' | 'variant' | 'modifier';
  categoryId: string | null;
  variantGroupId: string | null;
  variantSlot: 'cust' | 'fin' | 'ops' | null;
  defaultStage: 1 | 2;
  dimensions: DimensionCode[];
  weight: number;
  type: 'practice' | 'result';
  effort: 'S' | 'M';
  triggerRule: string | null;
  prompt: Record<QuizLang, string>;
  leak: Record<QuizLang, string>;
  fix: Record<QuizLang, string>;
  translationStatus: Record<QuizLang, TranslationStatus>;
  options: QuizQuestionOptionRecord[];
  solo?: {
    prompt: Record<QuizLang, string>;
    leak: Record<QuizLang, string>;
    fix: Record<QuizLang, string>;
    translationStatus: Record<QuizLang, TranslationStatus>;
    options: QuizQuestionOptionRecord[];
  };
}

export const ALL_TRANSLATION_PACKS: Record<string, QuestionLocalePack> = {
  ...UNIVERSAL_MODIFIER_VARIANT_TRANSLATIONS,
  ...CATEGORY_TRANSLATIONS_A,
  ...CATEGORY_TRANSLATIONS_B,
};

export const QUIZ_DIMENSIONS: QuizDimensionSpec[] = [
  {
    code: 'STRAT',
    sortOrder: 1,
    tieBreakRank: 8,
    name: { en: 'Vision & strategy', fr: 'Vision & stratégie', ar: 'الرؤية والاستراتيجية' },
    transition: {
      en: 'Next: where is the business going?',
      fr: 'Ensuite : où va l’entreprise ?',
      ar: 'التالي: إلى أين تتجه المؤسسة؟',
    },
  },
  {
    code: 'CUST',
    sortOrder: 2,
    tieBreakRank: 1,
    name: { en: 'Customers & sales', fr: 'Clients & ventes', ar: 'الزبائن والمبيعات' },
    transition: {
      en: 'Next: where do customers slip away?',
      fr: 'Ensuite : où perdez-vous des clients ?',
      ar: 'التالي: أين يضيع الزبائن؟',
    },
  },
  {
    code: 'MKT',
    sortOrder: 3,
    tieBreakRank: 2,
    name: { en: 'Marketing & visibility', fr: 'Marketing & visibilité', ar: 'التسويق والظهور' },
    transition: {
      en: 'Next: does your marketing really bring customers?',
      fr: 'Ensuite : votre marketing amène-t-il vraiment des clients ?',
      ar: 'التالي: هل يجلب تسويقك زبائن فعليين؟',
    },
  },
  {
    code: 'OPS',
    sortOrder: 4,
    tieBreakRank: 3,
    name: { en: 'Operations & processes', fr: 'Opérations & méthodes', ar: 'العمليات وطرق العمل' },
    transition: {
      en: 'Next: how much depends on you?',
      fr: 'Ensuite : quelle part dépend de vous ?',
      ar: 'التالي: كم يعتمد العمل عليك شخصياً؟',
    },
  },
  {
    code: 'PEOPLE',
    sortOrder: 5,
    tieBreakRank: 5,
    name: { en: 'People & team', fr: 'Équipe & organisation', ar: 'الفريق والموظفون' },
    transition: {
      en: 'Next: your team and your time.',
      fr: 'Ensuite : votre équipe et votre temps.',
      ar: 'التالي: فريقك ووقتك.',
    },
  },
  {
    code: 'FIN',
    sortOrder: 6,
    tieBreakRank: 4,
    name: { en: 'Finance & cash', fr: 'Finances & trésorerie', ar: 'المالية والسيولة' },
    transition: {
      en: 'Next: do the numbers add up?',
      fr: 'Ensuite : les chiffres tiennent-ils ?',
      ar: 'التالي: هل الأرقام مضبوطة؟',
    },
  },
  {
    code: 'DATA',
    sortOrder: 7,
    tieBreakRank: 6,
    name: { en: 'Data & tools', fr: 'Données & outils', ar: 'البيانات والأدوات' },
    transition: {
      en: 'Next: can you see your numbers?',
      fr: 'Ensuite : voyez-vous vos chiffres ?',
      ar: 'التالي: هل ترى أرقامك بوضوح؟',
    },
  },
  {
    code: 'ROUT',
    sortOrder: 8,
    tieBreakRank: 7,
    name: { en: 'Management routines', fr: 'Routines de suivi', ar: 'روتين المتابعة والإدارة' },
    transition: {
      en: 'Next: do you check what you decide?',
      fr: 'Ensuite : vérifiez-vous ce que vous décidez ?',
      ar: 'التالي: هل تتابع تنفيذ ما تقرره؟',
    },
  },
];

export const QUIZ_CATEGORIES: QuizCategorySpec[] = [
  {
    id: 'membership_session',
    sortOrder: 1,
    name: { en: 'Membership', fr: 'Abonnements & Clubs', ar: 'الاشتراكات والنوادي' },
    moneyEngine: { en: 'Subscriptions, sessions', fr: 'Abonnements, séances', ar: 'الاشتراكات والحصص' },
    leaksToProbe: { en: 'Renewals, no-shows, free trials not converted', fr: 'Renouvellements, absences, essais non convertis', ar: 'التجديد، الغيابات، تحويل التجارب المجانية' },
    atriumSupport: { en: 'NFC access, renewals, attendance', fr: 'Accès carte/badge, relances, présences', ar: 'الدخول بالبطاقة، التجديدات، الحضور' },
    stage1TrioDefault: ['membership_session.C1', 'membership_session.C3', 'membership_session.C4'],
    sectorMultipliers: { CUST: 1.3, MKT: 1.2 },
    defaultTags: ['shift_staff', 'seasonal'],
  },
  {
    id: 'appointment_service',
    sortOrder: 2,
    name: { en: 'Appointment', fr: 'Rendez-vous & Soins', ar: 'المواعيد والخدمات' },
    moneyEngine: { en: 'Chair and treatment time', fr: 'Temps fauteuil et soins', ar: 'وقت الكرسي والخدمة' },
    leaksToProbe: { en: 'No-shows, idle slots, rebooking', fr: 'Absences, créneaux vides, reprise RDV', ar: 'عدم الحضور، الفراغات، إعادة الحجز' },
    atriumSupport: { en: 'Bookings, reminders, packs', fr: 'Réservations, rappels, forfaits', ar: 'الحجوزات، التذكيرات، الباقات' },
    stage1TrioDefault: ['appointment_service.C1', 'appointment_service.C3', 'appointment_service.C2'],
    sectorMultipliers: { CUST: 1.3, FIN: 1.2 },
    defaultTags: ['shift_staff', 'cash_heavy'],
  },
  {
    id: 'pos_inventory',
    sortOrder: 3,
    name: { en: 'Restaurant and POS retail', fr: 'Restauration & Commerce', ar: 'المطاعم والتجارة' },
    moneyEngine: { en: 'Sales, stock, margin', fr: 'Ventes, stock, marge', ar: 'المبيعات، المخزون، الهامش' },
    leaksToProbe: { en: 'Stock waste, discounting, slow items', fr: 'Gaspillage, remises, articles lents', ar: 'الهدر، التخفيضات، السلع البطيئة' },
    atriumSupport: { en: 'POS, inventory, tables', fr: 'Caisse, inventaire, tables', ar: 'نقطة البيع، الجرد، الطاولات' },
    stage1TrioDefault: ['pos_inventory.C6', 'pos_inventory.C1', 'pos_inventory.C2'],
    sectorMultipliers: { FIN: 1.3, OPS: 1.3 },
    defaultTags: ['cash_heavy', 'shift_staff'],
  },
  {
    id: 'project_milestone',
    sortOrder: 4,
    name: { en: 'Projects and agency', fr: 'Agences & Projets', ar: 'الوكالات والمشاريع' },
    moneyEngine: { en: 'Retainers, milestones', fr: 'Contrats mensuels, étapes', ar: 'العقود الشهرية والمراحل' },
    leaksToProbe: { en: 'Scope creep, late delivery, unbilled hours', fr: 'Ajouts gratuits, retards, heures non facturées', ar: 'تجاوز العمل، تأخر التسليم، ساعات غير مفوترة' },
    atriumSupport: { en: 'Milestones, client accounts', fr: 'Étapes de projet, comptes clients', ar: 'المراحل، حسابات الزبائن' },
    stage1TrioDefault: ['project_milestone.C3', 'project_milestone.C1', 'project_milestone.C6'],
    sectorMultipliers: { FIN: 1.3, CUST: 1.2 },
    defaultTags: ['credit_sales'],
  },
  {
    id: 'rental_booking',
    sortOrder: 5,
    name: { en: 'Rentals and venues', fr: 'Locations & Salles', ar: 'التأجير والقاعات' },
    moneyEngine: { en: 'Occupancy', fr: 'Taux d’occupation', ar: 'نسبة الإشغال' },
    leaksToProbe: { en: 'Empty slots, deposits, damages', fr: 'Créneaux vides, acomptes, dégâts', ar: 'الفراغات، العربون، الأضرار' },
    atriumSupport: { en: 'Time-slot booking, asset leases', fr: 'Réservation par créneau, locations', ar: 'حجز الفترات، عقود التأجير' },
    stage1TrioDefault: ['rental_booking.C1', 'rental_booking.C3', 'rental_booking.C2'],
    sectorMultipliers: { CUST: 1.3, FIN: 1.2 },
    defaultTags: ['seasonal', 'cash_heavy'],
  },
  {
    id: 'education_cohort',
    sortOrder: 6,
    name: { en: 'Education', fr: 'Écoles & Formation', ar: 'التعليم والتكوين' },
    moneyEngine: { en: 'Cohorts, tuition', fr: 'Groupes, scolarité', ar: 'الأفواج والأقساط' },
    leaksToProbe: { en: 'Cohort fill, unpaid fees, dropouts', fr: 'Remplissage, impayés, abandons', ar: 'امتلاء الأقسام، الأقساط المتأخرة، الانقطاع' },
    atriumSupport: { en: 'Enrolments, timetables', fr: 'Inscriptions, emplois du temps', ar: 'التسجيلات، جداول الحصص' },
    stage1TrioDefault: ['education_cohort.C1', 'education_cohort.C2', 'education_cohort.C4'],
    sectorMultipliers: { CUST: 1.3, FIN: 1.2 },
    defaultTags: ['seasonal', 'shift_staff'],
  },
  {
    id: 'freelance_solo',
    sortOrder: 7,
    name: { en: 'Freelancers', fr: 'Indépendants & Solo', ar: 'المستقلون والعمل الحر' },
    moneyEngine: { en: 'Billable time', fr: 'Temps facturable', ar: 'الوقت المدفوع' },
    leaksToProbe: { en: 'Late invoices, pipeline gaps', fr: 'Factures tardives, creux de commandes', ar: 'تأخر الفواتير، فترات الفراغ' },
    atriumSupport: { en: 'Timer, retainers, 1-click invoices', fr: 'Chrono, forfaits mensuels, factures rapides', ar: 'حساب الوقت، العقود، الفواتير السريعة' },
    stage1TrioDefault: ['freelance_solo.C3', 'freelance_solo.C1', 'freelance_solo.C4'],
    sectorMultipliers: { FIN: 1.3, CUST: 1.3, PEOPLE: 0.5 },
    defaultTags: [],
  },
  {
    id: 'trading_commercial',
    sortOrder: 8,
    name: { en: 'Trading and wholesale', fr: 'Négoce & Gros', ar: 'التجارة والجملة' },
    moneyEngine: { en: 'Margin, credit', fr: 'Marge, crédit client', ar: 'الهامش والديون' },
    leaksToProbe: { en: 'Receivables, stock-outs, supplier terms', fr: 'Créances, ruptures, achats fournisseurs', ar: 'المستحقات، نفاد المخزون، شروط الموردين' },
    atriumSupport: { en: 'Quotes, delivery slips, multi-depot stock', fr: 'Devis, bons de livraison, stock multi-dépôts', ar: 'العروض، وصولات التسليم، مخزون متعدد' },
    stage1TrioDefault: ['trading_commercial.C5', 'trading_commercial.C1', 'trading_commercial.C2'],
    sectorMultipliers: { FIN: 1.3, OPS: 1.3 },
    defaultTags: ['credit_sales', 'delivery'],
  },
  {
    id: 'medical_clinic',
    sortOrder: 9,
    name: { en: 'Medical', fr: 'Cliniques & Santé', ar: 'العيادات والصحة' },
    moneyEngine: { en: 'Consultations', fr: 'Consultations', ar: 'الاستشارات الطبية' },
    leaksToProbe: { en: 'Wait time, no-shows, records', fr: 'Attente, absences, dossiers', ar: 'الانتظار، الغياب، الملفات' },
    atriumSupport: { en: 'Patient records, prescriptions', fr: 'Dossiers patients, ordonnances', ar: 'ملفات المرضى، الوصفات' },
    stage1TrioDefault: ['medical_clinic.C1', 'medical_clinic.C4', 'medical_clinic.C3'],
    sectorMultipliers: { CUST: 1.3, OPS: 1.3 },
    defaultTags: ['regulated', 'shift_staff'],
  },
  {
    id: 'auto_garage',
    sortOrder: 10,
    name: { en: 'Auto garage', fr: 'Garages & Réparation', ar: 'مرائب التصليح' },
    moneyEngine: { en: 'Repair orders', fr: 'Ordres de réparation', ar: 'أوامر التصليح' },
    leaksToProbe: { en: 'Turnaround time, parts margin, rework', fr: 'Délai atelier, marge pièces, retours', ar: 'مدة التصليح، هامش القطع، الإعادة' },
    atriumSupport: { en: 'Intake, inspections, repair orders', fr: 'Réception, contrôles, fiches réparation', ar: 'الاستلام، الفحص، أوامر التصليح' },
    stage1TrioDefault: ['auto_garage.C5', 'auto_garage.C2', 'auto_garage.C1'],
    sectorMultipliers: { OPS: 1.3, FIN: 1.3 },
    defaultTags: ['credit_sales', 'regulated'],
  },
  {
    id: 'real_estate',
    sortOrder: 11,
    name: { en: 'Real estate', fr: 'Immobilier & Agences', ar: 'العقار والوكالات' },
    moneyEngine: { en: 'Mandates and leads', fr: 'Mandats et demandes', ar: 'العقود والطلبات' },
    leaksToProbe: { en: 'Slow lead response, stale listings', fr: 'Réponse lente, annonces obsolètes', ar: 'بطء الرد، العقارات القديمة' },
    atriumSupport: { en: 'Listings, mandates, leases', fr: 'Biens, mandats, baux', ar: 'العقارات، الوساطة، الإيجارات' },
    stage1TrioDefault: ['real_estate.C1', 'real_estate.C4', 'real_estate.C3'],
    sectorMultipliers: { CUST: 1.3, MKT: 1.3 },
    defaultTags: ['credit_sales'],
  },
  {
    id: 'manufacturing_production',
    sortOrder: 12,
    name: { en: 'Manufacturing', fr: 'Usines & Ateliers', ar: 'التصنيع والورشات' },
    moneyEngine: { en: 'Production runs', fr: 'Séries de fabrication', ar: 'دفعات الإنتاج' },
    leaksToProbe: { en: 'Waste, rework, late orders, true cost', fr: 'Pertes, retouches, retards, coût réel', ar: 'الهدر، الإعادة، التأخير، التكلفة الحقيقية' },
    atriumSupport: { en: 'Bills of materials, work orders, QC', fr: 'Nomenclatures, ordres de fabrication, qualité', ar: 'مكونات المنتج، أوامر العمل، الجودة' },
    stage1TrioDefault: ['manufacturing_production.C5', 'manufacturing_production.C1', 'manufacturing_production.C2'],
    sectorMultipliers: { OPS: 1.4, FIN: 1.3 },
    defaultTags: ['credit_sales', 'delivery', 'regulated'],
  },
  {
    id: 'legal_accounting',
    sortOrder: 13,
    name: { en: 'Legal and accounting', fr: 'Droit & Comptabilité', ar: 'المحاماة والمحاسبة' },
    moneyEngine: { en: 'Billable time', fr: 'Temps facturable', ar: 'الوقت المفوتر' },
    leaksToProbe: { en: 'Missed deadlines, unbilled hours, collections', fr: 'Délais manqués, heures oubliées, impayés', ar: 'فوات المواعيد، ساعات غير مفوترة، التحصيل' },
    atriumSupport: { en: 'Dossiers, hearings, timesheets', fr: 'Dossiers, audiences, feuilles d’heures', ar: 'الملفات، الجلسات، سجل الساعات' },
    stage1TrioDefault: ['legal_accounting.C5', 'legal_accounting.C2', 'legal_accounting.C1'],
    sectorMultipliers: { OPS: 1.3, FIN: 1.3 },
    defaultTags: ['regulated'],
  },
  {
    id: 'logistics_delivery',
    sortOrder: 14,
    name: { en: 'Logistics', fr: 'Logistique & Livraison', ar: 'النقل والتوصيل' },
    moneyEngine: { en: 'Deliveries', fr: 'Livraisons', ar: 'التوصيلات' },
    leaksToProbe: { en: 'Failed drops, cash-on-delivery collection, cost per drop', fr: 'Échecs livraison, encaissement COD, coût/colis', ar: 'فشل التسليم، تحصيل الدفع عند الاستلام، التكلفة' },
    atriumSupport: { en: 'Tracking, run sheets, COD', fr: 'Suivi, tournées, paiements à la livraison', ar: 'التتبع، خطوط السير، الدفع عند الاستلام' },
    stage1TrioDefault: ['logistics_delivery.C1', 'logistics_delivery.C2', 'logistics_delivery.C3'],
    sectorMultipliers: { OPS: 1.3, FIN: 1.3 },
    defaultTags: ['delivery', 'cash_heavy', 'shift_staff'],
  },
  {
    id: 'construction_contractor',
    sortOrder: 15,
    name: { en: 'Construction', fr: 'BTP & Chantiers', ar: 'البناء والمقاولات' },
    moneyEngine: { en: 'Contracts', fr: 'Marchés & chantiers', ar: 'الصفقات والمشاريع' },
    leaksToProbe: { en: 'Cost overruns, delayed billing, guarantees', fr: 'Surcoûts, facturation tardive, garanties', ar: 'تجاوز التكاليف، تأخر الفوترة، الضمانات' },
    atriumSupport: { en: 'Site progress, quotes, handover', fr: 'Suivi chantier, devis, réception', ar: 'تقدم الأشغال، العروض، التسليم' },
    stage1TrioDefault: ['construction_contractor.C6', 'construction_contractor.C1', 'construction_contractor.C3'],
    sectorMultipliers: { FIN: 1.4, OPS: 1.3 },
    defaultTags: ['credit_sales', 'regulated', 'seasonal'],
  },
  {
    id: 'agriculture_farming',
    sortOrder: 16,
    name: { en: 'Agriculture', fr: 'Agriculture & Élevage', ar: 'الفلاحة وتربية المواشي' },
    moneyEngine: { en: 'Harvest, livestock', fr: 'Récoltes, élevage', ar: 'المحاصيل والمواشي' },
    leaksToProbe: { en: 'Input costs, yield per parcel, losses', fr: 'Coût intrants, rendement/parcelle, pertes', ar: 'تكاليف المدخلات، المردود، الخسائر' },
    atriumSupport: { en: 'Parcels, harvest, livestock tags', fr: 'Parcelles, récoltes, suivi cheptel', ar: 'الأراضي، الحصاد، ترقيم المواشي' },
    stage1TrioDefault: ['agriculture_farming.C5', 'agriculture_farming.C1', 'agriculture_farming.C2'],
    sectorMultipliers: { OPS: 1.3, FIN: 1.3 },
    defaultTags: ['seasonal', 'delivery', 'cash_heavy'],
  },
];

interface LocalizedActivityDef {
  variantGroupId?: string;
  name: Record<QuizLang, string>;
}

const VARIANT_ACTIVITIES_BY_CATEGORY: Record<string, LocalizedActivityDef[]> = {
  medical_clinic: [
    {
      variantGroupId: 'medical_clinic.pharmacy_lab',
      name: {
        en: 'Community Pharmacy & Dispensary',
        fr: 'Pharmacie & Officine',
        ar: 'صيدلية عامة',
      },
    },
    {
      variantGroupId: 'medical_clinic.pharmacy_lab',
      name: {
        en: 'Clinical Medical Analysis Lab',
        fr: 'Laboratoire d’analyses médicales',
        ar: 'مخبر تحاليل طبية',
      },
    },
  ],
  real_estate: [
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Rental Property Management',
        fr: 'Gestion locative',
        ar: 'تسيير الكراء والأملاك العقارية',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'HOA & Building Syndic',
        fr: 'Syndic & Gestion d’immeubles',
        ar: 'تسيير الإقامات والعمارات',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Student Housing & Coliving',
        fr: 'Résidences étudiantes & coliving',
        ar: 'إقامات طلبة وسكن مشترك',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Property Asset Management',
        fr: 'Gestion de patrimoine immobilier',
        ar: 'إدارة المحافظ العقارية',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Holiday & Vacation Rentals',
        fr: 'Locations saisonnières & vacances',
        ar: 'كراء موسمي وسياحي',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Serviced Office & Business Center',
        fr: 'Bureaux équipés & centre d’affaires',
        ar: 'مكاتب مجهزة ومركز أعمال',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Property Concierge & Key Holding',
        fr: 'Conciergerie immobilière',
        ar: 'خدمات استقبال ومفاتيح العقار',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Shopping Mall & Retail Leasing',
        fr: 'Location de locaux commerciaux & galeries',
        ar: 'تأجير المحلات والمراكز التجارية',
      },
    },
    {
      variantGroupId: 'real_estate.rental_management',
      name: {
        en: 'Industrial Warehouses & Logistics RE',
        fr: 'Entrepôts industriels & locaux logistiques',
        ar: 'كراء المخازن والفضاءات اللوجستية',
      },
    },
    {
      variantGroupId: 'real_estate.valuation',
      name: {
        en: 'Real Estate Valuation & Appraisal',
        fr: 'Expertise & évaluation immobilière',
        ar: 'الخبرة والتقييم العقاري',
      },
    },
  ],
  logistics_delivery: [
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Heavy Freight & Road Haulage',
        fr: 'Transport routier & fret lourd',
        ar: 'النقل البري والشحن الثقيل',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Moving, Relocation & Heavy Handling',
        fr: 'Déménagement & manutention lourde',
        ar: 'نقل الأثاث والرفع الثقيل',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Freight Forwarding & Customs Broker',
        fr: 'Transitaire & dédouanement',
        ar: 'العبور والجمركة والشحن',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Vehicle Recovery & Heavy Towing',
        fr: 'Dépannage & remorquage lourd',
        ar: 'سحب وإجلاء المركبات الثقيلة',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Port Drayage & Air Cargo Transfer',
        fr: 'Transfert portuaire & fret aérien',
        ar: 'النقل من الموانئ والمطارات',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'B2B Pallet & Linehaul Distribution',
        fr: 'Distribution palettes B2B & lignes inter-wilayas',
        ar: 'توزيع الباليت والخطوط بين الولايات',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Refrigerated & Cold Chain Logistics',
        fr: 'Transport frigorifique & chaîne du froid',
        ar: 'النقل المبرد وسلسلة التبريد',
      },
    },
    {
      variantGroupId: 'logistics_delivery.freight_heavy',
      name: {
        en: 'Cross-Docking & Distribution Hub',
        fr: 'Plateforme de répartition & transit colis',
        ar: 'محطة فرز وتوزيع الشحنات',
      },
    },
  ],
  agriculture_farming: [
    {
      variantGroupId: 'agriculture_farming.processing',
      name: {
        en: 'Olive Groves & Olive Oil Mill',
        fr: 'Oléiculture & huilerie d’olive',
        ar: 'بساتين الزيتون ومعصرة الزيت',
      },
    },
    {
      variantGroupId: 'agriculture_farming.processing',
      name: {
        en: 'Fruit & Vegetable Packing Station',
        fr: 'Station de conditionnement fruits & légumes',
        ar: 'محطة توضيب وتغليف الخضر والفواكه',
      },
    },
  ],
};

const STARTER_ACTIVITIES_BY_CATEGORY: Record<string, Array<Record<QuizLang, string>>> = {
  membership_session: [
    { en: 'Fitness Gym & Weight Room', fr: 'Salle de sport & musculation', ar: 'قاعة رياضة وكمال أجسام' },
    { en: 'CrossFit / Martial Arts Studio', fr: 'Studio CrossFit & arts martiaux', ar: 'نادي فنون قتالية ولياقة' },
    { en: 'Swimming & Sports Club', fr: 'Piscine & club sportif', ar: 'مسبح ونادٍ رياضي' },
  ],
  appointment_service: [
    { en: 'Barbershop & Grooming', fr: 'Salon de coiffure homme', ar: 'صالون حلاقة رجالية' },
    { en: 'Beauty Salon & Spa', fr: 'Institut de beauté & spa', ar: 'صالون تجميل وحمام استرخاء' },
    { en: 'Physiotherapy / Aesthetic Studio', fr: 'Kinésithérapie & soins esthétiques', ar: 'علاج طبيعي وعناية' },
  ],
  pos_inventory: [
    { en: 'Restaurant & Fast-Food', fr: 'Restaurant & restauration rapide', ar: 'مطعم أو أكل سريع' },
    { en: 'Supermarket & Grocery Retail', fr: 'Supérette & alimentation générale', ar: 'سوبرات ومحل مواد غذائية' },
    { en: 'Apparel, Electronics & Retail Shop', fr: 'Magasin prêt-à-porter, électronique & détail', ar: 'محل ملابس أو إلكترونيات وتجزئة' },
  ],
  project_milestone: [
    { en: 'Marketing & Creative Agency', fr: 'Agence marketing & communication', ar: 'وكالة تسويق وإبداع' },
    { en: 'Software & Web Studio', fr: 'Agence web & développement logiciel', ar: 'شركة برمجة وتطوير مواقع' },
    { en: 'Architecture & Engineering Design', fr: 'Bureau d’architecture & d’études', ar: 'مكتب هندسة معمارية ودراسات' },
  ],
  rental_booking: [
    { en: 'Event Hall & Wedding Venue', fr: 'Salle des fêtes & événements', ar: 'قاعة حفلات ومناسبات' },
    { en: 'Coworking Space', fr: 'Espace de coworking', ar: 'مساحة عمل مشتركة' },
    { en: 'Equipment & Vehicle Rental', fr: 'Location de véhicules & matériel', ar: 'كراء السيارات والعتاد' },
  ],
  education_cohort: [
    { en: 'Private K-12 School', fr: 'École privée', ar: 'مدرسة خاصة' },
    { en: 'Language & Coding Academy', fr: 'École de langues & informatique', ar: 'معهد لغات وإعلام آلي' },
    { en: 'Vocational Training Center', fr: 'Centre de formation professionnelle', ar: 'مركز تكوين مهني' },
  ],
  freelance_solo: [
    { en: 'Independent Consultant', fr: 'Consultant indépendant', ar: 'مستشار مستقل' },
    { en: 'Freelance Designer / Developer', fr: 'Designer ou développeur freelance', ar: 'مصمم أو مطور مستقل' },
    { en: 'Solo Coach / Practitioner', fr: 'Formateur ou praticien indépendant', ar: 'مدرب أو مختص مستقل' },
  ],
  trading_commercial: [
    { en: 'FMCG Wholesale Distribution', fr: 'Distribution gros produits courants', ar: 'توزيع المواد الاستهلاكية بالجملة' },
    { en: 'Import / Trade B2B', fr: 'Import & négoce inter-entreprises', ar: 'استيراد وتجارة بين الشركات' },
    { en: 'Auto Parts & Hardware Supply', fr: 'Pièces auto & quincaillerie', ar: 'بيع قطع الغيار والخردوات' },
  ],
  medical_clinic: [
    { en: 'General Medical Clinic', fr: 'Clinique médicale & polyclinique', ar: 'عيادة طبية عامة' },
    { en: 'Dental Clinic', fr: 'Cabinet dentaire', ar: 'عيادة طب الأسنان' },
    { en: 'Optics & Specialist Practice', fr: 'Optique & cabinet spécialisé', ar: 'بصريات وعيادة متخصصة' },
  ],
  auto_garage: [
    { en: 'Mechanical Auto Garage', fr: 'Garage mécanique auto', ar: 'ورشة ميكانيك السيارات' },
    { en: 'Body Shop & Painting', fr: 'Tôlerie & peinture auto', ar: 'ورشة هيكل وطلاء السيارات' },
    { en: 'Fleet Maintenance & Fast-Fit', fr: 'Entretien rapide & parcs véhicules', ar: 'صيانة سريعة وأساطيل السيارات' },
  ],
  real_estate: [
    { en: 'Real Estate Brokerage Agency', fr: 'Agence immobilière', ar: 'وكالة وساطة عقارية' },
    { en: 'Real Estate Developer', fr: 'Promotion immobilière', ar: 'ترقية عقارية' },
  ],
  manufacturing_production: [
    { en: 'Food & Packaging Plant', fr: 'Atelier agroalimentaire & emballage', ar: 'مصنع أغذية وتغليف' },
    { en: 'Wood, Aluminium & Metal Workshop', fr: 'Menuiserie bois, aluminium & métal', ar: 'ورشة نجارة خشب، ألمنيوم وحدادة' },
    { en: 'Light Manufacturing Factory', fr: 'Unité de fabrication industrielle', ar: 'وحدة تصنيع وإنتاج' },
  ],
  legal_accounting: [
    { en: 'Law & Notary Office', fr: 'Cabinet d’avocat & notariat', ar: 'مكتب محاماة وتوثيق' },
    { en: 'Accounting & Audit Firm', fr: 'Cabinet comptable & commissariat aux comptes', ar: 'مكتب محاسبة وتدقيق' },
    { en: 'Tax & Business Advisory', fr: 'Conseil fiscal & juridique', ar: 'استشارات جبائية وقانونية' },
  ],
  logistics_delivery: [
    { en: 'E-Commerce Last-Mile Courier', fr: 'Livraison e-commerce dernier kilomètre', ar: 'توصيل طلبات التجارة الإلكترونية' },
    { en: 'Express Parcel Delivery', fr: 'Messagerie & livraison express', ar: 'توصيل سريع للطرود' },
  ],
  construction_contractor: [
    { en: 'Building & Civil Works (BTP)', fr: 'Entreprise bâtiment & génie civil', ar: 'مقاولة بناء وأشغال عمومية' },
    { en: 'Fit-Out & Interior Contractor', fr: 'Aménagement & second œuvre', ar: 'تجهيز وتهيئة داخلية' },
    { en: 'MEP / Electrical & HVAC Contractor', fr: 'Électricité, plomberie & climatisation', ar: 'كهرباء، ترصيص وتكييف' },
  ],
  agriculture_farming: [
    { en: 'Greenhouse & Market Farming', fr: 'Cultures maraîchères & serres', ar: 'زراعة الخضر والبيوت البلاستيكية' },
    { en: 'Poultry & Dairy Livestock Farm', fr: 'Élevage avicole & laitier', ar: 'تربية الدواجن والأبقار الحلوب' },
  ],
};

export const QUIZ_ACTIVITIES: QuizActivitySpec[] = QUIZ_CATEGORIES.flatMap((cat) => {
  const list: QuizActivitySpec[] = [];
  const starters = STARTER_ACTIVITIES_BY_CATEGORY[cat.id] || [];
  starters.forEach((name, idx) => {
    list.push({
      id: `${cat.id}__starter_${idx + 1}`,
      categoryId: cat.id,
      variantGroupId: null,
      name,
      tags: [...cat.defaultTags],
      isPlaceholder: false,
    });
  });

  const variants = VARIANT_ACTIVITIES_BY_CATEGORY[cat.id] || [];
  variants.forEach((v, idx) => {
    list.push({
      id: `${cat.id}__variant_${idx + 1}`,
      categoryId: cat.id,
      variantGroupId: v.variantGroupId || null,
      name: v.name,
      tags: [...cat.defaultTags],
      isPlaceholder: false,
    });
  });

  // Pad remaining slots up to 15 per category as admin-replaceable activity slots
  for (let i = list.length + 1; i <= 15; i++) {
    list.push({
      id: `${cat.id}__slot_${i}`,
      categoryId: cat.id,
      variantGroupId: null,
      name: {
        en: `${cat.name.en} — Activity ${i} [confirm]`,
        fr: `${cat.name.fr} — Activité ${i} [à confirmer]`,
        ar: `${cat.name.ar} — نشاط ${i} [للتأكيد]`,
      },
      tags: [...cat.defaultTags],
      isPlaceholder: true,
    });
  }
  return list;
});

interface RawMasterQuestion {
  id: string;
  scope: 'universal' | 'category' | 'variant' | 'modifier';
  categoryId: string | null;
  variantGroupId: string | null;
  variantSlot: 'cust' | 'fin' | 'ops' | null;
  defaultStage: 1 | 2;
  dimensions: DimensionCode[];
  weight: number;
  type: 'practice' | 'result';
  effort: 'S' | 'M';
  triggerRule: string | null;
  textEn: string;
  options: [string, string, string, string];
  points: [0, 1, 2, 3];
  leakEn: string;
  fixEn: string;
  solo: {
    textEn: string;
    options: [string, string, string, string];
    leakEn: string;
    fixEn: string;
  } | null;
}

const OPTION_KEYS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

export const QUIZ_QUESTIONS: QuizQuestionRecord[] = (
  masterQuestionsRaw as RawMasterQuestion[]
).map((raw) => {
  const tr = ALL_TRANSLATION_PACKS[raw.id];
  const promptFr = tr?.prompt.fr || raw.textEn;
  const promptAr = tr?.prompt.ar || raw.textEn;
  const leakFr = tr?.leak.fr || raw.leakEn;
  const leakAr = tr?.leak.ar || raw.leakEn;
  const fixFr = tr?.fix.fr || raw.fixEn;
  const fixAr = tr?.fix.ar || raw.fixEn;

  const options: QuizQuestionOptionRecord[] = OPTION_KEYS.map((key, idx) => ({
    key,
    points: raw.points[idx],
    text: {
      en: raw.options[idx],
      fr: tr?.options[idx]?.fr || raw.options[idx],
      ar: tr?.options[idx]?.ar || raw.options[idx],
    },
    status: {
      en: 'approved',
      fr: 'approved',
      ar: 'needs_review',
    },
  }));

  const solo =
    raw.solo && tr?.solo
      ? {
          prompt: {
            en: raw.solo.textEn,
            fr: tr.solo.prompt.fr,
            ar: tr.solo.prompt.ar,
          },
          leak: {
            en: raw.solo.leakEn,
            fr: tr.solo.leak.fr,
            ar: tr.solo.leak.ar,
          },
          fix: {
            en: raw.solo.fixEn,
            fr: tr.solo.fix.fr,
            ar: tr.solo.fix.ar,
          },
          translationStatus: {
            en: 'approved' as const,
            fr: 'approved' as const,
            ar: 'needs_review' as const,
          },
          options: OPTION_KEYS.map((key, idx) => ({
            key,
            points: raw.points[idx],
            text: {
              en: raw.solo!.options[idx],
              fr: tr.solo!.options[idx].fr,
              ar: tr.solo!.options[idx].ar,
            },
            status: {
              en: 'approved' as const,
              fr: 'approved' as const,
              ar: 'needs_review' as const,
            },
          })),
        }
      : undefined;

  return {
    id: raw.id,
    scope: raw.scope,
    categoryId: raw.categoryId,
    variantGroupId: raw.variantGroupId,
    variantSlot: raw.variantSlot,
    defaultStage: raw.defaultStage,
    dimensions: raw.dimensions,
    weight: raw.weight,
    type: raw.type,
    effort: raw.effort,
    triggerRule: raw.triggerRule,
    prompt: { en: raw.textEn, fr: promptFr, ar: promptAr },
    leak: { en: raw.leakEn, fr: leakFr, ar: leakAr },
    fix: { en: raw.fixEn, fr: fixFr, ar: fixAr },
    translationStatus: {
      en: 'approved',
      fr: 'approved',
      ar: 'needs_review',
    },
    options,
    solo,
  };
});

export const QUIZ_UI_STRINGS = {
  en: {
    title: 'The Profit Leak Score',
    promise: 'Find where your business loses money in 2 minutes. Taps only, no typing.',
    start: 'Start my score',
    progress: '{n} of {total}',
    dontKnow: "I don't know",
    gate: 'Your result is ready. Where should we send it?',
    bands: { leaking: 'Leaking', patchy: 'Patchy', tight: 'Tight' },
  },
  fr: {
    title: 'Le Score Fuites de Profit',
    promise: 'Découvrez en 2 minutes où votre entreprise perd de l’argent. Des clics, pas de rédaction.',
    start: 'Commencer mon score',
    progress: '{n} sur {total}',
    dontKnow: 'Je ne sais pas',
    gate: 'Votre résultat est prêt. Où devons-nous l’envoyer ?',
    bands: { leaking: 'Fuites importantes', patchy: 'À consolider', tight: 'Maîtrisé' },
  },
  ar: {
    title: 'مؤشر تسرّب الأرباح',
    promise: 'اكتشف في دقيقتين أين تخسر شركتك المال. نقرات فقط، بلا كتابة.',
    start: 'ابدأ تقييمي',
    progress: '{n} من {total}',
    dontKnow: 'لا أعرف',
    gate: 'نتيجتك جاهزة. أين نرسلها؟',
    bands: { leaking: 'تسرب كبير', patchy: 'يحتاج تنظيماً', tight: 'منضبط' },
  },
} as const;

export const QUIZ_RESULT_COPY = {
  en: {
    headline: {
      leaking: 'You are likely losing money in at least {n} places. The good news: they can be fixed.',
      patchy: 'You have the basics. {bottleneck} is holding everything else back.',
      tight: 'You are ahead of most. Your next gain is {bottleneck}.',
    },
    bottleneck: 'Your #1 bottleneck: {dimension}. Fix this first and the rest gets easier.',
    leakLine: '{leak}: {quick_win} (about {effort_text}).',
    effortText: { S: 'under a day', M: 'a few days' },
    ctaPartial: 'Deepen my score (14 more taps)',
    partialNote: 'Partial result. Deepen to unlock the full radar, your bottleneck and your PDF.',
    ctaFinal: 'Book my diagnostic',
  },
  fr: {
    headline: {
      leaking: 'Vous perdez probablement de l’argent à au moins {n} endroits. La bonne nouvelle : cela se corrige.',
      patchy: 'Vous maîtrisez les bases. {bottleneck} freine tout le reste.',
      tight: 'Vous êtes en avance sur la plupart. Votre prochain gain : {bottleneck}.',
    },
    bottleneck: 'Votre blocage n°1 : {dimension}. Réglez-le d’abord, le reste devient plus simple.',
    leakLine: '{leak} : {quick_win} (environ {effort_text}).',
    effortText: { S: "moins d'une journée", M: 'quelques jours' },
    ctaPartial: 'Affiner mon score (14 clics de plus)',
    partialNote: 'Résultat partiel. Affinez pour débloquer le radar complet, votre blocage n°1 et votre PDF.',
    ctaFinal: 'Réserver mon diagnostic',
  },
  ar: {
    headline: {
      leaking: 'من المرجح أنك تخسر المال في {n} جوانب على الأقل. الخبر الجيد: يمكن إصلاحها.',
      patchy: 'لديك الأساسيات. {bottleneck} يعطّل باقي العمل.',
      tight: 'أنت متقدم على أغلب المنافسين. ربحك القادم في {bottleneck}.',
    },
    bottleneck: 'العائق رقم 1 لديك: {dimension}. أصلحه أولاً ليصبح الباقي أسهل.',
    leakLine: '{leak}: {quick_win} (حوالي {effort_text}).',
    effortText: { S: 'أقل من يوم', M: 'بضعة أيام' },
    ctaPartial: 'تعميق النتيجة (14 نقرة إضافية)',
    partialNote: 'نتيجة جزئية. أكمل المرحلة الثانية لعرض المخطط الكامل وملف PDF.',
    ctaFinal: 'احجز تشخيصي الميداني',
  },
} as const;

export const QUIZ_PROFILE_OPTIONS = {
  teamSizes: [
    { id: 'solo', raw: 'Just me', label: { en: 'Just me', fr: 'Juste moi', ar: 'أنا فقط' } },
    { id: 'team', raw: '2-5', label: { en: '2-5', fr: '2–5 personnes', ar: '2 إلى 5' } },
    { id: 'team6', raw: '6-15', label: { en: '6-15', fr: '6–15 personnes', ar: '6 إلى 15' } },
    { id: 'team6_plus', raw: '16+', mapsTo: 'team6' as const, label: { en: '16+', fr: '16 et plus', ar: '16 فأكثر' } },
  ],
  salesBands: [
    { id: 'Under 500,000 DA', label: { en: 'Under 500,000 DA', fr: 'Moins de 500 000 DA', ar: 'أقل من 500,000 دج' } },
    { id: '500,000-2M DA', label: { en: '500,000-2M DA', fr: '500 000 – 2M DA', ar: '500,000 – 2 مليون دج' } },
    { id: '2M-10M DA', label: { en: '2M-10M DA', fr: '2M – 10M DA', ar: '2 – 10 مليون دج' } },
    { id: '10M-50M DA', label: { en: '10M-50M DA', fr: '10M – 50M DA', ar: '10 – 50 مليون دج' } },
    { id: 'Over 50M DA', label: { en: 'Over 50M DA', fr: 'Plus de 50M DA', ar: 'أكثر من 50 مليون دج' } },
  ],
  branches: [
    { id: '1', label: { en: '1', fr: '1 site', ar: 'مقر واحد (1)' } },
    { id: '2-3', label: { en: '2-3', fr: '2–3 sites', ar: '2 إلى 3 فروع' } },
    { id: '4-10', label: { en: '4-10', fr: '4–10 sites', ar: '4 إلى 10 فروع' } },
    { id: 'More than 10', label: { en: 'More than 10', fr: 'Plus de 10', ar: 'أكثر من 10 فروع' } },
  ],
  mainPains: [
    { id: 'Not enough customers', label: { en: 'Not enough customers', fr: 'Pas assez de clients', ar: 'قلة الزبائن' } },
    { id: "Money doesn't add up", label: { en: "Money doesn't add up", fr: 'Les comptes ne tombent pas juste', ar: 'الأرقام والأرباح لا تتطابق' } },
    { id: 'Disorder in the team', label: { en: 'Disorder in the team', fr: 'Désordre dans l’équipe', ar: 'فوضى في الفريق' } },
    { id: 'Everything depends on me', label: { en: 'Everything depends on me', fr: 'Tout dépend de moi', ar: 'كل شيء يعتمد عليّ وحدي' } },
    { id: "Ads don't bring sales", label: { en: "Ads don't bring sales", fr: 'Les pubs n’amènent pas de ventes', ar: 'الإعلانات لا تجلب مبيعات' } },
    { id: 'Growing too fast', label: { en: 'Growing too fast', fr: 'Croissance trop rapide à suivre', ar: 'نمو سريع يصعب التحكم فيه' } },
  ],
} as const;

export const QUIZ_DEFAULT_SETTINGS = {
  leak_estimate_DA: {
    show_da_estimate: false,
    leak_rate_default: { low: 0.03, high: 0.1 },
  },
  offer_block: {
    en: {
      name: 'The 8-Day Profit Leak Report [confirm name]',
      price: '',
      bonuses: ['[bonus 1]', '[bonus 2]', '[bonus 3]'],
      credit: 'Fee credited if you start the restructure within [30] days [confirm]',
      guarantee: '[GUARANTEE TEXT, confirm]',
      capacity: '[X] diagnostics per month [show only if true]',
      showCapacity: false,
    },
    fr: {
      name: 'Le Rapport Fuites de Profit en 8 jours [à confirmer]',
      price: '',
      bonuses: ['[bonus 1]', '[bonus 2]', '[bonus 3]'],
      credit: 'Frais déduits si vous démarrez la restructuration sous [30] jours [à confirmer]',
      guarantee: '[TEXTE DE GARANTIE, à confirmer]',
      capacity: '[X] diagnostics par mois [afficher seulement si vrai]',
      showCapacity: false,
    },
    ar: {
      name: 'تقرير تسرّب الأرباح في 8 أيام [للتأكيد]',
      price: '',
      bonuses: ['[مكافأة 1]', '[مكافأة 2]', '[مكافأة 3]'],
      credit: 'تُخصم الرسوم إذا بدأت إعادة الهيكلة خلال [30] يوماً [للتأكيد]',
      guarantee: '[نص الضمان، للتأكيد]',
      capacity: '[X] تشخيصات شهرياً [يُعرض فقط إذا كان حقيقياً]',
      showCapacity: false,
    },
  },
};
