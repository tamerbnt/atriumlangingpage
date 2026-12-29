import { LocalizedText } from '../types';

export const ABOUT_MEDIA = {
  hero: '/src/assets/images/about_hero_manifesto_1798533157292.jpg',
  filmM1: '/src/assets/images/about_film_m1_1798533952834.jpg',
  filmM2: '/src/assets/images/about_film_m2_1798533953083.jpg',
  filmM3: '/src/assets/images/about_film_m3_1798533954255.jpg',
  filmChallenge: '/src/assets/images/about_film_challenge_1798533954562.jpg',
  filmGoal: '/src/assets/images/about_film_goal_1798533955099.jpg',
  filmExhaustion: '/src/assets/images/about_film_exhaustion_1798533955971.jpg',
  filmUnity: '/src/assets/images/about_film_unity_1798533956296.jpg',
  filmGroundTruth: '/src/assets/images/about_film_ground_truth_1798533972809.jpg',
  filmClarity: '/src/assets/images/about_film_clarity_1798533973581.jpg',
  promiseSide: '/src/assets/images/about_promise_side_v3_1798534991428.jpg',
  promiseBuilders: '/src/assets/images/about_promise_builders_1798533974989.jpg',
  promiseDayOne: '/src/assets/images/about_promise_day_one_1798533976347.jpg',
  promiseBeyond: '/src/assets/images/about_promise_beyond_1798533975721.jpg',
} as const;

export type FilmRevealMode = 'slit' | 'iris' | 'curtain' | 'wide';

export interface AboutFilmFrame {
  id: string;
  statement: LocalizedText;
  /**
   * Optional Method-page Left · Center · Right midline micro-type triplet.
   * When omitted (long emotional confessions), renders as a refined centered
   * cinema whisper subtitle along the horizontal midline.
   */
  midlineParts?: Record<'en' | 'fr' | 'ar', [string, string, string]>;
  image: string;
  imageAlt: LocalizedText;
  objectPosition: string;
  reveal: FilmRevealMode;
  driftDir: 1 | -1;
}

export interface CapabilityColumn {
  id: string;
  title: LocalizedText;
  items: LocalizedText[];
}

export const ABOUT_FILM_FRAMES: AboutFilmFrame[] = [
  {
    id: 'manifesto-1',
    statement: {
      en: 'Business deserves better than guesswork and recycled templates.',
      fr: 'Une entreprise mérite mieux que l’improvisation et les modèles recyclés.',
      ar: 'الأعمال تستحق ما هو أصدق من التخمين والقوالب المكرّرة.',
    },
    midlineParts: {
      en: ['Business deserves better', 'than guesswork', 'and recycled templates.'],
      fr: ['Une entreprise mérite mieux', 'que l’improvisation', 'et les modèles recyclés.'],
      ar: ['الأعمال تستحق', 'ما هو أصدق من التخمين', 'والقوالب المكرّرة.'],
    },
    image: ABOUT_MEDIA.filmM1,
    imageAlt: {
      en: 'Overhead direct-flash view of generic photocopied paper stacks fanned beside a closed black notebook on a brushed steel table',
      fr: 'Vue plongeante au flash de piles de feuilles photocopiées identiques à côté d’un carnet noir fermé sur une table en acier',
      ar: 'لقطة علوية بالفلاش لأوراق منسوخة متشابهة بجانب دفتر أسود مغلق على طاولة فولاذية',
    },
    objectPosition: '50% 50%',
    reveal: 'slit',
    driftDir: 1,
  },
  {
    id: 'manifesto-2',
    statement: {
      en: 'Playing it safe and copying the playbook next door is how good companies quietly lose their edge.',
      fr: 'Copier ce qui se fait à côté est la manière la plus silencieuse de perdre son avantage.',
      ar: 'تقليد ما يفعله الآخرون هو أهدأ طريقة تفقد بها الشركة قوتها.',
    },
    image: ABOUT_MEDIA.filmM2,
    imageAlt: {
      en: 'Two identical worn kraft folders overlapping crookedly beside a blunt pencil on a brushed steel cube in hard side flash',
      fr: 'Deux dossiers kraft identiques posés de travers à côté d’un crayon émoussé sur un cube en acier',
      ar: 'ملفان متطابقان متداخلان بغير نظام بجانب قلم غير مبري على طاولة فولاذية',
    },
    objectPosition: '50% 48%',
    reveal: 'iris',
    driftDir: -1,
  },
  {
    id: 'manifesto-3',
    statement: {
      en: 'When everyone runs the same way, building it properly is the greatest opportunity.',
      fr: 'Quand tout le monde travaille de la même façon, bien construire devient le plus grand avantage.',
      ar: 'حين يسير الجميع بنفس الطريقة، يصبح البناء الصحيح هو أعظم فرصة.',
    },
    midlineParts: {
      en: ['When everyone runs the same way,', 'building it properly is', 'the greatest opportunity.'],
      fr: ['Quand tout le monde travaille ainsi,', 'bien construire devient', 'le plus grand avantage.'],
      ar: ['حين يسير الجميع بنفس الطريقة،', 'يصبح البناء الصحيح', 'هو أعظم فرصة.'],
    },
    image: ABOUT_MEDIA.filmM3,
    imageAlt: {
      en: 'Brushed steel ruler aligning a crisp blank sheet beside a black hardcover notebook and matte pen',
      fr: 'Règle en acier brossé alignant une feuille blanche neuve à côté d’un carnet noir et d’un stylo mat',
      ar: 'مسطرة فولاذية تضبط ورقة بيضاء نقية بجانب دفتر أسود وقلم داكن',
    },
    objectPosition: '50% 50%',
    reveal: 'curtain',
    driftDir: 1,
  },
  {
    id: 'mission-challenge',
    statement: {
      en: 'Help ambitious founders escape the culture of “that’s just how it’s done here.”',
      fr: 'Aider les dirigeants ambitieux à sortir du «\u00A0c’est comme ça qu’on fait ici\u00A0».',
      ar: 'مساعدة المؤسسين الطموحين على تجاوز فكرة «هكذا يُدار الأمر هنا».',
    },
    midlineParts: {
      en: ['Help ambitious founders', 'escape the culture of', '“that’s just how it’s done here.”'],
      fr: ['Aider les dirigeants ambitieux', 'à sortir du', '«\u00A0c’est comme ça qu’on fait ici\u00A0».'],
      ar: ['مساعدة المؤسسين الطموحين', 'على تجاوز فكرة', '«هكذا يُدار الأمر هنا».'],
    },
    image: ABOUT_MEDIA.filmChallenge,
    imageAlt: {
      en: 'Hand in a cream linen sleeve pushing aside a rubber-banded bundle of aged curled paper slips on the steel table',
      fr: 'Main en manche de lin crème écartant une liasse de vieux papiers ficelés sur la table en acier',
      ar: 'يد بكمّ كتاني فاتح تبعد حزمة أوراق قديمة مربوطة عن الطاولة الفولاذية',
    },
    objectPosition: '50% 48%',
    reveal: 'slit',
    driftDir: -1,
  },
  {
    id: 'mission-goal',
    statement: {
      en: 'Build a better way forward.',
      fr: 'Construire une meilleure façon d’avancer.',
      ar: 'بناء طريق أفضل للأمام.',
    },
    midlineParts: {
      en: ['Build', 'a better way', 'forward.'],
      fr: ['Construire', 'une meilleure façon', 'd’avancer.'],
      ar: ['بناء', 'طريق أفضل', 'للأمام.'],
    },
    image: ABOUT_MEDIA.filmGoal,
    imageAlt: {
      en: 'Sharp diagonal shaft of morning light crossing herringbone parquet toward a clean steel table and single black notebook',
      fr: 'Rayon de lumière matinale traversant le parquet vers une table en acier dégagée et un carnet noir',
      ar: 'شعاع شمس صباحي يعبر الأرضية الخشبية نحو طاولة فولاذية هادئة ودفتر أسود',
    },
    objectPosition: '50% 52%',
    reveal: 'wide',
    driftDir: 1,
  },
  {
    id: 'conviction-exhaustion',
    statement: {
      en: 'We’ve spent years watching great businesses drown inside broken systems. Now we’re rewriting how they run.',
      fr: 'Nous avons vu trop de belles entreprises s’épuiser dans de mauvais systèmes. Aujourd’hui, nous réécrivons leur façon de tourner.',
      ar: 'قضينا سنوات نرى شركات قوية تُستنزف داخل أنظمة مكسورة. اليوم نُعيد كتابة طريقة عملها.',
    },
    image: ABOUT_MEDIA.filmExhaustion,
    imageAlt: {
      en: 'Brushed steel table crowded with dog-eared folders, crumpled slips, and half-empty coffee glass beside one untouched black notebook',
      fr: 'Table en acier encombrée de dossiers cornés, reçus froissés et verre de café face à un carnet noir intact',
      ar: 'طاولة فولاذية مزدحمة بملفات متعبة وإيصالات مجعّدة وكوب قهوة بجانب دفتر أسود لم يُلمس',
    },
    objectPosition: '50% 46%',
    reveal: 'slit',
    driftDir: -1,
  },
  {
    id: 'uniting-vision',
    statement: {
      en: 'We’re united by a singular vision to create an unusual kind of company.',
      fr: 'Nous sommes unis par une vision simple\u00A0: bâtir une entreprise d’un autre genre.',
      ar: 'تجمعنا رؤية واحدة: أن نبني شركة مختلفة تماماً عمّا اعتدت عليه.',
    },
    midlineParts: {
      en: ['We’re united', 'by a singular vision', 'to create an unusual kind of company.'],
      fr: ['Nous sommes unis', 'par une vision simple\u00A0:', 'bâtir une entreprise d’un autre genre.'],
      ar: ['تجمعنا رؤية واحدة:', 'أن نبني شركة مختلفة', 'تماماً عمّا اعتدت عليه.'],
    },
    image: ABOUT_MEDIA.filmUnity,
    imageAlt: {
      en: 'Cleared steel table with one open blank notebook squared between two collaborators’ hands in cream linen and mustard knit sleeves',
      fr: 'Table en acier dégagée avec un carnet ouvert entre deux paires de mains en lin crème et pull moutarde',
      ar: 'طاولة فولاذية صافية يتوسطها دفتر مفتوح بين يدي شريكين بقميص فاتح وكنزة خردلية',
    },
    objectPosition: '50% 54%',
    reveal: 'iris',
    driftDir: 1,
  },
  {
    id: 'quote-founders',
    statement: {
      en: 'Nobody needs another speech. What actually lifts the weight is laying what’s broken on the table—and facing it together.',
      fr: 'Personne n’a besoin d’un discours de plus. Ce qui soulage vraiment, c’est de poser ce qui bloque sur la table\u00A0— et de le regarder en face, ensemble.',
      ar: 'لا أحد يحتاج إلى خطاب جديد. ما يزيل الثقل حقاً هو وضع ما يتعطّل على الطاولة، ومواجهته معاً بوضوح.',
    },
    image: ABOUT_MEDIA.filmGroundTruth,
    imageAlt: {
      en: 'Hand pointing plainly at a creased white sheet beside a thick maroon ledger and folded eyeglasses on brushed steel',
      fr: 'Main désignant une feuille pliée à côté d’un registre bordeaux et de lunettes posées sur l’acier',
      ar: 'يد تشير بوضوح إلى ورقة مطوية بجانب سجل عنّابي ونظارة موضوعة على الفولاذ',
    },
    objectPosition: '50% 42%',
    reveal: 'curtain',
    driftDir: -1,
  },
  {
    id: 'quote-teams',
    statement: {
      en: 'When a team stops guessing and finally trusts the numbers in front of them, the whole room changes. That is the work we care about.',
      fr: 'Quand une équipe arrête de deviner et fait enfin confiance aux chiffres devant elle, toute la dynamique change. C’est ce travail-là qui compte.',
      ar: 'حين يتوقف الفريق عن التخمين ويثق أخيراً في الأرقام أمامه، يتغير إيقاع العمل كله. هذا ما نعمل من أجله.',
    },
    image: ABOUT_MEDIA.filmClarity,
    imageAlt: {
      en: 'Two collaborators seen quietly from behind agreeing over a crisp clean sheet and closed black notebook on steel',
      fr: 'Deux collaborateurs vus de dos en accord calme devant une feuille nette et un carnet noir sur l’acier',
      ar: 'شريكان من الخلف في هدوء ووضوح أمام ورقة منظمة ودفتر أسود مغلق على الفولاذ',
    },
    objectPosition: '50% 48%',
    reveal: 'wide',
    driftDir: 1,
  },
];

export const ABOUT_PROMISE_FRAMES: AboutFilmFrame[] = [
  {
    id: 'promise-side-by-side',
    statement: {
      en: 'We step inside your walls, and your people become our people.',
      fr: 'Nous entrons dans vos murs, et vos équipes deviennent notre équipe.',
      ar: 'ندخل داخل ميدانكم، ويصبح فريقكم فريقنا.',
    },
    midlineParts: {
      en: ['We step inside your walls,', 'and your people become', 'our people.'],
      fr: ['Nous entrons dans vos murs,', 'et vos équipes deviennent', 'notre équipe.'],
      ar: ['ندخل داخل ميدانكم،', 'ويصبح فريقكم', 'فريقنا.'],
    },
    image: ABOUT_MEDIA.promiseSide,
    imageAlt: {
      en: 'Three colleagues working shoulder-to-shoulder over an open ledger inside a real Algiers workshop and warehouse floor',
      fr: 'Trois collègues réunis côte à côte autour d’un registre ouvert dans un véritable atelier et entrepôt à Alger',
      ar: 'ثلاثة زملاء يعملون جنباً إلى جنب حول سجل مفتوح داخل ورشة ومخزن حقيقي في الجزائر العاصمة',
    },
    objectPosition: '50% 42%',
    reveal: 'slit',
    driftDir: 1,
  },
  {
    id: 'promise-builders-first',
    statement: {
      en: 'No handoffs. No spectators. Everyone in the room is here to make it hold.',
      fr: 'Aucun relais. Aucun spectateur. Chaque personne présente est là pour que ça tienne.',
      ar: 'بلا وسطاء. بلا متفرجين. كل من في الغرفة هنا ليثبت الأثر.',
    },
    midlineParts: {
      en: ['No handoffs. No spectators.', 'Everyone in the room is here', 'to make it hold.'],
      fr: ['Aucun relais. Aucun spectateur.', 'Chaque personne présente est là', 'pour que ça tienne.'],
      ar: ['بلا وسطاء. بلا متفرجين.', 'كل من في الغرفة هنا', 'ليثبت الأثر.'],
    },
    image: ABOUT_MEDIA.promiseBuilders,
    imageAlt: {
      en: 'Hands in a mustard knit sleeve drawing a crisp straight line along a steel ruler onto thick white paper',
      fr: 'Mains en pull moutarde traçant une ligne droite nette le long d’une règle en acier',
      ar: 'يدان بكنزة خردلية ترسمان خطاً مستقيماً دقيقاً بمسطرة فولاذية على ورق أبيض سميك',
    },
    objectPosition: '50% 48%',
    reveal: 'curtain',
    driftDir: -1,
  },
  {
    id: 'promise-day-one',
    statement: {
      en: 'The work starts the moment we talk. Every detail already counts.',
      fr: 'Le travail commence dès notre premier échange. Chaque détail compte déjà.',
      ar: 'يبدأ العمل من أول حديث. كل تفصيلة تصنع الفارق.',
    },
    midlineParts: {
      en: ['The work starts', 'the moment we talk.', 'Every detail already counts.'],
      fr: ['Le travail commence', 'dès notre premier échange.', 'Chaque détail compte déjà.'],
      ar: ['يبدأ العمل', 'من أول حديث.', 'كل تفصيلة تصنع الفارق.'],
    },
    image: ABOUT_MEDIA.promiseDayOne,
    imageAlt: {
      en: 'Hand cracking open a fresh black hardcover notebook beside a pen and black coffee glass on brushed steel',
      fr: 'Main ouvrant un carnet noir neuf à côté d’un stylo et d’un café sur la table en acier',
      ar: 'يد تفتح دفتراً أسود جديداً بجانب قلم وكوب قهوة على الفولاذ المصقول',
    },
    objectPosition: '50% 42%',
    reveal: 'iris',
    driftDir: 1,
  },
  {
    id: 'promise-beyond-deal',
    statement: {
      en: 'We don’t show up for a contract. We show up for what you’re building.',
      fr: 'Nous ne venons pas pour un contrat. Nous venons pour ce que vous bâtissez.',
      ar: 'لا نحضر من أجل عقد. نحن نحضر من أجل ما تبنونه.',
    },
    midlineParts: {
      en: ['We don’t show up for a contract.', 'We show up for', 'what you’re building.'],
      fr: ['Nous ne venons pas pour un contrat.', 'Nous venons pour', 'ce que vous bâtissez.'],
      ar: ['لا نحضر من أجل عقد.', 'نحن نحضر من أجل', 'ما تبنونه.'],
    },
    image: ABOUT_MEDIA.promiseBeyond,
    imageAlt: {
      en: 'Two closed hardcover notebooks stacked cleanly beside folded glasses on the steel cube in front of an empty oxblood chair',
      fr: 'Deux carnets fermés empilés proprement avec des lunettes sur le cube en acier devant le fauteuil bordeaux vide',
      ar: 'دفتران مغلقان مرتبان بهدوء بجانب نظارة على الطاولة الفولاذية أمام الكرسي الجلدي الفارغ',
    },
    objectPosition: '50% 48%',
    reveal: 'wide',
    driftDir: -1,
  },
];

export const ABOUT_COPY = {
  heroLines: {
    en: ['We Are', 'Atrium'],
    fr: ['Nous sommes', 'Atrium'],
    ar: ['نحن', 'أتريوم'],
  } satisfies Record<'en' | 'fr' | 'ar', [string, string]>,
  capabilitiesHeading: {
    en: 'Our Capabilities',
    fr: 'Nos savoir-faire',
    ar: 'قدراتنا',
  } satisfies LocalizedText,
  anchorLines: {
    en: ['Ours to Build.', 'Yours to Keep.'],
    fr: ['À nous de bâtir.', 'À vous de garder.'],
    ar: ['نبنيه بإتقان.', 'وتحتفظ به لك.'],
  } satisfies Record<'en' | 'fr' | 'ar', [string, string]>,
  closingLine: {
    en: 'Ambitious work deserves honest partners.',
    fr: 'Un travail ambitieux mérite des partenaires honnêtes.',
    ar: 'العمل الطموح يستحق شركاء صادقين.',
  } satisfies LocalizedText,
  closingPrimary: {
    en: 'Start a conversation',
    fr: 'Ouvrir la discussion',
    ar: 'ابدأ المحادثة',
  } satisfies LocalizedText,
  closingSecondary: {
    en: 'Take the Scorecard',
    fr: 'Faire le Scorecard',
    ar: 'ابدأ التقييم',
  } satisfies LocalizedText,
} as const;

/**
 * All 30 Raw Materials capabilities preserved verbatim, layered with Atrium's
 * design/strategy/tech extensions plus a dedicated Operations column.
 */
export const CAPABILITY_COLUMNS: CapabilityColumn[] = [
  {
    id: 'design',
    title: { en: 'Design', fr: 'Design', ar: 'التصميم' },
    items: [
      { en: 'Creative Direction', fr: 'Direction artistique', ar: 'التوجيه الإبداعي' },
      { en: 'Digital Product Design', fr: 'Design de produit numérique', ar: 'تصميم المنتجات الرقمية' },
      { en: 'Brand Design', fr: 'Design de marque', ar: 'تصميم الهوية والعلامة' },
      { en: 'Motion Design', fr: 'Motion design', ar: 'تحريك وتصميم الحركة' },
      { en: 'Experience Design', fr: 'Design d’expérience', ar: 'تصميم التجربة' },
      { en: 'Interaction Design', fr: 'Design d’interaction', ar: 'تصميم التفاعل' },
      { en: 'Visual Design', fr: 'Design visuel', ar: 'التصميم البصري' },
      { en: 'Prototyping', fr: 'Prototypage', ar: 'النماذج الأولية' },
      { en: 'Copywriting', fr: 'Rédaction & conception', ar: 'كتابة المحتوى' },
      { en: 'Video Production', fr: 'Production vidéo', ar: 'إنتاج الفيديو' },
      { en: 'Design Systems', fr: 'Systèmes de design', ar: 'أنظمة التصميم' },
      { en: 'Environmental & Retail Signage', fr: 'Signalétique & espace commercial', ar: 'الهوية المكانية واللافتات' },
    ],
  },
  {
    id: 'strategy',
    title: { en: 'Strategy', fr: 'Stratégie', ar: 'الاستراتيجية' },
    items: [
      { en: 'Product Management', fr: 'Gestion de produit', ar: 'إدارة المنتج' },
      { en: 'Business Analysis', fr: 'Analyse business', ar: 'تحليل الأعمال' },
      { en: 'Product Roadmapping', fr: 'Feuille de route produit', ar: 'خارطة طريق المنتج' },
      { en: 'Ecosystem Strategy', fr: 'Stratégie d’écosystème', ar: 'استراتيجية المنظومة' },
      { en: 'Brand Strategy', fr: 'Stratégie de marque', ar: 'استراتيجية العلامة' },
      { en: 'Consumer Research & Testing', fr: 'Études clients & tests', ar: 'أبحاث واختبارات العملاء' },
      { en: 'Technology Strategy', fr: 'Stratégie technologique', ar: 'الاستراتيجية التقنية' },
      { en: 'Content Strategy', fr: 'Stratégie de contenu', ar: 'استراتيجية المحتوى' },
      { en: 'Optimization Strategy', fr: 'Stratégie d’optimisation', ar: 'استراتيجية التحسين' },
      { en: 'Data Planning', fr: 'Architecture des données', ar: 'تخطيط البيانات' },
      { en: 'Pricing & Margin Strategy', fr: 'Stratégie prix & marges', ar: 'استراتيجية التسعير والهوامش' },
      { en: 'Market Entry & Growth Strategy', fr: 'Croissance & déploiement marché', ar: 'استراتيجية النمو ودخول السوق' },
    ],
  },
  {
    id: 'technology',
    title: { en: 'Technology', fr: 'Technologie', ar: 'التقنية' },
    items: [
      { en: 'Technical Architecture', fr: 'Architecture technique', ar: 'الهندسة التقنية' },
      { en: 'Platform Development', fr: 'Développement de plateforme', ar: 'تطوير المنصات' },
      { en: 'Front End Development', fr: 'Développement front-end', ar: 'تطوير الواجهات الأمامية' },
      { en: 'Back End Development', fr: 'Développement back-end', ar: 'تطوير الأنظمة الخلفية' },
      { en: 'Mobile App Development', fr: 'Développement mobile', ar: 'تطوير تطبيقات الهاتف' },
      { en: 'API & CMS Development', fr: 'Développement API & CMS', ar: 'تطوير الواجهات البرمجية' },
      { en: 'Manual & Automated QA', fr: 'Assurance qualité & tests', ar: 'ضمان الجودة والاختبارات' },
      { en: 'Voice Interfaces', fr: 'Interfaces vocales', ar: 'الواجهات الصوتية' },
      { en: 'Machine Learning', fr: 'Apprentissage automatique', ar: 'تعلّم الآلة' },
      { en: 'Augmented & Mixed Reality', fr: 'Réalité augmentée & mixte', ar: 'الواقع المعزز والمختلط' },
      { en: 'POS, QR & Hardware Workflows', fr: 'Flux caisse, QR & matériel', ar: 'نقاط البيع وQR والأجهزة' },
      { en: 'CRM, ERP & Billing Integrations', fr: 'Intégrations CRM, ERP & facturation', ar: 'ربط CRM وERP والفوترة' },
    ],
  },
  {
    id: 'operations',
    title: { en: 'Operations', fr: 'Opérations', ar: 'العمليات' },
    items: [
      { en: 'On-Site Diagnostic & Audits', fr: 'Diagnostic & audit terrain', ar: 'التشخيص والتدقيق الميداني' },
      { en: 'Cash, Stock & Margin Control', fr: 'Contrôle caisse, stock & marges', ar: 'ضبط الصندوق والمخزون والهوامش' },
      { en: 'Process & SOP Architecture', fr: 'Procédures & standards écrits', ar: 'هندسة الإجراءات واللوائح' },
      { en: 'Role Ownership & Org Design', fr: 'Rôles, mandats & organisation', ar: 'هيكلة الأدوار والمسؤوليات' },
      { en: 'Team Coaching & Rollout', fr: 'Formation pratique & déploiement', ar: 'التدريب الميداني والتشغيل' },
      { en: 'Multi-Branch Standardization', fr: 'Standardisation multi-agences', ar: 'توحيد العمل بين الفروع' },
      { en: 'Sales, Call & WhatsApp Flows', fr: 'Ventes, appels & WhatsApp', ar: 'مسارات المبيعات والاتصال وواتساب' },
      { en: 'Quote & Follow-Up Systems', fr: 'Devis & relances structurées', ar: 'أنظمة العروض والمتابعة' },
      { en: 'Bilingual FR / AR / EN Ops', fr: 'Opérations trilingues FR / AR / EN', ar: 'تشغيل ثلاثي اللغة AR / FR / EN' },
      { en: 'Full Handover & Autonomy', fr: 'Remise complète & autonomie', ar: 'تسليم كامل واستقلالية تامة' },
    ],
  },
];
