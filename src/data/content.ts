import {
  DropdownRouteKey,
  Language,
  LocalizedText,
  NavDropdownItem,
  PackageItem,
  PageRoute,
  PhaseItem,
  ProofCaseTemplateItem,
  TeamRolePlaceholderItem,
  VerticalItem,
} from '../types';
import { SITE_CONFIG } from './siteConfig';

export function t(text: LocalizedText, lang: Language): string {
  return text[lang] || text.fr;
}

export const SEO_META: Record<PageRoute, { title: LocalizedText; description: LocalizedText }> = {
  home: {
    title: {
      fr: 'Atrium — Pilotez votre entreprise avec des décisions, pas des tendances',
      ar: 'أتريوم — أدِر شركتك بقرارات واضحة، لا بالتقليد',
      en: 'Atrium — Run your business on decisions, not trends',
    },
    description: {
      fr: 'Restructuration et gestion de PME. Découvrez en 8 à 10 jours où votre entreprise perd de l’argent : diagnostic terrain, procédures écrites, ventes, formation et plateforme pour 16 secteurs.',
      ar: 'إعادة هيكلة وتسيير المؤسسات. تشخيص ميداني خلال 8 إلى 10 أيام، إجراءات مكتوبة، متابعة المبيعات، تكوين ومنصة لـ 16 قطاعاً.',
      en: 'SME restructuring and operations firm. On-site diagnostic in 8–10 days, written workflows, sales follow-up, training, and app for 16 sectors.',
    },
  },
  method: {
    title: {
      fr: 'Ce que nous faisons — Atrium',
      ar: 'ماذا نقدم — أتريوم',
      en: 'What We Do — Atrium',
    },
    description: {
      fr: 'Trente-deux problèmes concrets en quatre familles, diagnostic terrain en 8–10 jours, règles écrites et plateforme pour 16 secteurs.',
      ar: 'اثنان وثلاثون موقفاً عملياً في أربع عائلات، تشخيص ميداني خلال 8–10 أيام، قواعد مكتوبة ومنصة لـ 16 قطاعاً.',
      en: 'Thirty-two concrete problems across four families, 8–10 day on-site diagnostic, written rules, and platform for 16 sectors.',
    },
  },
  services: {
    title: {
      fr: 'Ce que nous faisons — Atrium',
      ar: 'ماذا نقدم — أتريوم',
      en: 'What We Do — Atrium',
    },
    description: {
      fr: 'Trente-deux problèmes concrets en quatre familles, diagnostic terrain en 8–10 jours et formules claires sans engagement.',
      ar: 'اثنان وثلاثون موقفاً عملياً في أربع عائلات، تشخيص ميداني خلال 8–10 أيام وباقات واضحة دون التزام طويل.',
      en: 'Thirty-two concrete problems across four families, 8–10 day on-site diagnostic, and clear-scope engagements with zero lock-in.',
    },
  },
  platform: {
    title: {
      fr: 'Plateforme Atrium pour 16 secteurs — Multi-agences & Multi-entreprises',
      ar: 'منصة أتريوم لـ 16 قطاعاً — إدارة الفروع وتعدد الشركات',
      en: 'Atrium Platform for 16 Sectors — Multi-Branch & Multi-Business',
    },
    description: {
      fr: 'Une plateforme configurée sur vos rôles, vos points de vente et vos chiffres clés, avec formation pratique sur chaque poste.',
      ar: 'منصة مهيأة على أدوار فريقك وفروعك وأرقامك اليومية، مع تدريب عملي مباشر لكل موظف.',
      en: 'A business platform configured around your roles, branches, and daily numbers, with hands-on workstation training.',
    },
  },
  proof: {
    title: {
      fr: 'Livrables, Scénarios & Validation — Atrium',
      ar: 'نماذج العمل والمخرجات المكتوبة — أتريوم',
      en: 'Deliverables, Scenarios & Proof — Atrium',
    },
    description: {
      fr: 'Exemple de rapport de diagnostic, points de validation écrits Phase 1 à 4 et scénarios types par secteur.',
      ar: 'نموذج تقرير التشخيص الميداني، نقاط المصادقة الخطية من المرحلة 1 إلى 4، وسيناريوهات عمل حسب القطاع.',
      en: 'Sample diagnostic report structure, Phase 1–4 written sign-off gates, and illustrative sector scenarios.',
    },
  },
  scorecard: {
    title: {
      fr: 'Scorecard gratuit en 8 piliers — Atrium',
      ar: 'بطاقة التقييم المجانية في 8 محاور — أتريوم',
      en: 'Free 8-Pillar Business Scorecard — Atrium',
    },
    description: {
      fr: 'Évaluez en 3 minutes votre organisation sur 8 piliers : score sur 100, graphique radar, 3 faiblesses et 2 actions rapides.',
      ar: 'قيّم تنظيم شركتك خلال 3 دقائق عبر 8 محاور: نتيجة من 100، مخطط بياني، 3 نقاط ضعف وخطوتان سريعتان.',
      en: 'Assess your organization across 8 pillars in 3 minutes: score out of 100, radar chart, 3 weak spots, and 2 quick wins.',
    },
  },
  contact: {
    title: {
      fr: 'Réserver un diagnostic (8–10 j) — Atrium',
      ar: 'احجز تشخيصاً ميدانياً (8–10 أيام) — أتريوم',
      en: 'Book an 8–10 Day Diagnostic — Atrium',
    },
    description: {
      fr: 'Demandez votre diagnostic sur site ou à distance. Rappel sous 24h ouvrées.',
      ar: 'اطلب تشخيصك الميداني أو عن بُعد. اتصال خلال 24 ساعة عمل.',
      en: 'Request your on-site or remote diagnostic. Callback within 24 business hours.',
    },
  },
  profile: {
    title: {
      fr: 'Profil — Atrium',
      ar: 'حسابي — أتريوم',
      en: 'Profile — Atrium',
    },
    description: {
      fr: 'Espace client et accès application Atrium.',
      ar: 'حساب العميل والوصول إلى تطبيق أتريوم.',
      en: 'Client profile and Atrium web app access.',
    },
  },
  auth: {
    title: {
      fr: 'Connexion & Inscription — Atrium',
      ar: 'تسجيل الدخول وإنشاء الحساب — أتريوم',
      en: 'Sign in & Registration — Atrium',
    },
    description: {
      fr: 'Créez votre compte Atrium ou connectez-vous pour accéder à vos diagnostics et demandes.',
      ar: 'أنشئ حسابك في أتريوم أو سجّل الدخول للوصول إلى تشخيصاتك وطلباتك.',
      en: 'Create your Atrium account or sign in to access your diagnostics and requests.',
    },
  },
  about: {
    title: {
      fr: 'Qui sommes-nous — Atrium',
      ar: 'من نحن — أتريوم',
      en: 'Who We Are — Atrium',
    },
    description: {
      fr: 'À nous de bâtir. À vous de garder. Découvrez l’équipe, nos principes et l’ensemble de nos savoir-faire.',
      ar: 'نبنيه بإتقان. وتحتفظ به لك. تعرّف على الفريق ومبادئنا وقدراتنا.',
      en: 'Ours to Build. Yours to Keep. Meet the builders, our principles, and full capabilities.',
    },
  },
  index: {
    title: {
      fr: 'L’Index Structure — Atrium',
      ar: 'فهرس الهيكلة — أتريوم',
      en: 'The Structure Index — Atrium',
    },
    description: {
      fr: 'L’Index Structure rassemble les systèmes, les règles et les équipes autonomes qui prouvent qu’on n’est pas obligé d’improviser.',
      ar: 'فهرس الهيكلة هو مرجعنا للأنظمة والقواعد والفرق المستقلة التي تثبت أن العمل لا يحتاج إلى ارتجال.',
      en: 'The Structure Index is our compendium of systems, rules, and self-running teams that prove you don’t have to wing it.',
    },
  },
};

export const NAV_COPY: {
  links: Array<{ route: PageRoute; label: LocalizedText }>;
  primaryCta: LocalizedText;
  scorecardCta: LocalizedText;
  overviewLabel: LocalizedText;
} = {
  links: [
    { route: 'method', label: { fr: 'Ce que nous faisons', ar: 'ماذا نقدم', en: 'What We Do' } },
    { route: 'about', label: { fr: 'Qui sommes-nous', ar: 'من نحن', en: 'Who We Are' } },
    { route: 'platform', label: { fr: 'Plateforme', ar: 'المنصة', en: 'Platform' } },
    { route: 'proof', label: { fr: 'Scénarios', ar: 'نماذج العمل', en: 'Scenarios' } },
    { route: 'scorecard', label: { fr: 'Scorecard', ar: 'التقييم', en: 'Scorecard' } },
    { route: 'index', label: { fr: 'Index', ar: 'الفهرس', en: 'Index' } },
    { route: 'profile', label: { fr: 'Profil', ar: 'حسابي', en: 'Profile' } },
  ],
  primaryCta: {
    fr: 'Réserver un diagnostic',
    ar: 'احجز تشخيصاً',
    en: 'Book a diagnostic',
  },
  scorecardCta: {
    fr: 'Évaluation gratuite',
    ar: 'تقييم مجاني',
    en: 'Free scorecard',
  },
  overviewLabel: {
    fr: 'Vue d’ensemble',
    ar: 'نظرة شاملة',
    en: 'Overview',
  },
};

export const NAV_DROPDOWNS: Record<
  DropdownRouteKey,
  { overviewLabel: LocalizedText; items: NavDropdownItem[] }
> = {
  method: {
    overviewLabel: {
      fr: 'Ce que nous faisons',
      ar: 'ماذا نقدم',
      en: 'What We Do',
    },
    items: [
      {
        id: 'wwd-verbs',
        route: 'method',
        sectionId: 'wwd-verbs',
        title: {
          fr: 'Quand on intervient',
          ar: 'متى نتدخل',
          en: 'When We Step In',
        },
        description: {
          fr: '32 situations concrètes de la vente jusqu’à l’équipe.',
          ar: '32 موقفاً عملياً من المبيعات حتى الفريق.',
          en: '32 practical situations from sales to team execution.',
        },
        image: '/src/assets/images/wwd_hero_session_v3_1798426903219.jpg',
      },
      {
        id: 'wwd-clarity',
        route: 'method',
        sectionId: 'wwd-deliver',
        title: {
          fr: 'Clarté',
          ar: 'الوضوح',
          en: 'Clarity',
        },
        description: {
          fr: 'Savoir enfin où chaque dinar entre et sort.',
          ar: 'اعرف أين يدخل كل دينار وأين يتسرب.',
          en: 'See where every dinar enters, stays, and leaks.',
        },
        image: '/src/assets/images/wwd_money_v3_1798426906048.jpg',
      },
      {
        id: 'wwd-control',
        route: 'method',
        sectionId: 'wwd-deliver',
        title: {
          fr: 'Contrôle',
          ar: 'التحكم',
          en: 'Control',
        },
        description: {
          fr: 'Un seul chiffre juste entre stock, caisse et agences.',
          ar: 'رقم واحد صحيح بين المخزون والصندوق والفروع.',
          en: 'One true number across stock, cash, and branches.',
        },
        image: '/src/assets/images/wwd_systems_growth_v3_1798426908271.jpg',
      },
      {
        id: 'wwd-autonomy',
        route: 'method',
        sectionId: 'wwd-deliver',
        title: {
          fr: 'Autonomie',
          ar: 'الاستقلالية',
          en: 'Autonomy',
        },
        description: {
          fr: 'Une équipe qui tourne sans vous appeler.',
          ar: 'فريق يعمل بانتظام دون انتظار مكالمتك.',
          en: 'A team that runs without calling you.',
        },
        image: '/src/assets/images/wwd_owner_people_v3_1798426906536.jpg',
      },
      {
        id: 'wwd-about',
        route: 'about',
        title: {
          fr: 'Qui sommes-nous',
          ar: 'من نحن',
          en: 'Who We Are',
        },
        description: {
          fr: 'À nous de bâtir. À vous de garder.',
          ar: 'نبنيه بإتقان. وتحتفظ به لك.',
          en: 'Ours to Build. Yours to Keep.',
        },
        image: '/src/assets/images/about_hero_manifesto_1798533157292.jpg',
      },
    ],
  },
  platform: {
    overviewLabel: {
      fr: 'Plateforme & outils',
      ar: 'المنصة والأدوات',
      en: 'Platform & tools',
    },
    items: [
      {
        id: 'platform-app',
        route: 'platform',
        title: {
          fr: 'Application de gestion Atrium',
          ar: 'تطبيق أتريوم للتسيير',
          en: 'Atrium Management App',
        },
        description: {
          fr: 'Arrêtez de tout porter seul. Pilotez vos ventes, votre caisse, vos équipes et vos 58 wilayas depuis un seul écran.',
          ar: 'توقّف عن حمل الشركة وحدك. اضبط مبيعاتك، صندوقك، فريقك و58 ولاية من شاشة واحدة.',
          en: 'Stop carrying the business alone. Run sales, cash, teams, and all 58 wilayas from one clear screen.',
        },
        image: SITE_CONFIG.thumbs.platformOwner,
      },
      {
        id: 'platform-diagnostic-tool',
        route: 'scorecard',
        title: {
          fr: 'Outil de diagnostic',
          ar: 'أداة التشخيص',
          en: 'Diagnostic tool',
        },
        description: {
          fr: 'Repérez en 2 minutes où votre entreprise perd du temps, des ventes et de la marge.',
          ar: 'اكتشف خلال دقيقتين أين تضيع شركتك الوقت والمبيعات والربحية.',
          en: 'Spot in 2 minutes where your business is losing time, sales, and margin.',
        },
        image: SITE_CONFIG.thumbs.siteAnalysis,
      },
    ],
  },
};

export const FINAL_CTA_COPY = {
  title: {
    fr: 'Faites le point gratuitement ou réservez votre diagnostic sur site (8–10 jours).',
    ar: 'ابدأ بالتقييم المجاني أو احجز التشخيص الميداني (8–10 أيام).',
    en: 'Take the free scorecard or book your 8–10 day on-site diagnostic.',
  },
  titleHighlight: {
    fr: 'réservez votre diagnostic sur site (8–10 jours).',
    ar: 'احجز التشخيص الميداني (8–10 أيام).',
    en: 'book your 8–10 day on-site diagnostic.',
  },
  subtitle: {
    fr: 'Évaluez votre organisation en 2 minutes gratuitement, ou démarrez par 8–10 jours d’audit écrit sur place avec zéro engagement pour la suite.',
    ar: 'قيّم جاهزية شركتك مجاناً خلال دقيقتين، أو ابدأ بتشخيص ميداني لمدة 8–10 أيام بتقرير مكتوب دون أي التزام مسبق للمراحل التالية.',
    en: 'Score your business in 2 minutes for free, or start with an 8–10 day on-site written audit with zero lock-in.',
  },
  microcopy: {
    fr: 'Rappel sous 24h ouvrées · Livrable écrit en 8–10 jours · Aucun engagement Phase 2',
    ar: 'اتصال خلال 24 ساعة عمل · تقرير مكتوب خلال 8–10 أيام · دون التزام مسبق بالمرحلة الثانية',
    en: '24h callback · Written report in 8–10 days · Zero Phase 2 lock-in',
  },
};

export const HERO_ROTATING_LINES = {
  prefix: {
    fr: 'en',
    ar: 'يعمل كـ',
    en: 'as',
  },
  phrases: {
    fr: [
      'Service complet',
      'Manuel d’équipe',
      'Suivi des ventes',
      'Suivi du stock',
      'Outil quotidien',
      'Pilotage d’agences',
      'Formation terrain',
      'Partenaire terrain',
    ],
    ar: [
      'فريق هيكلة متكامل',
      'دليل عمل مكتوب',
      'نظام متابعة المبيعات',
      'أداة لتسيير المخزون',
      'تطبيق تسيير يومي',
      'منصة لإدارة الفروع',
      'برنامج تدريب ميداني',
      'شريك تنفيذ ميداني',
    ],
    en: [
      'a Service',
      'a Team Playbook',
      'a Sales Tracker',
      'a Stock System',
      'a Daily App',
      'a Branch Hub',
      'a Training Team',
      'a Growth Partner',
    ],
  },
};

export const MARQUEE_ITEMS: LocalizedText[] = [
  { fr: 'Diagnostic sur site 8–10 jours', ar: 'تشخيص ميداني 8–10 أيام', en: '8–10 Day On-Site Audit' },
  { fr: 'Rôles & procédures écrits', ar: 'أدوار وإجراءات مكتوبة', en: 'Written Roles & Rules' },
  { fr: 'Rappel client en 15 min', ar: 'الرد على الزبون خلال 15 دقيقة', en: '15-Minute Callback Rule' },
  { fr: 'Plateforme incluse · 16 secteurs', ar: 'منصة مدمجة · 16 قطاعاً', en: 'Included App · 16 Sectors' },
  { fr: 'Formation poste par poste', ar: 'تدريب عملي لكل موظف', en: 'Hands-On Seat Training' },
  { fr: 'Multi-agences & Multi-entreprises', ar: 'إدارة الفروع وتعدد الشركات', en: 'Multi-Branch & Multi-Business' },
];

export const PHASES_DATA: PhaseItem[] = [
  {
    id: 'phase-01',
    number: '01',
    shortTitle: {
      fr: 'Diagnostic terrain',
      ar: 'التشخيص الميداني',
      en: 'On-Site Audit',
    },
    shortSummary: {
      fr: '8 à 10 jours sur place pour voir où part votre marge, avant toute promesse.',
      ar: '8–10 أيام في الميدان لنرى أين تضيع أرباحك فعلياً قبل أي وعد.',
      en: '8–10 days on site to pinpoint real leaks before any promise.',
    },
    title: {
      fr: 'Immersion terrain & Diagnostic écrit',
      ar: 'المعاينة الميدانية والتشخيص المكتوب',
      en: 'On-Site Immersion & Written Diagnostic',
    },
    questionAnswered: {
      fr: 'Où perdez-vous vraiment des ventes, du temps et de la marge chaque semaine ?',
      ar: 'أين تخسر المبيعات والوقت والربحية فعلياً كل أسبوع؟',
      en: 'Where are you actually losing sales, time, and margin every week?',
    },
    summary: {
      fr: 'On ne devine rien depuis un bureau. Nous venons dans vos locaux, ateliers ou points de vente pour observer le vrai quotidien : messages WhatsApp sans réponse, devis oubliés, écarts de stock et trous de caisse.',
      ar: 'لا نخمّن من خلف شاشة. نأتي مباشرة إلى مقرك أو ورشتك أو نقاط بيعك لنرى الواقع الحقيقي: رسائل واتساب دون رد، عروض أسعار منسية، فروقات مخزون وارتباك في الصندوق.',
      en: 'We never guess from a distance. We walk your offices, workshops, and counters to watch real daily flow: unanswered WhatsApp messages, forgotten quotes, stock gaps, and register leaks.',
    },
    activities: [
      {
        fr: 'Entretiens concrets à chaque poste pour écouter ce qui bloque vraiment votre équipe.',
        ar: 'جلسات مباشرة في مناصب العمل لفهم ما يعطّل فريقك يومياً.',
        en: 'Focused workstation conversations uncovering what truly slows your team down.',
      },
      {
        fr: 'Contrôle réel de vos appels, WhatsApp, DMs publicitaires et devis restés ouverts.',
        ar: 'فحص فعلي للمكالمات ورسائل واتساب والإعلانات وعروض الأسعار المفتوحة.',
        en: 'Line-by-line review of calls, WhatsApp chats, ad inquiries, and open quotes.',
      },
      {
        fr: 'Recoupement honnête entre ventes encaissées, stock physique et trésorerie disponible.',
        ar: 'مطابقة دقيقة بين المبيعات المحصّلة والمخزون الفعلي والخزينة المتوفرة.',
        en: 'Honest reconciliation between collected revenue, physical stock, and cash.',
      },
    ],
    deliverableLabel: {
      fr: 'Ce que vous gardez en main',
      ar: 'ما يبقى في يدك',
      en: 'What you keep',
    },
    deliverable: {
      fr: 'Un dossier écrit clair classant vos pertes par impact financier, avec les actions prioritaires à 30 et 90 jours.',
      ar: 'ملف مكتوب وواضح يرتّب نقاط الخسارة حسب الأولوية المالية مع خطوات عملية لـ 30 و90 يوماً.',
      en: 'A plain-language written dossier ranking financial leaks by impact, with 30- and 90-day priorities.',
    },
    signOffLabel: {
      fr: 'Votre droit de décision',
      ar: 'قرارك الحرّ',
      en: 'Your decision gate',
    },
    signOff: {
      fr: 'Nous vous présentons le rapport en face-à-face. Vous pouvez continuer avec nous ou garder le rapport et agir seul.',
      ar: 'نعرض عليك التقرير وجهاً لوجه. تختار بحرية المواصلة معنا أو الاحتفاظ بالتقرير والتنفيذ وحدك.',
      en: 'We walk you through the findings in person. Continue with us, or keep the report and move on your own.',
    },
  },
  {
    id: 'phase-02',
    number: '02',
    shortTitle: {
      fr: 'Plan sur mesure',
      ar: 'خطة واضحة',
      en: 'Plan Design',
    },
    shortSummary: {
      fr: '2 à 3 scénarios clairs avec priorités, calendrier par semaine et périmètre ferme.',
      ar: 'خياران أو ثلاثة واضحة بالأولويات والجدول الأسبوعي والنطاق المحدد.',
      en: '2–3 clear scenarios with priorities, weekly dates, and fixed scope.',
    },
    title: {
      fr: 'Conception de votre plan (2 à 3 options)',
      ar: 'تصميم الخطة (خياران إلى ثلاثة خيارات)',
      en: 'Tailored Plan Design (2 to 3 Options)',
    },
    questionAnswered: {
      fr: 'Quel rythme et quelles priorités apportent le plus de soulagement sans freiner votre activité ?',
      ar: 'أي إيقاع وأي أولويات تريحك أسرع دون تعطيل عملك اليومي؟',
      en: 'Which pace and sequence relieve pressure fastest without disrupting sales?',
    },
    summary: {
      fr: 'Pas de formule imposée ni de surprise en cours de route. Nous vous soumettons 2 à 3 options lisibles : ce qui change, qui fait quoi, à quelle date et quel résultat est suivi.',
      ar: 'لا خطط مفروضة ولا مفاجآت في الطريق. نضع أمامك خيارين أو ثلاثة خيارات واضحة: ما الذي سيتغير، من يفعل ماذا، ومتى نتحقق من النتيجة.',
      en: 'No forced blueprint and no surprises mid-project. You compare 2–3 readable options showing what changes, who owns what, and which numbers we track.',
    },
    activities: [
      {
        fr: 'Clarification des rôles, des responsabilités et des remplaçants pour que tout ne repose plus sur vous.',
        ar: 'تحديد الأدوار والمسؤوليات والبدائل حتى لا يتوقف العمل عند غيابك.',
        en: 'Clear roles, ownership, and backups so daily operations stop bottlenecking on you.',
      },
      {
        fr: 'Sélection des écrans Atrium adaptés à votre métier parmi nos 16 secteurs prêts.',
        ar: 'اختيار شاشات تطبيق أتريوم المطابقة لنشاطك من بين 16 قطاعاً جاهزاً.',
        en: 'Mapping the exact Atrium setup for your trade across our 16 ready sectors.',
      },
      {
        fr: 'Fixation des règles commerciales : réponse rapide, rappel sous 15 minutes et relance devis.',
        ar: 'ضبط قواعد المبيعات: رد سريع، اتصال خلال 15 دقيقة ومتابعة كل عرض سعر.',
        en: 'Locking sales discipline: fast replies, 15-minute callbacks, and quote follow-ups.',
      },
    ],
    deliverableLabel: {
      fr: 'Ce que vous gardez en main',
      ar: 'ما يبقى في يدك',
      en: 'What you keep',
    },
    deliverable: {
      fr: 'Un tableau comparatif de 2 à 3 options claires avec jalons semaine par semaine et périmètre exact.',
      ar: 'مقارنة مكتوبة بين خيارين أو ثلاثة مع جدول زمني أسبوعي ونطاق عمل دقيق.',
      en: 'A side-by-side sheet of 2–3 options with week-by-week milestones and exact scope.',
    },
    signOffLabel: {
      fr: 'Votre droit de décision',
      ar: 'قرارك الحرّ',
      en: 'Your decision gate',
    },
    signOff: {
      fr: 'Rien ne démarre avant votre signature claire sur l’option choisie et son calendrier.',
      ar: 'لا يبدأ أي تنفيذ قبل مصادقتك الكتابية على الخيار والجدول المناسبين لك.',
      en: 'Nothing starts until you sign off on the exact option and rollout schedule.',
    },
  },
  {
    id: 'phase-03',
    number: '03',
    shortTitle: {
      fr: 'Installation terrain',
      ar: 'التنفيذ والتدريب',
      en: 'Rollout',
    },
    shortSummary: {
      fr: 'Règles écrites, outil configuré, campagnes alignées et équipe formée à chaque poste.',
      ar: 'قواعد مكتوبة، تهيئة المنصة، ضبط الإعلانات وتدريب كل موظف في مكانه.',
      en: 'Written rules, live app, aligned ads, and hands-on training at every desk.',
    },
    title: {
      fr: 'Mise en place hebdomadaire & Formation sur poste',
      ar: 'التنفيذ الأسبوعي والتدريب الميداني لكل موظف',
      en: 'Weekly Rollout & On-Site Team Training',
    },
    questionAnswered: {
      fr: 'Comment être sûr que vos équipes appliquent vraiment le nouveau système quand vous n’êtes pas là ?',
      ar: 'كيف تضمن أن فريقك يطبّق النظام الجديد فعلياً حتى عند غيابك؟',
      en: 'How do you make sure every employee actually sticks to the new system?',
    },
    summary: {
      fr: 'Un conseil sur papier ne change jamais une entreprise. Pendant 8 à 14 semaines, nous installons les procédures, configurons l’application (y compris multi-agences), relions les publicités aux ventes et formons chaque personne sur ses vrais dossiers.',
      ar: 'النصائح على الورق لا تغيّر واقع شركة. على مدار 8 إلى 14 أسبوعاً، نركّب الإجراءات، نضبط التطبيق (بما في ذلك عدة فروع)، نربط الإعلانات بالمبيعات وندرّب كل موظف على ملفاته الحقيقية.',
      en: 'Advice in a slide deck never changed a shop floor. Over 8–14 weeks, we install written rules, configure the app (including multi-branch), align ads to real sales, and coach every person on live files.',
    },
    activities: [
      {
        fr: 'Déploiement bilingue (FR / AR) de l’application Atrium avec vos articles, tarifs, clients et rôles.',
        ar: 'تشغيل تطبيق أتريوم باللغتين (عربية/فرنسية) مع منتجاتك وأسعارك وزبائنك وصلاحيات فريقك.',
        en: 'Full FR/AR rollout of the Atrium app loaded with your catalog, prices, clients, and roles.',
      },
      {
        fr: 'Entraînement pratique sur chaque poste : prise d’appel, devis, préparation, livraison et clôture caisse.',
        ar: 'تدريب عملي مباشر لكل موظف: الرد، الفوترة، التحضير، التوصيل وإغلاق الصندوق.',
        en: 'Live workstation drills covering calls, quotes, dispatch, delivery, and cash close.',
      },
      {
        fr: 'Revue hebdomadaire avec vous sur des chiffres concrets : délais de rappel, devis clos, stock et marge.',
        ar: 'مراجعة أسبوعية معك بأرقام حقيقية: سرعة الرد، العروض المغلقة، المخزون والربحية.',
        en: 'Weekly check-in with you on real numbers: callback speed, won quotes, stock, and margin.',
      },
    ],
    scopeNote: {
      fr: 'Protection totale du périmètre : toute demande ajoutée en cours de mission est chiffrée et validée séparément avant d’être exécutée.',
      ar: 'حماية كاملة للنطاق: أي طلب إضافي خارج الخطة الموقّعة يُتفق عليه ويُصادق عليه مسبقاً قبل أي عمل.',
      en: 'Full scope protection: any extra request added mid-rollout is quoted and approved upfront before work starts.',
    },
    deliverableLabel: {
      fr: 'Ce que vous gardez en main',
      ar: 'ما يبقى في يدك',
      en: 'What you keep',
    },
    deliverable: {
      fr: 'Un système actif au quotidien, une équipe formée sur ses vrais outils et des comptes rendus hebdomadaires nets.',
      ar: 'نظام يعمل يومياً، فريق مهيّأ على أدواته الفعلية وتقارير أسبوعية واضحة.',
      en: 'A live daily system, staff trained at their own desks, and crisp weekly rollout logs.',
    },
    signOffLabel: {
      fr: 'Votre droit de décision',
      ar: 'قرارك الحرّ',
      en: 'Your decision gate',
    },
    signOff: {
      fr: 'Validation chaque semaine des acquis réels sur le terrain avant de passer à l’étape suivante.',
      ar: 'التأكد أسبوعياً من تطبيق كل مرحلة فعلياً قبل الانتقال للمرحلة التالية.',
      en: 'Weekly adoption check confirming each milestone works on the floor before advancing.',
    },
  },
  {
    id: 'phase-04',
    number: '04',
    shortTitle: {
      fr: 'Autonomie & Manuel',
      ar: 'الاستقلالية والدليل',
      en: 'Handover',
    },
    shortSummary: {
      fr: 'Bilan avant/après chiffré et remise complète du manuel pour ne dépendre de personne.',
      ar: 'مقارنة فعلية قبل/بعد وتسليم دليل التشغيل الكامل لتكون مستقلاً تماماً.',
      en: 'Before/after review and full operating manual so you stay independent.',
    },
    title: {
      fr: 'Bilan mesuré & Remise de votre manuel',
      ar: 'المراجعة المقاسة وتسليم دليل التشغيل الكامل',
      en: 'Measured Review & Operating Manual Handover',
    },
    questionAnswered: {
      fr: 'Votre entreprise avance-t-elle enfin avec des règles stables, sans que tout passe par vous ?',
      ar: 'هل تسير شركتك أخيراً بنظام مستقر دون أن يمرّ كل تفصيل بك؟',
      en: 'Does your business finally run on steady rules without every detail routing through you?',
    },
    summary: {
      fr: 'Nous mesurons ensemble le chemin parcouru sur vos indicateurs clés et vous remettons la totalité des accès, procédures et fiches de poste. Vous êtes maître de la suite.',
      ar: 'نقيس معك الفرق الفعلي بين قبل وبعد، ونسلمك كامل الصلاحيات والإجراءات وبطاقات المهام. القرار لما بعد ذلك بيدك وحدك.',
      en: 'We measure real before/after progress together and hand over complete admin ownership, written workflows, and role cards. What happens next is 100% your call.',
    },
    activities: [
      {
        fr: 'Comparatif final clair : temps de réponse, taux de transformation, exactitude du stock et marge nette.',
        ar: 'مقارنة ختامية واضحة: سرعة الرد، نسبة إغلاق المبيعات، دقة المخزون والربح الصافي.',
        en: 'Clear before/after readout: response speed, conversion rate, stock accuracy, and net margin.',
      },
      {
        fr: 'Remise du classeur complet : procédures, fiches de poste et accès administrateur 100 % à votre nom.',
        ar: 'تسليم الملف الكامل: الإجراءات، بطاقات المهام وكامل صلاحيات الإدارة باسمك 100%.',
        en: 'Complete handover of procedures, role cards, and 100% admin ownership in your name.',
      },
      {
        fr: 'Choix libre pour la suite : autonomie totale ou suivi mensuel léger selon vos objectifs de croissance.',
        ar: 'حرية تامة بعدها: استقلالية كاملة أو متابعة شهرية خفيفة حسب وتيرة نموّك.',
        en: 'Your choice going forward: run independently or keep light monthly oversight.',
      },
    ],
    deliverableLabel: {
      fr: 'Ce que vous gardez en main',
      ar: 'ما يبقى في يدك',
      en: 'What you keep',
    },
    deliverable: {
      fr: 'Le manuel complet de votre entreprise (prêt pour chaque futur recrutement) + le bilan comparatif avant/après.',
      ar: 'دليل التشغيل الكامل لشركتك (جاهز لتدريب أي موظف جديد) مع تقرير المقارنة النهائية.',
      en: 'Your complete company operating manual (ready for every future hire) plus the before/after report.',
    },
    signOffLabel: {
      fr: 'Votre droit de décision',
      ar: 'قرارك الحرّ',
      en: 'Your decision gate',
    },
    signOff: {
      fr: 'Clôture nette signée — zéro reconduction forcée, zéro dépendance imposée.',
      ar: 'إغلاق رسمي واضح — دون أي تجديد إجباري أو تبعية مفروضة.',
      en: 'Clean signed close-out — zero forced renewal, zero vendor lock-in.',
    },
  },
];

export const PACKAGES_DATA: PackageItem[] = [
  {
    id: 'diagnostic',
    name: {
      fr: 'Diagnostic sur site',
      ar: 'التشخيص الميداني',
      en: 'On-Site Diagnostic',
    },
    price: {
      fr: '',
      ar: '',
      en: '',
    },
    timeline: {
      fr: '8 à 10 jours ouvrés',
      ar: '8 إلى 10 أيام عمل',
      en: '8–10 working days',
    },
    featured: true,
    whoItIsFor: {
      fr: 'Dirigeants qui sentent que leur chiffre d’affaires devrait laisser plus de marge — et veulent savoir exactement où l’argent s’échappe avant d’engager des travaux.',
      ar: 'أصحاب الشركات الذين يشعرون أن رقم الأعمال لا يعكس الربح الحقيقي — ويريدون معرفة أين يتسرّب المال بدقة قبل أي استثمار.',
      en: 'Owners who feel their revenue should leave healthier profit — and want exact written proof of every leak before committing to change.',
    },
    included: [
      {
        fr: 'Immersion directe sur site (bureaux, ateliers, points de vente) pendant 8 à 10 jours ouvrés.',
        ar: 'معاينة ميدانية مباشرة داخل المقر والفروع والورشات لمدة 8–10 أيام عمل.',
        en: 'Direct on-site observation across offices, workshops, and branches for 8–10 working days.',
      },
      {
        fr: 'Audit réel des ventes, appels WhatsApp, devis non clos, stock, caisse et publicités.',
        ar: 'تدقيق فعلي للمبيعات، رسائل واتساب، العروض المفتوحة، المخزون، الصندوق والإعلانات.',
        en: 'Real audit of sales, WhatsApp chats, open quotes, stock, cash handling, and ads.',
      },
      {
        fr: 'Rapport écrit classant vos pertes par priorité financière + 2 à 3 plans d’action concrets.',
        ar: 'تقرير مكتوب يرتب نقاط الخسارة حسب الأولوية المالية مع خيارين أو ثلاثة للتنفيذ.',
        en: 'Written report ranking leaks by financial impact plus 2–3 actionable options.',
      },
    ],
    notIncluded: [
      {
        fr: 'Mise en place de la restructuration complète ni gestion mensuelle des campagnes publicitaires.',
        ar: 'لا يشمل التنفيذ الفعلي لإعادة الهيكلة أو الإدارة الشهرية للحملات الإعلانية.',
        en: 'Full restructuring rollout or ongoing monthly ad campaign management.',
      },
    ],
    whyNote: {
      title: {
        fr: 'Pourquoi tout commence ici',
        ar: 'لماذا نبدأ دائماً بالتشخيص',
        en: 'Why every smart rollout starts here',
      },
      body: {
        fr: 'Vous ne devez jamais signer à l’aveugle. Ce diagnostic reste 100 % votre propriété, sans obligation de poursuivre.',
        ar: 'لا ينبغي أبداً أن تلتزم في الظلام. هذا التقرير ملكك الكامل 100% دون أي إلزام بالمرحلة التالية.',
        en: 'Never buy a restructuring plan blindly. You keep 100% of this report with zero obligation to continue.',
      },
    },
    nextStep: {
      fr: 'Entièrement déduit si vous lancez la Restructuration Complète sous 30 jours.',
      ar: 'يُخصم بالكامل إذا انطلقتم في إعادة الهيكلة الشاملة خلال 30 يوماً.',
      en: '100% credited if you move to Full Restructure within 30 days.',
    },
    ctaLabel: {
      fr: 'Réserver mon diagnostic',
      ar: 'احجز تشخيصي الميداني',
      en: 'Book my diagnostic',
    },
  },
  {
    id: 'social-starter',
    name: {
      fr: 'Social Starter + Mini-audit',
      ar: 'باقة الانطلاقة + تدقيق مبيعات',
      en: 'Social Starter + Mini-Audit',
    },
    price: {
      fr: '',
      ar: '',
      en: '',
    },
    timeline: {
      fr: 'Lancement sous 8 à 10 jours',
      ar: 'انطلاق خلال 8–10 أيام',
      en: 'Live in 8–10 days',
    },
    whoItIsFor: {
      fr: 'Entreprises qui paient déjà des pubs mais perdent trop de prospects entre le message reçu et la vente encaissée.',
      ar: 'الشركات التي تنفق على الإعلانات لكنها تخسر الكثير من الزبائن بين الرسالة والتحصيل الفعلي.',
      en: 'Businesses already spending on ads but losing too many buyers between first message and paid order.',
    },
    included: [
      {
        fr: 'Mini-audit vente dès la semaine 1 sur vos réponses WhatsApp, commentaires, DMs et appels.',
        ar: 'تدقيق سريع في الأسبوع الأول لطريقة الرد على رسائل واتساب والتعليقات والمكالمات.',
        en: 'Week-1 sales mini-audit covering WhatsApp, comments, DMs, and inbound calls.',
      },
      {
        fr: 'Scripts de réponse clairs et règle de rappel client sous 15 minutes.',
        ar: 'نماذج رد جاهزة للفريق مع تثبيت قاعدة الاتصال خلال 15 دقيقة.',
        en: 'Ready response scripts and a 15-minute callback standard.',
      },
      {
        fr: 'Contenus et campagnes publicitaires pilotés vers le chiffre d’affaires réel, pas les likes.',
        ar: 'محتوى وحملات إعلانية موجّهة نحو المبيعات المحصّلة لا نحو الإعجابات.',
        en: 'Content and paid ads steered toward closed revenue, not vanity likes.',
      },
    ],
    notIncluded: [
      {
        fr: 'Budget média (réglé directement aux plateformes) ni refonte interne hors équipe commerciale.',
        ar: 'ميزانية الإعلانات المدفوعة للمنصات ولا إعادة هيكلة الأقسام الداخلية خارج المبيعات.',
        en: 'Ad media spend (paid directly to platforms) and non-sales internal restructuring.',
      },
    ],
    nextStep: {
      fr: 'Liberté totale : reconduction mensuelle selon les ventes mesurées.',
      ar: 'دون تقييد طويل: تجديد شهري بناءً على النتائج الفعلية.',
      en: 'No long lock-in: month-to-month based on measured sales.',
    },
    ctaLabel: {
      fr: 'Lancer Social Starter',
      ar: 'ابدأ باقة الانطلاقة',
      en: 'Start Social Starter',
    },
  },
  {
    id: 'restructure',
    name: {
      fr: 'Restructuration Complète',
      ar: 'إعادة الهيكلة الشاملة',
      en: 'Full Restructure',
    },
    price: {
      fr: '',
      ar: '',
      en: '',
    },
    timeline: {
      fr: '8 à 14 semaines · Phases 1 à 4',
      ar: '8–14 أسبوعاً · المراحل 1 إلى 4',
      en: '8–14 weeks · Phases 1–4',
    },
    whoItIsFor: {
      fr: 'PME en croissance ou multi-agences prêtes à sortir de la dépendance au dirigeant grâce à un système écrit et une équipe autonome.',
      ar: 'المؤسسات النامية أو متعددة الفروع المستعدة لتجاوز الاعتماد اليومي على المالك بنظام مكتوب وفريق مستقل.',
      en: 'Growing or multi-branch SMEs ready to stop depending on the owner for every decision through written systems and a trained team.',
    },
    included: [
      {
        fr: 'Rédaction complète des rôles, procédures internes et manuels clairs pour chaque service.',
        ar: 'كتابة الأدوار الوظيفية والإجراءات الداخلية وأدلة العمل لكل قسم.',
        en: 'Complete written role cards, internal workflows, and clear departmental manuals.',
      },
      {
        fr: 'Déploiement de l’application Atrium adaptée à votre secteur (mono ou multi-agences).',
        ar: 'تهيئة وتشغيل تطبيق أتريوم المخصص لنشاطك (فرع واحد أو عدة فروع).',
        en: 'Full Atrium app rollout tailored to your sector (single or multi-branch).',
      },
      {
        fr: 'Alignement ventes/publicités et formation pratique sur poste jusqu’à l’autonomie.',
        ar: 'ربط المبيعات بالإعلانات وتدريب عملي لكل موظف في منصبه حتى يعمل باستقلالية.',
        en: 'Sales/ad alignment and hands-on workstation training until staff are independent.',
      },
    ],
    notIncluded: [
      {
        fr: 'Demandes ajoutées hors plan signé en Phase 2 (toujours chiffrées avant action).',
        ar: 'أي مهام خارج النطاق الموقّع في المرحلة 2 (تُناقَش وتُعتمد مسبقاً).',
        en: 'Extras outside the signed Phase 2 plan (always quoted upfront first).',
      },
    ],
    nextStep: {
      fr: 'Le montant du Diagnostic est intégralement déduit de cette formule.',
      ar: 'تُخصم تكلفة التشخيص بالكامل من هذه الباقة عند الانطلاق.',
      en: 'Your Diagnostic fee is 100% credited toward this package.',
    },
    ctaLabel: {
      fr: 'Planifier ma restructuration',
      ar: 'خطّط لإعادة الهيكلة',
      en: 'Plan my restructure',
    },
  },
  {
    id: 'retainer',
    name: {
      fr: 'Suivi Mensuel Continu',
      ar: 'المتابعة الشهرية المستمرة',
      en: 'Monthly Support',
    },
    price: {
      fr: '',
      ar: '',
      en: '',
    },
    timeline: {
      fr: 'Optionnel après Phase 4',
      ar: 'اختياري بعد المرحلة 4',
      en: 'Optional after Phase 4',
    },
    whoItIsFor: {
      fr: 'Entreprises déjà structurées qui souhaitent garder le cap, suivre leurs chiffres chaque mois et former sereinement les nouveaux recrutés.',
      ar: 'الشركات المنظّمة التي تريد الحفاظ على الإيقاع، مراجعة أرقامها شهرياً وإدماج الموظفين الجدد بسهولة.',
      en: 'Structured businesses that want monthly number discipline, sharp ad tuning, and smooth onboarding for new hires.',
    },
    included: [
      {
        fr: 'Accès continu à l’application Atrium, support prioritaire et mises à jour incluses.',
        ar: 'استمرار الوصول الكامل لتطبيق أتريوم مع دعم أولوية وتحديثات مستمرة.',
        en: 'Ongoing full access to the Atrium app, priority support, and updates.',
      },
      {
        fr: 'Comité mensuel avec la direction sur les marges, devis, stock et écarts par agence.',
        ar: 'جلسة شهرية مع الإدارة لمراجعة الهوامش والعروض والمخزون وأداء الفروع.',
        en: 'Monthly executive review covering margins, quotes, stock, and branch gaps.',
      },
      {
        fr: 'Ajustement continu des campagnes et intégration rapide des nouveaux collaborateurs.',
        ar: 'تحسين مستمر للحملات الإعلانية ومرافقة إدماج الموظفين الجدد.',
        en: 'Continuous campaign tuning and fast onboarding for new team members.',
      },
    ],
    notIncluded: [
      {
        fr: 'Ouverture d’une nouvelle usine ou filiale majeure (cadrée comme projet dédié).',
        ar: 'فتح مصنع أو فرع جديد بالكامل (يُدرس كمشروع مستقل).',
        en: 'Launching a major new plant or branch (scoped as a dedicated project).',
      },
    ],
    nextStep: {
      fr: 'Résiliable librement chaque mois avec préavis de 30 jours.',
      ar: 'قابل للإيقاف شهرياً بكل حرية بإشعار 30 يوماً.',
      en: 'Cancel anytime with 30 days notice.',
    },
    ctaLabel: {
      fr: 'Discuter du suivi mensuel',
      ar: 'اسأل عن المتابعة الشهرية',
      en: 'Ask about monthly support',
    },
  },
];

export const PLATFORM_PRICING_PLACEHOLDER = {
  notice: {
    fr: 'L’application de gestion Atrium est intégrée à votre accompagnement.',
    ar: 'تطبيق أتريوم للتسيير مدمج ضمن مرافقتنا الميدانية.',
    en: 'The Atrium Management App is built right into our hands-on rollout.',
  },
  tiers: [
    { name: 'Solo / 1 Site', price: 'Inclus Phase 3' },
    { name: 'Multi-Agences (2–5)', price: 'Inclus Phase 3' },
    { name: 'Multi-Entreprises', price: 'Sur mesure' },
    { name: 'Formation sur poste', price: 'Incluse sur site' },
  ],
};

export const VERTICALS_DATA: VerticalItem[] = [
  // Commerce (4)
  {
    id: 'retail-chain',
    category: 'commerce',
    name: { fr: 'Commerce & Chaînes de magasins', ar: 'التجارة وسلاسل المحلات', en: 'Retail & Store Chains' },
    workflowFocus: {
      fr: 'Caisse unifiée, stock par point de vente et réassort automatique.',
      ar: 'صندوق موحد، جرد لكل محل وطلب تزويد آلي للمخزون.',
      en: 'Unified POS cash, branch stock levels, and reorder alerts.',
    },
  },
  {
    id: 'wholesale-dist',
    category: 'commerce',
    name: { fr: 'Distribution & Gros', ar: 'التوزيع وتجارة الجملة', en: 'Wholesale & Distribution' },
    workflowFocus: {
      fr: 'Tournées commerciaux, bons de livraison, crédit client et recouvrement.',
      ar: 'جولات الموزعين، وصولات التسليم، سقوف الديون والتحصيل.',
      en: 'Rep routes, delivery notes, customer credit limits, and collections.',
    },
  },
  {
    id: 'ecommerce-cod',
    category: 'commerce',
    name: { fr: 'E-commerce & Paiement à la livraison', ar: 'التجارة الإلكترونية والدفع عند الاستلام', en: 'E-Commerce & COD' },
    workflowFocus: {
      fr: 'Confirmation appel sous 15 min, suivi colis et réduction des retours.',
      ar: 'تأكيد الطلبيات خلال 15 دقيقة، تتبع التوصيل وتقليص المرتجعات.',
      en: '15-min call confirmation, parcel tracking, and return reduction.',
    },
  },
  {
    id: 'auto-parts',
    category: 'commerce',
    name: { fr: 'Pièces détachées & Équipement', ar: 'قطع الغيار والمعدات', en: 'Auto Parts & Equipment' },
    workflowFocus: {
      fr: 'Références équivalentes, devis comptoir rapides et stock multi-dépôts.',
      ar: 'تطابق المراجع، عروض أسعار سريعة ومخزون متعدد المستودعات.',
      en: 'Part cross-references, fast counter quotes, and multi-warehouse stock.',
    },
  },
  // Industry (4)
  {
    id: 'light-manufacturing',
    category: 'industry',
    name: { fr: 'Usines & Production légère', ar: 'المصانع والإنتاج', en: 'Factories & Light Manufacturing' },
    workflowFocus: {
      fr: 'Ordres de fabrication, consommation matière première et coût de revient.',
      ar: 'أوامر التصنيع، استهلاك المواد الأولية وحساب التكلفة الفعلية.',
      en: 'Production orders, raw material usage, and unit cost tracking.',
    },
  },
  {
    id: 'custom-workshop',
    category: 'industry',
    name: { fr: 'Ateliers sur mesure (Menuiserie, Alu, Métal)', ar: 'ورشات التفصيل (الألمنيوم، الخشب، الحديد)', en: 'Custom Fabrication Workshops' },
    workflowFocus: {
      fr: 'Passage devis → métré → atelier → pose avec suivi des acomptes.',
      ar: 'مسار العرض ثم القياس ثم الورشة ثم التركيب مع متابعة الدفعات.',
      en: 'Quote to measurement, workshop prep, installation, and milestones.',
    },
  },
  {
    id: 'food-packaging',
    category: 'industry',
    name: { fr: 'Agroalimentaire & Conditionnement', ar: 'الصناعات الغذائية والتغليف', en: 'Food Processing & Packaging' },
    workflowFocus: {
      fr: 'Traçabilité des lots, dates d’expiration et cadence de livraison.',
      ar: 'تتبع الدفعات، تواريخ الصلاحية وتنظيم شحنات التوزيع.',
      en: 'Batch traceability, expiry tracking, and dispatch schedules.',
    },
  },
  {
    id: 'printing-signage',
    category: 'industry',
    name: { fr: 'Imprimerie & Signalétique', ar: 'المطابع والإشهار الميداني', en: 'Printing & Signage' },
    workflowFocus: {
      fr: 'Validation BAT client, files d’impression et respect des délais.',
      ar: 'اعتماد التصميم من الزبون، جدول المطبعة والالتزام بموعد التسليم.',
      en: 'Proof sign-offs, print queue scheduling, and deadline alerts.',
    },
  },
  // Health & Edu (4)
  {
    id: 'medical-clinic',
    category: 'health-edu',
    name: { fr: 'Cliniques & Centres médicaux', ar: 'العيادات والمراكز الطبية', en: 'Clinics & Medical Centers' },
    workflowFocus: {
      fr: 'Rappel patients J-1, gestion des salles et encaissement par praticien.',
      ar: 'تذكير المرضى قبل الموعد بـ 24 ساعة، تنظيم القاعات وحسابات الأطباء.',
      en: '24h appointment reminders, room scheduling, and practitioner billing.',
    },
  },
  {
    id: 'dental-lab',
    category: 'health-edu',
    name: { fr: 'Cabinets dentaires & Laboratoires', ar: 'عيادات الأسنان والمخابر', en: 'Dental Clinics & Labs' },
    workflowFocus: {
      fr: 'Plans de traitement acceptés, relances devis et suivi prothèses.',
      ar: 'متابعة خطط العلاج المعتمدة، تذكير المرضى وتتبع أعمال المخبر.',
      en: 'Treatment plan conversion, patient callbacks, and lab case tracking.',
    },
  },
  {
    id: 'training-school',
    category: 'health-edu',
    name: { fr: 'Écoles privées & Centres de formation', ar: 'المدارس الخاصة ومراكز التكوين', en: 'Private Schools & Training Centers' },
    workflowFocus: {
      fr: 'Inscriptions issues des pubs, suivi des tranches et taux de présence.',
      ar: 'تحويل المسجلين من الإعلانات، متابعة الأقساط ومراقبة الحضور.',
      en: 'Ad-to-enrollment tracking, tuition installments, and attendance.',
    },
  },
  {
    id: 'optics-pharma',
    category: 'health-edu',
    name: { fr: 'Optique & Parapharmacie', ar: 'البصريات وشبه الصيدلة', en: 'Optics & Health Retail' },
    workflowFocus: {
      fr: 'Commandes verres/montures, alertes prêt-à-retirer et renouvellements.',
      ar: 'متابعة طلبات العدسات، إشعار الجاهزية وتذكير الزبائن بالتجديد.',
      en: 'Custom lens orders, pickup alerts, and repeat customer reminders.',
    },
  },
  // Services (4)
  {
    id: 'real-estate',
    category: 'services',
    name: { fr: 'Promotion immobilière & Agences', ar: 'الترقية العقارية والوكالات', en: 'Real Estate & Developers' },
    workflowFocus: {
      fr: 'Qualification des acheteurs, visites planifiées et suivi des échéanciers.',
      ar: 'تصنيف المشترين، جدولة المعاينات ومتابعة دفعات العقود.',
      en: 'Buyer qualification, scheduled viewings, and installment tracking.',
    },
  },
  {
    id: 'construction-btp',
    category: 'services',
    name: { fr: 'BTP, Aménagement & Travaux', ar: 'البناء، التهيئة والأشغال', en: 'Construction & Fit-Out' },
    workflowFocus: {
      fr: 'Suivi chantiers, situations de travaux, achats matériaux et marges.',
      ar: 'متابعة الورشات، مستخلصات الأشغال، مشتريات المواد والهوامش.',
      en: 'Site progress, work certificates, material purchases, and job margins.',
    },
  },
  {
    id: 'transport-logistics',
    category: 'services',
    name: { fr: 'Transport, Flotte & Logistique', ar: 'النقل، الأسطول واللوجستيك', en: 'Transport & Fleet Logistics' },
    workflowFocus: {
      fr: 'Ordres de mission véhicules, frais de route, entretien et facturation.',
      ar: 'أوامر مهام الشاحنات، مصاريف الطريق، الصيانة والفوترة.',
      en: 'Vehicle dispatch orders, trip costs, maintenance alerts, and billing.',
    },
  },
  {
    id: 'auto-service',
    category: 'services',
    name: { fr: 'Garages, Maintenance & SAV', ar: 'ورشات الصيانة وخدمات ما بعد البيع', en: 'Auto Service & Field Maintenance' },
    workflowFocus: {
      fr: 'Ordres de réparation, validation devis client et pièces consommées.',
      ar: 'أوامر التصليح، موافقة الزبون على التكلفة وتتبع قطع الغيار.',
      en: 'Repair tickets, customer quote approval, and parts consumption.',
    },
  },
];

export const HOME_COPY = {
  hero: {
    h1: {
      fr: 'Nous faisons ce que l’IA ne peut pas faire.',
      ar: 'ننجز في الميدان ما يعجز عنه الذكاء الاصطناعي.',
      en: 'We do what AI can’t do.',
    },
    microcopy: {
      fr: 'Rappel sous 24h ouvrées · Livrable écrit en 8–10 jours · Aucun engagement Phase 2',
      ar: 'اتصال خلال 24 ساعة عمل · تقرير مكتوب خلال 8–10 أيام · دون التزام مسبق بالمرحلة الثانية',
      en: '24h callback · Written report in 8–10 days · Zero Phase 2 lock-in',
    },
  },
  problem: {
    eyebrow: {
      fr: '',
      ar: '',
      en: '',
    },
    title: {
      fr: 'Gestion orale, publicités sans suivi et logiciels abandonnés.',
      ar: 'تسيير شفهي دون توثيق، إعلانات بلا متابعة، وبرامج مهجورة.',
      en: 'Everything in your head, unmeasured ads, and unused software.',
    },
    sub: {
      fr: 'Ce qui freine la majorité des PME n’est pas le manque d’effort, mais l’absence de règles écrites reliées aux ventes et au terrain.',
      ar: 'ما يعطّل أغلب المؤسسات ليس نقص الجهد، بل غياب القواعد المكتوبة وربط الإعلانات بالمبيعات والتنفيذ الميداني.',
      en: 'What slows down most SMEs isn’t effort—it’s missing written rules connected to sales and on-site follow-through.',
    },
    chips: [
      { fr: 'Gestion orale', ar: 'تسيير شفهي', en: 'Verbal management' },
      { fr: 'Rappels tardifs', ar: 'تأخر الردود', en: 'Slow callbacks' },
      { fr: 'Logiciels non adoptés', ar: 'برامج مهجورة', en: 'Unused software' },
      { fr: 'Marge invisible', ar: 'هامش ربح غير واضح', en: 'Hidden margin leaks' },
    ],
    cards: [
      {
        title: {
          fr: 'Tout repose sur le dirigeant',
          ar: 'كل القرارات متوقفة على المدير',
          en: 'Everything depends on the owner',
        },
        body: {
          fr: 'Sans règles écrites ni rôles clairs, la moindre absence ralentit les commandes et les factures.',
          ar: 'غياب الأدوار المكتوبة والمسار الواضح يعطّل الطلبيات والفواتير بمجرد غيابك.',
          en: 'Without written roles and clear steps, every small issue stops orders and comes back to you.',
        },
      },
      {
        title: {
          fr: 'Publicités coupées des ventes',
          ar: 'إعلانات لا تتحول إلى مبيعات مضبوطة',
          en: 'Ads disconnected from sales',
        },
        body: {
          fr: 'Payer des campagnes sans règle de rappel rapide ni suivi des devis fait perdre des clients prêts à acheter.',
          ar: 'دفع ميزانية الإعلانات دون سرعة في الاتصال أو سجل لمتابعة العروض يضيّع عملاء جاهزين للشراء.',
          en: 'Paying for ads without fast callback rules and quote follow-up loses ready buyers every day.',
        },
      },
      {
        title: {
          fr: 'Outils achetés mais non utilisés',
          ar: 'برامج جاهزة لكنها لا تُستعمل في الواقع',
          en: 'Software bought but ignored',
        },
        body: {
          fr: 'Un logiciel installé sans formation poste par poste renvoie vite l’équipe vers WhatsApp et le papier.',
          ar: 'أي برنامج يُسلّم دون تدريب عملي لكل موظف يدفع الفريق للعودة سريعاً إلى الورق وواتساب.',
          en: 'Software handed over without hands-on training pushes staff right back to paper and WhatsApp.',
        },
      },
    ],
    costBox: {
      fr: 'Le coût réel : marge perdue dans les erreurs, clients non rappelés et journées passées à éteindre des urgences.',
      ar: 'التكلفة الحقيقية: أرباح تضيع في أخطاء التحضير، وطلبات شراء منسية، ويوم عمل يضيع في معالجة الطوارئ.',
      en: 'The real cost: profit lost to daily mistakes, forgotten inquiries, and full days spent putting out fires.',
    },
  },
  offer: {
    eyebrow: {
      fr: 'Le Diagnostic sur site (8–10 jours)',
      ar: 'التشخيص الميداني الشامل (8–10 أيام)',
      en: 'The On-Site Diagnostic (8–10 days)',
    },
    title: {
      fr: 'Découvrez en 8 à 10 jours exactement où vous perdez de l’argent, et comment le corriger.',
      ar: 'اكتشف خلال 8 إلى 10 أيام أين تخسر شركتك المال بدقة، وكيف تعالج ذلك.',
      en: 'Find out in 8–10 days exactly where money leaks — and how to fix it.',
    },
    titleHighlight: {
      fr: 'et comment le corriger.',
      ar: 'وكيف تعالج ذلك.',
      en: '— and how to fix it.',
    },
    sub: {
      fr: 'Avant toute restructuration, nous venons observer votre activité réelle sur place et vous remettons un rapport chiffré complet.',
      ar: 'قبل أي إعادة هيكلة، نحضر لمعاينة سير العمل الفعلي في مقر شركتك ونسلمك تقريراً مكتوباً ومرقماً.',
      en: 'Before restructuring anything, we observe real work at your premises and hand you a complete written costed report.',
    },
    valueStack: [
      {
        label: {
          fr: 'Immersion sur place (bureaux, points de vente, ateliers) & entretiens postes',
          ar: 'معاينة ميدانية في المقر والفروع والورشات ومقابلات فردية في مناصب العمل',
          en: 'On-site immersion across offices, branches, and workshops + workstation reviews',
        },
        valuePlaceholder: 'Inclus',
      },
      {
        label: {
          fr: 'Audit complet des messages WhatsApp, appels entrants et devis en attente',
          ar: 'تدقيق فعلي لرسائل واتساب والمكالمات وعروض الأسعار المفتوحة',
          en: 'Full audit of WhatsApp messages, inbound calls, and open quotes',
        },
        valuePlaceholder: 'Inclus',
      },
      {
        label: {
          fr: 'Vérification des écarts entre ventes, stock réel, préparations et caisse',
          ar: 'فحص الفجوات بين المبيعات المسجلة، المخزون الفعلي، التحضير والصندوق',
          en: 'Reconciliation check across sales, real stock, fulfillment, and cash',
        },
        valuePlaceholder: 'Inclus',
      },
      {
        label: {
          fr: 'Audit du rendement de vos campagnes publicitaires face aux encaissements',
          ar: 'تقييم مردودية حملاتك الإعلانية مقارنة بالمبيعات المحصّلة فعلياً',
          en: 'Paid ads ROI check tied directly to collected cash',
        },
        valuePlaceholder: 'Inclus',
      },
      {
        label: {
          fr: 'Rapport écrit classant vos fuites financières et priorités à 30 / 90 jours',
          ar: 'تقرير مكتوب يرتب نقاط التسرب المالي وخطة عمل لـ 30 و90 يوماً',
          en: 'Written report ranking financial leaks + 30/90-day priority plan',
        },
        valuePlaceholder: 'Inclus',
      },
      {
        label: {
          fr: '2 à 3 options chiffrées avec planning semaine par semaine pour la suite',
          ar: 'خياران أو ثلاثة بتسعير واضح وجدول تنفيذ أسبوعي للمراحل القادمة',
          en: '2–3 costed roadmap options with week-by-week timeline',
        },
        valuePlaceholder: 'Inclus',
      },
    ],
    priceNote: {
      fr: 'Point d’entrée · Diagnostic sur site',
      ar: 'نقطة البداية · تشخيص ميداني',
      en: 'Entry Step · On-Site Diagnostic',
    },
    creditNote: {
      fr: '100 % déduit de la Restructuration Complète si vous décidez de poursuivre sous 30 jours.',
      ar: 'يُخصم المبلغ بالكامل من تكلفة إعادة الهيكلة إذا قررتم المتابعة خلال 30 يوماً.',
      en: '100% credited toward Full Restructure if you choose to continue within 30 days.',
    },
    guaranteeBox: {
      label: {
        fr: 'Engagement de clarté',
        ar: 'ضمان الوضوح الكامل',
        en: 'Zero-lock-in guarantee',
      },
      text: {
        fr: 'Votre rapport écrit vous appartient intégralement. Aucun contrat caché ni obligation pour la Phase 2.',
        ar: 'التقرير المكتوب ملك لكم بالكامل دون أي التزام مسبق بالمرحلة الثانية.',
        en: 'You keep the full written report and roadmap with zero Phase 2 obligation.',
      },
    },
    cta: {
      fr: 'Réserver mon diagnostic (8–10 j)',
      ar: 'احجز تشخيصي الميداني (8–10 أيام)',
      en: 'Book my diagnostic (8–10 days)',
    },
  },
  split: {
    eyebrow: {
      fr: 'Répartition claire',
      ar: 'توزيع واضح للمسؤوليات',
      en: 'Clear responsibility',
    },
    title: {
      fr: 'Vous gardez la vision et les décisions. Nous installons le système avec vos équipes.',
      ar: 'أنت تتخذ القرارات الاستراتيجية. ونحن نركّب النظام مع فريقك في الميدان.',
      en: 'You focus on decisions and vision. We build the daily system with your team.',
    },
    titleHighlight: {
      fr: 'Nous installons le système avec vos équipes.',
      ar: 'ونحن نركّب النظام مع فريقك في الميدان.',
      en: 'We build the daily system with your team.',
    },
    youLabel: {
      fr: 'Ce que vous faites',
      ar: 'دورك كصاحب شركة',
      en: 'What you do',
    },
    youText: {
      fr: 'Valider les choix chiffrés à chaque étape, arbitrer les priorités et piloter sur 3 chiffres clés.',
      ar: 'اعتماد الخيارات المرقمة في كل مرحلة، حسم الأولويات، ومتابعة الشركة عبر 3 مؤشرات واضحة.',
      en: 'Approve the costed options at each gate, set priorities, and track 3 clear numbers.',
    },
    weLabel: {
      fr: 'Ce que nous faisons sur place',
      ar: 'ما ننجزه معك في الميدان',
      en: 'What we do on site',
    },
    weText: {
      fr: 'Auditer, écrire les procédures, paramétrer la plateforme, relier les pubs aux ventes et former chaque poste.',
      ar: 'نعاين، نكتب الإجراءات، نهيئ المنصة، نربط الإعلانات بالمبيعات، وندرب كل موظف في مكانه.',
      en: 'Audit operations, write procedures, configure the app, connect ads to sales, and train every seat.',
    },
  },
  phasesShort: {
    eyebrow: {
      fr: 'Comment nous travaillons',
      ar: 'كيف نعمل في الميدان',
      en: 'How we work',
    },
    title: {
      fr: '4 phases validées par écrit, 16 secteurs prêts et formation sur poste.',
      ar: '4 مراحل بموافقتك المكتوبة، 16 قطاعاً جاهزاً، وتدريب عملي في مقر الشركة.',
      en: '4 signed phases, 16 ready sectors, and on-site team training.',
    },
    linkLabel: {
      fr: 'Voir la méthode détaillée',
      ar: 'استعرض المنهجية بالتفصيل',
      en: 'See full 4-phase method',
    },
    approvalLine: {
      fr: 'Vous ne passez jamais à la phase suivante sans avoir validé par écrit les résultats de la précédente.',
      ar: 'لا ننتقل أبداً إلى أي مرحلة قبل مصادقتكم المكتوبة على مخرجات المرحلة السابقة.',
      en: 'No phase starts until you review and sign off on the previous one in writing.',
    },
  },
  startWhereYouAre: {
    eyebrow: {
      fr: 'Choisissez votre point de départ',
      ar: 'اختر نقطة البداية المناسبة لك',
      en: 'Start where you are',
    },
    title: {
      fr: 'Quatre façons concrètes d’avancer selon votre situation actuelle.',
      ar: 'أربع طرق واضحة للبدء حسب وضع شركتك اليوم.',
      en: 'Four practical starting points based on your current stage.',
    },
    cards: [
      {
        id: 'scorecard',
        title: {
          fr: 'Évaluation gratuite (8 piliers)',
          ar: 'بطاقة التقييم المجانية (8 محاور)',
          en: 'Free Business Scorecard',
        },
        meta: {
          fr: 'Gratuit · 3 minutes · Score sur 100, graphique radar et 2 actions immédiates.',
          ar: 'مجاني · 3 دقائق · نتيجة من 100، مخطط بياني وخطوتان فوريتان.',
          en: 'Free · 3 minutes · Score out of 100, radar chart, and 2 quick wins.',
        },
        cta: {
          fr: 'Faire le test gratuit',
          ar: 'ابدأ التقييم المجاني',
          en: 'Take free scorecard',
        },
        route: 'scorecard' as PageRoute,
      },
      {
        id: 'diagnostic',
        title: {
          fr: 'Diagnostic sur site (8–10 j)',
          ar: 'التشخيص الميداني (8–10 أيام)',
          en: 'On-Site Diagnostic (8–10 days)',
        },
        meta: {
          fr: 'Rapport complet écrit sur vos pertes et plan d’action priorisé.',
          ar: 'تقرير مكتوب كامل حول نقاط الخسارة وخطة عمل مرتبة بالأولوية.',
          en: 'Full written loss report and prioritized action plan.',
        },
        cta: {
          fr: 'Voir le détail',
          ar: 'عرض التفاصيل',
          en: 'See diagnostic scope',
        },
        route: 'method' as PageRoute,
        sectionId: 'wwd-deliver',
      },
      {
        id: 'social',
        title: {
          fr: 'Social Starter + Mini-audit',
          ar: 'باقة الانطلاقة + تدقيق مصغر',
          en: 'Social Starter + Mini-Audit',
        },
        meta: {
          fr: 'Contenu orienté vente + correction immédiate des réponses.',
          ar: 'محتوى موجه للبيع مع ضبط فوري للرد على الرسائل.',
          en: 'Sales-focused content + immediate message reply fixes.',
        },
        cta: {
          fr: 'Voir la formule',
          ar: 'عرض الباقة',
          en: 'View Social Starter',
        },
        route: 'method' as PageRoute,
        sectionId: 'family-customers',
      },
      {
        id: 'platform',
        title: {
          fr: 'Plateforme incluse (16 secteurs)',
          ar: 'المنصة المدمجة (16 قطاعاً)',
          en: 'Included Platform (16 sectors)',
        },
        meta: {
          fr: 'Multi-agences & multi-entreprises · Formation pratique incluse.',
          ar: 'إدارة عدة فروع وشركات · مع تدريب عملي لكل موظف.',
          en: 'Multi-branch & multi-business · Hands-on training included.',
        },
        cta: {
          fr: 'Explorer les 16 secteurs',
          ar: 'استعرض 16 قطاعاً',
          en: 'Explore 16 sectors',
        },
        route: 'platform' as PageRoute,
      },
    ],
  },
  proofHome: {
    eyebrow: {
      fr: 'Transparence & Livrables réels',
      ar: 'الشفافية والمخرجات الملموسة',
      en: 'Honest proof & real deliverables',
    },
    title: {
      fr: 'Aucun chiffre inventé. Voici exactement ce que vous recevez par écrit.',
      ar: 'لا أرقام مختلقة. هذا بالضبط ما تستلمه مكتوباً وموثقاً.',
      en: 'Zero invented numbers. Here is exactly what we deliver in writing.',
    },
    titleHighlight: {
      fr: 'Voici exactement ce que vous recevez par écrit.',
      ar: 'هذا بالضبط ما تستلمه مكتوباً وموثقاً.',
      en: 'Here is exactly what we deliver in writing.',
    },
    tiles: [
      {
        fr: 'Rapport de diagnostic écrit en 8 à 10 jours ouvrés',
        ar: 'تقرير تشخيص مكتوب خلال 8 إلى 10 أيام عمل',
        en: 'Written diagnostic report delivered in 8–10 working days',
      },
      {
        fr: '2 à 3 options chiffrées validées avant toute exécution',
        ar: 'خياران أو ثلاثة بميزانية واضحة قبل أي تنفيذ',
        en: '2–3 costed options signed off before rollout',
      },
      {
        fr: 'Validation écrite à chaque fin de phase (Phases 1 à 4)',
        ar: 'مصادقة خطية عند نهاية كل مرحلة (المراحل 1 إلى 4)',
        en: 'Written sign-off at the end of each phase (1 to 4)',
      },
      {
        fr: 'Manuel complet d’exploitation remis à l’entreprise',
        ar: 'دليل التشغيل الكامل يسلم بالكامل للمؤسسة',
        en: 'Complete operating manual handed over in full',
      },
    ],
    comingSoonNote: {
      fr: 'Les cas clients nominatifs et chiffrés ne sont publiés qu’avec autorisation écrite du dirigeant. Vous pouvez consulter dès maintenant la structure exacte d’une page du rapport de diagnostic.',
      ar: 'لا ننشر أسماء العملاء أو أرقامهم الفعلية إلا بموافقة خطية صريحة. يمكنك الآن الاطلاع على نموذج من صفحة التقرير الميداني.',
      en: 'Named client case studies and verified figures are published only with written client consent. You can inspect a 1-page sample layout of our diagnostic report now.',
    },
    sampleButton: {
      fr: 'Voir un exemple de rapport',
      ar: 'معاينة نموذج التقرير',
      en: 'View sample report',
    },
  },
  faq: {
    eyebrow: {
      fr: 'Questions fréquentes',
      ar: 'الأسئلة الشائعة',
      en: 'Frequently asked questions',
    },
    title: {
      fr: 'Réponses directes avant notre premier échange.',
      ar: 'إجابات واضحة ومباشرة قبل أول اتصال.',
      en: 'Direct answers before our first call.',
    },
    items: [
      {
        q: {
          fr: 'Pourquoi commencer par un diagnostic sur site ?',
          ar: 'لماذا نبدأ بتشخيص ميداني قبل أي تغيير؟',
          en: 'Why start with an on-site diagnostic?',
        },
        a: {
          fr: 'Un conseil sans mesure sur place fait perdre du temps et du budget. Pendant 8 à 10 jours ouvrés, nous observons votre activité réelle et produisons un rapport écrit classant vos pertes financières. Si vous lancez la restructuration sous 30 jours, les frais du diagnostic sont déduits à 100 %.',
          ar: 'تقديم حلول دون معاينة الواقع يضيّع الوقت والميزانية. خلال 8 إلى 10 أيام عمل نعاين شركتك ميدانياً ونسلمك تقريراً مكتوباً يرتب الخسائر. وإذا انطلقتم في إعادة الهيكلة خلال 30 يوماً تُخصم تكلفة التشخيص بالكامل.',
          en: 'Advice without on-site measurement wastes time and budget. Across 8–10 working days we observe real work and deliver a ranked financial leak report. If you start Full Restructure within 30 days, the diagnostic fee is 100% credited.',
        },
      },
      {
        q: {
          fr: 'Qu’est-ce qui différencie Atrium d’une agence marketing ou d’un vendeur de logiciel ?',
          ar: 'ما الفرق بين أتريوم ووكالات التسويق أو بائعي البرامج الجاهزة؟',
          en: 'How is Atrium different from a marketing agency or software vendor?',
        },
        a: {
          fr: 'Une agence livre des vues sans régler le rappel client ou le stock. Un éditeur vend une licence sans former les équipes sur le terrain. Atrium est un cabinet d’organisation qui intervient sur place sur les rôles, les ventes, les publicités et la formation — et la plateforme Atrium est fournie comme outil de travail.',
          ar: 'الوكالة تركز على الإعلانات دون ضبط الرد أو المخزون، وبائع البرامج يتركك وحدك بعد التثبيت. أتريوم مكتب مرافقة ميدانية يضبط الأدوار، المبيعات، الإعلانات والتكوين — والمنصة تأتي مدمجة كأداة عمل.',
          en: 'Agencies deliver clicks without fixing sales follow-up or stock. Software vendors sell licenses without on-site training. Atrium restructures roles, sales, ads, and staff training on site—with the Atrium platform included as the daily tool.',
        },
      },
      {
        q: {
          fr: 'Et si mon équipe n’est pas à l’aise avec les outils numériques ?',
          ar: 'وماذا لو لم يكن فريقي معتاداً على الأدوات الرقمية؟',
          en: 'What if my staff are not comfortable with digital tools?',
        },
        a: {
          fr: 'L’interface est conçue pour rester simple, disponible en français et en arabe, et nous formons chaque collaborateur directement sur son poste avec des exercices pratiques adaptés à son quotidien.',
          ar: 'الواجهة بسيطة وباللغتين العربية والفرنسية، وندرب كل موظف مباشرة في منصب عمله على مهام يومه الفعلية.',
          en: 'The interface is built to stay simple in both French and Arabic, and we train every employee hands-on at their own workstation.',
        },
      },
      {
        q: {
          fr: 'Comment se déroulent les interventions sur site ?',
          ar: 'كيف يتم تنظيم التدخلات الميدانية؟',
          en: 'How are on-site interventions scheduled?',
        },
        a: {
          fr: 'Les modalités de déplacement et de planning sont précisées directement lors de notre premier échange, en fonction de votre activité et du nombre de sites.',
          ar: 'يتم تحديد تفاصيل التنقل والجدول الزمني مباشرة خلال أول تواصل حسب طبيعة نشاطكم وعدد المواقع.',
          en: 'Travel arrangements and scheduling are confirmed directly during our first call based on your activity and number of sites.',
        },
      },
    ],
  },
  forWho: {
    eyebrow: {
      fr: 'Adéquation',
      ar: 'لمن تناسب هذه المرافقة',
      en: 'Fit check',
    },
    title: {
      fr: 'Pour qui nous travaillons — et pour qui ce n’est pas adapté.',
      ar: 'الشركات التي نحقق معها نتائج حقيقية — والحالات غير المناسبة.',
      en: 'Who we work best with — and who this is not for.',
    },
    titleHighlight: {
      fr: 'Pour qui nous travaillons',
      ar: 'الشركات التي نحقق معها نتائج حقيقية',
      en: 'Who we work best with',
    },
    forYouTitle: {
      fr: 'Adapté pour vous si :',
      ar: 'مناسب لشركتك إذا:',
      en: 'A strong fit if:',
    },
    forYouItems: [
      {
        fr: 'Vous dirigez une PME active (3 à 50+ personnes ou multi-agences).',
        ar: 'تدير مؤسسة نشطة (من 3 إلى 50+ موظف أو عدة فروع).',
        en: 'You run an active SME (3 to 50+ staff or multi-branch).',
      },
      {
        fr: 'Vous voulez des règles écrites, un suivi de ventes strict et des chiffres fiables.',
        ar: 'تريد قواعد عمل مكتوبة، متابعة صارمة للمبيعات وأرقاماً واضحة.',
        en: 'You want written procedures, fast sales follow-up, and reliable numbers.',
      },
      {
        fr: 'Vous êtes prêt à impliquer vos responsables durant le diagnostic et la formation terrain.',
        ar: 'مستعد لإشراك مسؤولي الأقسام أثناء التشخيص والتدريب الميداني.',
        en: 'You are ready to involve key staff during on-site audits and training.',
      },
    ],
    notForYouTitle: {
      fr: 'Pas adapté si :',
      ar: 'غير مناسب إذا:',
      en: 'Not the right fit if:',
    },
    notForYouItems: [
      {
        fr: 'Vous cherchez uniquement des visuels ou des « likes » sans toucher à l’organisation interne.',
        ar: 'تبحث عن منشورات تجميلية فقط دون معالجة طريقة الرد والمبيعات.',
        en: 'You only want social graphics without fixing sales handling or internal flow.',
      },
      {
        fr: 'Vous souhaitez acheter un logiciel brut sans formation ni accompagnement sur site.',
        ar: 'تريد شراء برنامج جاهز دون تدريب ميداني أو ضبط للإجراءات.',
        en: 'You want an off-the-shelf software license with zero on-site training.',
      },
      {
        fr: 'Vous êtes encore au stade d’idée sans activité commerciale ni équipe en place.',
        ar: 'المشروع ما زال مجرد فكرة دون نشاط تجاري أو فريق عمل قائم.',
        en: 'You are still at idea stage without active operations or staff.',
      },
    ],
  },
};

export const PLATFORM_COPY = {
  eyebrow: {
    fr: 'Plateforme incluse · Multi-agences',
    ar: 'منصة التسيير المدمجة · إدارة الفروع',
    en: 'Included Platform · Multi-Branch',
  },
  h1: {
    fr: 'Une plateforme prête pour 16 secteurs, plusieurs agences et plusieurs entreprises.',
    ar: 'منصة عملية تغطي 16 قطاعاً، وتدير عدة فروع وعدة شركات من مكان واحد.',
    en: 'One platform built for 16 sectors, multiple branches, and multiple businesses.',
  },
  h1Highlight: {
    fr: '16 secteurs, plusieurs agences et plusieurs entreprises.',
    ar: '16 قطاعاً، وتدير عدة فروع وعدة شركات من مكان واحد.',
    en: '16 sectors, multiple branches, and multiple businesses.',
  },
  sub: {
    fr: 'Livrée configurée sur vos rôles, vos points de vente et vos chiffres clés, avec formation pratique sur chaque poste.',
    ar: 'نضبطها على أدوار فريقك وفروعك وأرقامك، مع تدريب عملي مباشر لكل موظف.',
    en: 'Configured around your staff roles, branches, and daily numbers, with hands-on training at every seat.',
  },
  modules: [
    {
      id: 'mod-sales',
      title: {
        fr: 'Ventes & Rappel 15 min',
        ar: 'المبيعات والتذكير خلال 15 دقيقة',
        en: 'Sales & 15-Min Callbacks',
      },
      desc: {
        fr: 'Chaque message WhatsApp ou demande publicitaire est assigné à un vendeur avec alerte de rappel et suivi des devis.',
        ar: 'كل رسالة واتساب أو طلب من إعلان يُسند لموظف مع تنبيه للاتصال السريع ومتابعة العرض.',
        en: 'Every WhatsApp or ad lead is assigned to a rep with callback alerts and quote tracking.',
      },
    },
    {
      id: 'mod-stock',
      title: {
        fr: 'Commandes, Stock & Préparation',
        ar: 'الطلبيات، المخزون والتحضير',
        en: 'Orders, Stock & Prep',
      },
      desc: {
        fr: 'Transmission sans erreur entre vente confirmée, magasin/atelier, livraison et règlement client.',
        ar: 'انتقال دقيق للطلبية من البيع إلى المخزن أو الورشة ثم التوصيل والتحصيل.',
        en: 'Clean handoff from confirmed sale to warehouse/workshop, delivery, and collection.',
      },
    },
    {
      id: 'mod-owner',
      title: {
        fr: 'Tableau de bord dirigeant',
        ar: 'لوحة متابعة المدير',
        en: 'Owner Overview',
      },
      desc: {
        fr: 'Encaissements, créances en retard, coûts publicitaires et marges réunis sur un écran lisible en 5 minutes.',
        ar: 'المبيعات المحصّلة، الديون المتأخرة، تكلفة الإعلانات والهوامش في شاشة واحدة واضحة.',
        en: 'Collected revenue, overdue receivables, ad costs, and margins in one 5-minute check.',
      },
    },
    {
      id: 'mod-training',
      title: {
        fr: 'Prise en main FR / AR sur site',
        ar: 'استخدام سهل بالعربية والفرنسية',
        en: 'Bilingual FR/AR & Seat Training',
      },
      desc: {
        fr: 'Interface bilingue simple adaptée à chaque rôle, installée avec formation pratique sur chaque poste.',
        ar: 'واجهة باللغتين حسب صلاحية كل منصب مع تدريب عملي مباشر في مقر الشركة.',
        en: 'Simple bilingual views per role, rolled out with direct hands-on training at every desk.',
      },
    },
  ],
  multiBranch: {
    eyebrow: {
      fr: 'Multi-agences & Multi-entreprises',
      ar: 'إدارة الفروع وتعدد الشركات',
      en: 'Branches & Multi-Business',
    },
    title: {
      fr: 'Pilotez plusieurs agences ou plusieurs sociétés depuis un seul compte dirigeant.',
      ar: 'راقب عدة فروع أو عدة شركات مختلفة من حساب إداري واحد دون خلط الحسابات.',
      en: 'Track multiple branches or separate companies from one owner login.',
    },
    desc: {
      fr: 'Ajoutez une nouvelle agence ou une seconde entreprise sans recréer un autre outil ni mélanger les caisses, stocks et équipes.',
      ar: 'أضف فرعاً جديداً أو نشاطاً ثانياً مع فصل تام للمخزون والصندوق والصلاحيات تحت نظرة إدارية موحدة.',
      en: 'Add a new branch or second company while keeping cash registers, stock, and team permissions cleanly separated.',
    },
  },
  websiteIncluded: {
    eyebrow: {
      fr: 'Site & Capture intégrés',
      ar: 'واجهة الويب واستقبال الطلبات',
      en: 'Included Web Intake',
    },
    title: {
      fr: 'Vos pages offres et formulaires reliés directement au suivi commercial.',
      ar: 'صفحات عروضك واستماراتك مربوطة مباشرة بنظام متابعة المبيعات.',
      en: 'Your service pages and intake forms wired directly into sales callbacks.',
    },
    desc: {
      fr: 'Chaque demande issue de votre site ou de vos campagnes arrive directement dans la file de rappel avec attribution automatique.',
      ar: 'كل طلب يصل من الموقع أو الحملات الإعلانية يدخل مباشرة في قائمة المتابعة مع إسناد آلي.',
      en: 'Every inquiry from your site or ads lands directly in the callback queue with automatic assignment.',
    },
  },
  tabs: [
    {
      id: 'direction',
      label: { fr: 'Vue 01 · Direction', ar: 'عرض 01 · الإدارة', en: 'View 01 · Owner' },
      title: {
        fr: 'Encaissements, marges et trésorerie par site en un coup d’œil.',
        ar: 'التحصيل، الهوامش والسيولة لكل فرع في نظرة واحدة.',
        en: 'Collections, margins, and cash flow per branch at a glance.',
      },
      subtitle: {
        fr: 'Structure des écrans de pilotage configurés lors de la Phase 3.',
        ar: 'هيكل شاشات المتابعة المهيأة خلال المرحلة 3.',
        en: 'Executive view structure configured during Phase 3.',
      },
      blocks: [
        {
          fr: 'Encaissements du jour et créances clients par agence',
          ar: 'مقارنة التحصيل اليومي والمستحقات المتأخرة حسب كل فرع',
          en: 'Daily cash collected and overdue receivables per branch',
        },
        {
          fr: 'Coût publicitaire comparé aux ventes réellement encaissées',
          ar: 'مقارنة تكلفة الإعلانات بالمبيعات المحصّلة فعلياً',
          en: 'Ad spend matched against verified collected sales',
        },
        {
          fr: 'Alertes retards de livraison, ruptures stock et tâches bloquées',
          ar: 'تنبيهات تأخر التسليم ونقص المخزون والمهام المتوقفة',
          en: 'Alerts for late deliveries, low stock, and stalled tasks',
        },
      ],
    },
    {
      id: 'ventes',
      label: { fr: 'Vue 02 · Ventes', ar: 'عرض 02 · المبيعات', en: 'View 02 · Sales' },
      title: {
        fr: 'File de rappel sous 15 min et relance automatique des devis.',
        ar: 'قائمة الاتصال خلال 15 دقيقة ومتابعة تلقائية لعروض الأسعار.',
        en: '15-minute callback queue and automatic quote follow-ups.',
      },
      subtitle: {
        fr: 'Chaque prospect WhatsApp, appel ou campagne passe par 4 statuts clairs sans perte en route.',
        ar: 'كل طلب عبر واتساب أو الإعلانات يمر عبر 4 حالات واضحة دون أي ضياع.',
        en: 'Every WhatsApp, phone, or ad lead moves through 4 clear stages without slipping away.',
      },
      blocks: [
        {
          fr: 'Compteur 15 min sur toute nouvelle demande non rappelée',
          ar: 'مؤقت 15 دقيقة لكل طلب جديد قبل الاتصال الأول',
          en: '15-minute countdown on every uncalled incoming inquiry',
        },
        {
          fr: 'Relances planifiées à J+2 et J+5 sur tous les devis ouverts',
          ar: 'تذكير مجدول بعد يومين و5 أيام لكل عرض سعر مفتوح',
          en: 'Scheduled day-2 and day-5 callbacks on all open quotes',
        },
        {
          fr: 'Motifs de perte enregistrés pour ajuster offres et campagnes',
          ar: 'تسجيل أسباب الرفض أو الضياع لتحسين العرض والحملات',
          en: 'Structured lost-deal reasons to sharpen offers and ad targeting',
        },
      ],
    },
    {
      id: 'execution',
      label: { fr: 'Vue 03 · Opérations', ar: 'عرض 03 · التنفيذ', en: 'View 03 · Operations' },
      title: {
        fr: 'De la vente confirmée jusqu’à la livraison sans ressaisie papier.',
        ar: 'من تأكيد البيع إلى التسليم دون إعادة كتابة أو أوراق ضائعة.',
        en: 'From confirmed order to final delivery with zero paper re-entry.',
      },
      subtitle: {
        fr: 'Validation en 3 étapes entre commerce, stock/atelier et livraison.',
        ar: 'تحقق من 3 خطوات بين المبيعات والمخزن أو الورشة والتوصيل.',
        en: '3-step verification linking sales, stock/workshop, and dispatch.',
      },
      blocks: [
        {
          fr: 'Bon de préparation généré automatiquement dès confirmation commande',
          ar: 'إصدار وصل التحضير تلقائياً بمجرد تأكيد الطلبية',
          en: 'Prep ticket automatically created upon order confirmation',
        },
        {
          fr: 'Contrôle stock réel avant promesse de délai au client',
          ar: 'فحص الكمية المتوفرة فعلياً قبل تحديد موعد التسليم',
          en: 'Real stock check before committing to a delivery date',
        },
        {
          fr: 'Preuve de livraison et rapprochement caisse en fin de journée',
          ar: 'إثبات التسليم ومطابقة الصندوق في نهاية اليوم',
          en: 'Delivery confirmation and end-of-day cash reconciliation',
        },
      ],
    },
  ],
};

export const PROOF_COPY = {
  eyebrow: {
    fr: 'Livrables & Scénarios types',
    ar: 'المخرجات المكتوبة ونماذج العمل',
    en: 'Deliverables & Scenarios',
  },
  h1: {
    fr: 'Voyez le format exact des rapports et scénarios d’intervention.',
    ar: 'استعرض الشكل الفعلي للتقارير ونماذج التدخل حسب القطاع.',
    en: 'Inspect our exact report layout and sector blueprints.',
  },
  h1Highlight: {
    fr: 'rapports et scénarios d’intervention.',
    ar: 'التقارير ونماذج التدخل حسب القطاع.',
    en: 'report layout and sector blueprints.',
  },
  sub: {
    fr: '',
    ar: '',
    en: '',
  },
  sampleReport: {
    title: {
      fr: 'Structure d’une page du Rapport de Diagnostic (8–10 jours)',
      ar: 'نموذج هيكل تقرير التشخيص الميداني (8–10 أيام)',
      en: 'Sample 1-Page Diagnostic Report Structure (8–10 days)',
    },
    sections: [
      {
        code: '01 · CONSTAT TERRAIN',
        title: {
          fr: 'Cartographie des postes & blocages observés',
          ar: 'تشخيص مناصب العمل ونقاط التوقف المرصودة',
          en: 'Workstation Audit & Observed Bottlenecks',
        },
        note: {
          fr: 'Liste factuelle des tâches dépendantes du dirigeant, doubles saisies papier/WhatsApp et retards entre services.',
          ar: 'رصد ميداني للمهام المتوقفة على المدير، تكرار الإدخال بين الورق وواتساب والتأخر بين الأقسام.',
          en: 'Factual inventory of owner-dependent tasks, paper/WhatsApp duplication, and cross-team delays.',
        },
      },
      {
        code: '02 · FUITES COMMERCIALES',
        title: {
          fr: 'Délais de rappel & suivi des devis',
          ar: 'سرعة الرد على الطلبات ومتابعة العروض',
          en: 'Callback Speed & Quote Leakage',
        },
        note: {
          fr: 'Mesure réelle sur vos messages entrants : temps moyen de réponse, devis non relancés et campagnes sans retour mesuré.',
          ar: 'قياس فعلي لرسائل الزبائن: متوسط وقت الرد، العروض غير المتابعة والحملات دون قياس عائد.',
          en: 'Measured sample of incoming leads: average response delay, unfollowed quotes, and untracked ad spend.',
        },
      },
      {
        code: '03 · PRIORITÉS CHIFFRÉES',
        title: {
          fr: 'Classement des pertes par impact financier',
          ar: 'ترتيب نقاط التسرب المالي حسب الأولوية',
          en: 'Leaks Ranked by Financial Impact',
        },
        note: {
          fr: 'Estimation chiffrée des marges récupérables à 30 et 90 jours avant toute décision d’investissement.',
          ar: 'تقدير مرقم للهوامش القابلة للاسترجاع خلال 30 و90 يوماً قبل اتخاذ أي قرار إنفاق.',
          en: 'Quantified estimate of recoverable margin at 30 and 90 days before committing any rollout budget.',
        },
      },
      {
        code: '04 · OPTIONS PHASE 2',
        title: {
          fr: '2 à 3 scénarios d’intervention chiffrés',
          ar: 'خياران أو ثلاثة للتنفيذ بميزانية محددة',
          en: '2 to 3 Costed Rollout Options',
        },
        note: {
          fr: 'Comparatif clair : ce qui change dès la semaine 1, qui est formé sur poste, budget fixe et durée exacte.',
          ar: 'مقارنة واضحة: ما يتغير منذ الأسبوع الأول، من يتم تدريبه، الميزانية الثابتة والمدة الدقيقة.',
          en: 'Clear side-by-side: week-1 quick fixes, staff training scope, fixed budget, and exact timeline.',
        },
      },
    ],
  },
  caseTemplateTitle: {
    fr: 'Scénarios types d’intervention',
    ar: 'نماذج مسار التدخل حسب القطاع',
    en: 'Sector Deployment Scenarios',
  },
  caseTemplates: [
    {
      id: 'scenario-dist',
      tag: {
        fr: '01 · Distribution & Commerce',
        ar: '01 · التوزيع والتجارة',
        en: '01 · Distribution & Retail',
      },
      sector: {
        fr: 'Distribution multi-dépôts / Gros',
        ar: 'شركة توزيع متعددة المستودعات',
        en: 'Multi-depot wholesale distribution',
      },
      problem: {
        fr: 'Commandes prises sur WhatsApp, ruptures découvertes après promesse de délai et écarts de caisse.',
        ar: 'طلبيات عبر واتساب، اكتشاف نفاد المخزون بعد الوعد بالتسليم وفروقات في الصندوق.',
        en: 'Orders logged on WhatsApp, stockouts found after promising delivery, and cash discrepancies.',
      },
      action: {
        fr: 'Fiches rôles écrites, plateforme Atrium reliée au stock réel et règle de validation avant départ.',
        ar: 'كتابة الأدوار، ربط منصة أتريوم بالمخزون الفعلي وتثبيت فحص قبل خروج الشحنات.',
        en: 'Written role cards, Atrium app synced to real stock, and mandatory pre-dispatch checks.',
      },
      result: {
        fr: '[Résultat vérifié publié après clôture Phase 4 avec accord client]',
        ar: '[تُنشر النتائج المقاسة بعد إغلاق المرحلة 4 بموافقة العميل]',
        en: '[Verified metrics published after Phase 4 sign-off with client consent]',
      },
      testimonial: {
        fr: 'Format préparé pour nos premiers bilans clients vérifiés et autorisés par écrit.',
        ar: 'نموذج مخصص لتوثيق نتائج عملائنا بعد التحقق الميداني والموافقة الخطية.',
        en: 'Template ready for verified, client-authorized post-Phase 4 case studies.',
      },
    },
    {
      id: 'scenario-health',
      tag: {
        fr: '02 · Santé & Cliniques',
        ar: '02 · العيادات والمراكز الطبية',
        en: '02 · Clinics & Health',
      },
      sector: {
        fr: 'Clinique / Centre médical pluridisciplinaire',
        ar: 'عيادة طبية متعددة التخصصات',
        en: 'Multi-specialty medical clinic',
      },
      problem: {
        fr: 'Messages publicitaires sans rappel rapide, rendez-vous non confirmés à J-1 et planning sur papier.',
        ar: 'رسائل إعلانية دون اتصال سريع، مواعيد غير مؤكدة قبل 24 ساعة وتنظيم ورقي.',
        en: 'Ad messages without fast callbacks, unconfirmed T-24h appointments, and paper schedules.',
      },
      action: {
        fr: 'Scripts d’accueil, alerte rappel 15 min sur plateforme et protocole de confirmation J-1.',
        ar: 'دليل استقبال، تنبيه رد خلال 15 دقيقة على المنصة وبروتوكول تأكيد المواعيد قبل 24 ساعة.',
        en: 'Reception scripts, 15-min callback queue on platform, and T-24h confirmation workflow.',
      },
      result: {
        fr: '[Taux de présence & conversion publiés uniquement sur dossier validé]',
        ar: '[تُنشر نسب الحضور والتحويل فقط بعد اعتماد الملف من الإدارة]',
        en: '[Attendance & conversion figures published only upon verified sign-off]',
      },
      testimonial: {
        fr: 'Chaque indicateur de clinique est mesuré sur les dossiers réels entre Phase 1 et Phase 4.',
        ar: 'كل مؤشر يُقاس فعلياً من سجلات العيادة بين المرحلة 1 والمرحلة 4.',
        en: 'Every clinic metric is audited directly from real logs between Phase 1 and Phase 4.',
      },
    },
    {
      id: 'scenario-industry',
      tag: {
        fr: '03 · Industrie & Ateliers',
        ar: '03 · المصانع والورشات',
        en: '03 · Industry & Workshops',
      },
      sector: {
        fr: 'Atelier de fabrication sur mesure / Production',
        ar: 'ورشة تصنيع وتفصيل أو وحدة إنتاج',
        en: 'Custom fabrication workshop / Light manufacturing',
      },
      problem: {
        fr: 'Devis longs, perte d’informations entre vente et atelier, et retards sur les livraisons.',
        ar: 'بطء إعداد العروض، ضياع التفاصيل بين المبيعات والورشة وتأخر التسليم.',
        en: 'Slow quoting, lost specs between sales and workshop, and missed delivery dates.',
      },
      action: {
        fr: 'Manuel écrit des étapes de fabrication, fiches de suivi atelier et formation des chefs d’équipe.',
        ar: 'دليل مكتوب لمراحل التصنيع، بطاقات تتبع للورشة وتكوين رؤساء الفرق.',
        en: 'Written production manual, workshop tracking cards, and supervisor training.',
      },
      result: {
        fr: '[Délais et marges avant/après publiés après validation écrite]',
        ar: '[تُنشر مقارنة الآجال والهوامش بعد المصادقة الخطية للعميل]',
        en: '[Before/after lead times and margins published after written client approval]',
      },
      testimonial: {
        fr: 'L’objectif : que le passage devis → atelier → livraison tienne sans appels d’urgence.',
        ar: 'الهدف: أن يسير المسار من العرض إلى الورشة ثم التسليم دون اتصالات طوارئ.',
        en: 'Built so quotes move to workshop and delivery without daily firefighting calls.',
      },
    },
  ] as ProofCaseTemplateItem[],
  pilotOffer: {
    title: {
      fr: 'Programme Entreprises Pilotes · Places limitées',
      ar: 'برنامج المؤسسات النموذجية · أماكن محدودة',
      en: 'Pilot Client Program · Limited Slots',
    },
    desc: {
      fr: 'Nous retenons 3 entreprises par mois pour un Diagnostic complet sur site (8–10 jours ouvrés), intégralement déductible si vous lancez la Restructuration Complète.',
      ar: 'نستقبل 3 مؤسسات شهرياً للتشخيص الميداني الشامل (خلال 8–10 أيام عمل)، مع خصم تكلفته بالكامل عند الانطلاق في إعادة الهيكلة.',
      en: 'We accept 3 companies per month for a full On-Site Diagnostic (8–10 working days), 100% credited toward Full Restructure.',
    },
  },
};

export const CONTACT_COPY = {
  eyebrow: {
    fr: 'Démarrer',
    ar: 'ابدأ الآن',
    en: 'Get Started',
  },
  h1: {
    fr: 'Réservez votre diagnostic sur site (8–10 jours) ou échangeons sur votre situation.',
    ar: 'احجز تشخيصك الميداني (8–10 أيام) أو تواصل معنا لدراسة وضع شركتك.',
    en: 'Book your 8–10 day on-site diagnostic or discuss your current bottlenecks.',
  },
  h1Highlight: {
    fr: 'Réservez votre diagnostic sur site (8–10 jours)',
    ar: 'احجز تشخيصك الميداني (8–10 أيام)',
    en: 'Book your 8–10 day on-site diagnostic',
  },
  sub: {
    fr: 'Remplissez ces 5 champs. Un responsable d’intervention vous rappelle sous 24h ouvrées pour cadrer la visite sur place.',
    ar: 'املأ هذه الخانات الخمس وسيتصل بك مسؤول التدخل خلال 24 ساعة عمل لتنسيق المعاينة الميدانية.',
    en: 'Fill in these 5 fields. A practice lead will call you back within 24 business hours to schedule your on-site visit.',
  },
  validationError: {
    fr: 'Merci de renseigner votre nom, votre entreprise, un numéro joignable et une courte description de votre besoin.',
    ar: 'يرجى إدخال الاسم، اسم الشركة، رقم هاتف صحيح ووصف مختصر للوضع الحالي.',
    en: 'Please enter your name, business name, valid phone number, and a brief note on your challenge.',
  },
  whatsappPrefill: {
    fr: 'Bonjour Atrium, je souhaite échanger au sujet d’un diagnostic sur site (8–10 jours).',
    ar: 'مرحباً أتريوم، أود الاستفسار عن حجز التشخيص الميداني (8–10 أيام).',
    en: 'Hello Atrium, I would like to discuss booking an 8–10 day on-site diagnostic.',
  },
  whatsappLabel: {
    fr: 'Écrire sur WhatsApp',
    ar: 'تواصل عبر واتساب',
    en: 'Message on WhatsApp',
  },
  successTitle: {
    fr: 'Demande enregistrée avec succès',
    ar: 'تم استلام طلبك بنجاح',
    en: 'Request received',
  },
  successBody: {
    fr: 'Votre demande a bien été transmise à notre équipe. Nous vous rappelons sous 24h ouvrées.',
    ar: 'وصل طلبك إلى فريقنا وسنتصل بك خلال 24 ساعة عمل.',
    en: 'Your request has been logged with our team. We will call you back within 24 business hours.',
  },
  submitting: {
    fr: 'Envoi en cours...',
    ar: 'جاري الإرسال...',
    en: 'Sending...',
  },
  submit: {
    fr: 'Envoyer ma demande de diagnostic',
    ar: 'إرسال طلب التشخيص',
    en: 'Request Diagnostic Call',
  },
  fields: {
    name: { fr: 'Nom complet', ar: 'الاسم الكامل', en: 'Full name' },
    business: { fr: 'Entreprise & Ville', ar: 'اسم الشركة والولاية', en: 'Company & City' },
    phone: { fr: 'Téléphone / WhatsApp', ar: 'رقم الهاتف / واتساب', en: 'Phone / WhatsApp' },
    email: { fr: 'Email (optionnel)', ar: 'البريد الإلكتروني (اختياري)', en: 'Email (optional)' },
    packageLabel: { fr: 'Formule souhaitée', ar: 'الباقة المطلوبة', en: 'Package of interest' },
    message: {
      fr: 'Quel est votre blocage principal aujourd’hui ?',
      ar: 'ما هو التحدي أو العائق الأساسي اليوم؟',
      en: 'What is your main bottleneck today?',
    },
  },
  teamSection: {
    eyebrow: {
      fr: 'Pôles d’intervention',
      ar: 'أقسام التدخل الميداني',
      en: 'Practice Teams',
    },
    title: {
      fr: 'Trois pôles complémentaires sur le terrain.',
      ar: 'ثلاثة أقسام متكاملة في الميدان.',
      en: 'Three specialized field practices.',
    },
    members: [
      {
        id: 'ops-practice',
        namePlaceholder: {
          fr: 'Pôle Organisation & Opérations',
          ar: 'قسم التنظيم والعمليات الداخلية',
          en: 'Operations & Structure Practice',
        },
        rolePlaceholder: {
          fr: 'Audit terrain · Rôles & Procédures écrites',
          ar: 'التدقيق الميداني · الأدوار والإجراءات المكتوبة',
          en: 'On-Site Audit · Written Roles & SOPs',
        },
        scope: {
          fr: 'Observation sur place, rédaction des fiches de poste, réorganisation des flux atelier/stock et remise du manuel d’exploitation.',
          ar: 'معاينة ميدانية، كتابة بطاقات المهام، تنظيم تدفق الورشة والمخزون وتسليم دليل التشغيل.',
          en: 'On-site observation, role card drafting, stock/workshop flow design, and operating manual handover.',
        },
      },
      {
        id: 'sales-practice',
        namePlaceholder: {
          fr: 'Pôle Ventes & Acquisition',
          ar: 'قسم المبيعات والإعلانات',
          en: 'Sales & Paid Ads Practice',
        },
        rolePlaceholder: {
          fr: 'Scripts · Rappel 15 min · Campagnes mesurées',
          ar: 'نصوص البيع · رد خلال 15 دقيقة · حملات مقاسة',
          en: 'Sales Scripts · 15-Min Callbacks · Measured Ads',
        },
        scope: {
          fr: 'Mise en place des scripts de réponse, relances de devis, création de contenu orienté vente et suivi des campagnes jusqu’à l’encaissement.',
          ar: 'بناء نصوص الرد على الزبائن، متابعة العروض، محتوى مخصص للبيع وربط الإعلانات بالتحصيل الفعلي.',
          en: 'Response scripts, quote follow-up discipline, sales content, and ad campaigns tied to collected cash.',
        },
      },
      {
        id: 'platform-practice',
        namePlaceholder: {
          fr: 'Pôle Plateforme & Formation Terrain',
          ar: 'قسم المنصة والتدريب الميداني',
          en: 'Platform & On-Site Training Practice',
        },
        rolePlaceholder: {
          fr: 'Paramétrage 16 secteurs · Formation poste par poste',
          ar: 'تهيئة 16 قطاعاً · تدريب عملي لكل موظف',
          en: '16-Sector Setup · Hands-On Seat Training',
        },
        scope: {
          fr: 'Configuration bilingue (FR/AR) de l’outil Atrium, déploiement multi-agences/multi-entreprises et formation pratique sur chaque poste.',
          ar: 'تهيئة منصة أتريوم باللغتين (عربية/فرنسية)، ضبط تعدد الفروع والشركات وتكوين كل موظف في منصبه.',
          en: 'Bilingual (FR/AR) Atrium configuration, multi-branch/multi-business setup, and hands-on workstation training.',
        },
      },
    ] as TeamRolePlaceholderItem[],
  },
};
