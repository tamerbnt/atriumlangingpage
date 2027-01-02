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

export const ABOUT_FILM_MEDIA = {
  exhaustion: {
    src: '/src/assets/images/film/about_film_exhaustion_1798533955971.webp',
    src1080: '/src/assets/images/film/about_film_exhaustion_1798533955971_1080.webp',
    width: 1200,
  },
  copying: {
    src: '/src/assets/images/film/about_film_m2_1798533953083.webp',
    src1080: '/src/assets/images/film/about_film_m2_1798533953083_1080.webp',
    width: 1200,
  },
  challenge: {
    src: '/src/assets/images/film/about_film_challenge_1798533954562.webp',
    src1080: '/src/assets/images/film/about_film_challenge_1798533954562_1080.webp',
    width: 1200,
  },
  builders: {
    src: '/src/assets/images/film/about_promise_builders_1798533974989.webp',
    src1080: '/src/assets/images/film/about_promise_builders_1798533974989_1080.webp',
    width: 1200,
  },
  goal: {
    src: '/src/assets/images/film/about_film_goal_1798533955099.webp',
    src1080: '/src/assets/images/film/about_film_goal_1798533955099_1080.webp',
    width: 1200,
  },
  insideWalls: {
    src: '/src/assets/images/film/about_promise_side_v3_1798534991428.webp',
    src1080: '/src/assets/images/film/about_promise_side_v3_1798534991428_1080.webp',
    width: 1376,
  },
  groundTruth: {
    src: '/src/assets/images/film/about_film_ground_truth_1798533972809.webp',
    src1080: '/src/assets/images/film/about_film_ground_truth_1798533972809_1080.webp',
    width: 1200,
  },
  teams: {
    src: '/src/assets/images/film/about_film_clarity_1798533973581.webp',
    src1080: '/src/assets/images/film/about_film_clarity_1798533973581_1080.webp',
    width: 1200,
  },
  beyondDeal: {
    src: '/src/assets/images/film/about_promise_beyond_1798533975721.webp',
    src1080: '/src/assets/images/film/about_promise_beyond_1798533975721_1080.webp',
    width: 1200,
  },
} as const;

export type FilmTransitionMode = 'cut' | 'slug-black' | 'dissolve';
export type FilmCameraMode = 'locked' | 'push-subtle' | 'push-slow' | 'pull-slow';
export type FilmTextRevealMode = 'mask' | 'focus';
export type FilmScaleMode = 'hero' | 'intimate';
export type FilmTextZone = 'upper' | 'lower';

export interface AboutFilmFrame {
  id: string;
  statement: LocalizedText;
  /** Full-size WebP asset (<= 220KB). Original JPGs remain in src/assets/images for other pages. */
  image: string;
  /** Mobile 1080w WebP asset for responsive srcset. */
  image1080: string;
  /** Natural width of the full-size image for accurate srcset descriptor. */
  imageWidth: number;
  imageAlt: LocalizedText;
  objectPosition: string;
  /** Focal origin for motivated tripod camera movement (constant linear velocity, 120ms ease-to-rest). */
  focalOrigin: string;
  /** Disciplined cinema transition entering this shot. */
  transitionIn: FilmTransitionMode;
  /** Dead-black slug duration (88–123ms per side) or single dissolve duration (780ms). */
  transitionMs: number;
  /** Motivated camera motion — max 5 moving shots across the entire film; all others dead locked. */
  camera: FilmCameraMode;
  /** Typography reveal: 'mask' everywhere except Scene 11 finale ('focus'). */
  textReveal: FilmTextRevealMode;
  /** Visual scale contrast: hero statements vs intimate observations. */
  scale: FilmScaleMode;
  /** Lowest-detail negative space zone selected per orientation so text never sits on the subject. */
  textZone: {
    landscape: FilmTextZone;
    portrait: FilmTextZone;
  };
  /** Optional fixed override duration (ms) for intentional film exceptions (06 goal, 11 finale floor). */
  fixedDurationMs?: number;
  /** Minimum duration floor (ms), applied on top of 1.1s + 0.28s * words. */
  minDurationMs: number;
  /** Optional early text exit (ms before cut) so the bare room stares back in silence. */
  earlyTextOutMs?: number;
  /** Baked per-scene CSS color grade (progressive saturation 0.70 -> 0.92, no soft-light wash layer). */
  grade: string;
}

export interface CapabilityColumn {
  id: string;
  title: LocalizedText;
  items: LocalizedText[];
}

export const ABOUT_FILM_FRAMES: AboutFilmFrame[] = [
  // 02 — Exhaustion (Act I: Pressure, narrowing push, mirrors Scene 11 exactly)
  {
    id: 'exhaustion',
    statement: {
      en: 'Most businesses were never designed. They piled up.',
      // needs_review: FR/AR draft provided for native review
      fr: 'La plupart des entreprises n’ont jamais été conçues. Elles se sont accumulées.',
      ar: 'معظم الشركات لم تُصمَّم يوماً. بل تراكمت.',
    },
    image: ABOUT_FILM_MEDIA.exhaustion.src,
    image1080: ABOUT_FILM_MEDIA.exhaustion.src1080,
    imageWidth: ABOUT_FILM_MEDIA.exhaustion.width,
    imageAlt: {
      en: 'Brushed steel table crowded with dog-eared folders, crumpled slips, and half-empty coffee glass beside one untouched black notebook',
      fr: 'Table en acier encombrée de dossiers cornés, reçus froissés et verre de café face à un carnet noir intact',
      ar: 'طاولة فولاذية مزدحمة بملفات متعبة وإيصالات مجعّدة وكوب قهوة بجانب دفتر أسود لم يُلمس',
    },
    objectPosition: '50% 48%',
    focalOrigin: '50% 48%',
    transitionIn: 'slug-black',
    transitionMs: 200,
    camera: 'push-slow',
    textReveal: 'mask',
    scale: 'intimate',
    textZone: { landscape: 'upper', portrait: 'lower' },
    minDurationMs: 4000,
    grade: 'contrast(1.13) saturate(0.70) brightness(0.92)',
  },
  // 03 — Cost (human cost with local currency)
  {
    id: 'copying',
    statement: {
      en: 'Hours leak. Dinars leak. Sleep goes first.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Les heures fuient. Les dinars fuient. Le sommeil part en premier.',
      ar: 'الساعات تتسرّب. والدنانير تتسرّب. والنوم أول ما يضيع.',
    },
    image: ABOUT_FILM_MEDIA.copying.src,
    image1080: ABOUT_FILM_MEDIA.copying.src1080,
    imageWidth: ABOUT_FILM_MEDIA.copying.width,
    imageAlt: {
      en: 'Two identical worn kraft folders overlapping crookedly beside a blunt pencil on a brushed steel cube in hard side flash',
      fr: 'Deux dossiers kraft identiques posés de travers à côté d’un crayon émoussé sur un cube en acier',
      ar: 'ملفان متطابقان متداخلان بغير نظام بجانب قلم غير مبري على طاولة فولاذية',
    },
    objectPosition: '50% 48%',
    focalOrigin: '48% 50%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'locked',
    textReveal: 'mask',
    scale: 'intimate',
    textZone: { landscape: 'upper', portrait: 'upper' },
    minDurationMs: 3100,
    grade: 'contrast(1.13) saturate(0.73) brightness(0.93)',
  },
  // 04 — Clearing (starts the table motif)
  {
    id: 'challenge',
    statement: {
      en: 'So we begin by clearing the table.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Alors nous commençons par dégager la table.',
      ar: 'لذلك نبدأ بإخلاء الطاولة.',
    },
    image: ABOUT_FILM_MEDIA.challenge.src,
    image1080: ABOUT_FILM_MEDIA.challenge.src1080,
    imageWidth: ABOUT_FILM_MEDIA.challenge.width,
    imageAlt: {
      en: 'Hand in a cream linen sleeve pushing aside a rubber-banded bundle of aged curled paper slips on the steel table',
      fr: 'Main en manche de lin crème écartant une liasse de vieux papiers ficelés sur la table en acier',
      ar: 'يد بكمّ كتاني فاتح تبعد حزمة أوراق قديمة مربوطة عن الطاولة الفولاذية',
    },
    objectPosition: '50% 48%',
    focalOrigin: '50% 44%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'locked',
    textReveal: 'mask',
    scale: 'hero',
    textZone: { landscape: 'upper', portrait: 'lower' },
    minDurationMs: 3100,
    grade: 'contrast(1.11) saturate(0.78) brightness(0.95)',
  },
  // 05 — Structure (geometric match-cut partner into Scene 06 sun shaft)
  {
    id: 'no-handoffs',
    statement: {
      en: 'Then we draw the structure, one straight line at a time.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Puis nous dessinons la structure, un trait droit après l’autre.',
      ar: 'ثم نرسم البنية، خطاً مستقيماً بعد خط.',
    },
    image: ABOUT_FILM_MEDIA.builders.src,
    image1080: ABOUT_FILM_MEDIA.builders.src1080,
    imageWidth: ABOUT_FILM_MEDIA.builders.width,
    imageAlt: {
      en: 'Hands in a mustard knit sleeve drawing a crisp straight line along a steel ruler onto thick white paper',
      fr: 'Mains en pull moutarde traçant une ligne droite nette le long d’une règle en acier',
      ar: 'يدان بكنزة خردلية ترسمان خطاً مستقيماً دقيقاً بمسطرة فولاذية على ورق أبيض سميك',
    },
    objectPosition: '50% 50%',
    focalOrigin: '52% 52%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'locked',
    textReveal: 'mask',
    scale: 'hero',
    textZone: { landscape: 'lower', portrait: 'lower' },
    minDurationMs: 4200,
    grade: 'contrast(1.09) saturate(0.83) brightness(0.96)',
  },
  // 06 — Seeing (daylight breath exception: 3.8s, early word exit, pull-out release)
  {
    id: 'goal',
    statement: {
      en: 'And the owner finally sees the whole business.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Et le dirigeant voit enfin toute son entreprise.',
      ar: 'وأخيراً يرى صاحب العمل مشروعه كاملاً.',
    },
    image: ABOUT_FILM_MEDIA.goal.src,
    image1080: ABOUT_FILM_MEDIA.goal.src1080,
    imageWidth: ABOUT_FILM_MEDIA.goal.width,
    imageAlt: {
      en: 'Sharp diagonal shaft of morning light crossing herringbone parquet toward a clean steel table and single black notebook',
      fr: 'Rayon de lumière matinale traversant le parquet vers une table en acier dégagée et un carnet noir',
      ar: 'شعاع شمس صباحي يعبر الأرضية الخشبية نحو طاولة فولاذية هادئة ودفتر أسود',
    },
    objectPosition: '50% 50%',
    focalOrigin: '52% 52%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'pull-slow',
    textReveal: 'mask',
    scale: 'hero',
    textZone: { landscape: 'upper', portrait: 'upper' },
    fixedDurationMs: 3800,
    minDurationMs: 3800,
    earlyTextOutMs: 680,
    grade: 'contrast(1.07) saturate(0.87) brightness(0.98)',
  },
];

export const ABOUT_PROMISE_FRAMES: AboutFilmFrame[] = [
  // 08 — Inside Walls (Act IV: Inside the Room — "we" and "you" voice shift)
  {
    id: 'inside-walls',
    statement: {
      en: 'We work inside your walls. Your people become our people.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Nous travaillons dans vos murs. Vos équipes deviennent notre équipe.',
      ar: 'نعمل داخل ميدانكم، ويصبح فريقكم فريقنا.',
    },
    image: ABOUT_FILM_MEDIA.insideWalls.src,
    image1080: ABOUT_FILM_MEDIA.insideWalls.src1080,
    imageWidth: ABOUT_FILM_MEDIA.insideWalls.width,
    imageAlt: {
      en: 'Three colleagues working shoulder-to-shoulder over an open ledger inside a real Algiers workshop and warehouse floor',
      fr: 'Trois collègues réunis côte à côte autour d’un registre ouvert dans un véritable atelier et entrepôt à Alger',
      ar: 'ثلاثة زملاء يعملون جنباً إلى جنب حول سجل مفتوح داخل ورشة ومخزن حقيقي في الجزائر العاصمة',
    },
    objectPosition: '50% 42%',
    focalOrigin: '50% 44%',
    transitionIn: 'slug-black',
    transitionMs: 200,
    camera: 'push-subtle',
    textReveal: 'mask',
    scale: 'hero',
    textZone: { landscape: 'lower', portrait: 'lower' },
    minDurationMs: 3900,
    grade: 'contrast(1.08) saturate(0.86) brightness(0.96)',
  },
  // 09 — Table payoff (pays off the table from Scene 04)
  {
    id: 'ground-truth',
    statement: {
      en: 'Now put what’s broken on the table. Face it together.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Posez maintenant ce qui bloque sur la table. Regardons-le ensemble.',
      ar: 'ضعوا الآن ما يتعطّل على الطاولة، وواجهوه معاً.',
    },
    image: ABOUT_FILM_MEDIA.groundTruth.src,
    image1080: ABOUT_FILM_MEDIA.groundTruth.src1080,
    imageWidth: ABOUT_FILM_MEDIA.groundTruth.width,
    imageAlt: {
      en: 'Hand pointing plainly at a creased white sheet beside a thick maroon ledger and folded eyeglasses on brushed steel',
      fr: 'Main désignant une feuille pliée à côté d’un registre bordeaux et de lunettes posées sur l’acier',
      ar: 'يد تشير بوضوح إلى ورقة مطوية بجانب سجل عنّابي ونظارة موضوعة على الفولاذ',
    },
    objectPosition: '50% 42%',
    focalOrigin: '48% 42%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'locked',
    textReveal: 'mask',
    scale: 'intimate',
    textZone: { landscape: 'lower', portrait: 'lower' },
    minDurationMs: 3900,
    grade: 'contrast(1.08) saturate(0.88) brightness(0.95)',
  },
  // 10 — Outcome (two parallel outcomes delivering "Yours to Keep", pull-out release)
  {
    id: 'teams',
    statement: {
      en: 'A team that trusts its numbers. A business that runs without us.',
      // needs_review: FR/AR draft provided for native review
      fr: 'Une équipe qui fait confiance à ses chiffres. Une entreprise qui tourne sans nous.',
      ar: 'فريق يثق بأرقامه. ومشروع يعمل من دوننا.',
    },
    image: ABOUT_FILM_MEDIA.teams.src,
    image1080: ABOUT_FILM_MEDIA.teams.src1080,
    imageWidth: ABOUT_FILM_MEDIA.teams.width,
    imageAlt: {
      en: 'Two collaborators seen quietly from behind agreeing over a crisp clean sheet and closed black notebook on steel',
      fr: 'Deux collaborateurs vus de dos en accord calme devant une feuille nette et un carnet noir sur l’acier',
      ar: 'شريكان من الخلف في هدوء ووضوح أمام ورقة منظمة ودفتر أسود مغلق على الفولاذ',
    },
    objectPosition: '50% 48%',
    focalOrigin: '50% 46%',
    transitionIn: 'cut',
    transitionMs: 0,
    camera: 'pull-slow',
    textReveal: 'mask',
    scale: 'intimate',
    textZone: { landscape: 'upper', portrait: 'lower' },
    minDurationMs: 4500,
    grade: 'contrast(1.06) saturate(0.91) brightness(0.97)',
  },
  // 11 — Beyond Deal (exact reverse mirror of Scene 02, ONLY dissolve, ONLY focus reveal, >= 5.4s)
  {
    id: 'beyond-deal',
    statement: {
      en: 'We don’t show up for a contract. We show up for what you’re building.',
      fr: 'Nous ne venons pas pour un contrat. Nous venons pour ce que vous bâtissez.',
      ar: 'لا نحضر من أجل عقد. نحن نحضر من أجل ما تبنونه.',
    },
    image: ABOUT_FILM_MEDIA.beyondDeal.src,
    image1080: ABOUT_FILM_MEDIA.beyondDeal.src1080,
    imageWidth: ABOUT_FILM_MEDIA.beyondDeal.width,
    imageAlt: {
      en: 'Two closed hardcover notebooks stacked cleanly beside folded glasses on the steel cube in front of an empty oxblood chair',
      fr: 'Deux carnets fermés empilés proprement avec des lunettes sur le cube en acier devant le fauteuil bordeaux vide',
      ar: 'دفتران مغلقان مرتبان بهدوء بجانب نظارة على الطاولة الفولاذية أمام الكرسي الجلدي الفارغ',
    },
    objectPosition: '50% 48%',
    focalOrigin: '50% 48%',
    transitionIn: 'dissolve',
    transitionMs: 780,
    camera: 'pull-slow',
    textReveal: 'focus',
    scale: 'hero',
    textZone: { landscape: 'upper', portrait: 'lower' },
    minDurationMs: 5400,
    grade: 'contrast(1.07) saturate(0.92) brightness(0.96)',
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
    // needs_review: AR draft provided for native review
    ar: ['علينا أن نبني.', 'ولكم أن تحتفظوا.'],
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
  filmControls: {
    play: { en: 'Play', fr: 'Lecture', ar: 'تشغيل' },
    pause: { en: 'Pause', fr: 'Pause', ar: 'إيقاف' },
    skip: { en: 'Skip', fr: 'Passer', ar: 'تخطّي' },
    replay: { en: 'Replay', fr: 'Revoir', ar: 'إعادة' },
    scroll: { en: 'Scroll', fr: 'Défiler', ar: 'مرّر' },
    playingHint: {
      en: 'Film playing — tap Skip to scroll',
      fr: 'Film en lecture — touchez Passer pour défiler',
      ar: 'الفيلم قيد العرض — اضغط تخطّي للتمرير',
    },
  },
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

/* ──────────────────────────────────────────────────────────────────────────
 * Who We Are — 56s Reference-Aligned Video Montage Manifest
 *
 * Uses the 26 curated local MP4 clips in /public/assets/aistudio/ plus the
 * sunlit `about_film_goal` still for the final circle-close push.
 * All trims, crops, filters, nested PiP stacks, and audio modes match the
 * reviewed cut plan derived from the two reference films.
 * ────────────────────────────────────────────────────────────────────────── */

export const FILM_CLIPS = {
  e1Library: '/film/e1_library.mp4',
  e2Ledger: '/film/e2_ledger.mp4',
  a01Manager: '/film/a01_manager.mp4',
  a02Espresso: '/film/a02_espresso.mp4',
  a03EyeBlink: '/film/a03_eye_blink.mp4',
  a04Receipt: '/film/a04_receipt.mp4',
  a05Switch: '/film/a05_switch.mp4',
  a06Parent: '/film/a06_parent.mp4',
  a08Runner: '/film/a08_runner.mp4',
  a09Sweat: '/film/a09_sweat.mp4',
  a10Doctor: '/film/a10_doctor.mp4',
  a11Squint: '/film/a11_squint.mp4',
  a12PhoneDown: '/film/a12_phone_down.mp4',
  b13WomanLight: '/film/b13_woman_light.mp4',
  b14Shutter: '/film/b14_shutter.mp4',
  b15Athlete: '/film/b15_athlete.mp4',
  b16RunnerTape: '/film/b16_runner_tape.mp4',
  b16Cyclist: '/film/b16_cyclist.mp4',
  b16bExpo: '/film/b16b_expo.mp4',
  b17Rooftop: '/film/b17_rooftop.mp4',
  b18TableTail: '/film/b18_table_tail.mp4',
  b19Forge: '/film/b19_forge.mp4',
  b20Notebook: '/film/b20_notebook.mp4',
  b21EyeSun: '/film/b21_eye_sun.mp4',
  b22Heart: '/film/b22_heart.mp4',
  b23Brain: '/film/b23_brain.mp4',
  b24Embrace: '/film/b24_embrace.mp4',
  b25Huddle: '/film/b25_huddle.mp4',
  n1Rain: '/film/n1_rain.mp4',
  n2Breeze: '/film/n2_breeze.mp4',
  bridgeEarth: '/film/bridge_earth_sunrise.mp4',
  // New zero-duplicate 16mm/35mm shots (n_team_exit audio track stripped with -an)
  nColdCoffee: '/film/n_cold_coffee.mp4',
  nMissedDinner: '/film/n_missed_dinner.mp4',
  nSilentCar: '/film/n_silent_car.mp4',
  nPredawnLock: '/film/n_predawn_lock.mp4',
  nPhoneBuzz: '/film/n_phone_buzz.mp4',
  nCeiling3am: '/film/n_ceiling_3am.mp4',
  nHomecoming: '/film/n_homecoming.mp4',
  nTeamExit: '/film/n_team_exit.mp4',
  nCloudsBridge: '/film/n_clouds_bridge.mp4',
  nWolvesIce: '/film/n_wolves_ice.mp4',
  // Batch 1 verified generated scenes (10 keepers)
  m01ScaleDark: '/film/m01_scale_dark.mp4',
  m02ChildHand: '/film/m02_child_hand_s8.mp4',
  m04EyeFlash: '/film/m04_eye_flash.mp4',
  m05CandleMemory: '/film/m05_candle_memory.mp4',
  m07TremblingHand: '/film/m07_trembling_hand.mp4',
  m10BareShoulders: '/film/m10_bare_shoulders.mp4',
  p3DoorBlast: '/film/p3_02_door_blast.mp4',
  p3DawnGasp: '/film/p3_04_dawn_gasp.mp4',
  p3CrowsSnap: '/film/p3_05_crows_snap.mp4',
  p3IrStormPines: '/film/p3_08_ir_storm_pines.mp4',
  // Batch 2 verified generated scenes (16 videos + 5 smooth 2K motion plates)
  m06TideRecede: '/film/m06_tide_recede.mp4',
  m08MothBulb: '/film/m08_moth_bulb.mp4',
  m09DarkAsphalt: '/film/m09_dark_asphalt.mp4',
  p3CrimsonCells: '/film/p3_01_crimson_cells.mp4',
  p3FaceWater: '/film/p3_03_face_water.mp4',
  p3LightningCrack: '/film/p3_06_lightning_crack.mp4',
  p3HotIron: '/film/p3_07_hot_iron.mp4',
  p3PupilDrag: '/film/p3_09_pupil_drag.mp4',
  p3JawSwallow: '/film/p3_10_jaw_swallow.mp4',
  p3NegCeilingEyes: '/film/p3_11_negative_branch_eyes.mp4',
  p3Starlings: '/film/p3_12_starling_compress.mp4',
  p3LoneTreeSnow: '/film/p3_13_lone_tree_snow.mp4',
  p3ForearmBeam: '/film/p3_14_forearm_beam.mp4',
  p3RopeRain: '/film/p3_15_rope_rain.mp4',
  s01GlacialIce: '/film/s01_glacial_ice.mp4',
  p5CollarboneSun: '/film/p5_01_collarbone_sun.mp4',
  p5CurtainSky: '/film/p5_03_curtain_sky.mp4',
  p5ShouldersDrop: '/film/p5_04_shoulders_drop.mp4',
  p5SteadyEyes: '/film/p5_05_steady_eyes.mp4',
  p5TwoShadows: '/film/p5_06_two_shadows.mp4',
  p5SunPalmLeaves: '/film/p5_08_sun_palm_leaves.mp4',
  // Batch 3 final 4 scenes (35 / 35 complete!)
  m03FrostGlass: '/film/m03_frost_glass.mp4',
  p3EmberRain: '/film/p3_16_ember_rain.mp4',
  p5MirrorLake: '/film/p5_02_mirror_lake.mp4',
  p5HandsOak: '/film/p5_07_hands_oak.mp4',
  // New P2 universal memorial stack (5/5 verified 1280x720 4.032s clips)
  mMem0Spark: '/film/m_mem0_spark.mp4',
  mMem1People: '/film/m_mem1_people.mp4',
  mMem2Win: '/film/m_mem2_win.mp4',
  mMem3Hands: '/film/m_mem3_hands.mp4',
  mMem4FirstYes: '/film/m_mem4_firstyes.mp4',
} as const;

export type MontageAudioMode = 'keep' | 'soft' | 'mute';
export type MontageFilterPreset =
  | 'none'
  | 's8-gold'
  | 'rev-70s'
  | 'crisp-35mm'
  | 'amber-print'
  | 'macro-pop'
  | 'mono-matte'
  | 'cold-slate'
  | 'heat-ember'
  | 'neg-ir'
  | 'thermal-rage'
  | 'dark-press'
  | 'clean-day'
  | 'archive'
  | 'memory-8mm'
  | 'memorial-16mm'
  | 'sage-archive'
  | 'daylight'
  | 'duotone-crema'
  | 'duotone-rose'
  | 'duotone-huddle'
  | 'negative-bw'
  | 'infrared-wash'
  | 'thermal-ember'
  | 'mono-high'
  | 'oxblood-push'
  | 'warm-glow';

export interface MontageClipRef {
  src: string;
  trimStart: number;
  cropScale?: number;
  objectPosition?: string;
  audioMode?: MontageAudioMode;
  audioVolume?: number;
  filter?: MontageFilterPreset;
  playbackRate?: number;
  logoVignette?: boolean;
}

export type MontageBeatKind =
  | 'countdown'
  | 'entrance'
  | 'ref-question'
  | 'counter-load'
  | 'mem-stack'
  | 'paper-slip'
  | 'still-awake'
  | 'hinge-script'
  | 'proof-wall'
  | 'outline-fill-word'
  | 'full-clip'
  | 'contained-clip'
  | 'black-out'
  | 'dim-out'
  | 'ref-stack'
  | 'ref-reset'
  | 'sprocket-intro'
  | 'duotone-crema'
  | 'marker-strike'
  | 'terracotta-eye'
  | 'infrared-bleach'
  | 'negative-burn'
  | 'nested-stack'
  | 'leader-bridge'
  | 'thermal-fight'
  | 'pixel-bridge'
  | 'pupil-marquee'
  | 'heart-stack'
  | 'brain-slash'
  | 'proof-collage'
  | 'thermal-embrace'
  | 'huddle-repeat'
  | 'masked-word'
  | 'sunlit-still'
  | 'end-card';

export type FilmPartId = 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6' | 'p7' | 'p8';

export interface FilmPartRules {
  script: string;
  framing: string;
  cuts: string;
  sound: string;
  locked: ReadonlyArray<string>;
}

const enOnly = (text: string): LocalizedText => ({ en: text, fr: text, ar: text });

export const FILM_PARTS: ReadonlyArray<{
  id: FilmPartId;
  shortLabel: string;
  label: string;
  rules: FilmPartRules;
}> = [
  {
    id: 'p1',
    shortLabel: 'P1',
    label: 'Walk',
    rules: {
      script: 'Silent walk as the book opens — zero words, zero text.',
      framing: 'Raw full-bleed library walk (0% grain) → pure black breath.',
      cuts: '5.50s walk + 1.20s black breath (6.70s total).',
      sound: 'Natural footsteps and room air fading to silence.',
      locked: [
        'Raw bookend — filter: none, zero grain, zero vignette.',
        'Native 1.0× speed — zero slow-motion stretching.',
      ],
    },
  },
  {
    id: 'p2',
    shortLabel: 'P2',
    label: 'Hook',
    rules: {
      script: '"What’s in a business?" → "It’s never just numbers."',
      framing: 'Pure black + 5% dust. Monospace analog counter rolls 000 → 365.',
      cuts: '3.00s question + 2.80s counter load (5.80s total).',
      sound: 'Quiet key ticks → Super-8 camera latch click, whir, and gate lock on 365.',
      locked: [
        'Counter explicitly rolls 000 → 365 before memory stack.',
        'English-only editorial serif + IBM Plex Mono.',
      ],
    },
  },
  {
    id: 'p3',
    shortLabel: 'P3',
    label: 'Memory',
    rules: {
      script: '"It’s the spark. The hands that built it. And the first yes." (12 words, 2.22 w/s)',
      framing: '5-layer persistent stack (L0–L4) with 5 distinct film stocks, SVG black-floor lift, soft-light grain, ZERO captions.',
      cuts: '0.40s / 0.42s / 0.40s / 0.42s / 3.76s (5.40s total).',
      sound: '4 projector shutter ticks on L0–L3 slams + soft analog bed + warm leak at 17.5–17.9s.',
      locked: [
        'NO beige haze veil and NO blur/sepia mud.',
        'NO thermal heat on L3 hands — thermal-rage is reserved for 35.1s.',
        'Zero captions on any of the 5 memory layers.',
      ],
    },
  },
  {
    id: 'p4',
    shortLabel: 'P4',
    label: 'Weight',
    rules: {
      script: '"Then it grew..." → "Some days it’s quiet / EVERYTHING / HOME" → "control" → "You just carry it."',
      framing: 'Room literally shrinks (BAND → WIN-70 → WIN-60 → WIN-52 → WIN-44) → #F5F2EC paper slip → FULL thermal-rage 1st reveal.',
      cuts: '3.70s / 2.20s / 2.50s / 2.60s / 4.20s / 2.00s / 2.80s (20.00s total).',
      sound: '0.30s hush dips before 23.8s & 35.1s; rain J-cut before 26.3s; paper slide on 33.1s.',
      locked: [
        'CSS/SVG #F5F2EC paper card — control slowly slips off bottom edge.',
        '35.1s thermal-rage is the FIRST thermal reveal in the film.',
        'No "TRUTH:" prefix — just "You just carry it."',
      ],
    },
  },
  {
    id: 'p5',
    shortLabel: 'P5',
    label: 'Repeat',
    rules: {
      script: 'Zero VO. Only "STILL AWAKE ×4" (#B8471E) on b22_heart.',
      framing: 'FULL (0.76s ×6) → WIN-70 (0.40s ×6) → WIN-44 (0.36s ×4) → b22_heart → smooth dim → black vacuum.',
      cuts: '4.56s / 2.40s / 1.44s / 1.20s / 0.15s dim / 0.85s vacuum (10.60s total).',
      sound: 'Accelerating pulse → 0.30s hush → -13 dB sub thump + low-pass sweep → -48 dB dead silence.',
      locked: [
        'Minimum 0.36s per cut (≤ 2.78 cuts/s).',
        'ZERO whiteFlash strobing anywhere.',
        'Calm 0.85s crossfades when prefers-reduced-motion is active.',
      ],
    },
  },
  {
    id: 'p6',
    shortLabel: 'P6',
    label: 'Help',
    rules: {
      script: '"STOP FOR A SECOND. Look at you." → "You built it..." → "Should it?" → "Joy. / Relief. / Pride." → "YOUR OWN NAME BACK."',
      framing: 'Black hinge → WIN-60 clean daylight → black chime → left/center/right WIN (FULL on mobile) → ONLY growing frame WIN-60 → FULL.',
      cuts: '4.30s / 1.60s / 3.00s / 2.60s / 0.90s / 1.20s ×3 / 2.40s (18.40s total).',
      sound: '1.5s bass/guitar riser at 51.3s → playDoorOpenChime() at 60.0s → VO J-cut at 64.0s + 0.3s hush.',
      locked: [
        'Allura script used ONCE in the entire film: "Look at you."',
        '64.5s (p5_05_steady_eyes) is the ONLY growing frame in the film.',
        '2.4s hold on steady eyes so the closing VO breathes cleanly.',
      ],
    },
  },
  {
    id: 'p7',
    shortLabel: 'P7',
    label: 'We',
    rules: {
      script: '"That’s what we fight for." → "Systems that hold." → "Teams that stay." → "A life that’s yours."',
      framing: 'Simultaneous 7-tile WALL collage → FULL hold → FULL outline→filled STAY → FULL dusk breath.',
      cuts: '2.10s / 2.10s / 2.10s / 2.60s (8.90s total).',
      sound: '0.15s inhale dip at 66.75s → crisp percussion snap at 66.9s → gentle taper.',
      locked: [
        'Sole occurrence of "we" in the entire film.',
        'All 7 collage tiles play simultaneously with subtle forward drift.',
      ],
    },
  },
  {
    id: 'p8',
    shortLabel: 'P8',
    label: 'End',
    rules: {
      script: '"Now… remember yourself." → ATRIUM.',
      framing: 'Pure black → raw full-bleed e2_ledger (0% grain) → black + ATRIUM + thin #B8471E hairline.',
      cuts: '1.30s black / 4.00s raw ledger / 4.50s wordmark (9.80s total).',
      sound: 'One fading warm chord (-20 → -50 dB) + natural raw wood book-close thud.',
      locked: [
        'Raw bookend — filter: none, zero grain, zero vignette.',
        'Single accent hairline beneath ATRIUM in #B8471E.',
      ],
    },
  },
];

export type FilmCadreShape =
  | 'band'
  | 'win-70'
  | 'win-60'
  | 'win-52'
  | 'win-44'
  | 'win-left'
  | 'win-center'
  | 'win-right'
  | 'card'
  | 'wall'
  | 'soft-box'
  | 'tall-pillar'
  | 'wide-strip'
  | 'archival-4-3'
  | 'tight-box'
  | 'tiny-center'
  | 'nostalgic-8mm'
  | 'echo-sandwich'
  | 'wide-banner';

export interface FilmMontageBeat {
  id: string;
  part: FilmPartId;
  kind: MontageBeatKind;
  durationMs: number;
  clip?: MontageClipRef;
  clips?: MontageClipRef[];
  image?: string;
  text?: LocalizedText;
  textLeft?: LocalizedText;
  textRight?: LocalizedText;
  textSub?: LocalizedText;
  accentText?: LocalizedText;
  textAlign?: 'left' | 'center' | 'right';
  textStyle?:
    | 'serif-italic'
    | 'condensed'
    | 'micro'
    | 'script'
    | 'split-dual'
    | 'micro-whisper'
    | 'split-terracotta';
  pulse?: boolean;
  pulseVolume?: number;
  stress?: boolean;
  suppressSynthHeartbeat?: boolean;
  fullBleed?: boolean;
  impact?: 'none' | 'soft' | 'hard';
  burnFlash?: boolean;
  whiteFlash?: boolean;
  gateLeak?: 'in' | 'out' | 'both' | 'faint-in';
  progressiveText?: boolean;
  frameShape?: FilmCadreShape;
  growingFrame?: boolean;
  grainOpacity?: number;
  hushTailMs?: number;
  mobileFull?: boolean;
  dust?: boolean;
  echoClip?: MontageClipRef;
}

export const PROOF_COLLAGE_IMAGES: readonly string[] = [
  '/src/assets/images/scenario_shop_transformed_1797119525431.webp',
  '/src/assets/images/case_industrial_algeria_1796997242836.webp',
  '/src/assets/images/sector_medical_clinic_1797731310786.webp',
  '/src/assets/images/scenario_training_whiteboard_1797119524021.webp',
  '/src/assets/images/sector_logistics_hub_1797731311778.webp',
  '/src/assets/images/method_team_workshop_1797976495430.jpg',
];

export interface ScriptVoCue {
  lines: string[];
  tone: string;
  silent?: boolean;
  hidden?: boolean;
}

/**
 * Locked English-only Master Script VO guide — 8 Parts · 85.6s (01:25.6) · 1.0× native speed.
 * Sole "we" appears in Part 7 (`p7-wall` — "That’s what we fight for.").
 */
export const SCRIPT_VO_CUES: Record<string, ScriptVoCue> = {
  // ── P1 · WALK (6.70s) ────────────────────────────────────────────────────
  'e1-library': { lines: [], tone: 'RAW', silent: true, hidden: true },
  'p1-black-breath': { lines: ['[Footsteps fade to silence]'], tone: 'SILENCE', silent: true },

  // ── P2 · HOOK & CAMERA LOAD (5.80s) ──────────────────────────────────────
  'p2-question': { lines: ['What’s in a business?'], tone: 'WHISPER' },
  'p2-counter': { lines: ['It’s never just numbers.'], tone: 'HOOK' },

  // ── P3 · MEMORY (5.40s — 12 words, 2.22 w/s) ─────────────────────────────
  'p3-mem-0': { lines: ['It’s the spark.'], tone: 'WARM' },
  'p3-mem-1': { lines: ['[Layer 1 · first team]'], tone: 'STACK', silent: true },
  'p3-mem-2': { lines: ['The hands that built it.'], tone: 'WARM' },
  'p3-mem-3': { lines: ['[Layer 3 · hands building]'], tone: 'STACK', silent: true },
  'p3-mem-4': { lines: ['And the first yes.'], tone: 'BRIGHT' },

  // ── P4 · WEIGHT (20.00s) ─────────────────────────────────────────────────
  'p4-beam': { lines: ['Then it grew. And nobody warned you.'], tone: 'HEAVY' },
  'p4-tide': { lines: ['Some days it’s quiet.'], tone: 'COLD' },
  'p4-iron': { lines: ['Some days it takes everything.'], tone: 'IMPACT' },
  'p4-storm': { lines: ['Some days it follows you home —'], tone: 'TIGHT' },
  'p4-water': { lines: ['even when you swear you left it at the door.'], tone: 'HOLLOW' },
  'p4-paper': { lines: ['[Silence — control slips off page]'], tone: 'DROP', silent: true },
  'p4-carry': { lines: ['You just carry it.'], tone: 'PEAK' },

  // ── P5 · REPETITION (10.60s — zero VO) ───────────────────────────────────
  'p5-p1-hand': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p1-cells': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p1-lightning': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p1-jaw': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p1-pupil': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p1-blink': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p5-p2-hand': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p2-cells': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p2-lightning': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p2-jaw': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p2-pupil': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p2-blink': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p5-p3-hand': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p5-p3-lightning': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p5-p3-jaw': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p5-p3-blink': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p5-heart': { lines: ['[STILL AWAKE ×4 — low-pass heartbeat]'], tone: 'THUMP', silent: true, hidden: true },
  'p5-dim': { lines: [], tone: 'DIM', silent: true, hidden: true },
  'p5-vacuum': { lines: ['[Dead vacuum — -48 dB]'], tone: 'SILENCE', silent: true },

  // ── P6 · HELP & TURN (18.40s) ────────────────────────────────────────────
  'p6-hinge': { lines: ['Stop for a second. Look at you.'], tone: 'HINGE' },
  'p6-hands': { lines: ['You built it.'], tone: 'WARM' },
  'p6-lake': { lines: ['You don’t have to disappear inside it.'], tone: 'OPEN' },
  'p6-curtain': { lines: ['It shouldn’t break when you rest.'], tone: 'HONEST' },
  'p6-should-it': { lines: ['Should it?'], tone: 'SMILE' },
  'p6-joy': { lines: ['Joy.'], tone: 'OPEN' },
  'p6-relief': { lines: ['Relief.'], tone: 'OPEN' },
  'p6-pride': { lines: ['Pride.'], tone: 'OPEN' },
  'p6-eyes': { lines: ['…and your own name back.'], tone: 'RESOLVE' },

  // ── P7 · WE (8.90s — sole "we") ──────────────────────────────────────────
  'p7-wall': { lines: ['That’s what we fight for.'], tone: 'SNAP' },
  'p7-hold': { lines: ['Systems that hold.'], tone: 'STEADY' },
  'p7-stay': { lines: ['Teams that stay.'], tone: 'WARM' },
  'p7-life': { lines: ['A life that’s yours.'], tone: 'EXHALE' },

  // ── P8 · END (9.80s) ─────────────────────────────────────────────────────
  'p8-black': { lines: ['[Fading warm chord]'], tone: 'SILENCE', silent: true },
  'e2-ledger-finale': { lines: ['Now… remember yourself.'], tone: 'WHISPER' },
  'p8-wordmark': { lines: ['[Black — ATRIUM]'], tone: 'SILENCE', silent: true },
};

export const ATRIUM_MONTAGE_BEATS: FilmMontageBeat[] = [
  // ── PART 1 · WALK (0.0 – 6.7s · 6.70s) ───────────────────────────────────
  {
    id: 'e1-library',
    part: 'p1',
    kind: 'entrance',
    durationMs: 5500,
    clip: {
      src: FILM_CLIPS.e1Library,
      trimStart: 0.0,
      cropScale: 1.0,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.9,
    },
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p1-black-breath',
    part: 'p1',
    kind: 'black-out',
    durationMs: 1200,
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },

  // ── PART 2 · HOOK & CAMERA LOAD (6.7 – 12.5s · 5.80s) ────────────────────
  {
    id: 'p2-question',
    part: 'p2',
    kind: 'ref-question',
    durationMs: 3000,
    text: enOnly('What’s in a business?'),
    fullBleed: true,
    dust: true,
    grainOpacity: 0.05,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p2-counter',
    part: 'p2',
    kind: 'counter-load',
    durationMs: 2800,
    text: enOnly('It’s never just numbers.'),
    fullBleed: true,
    dust: true,
    grainOpacity: 0.05,
    pulse: false,
    impact: 'none',
  },

  // ── PART 3 · MEMORY STACK (12.5 – 17.9s · 5.40s · ZERO captions) ─────────
  {
    id: 'p3-mem-0',
    part: 'p3',
    kind: 'mem-stack',
    durationMs: 400,
    clip: {
      src: FILM_CLIPS.mMem0Spark,
      trimStart: 0.0,
      cropScale: 1.06,
      objectPosition: '50% 45%',
      playbackRate: 1.0,
      filter: 's8-gold',
      audioMode: 'mute',
    },
    frameShape: 'nostalgic-8mm',
    grainOpacity: 0.28,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p3-mem-1',
    part: 'p3',
    kind: 'mem-stack',
    durationMs: 420,
    clip: {
      src: FILM_CLIPS.mMem1People,
      trimStart: 0.0,
      cropScale: 1.08,
      objectPosition: '50% 38%',
      playbackRate: 1.0,
      filter: 'rev-70s',
      audioMode: 'mute',
    },
    frameShape: 'nostalgic-8mm',
    grainOpacity: 0.26,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p3-mem-2',
    part: 'p3',
    kind: 'mem-stack',
    durationMs: 400,
    clip: {
      src: FILM_CLIPS.mMem2Win,
      trimStart: 0.0,
      cropScale: 1.08,
      objectPosition: '50% 42%',
      playbackRate: 1.0,
      filter: 'crisp-35mm',
      audioMode: 'mute',
    },
    frameShape: 'nostalgic-8mm',
    grainOpacity: 0.1,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p3-mem-3',
    part: 'p3',
    kind: 'mem-stack',
    durationMs: 420,
    clip: {
      src: FILM_CLIPS.mMem3Hands,
      trimStart: 0.0,
      cropScale: 1.08,
      objectPosition: '50% 44%',
      playbackRate: 1.0,
      filter: 'amber-print',
      audioMode: 'mute',
    },
    frameShape: 'nostalgic-8mm',
    grainOpacity: 0.18,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p3-mem-4',
    part: 'p3',
    kind: 'mem-stack',
    durationMs: 3760,
    clip: {
      src: FILM_CLIPS.mMem4FirstYes,
      trimStart: 0.0,
      cropScale: 1.1,
      objectPosition: '46% 38%',
      playbackRate: 1.0,
      filter: 'macro-pop',
      audioMode: 'mute',
    },
    frameShape: 'nostalgic-8mm',
    gateLeak: 'out',
    grainOpacity: 0.14,
    pulse: false,
    impact: 'none',
  },

  // ── PART 4 · THE WEIGHT (17.9 – 37.9s · 20.00s · shrinking room) ─────────
  {
    id: 'p4-beam',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 3700,
    clip: {
      src: FILM_CLIPS.p3ForearmBeam,
      trimStart: 0.2,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'mono-matte',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    frameShape: 'band',
    gateLeak: 'in',
    grainOpacity: 0.18,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p4-tide',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.m06TideRecede,
      trimStart: 0.2,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'cold-slate',
      audioMode: 'soft',
      audioVolume: 0.4,
    },
    frameShape: 'win-70',
    textLeft: enOnly('Some days it’s'),
    textRight: enOnly('quiet.'),
    textStyle: 'split-dual',
    hushTailMs: 300,
    grainOpacity: 0.12,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p4-iron',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 2500,
    clip: {
      src: FILM_CLIPS.p3HotIron,
      trimStart: 0.2,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'heat-ember',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    frameShape: 'win-60',
    textSub: enOnly('Some days it takes'),
    accentText: enOnly('EVERYTHING'),
    textStyle: 'split-terracotta',
    grainOpacity: 0.15,
    pulse: false,
    impact: 'hard',
  },
  {
    id: 'p4-storm',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 2600,
    clip: {
      src: FILM_CLIPS.p3IrStormPines,
      trimStart: 0.2,
      cropScale: 1.05,
      playbackRate: 1.0,
      filter: 'neg-ir',
      audioMode: 'soft',
      audioVolume: 0.5,
    },
    frameShape: 'win-52',
    textSub: enOnly('Some days it follows you'),
    text: enOnly('HOME'),
    textStyle: 'split-terracotta',
    grainOpacity: 0.24,
    pulse: false,
    impact: 'soft',
  },
  {
    id: 'p4-water',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 4200,
    clip: {
      src: FILM_CLIPS.p3FaceWater,
      trimStart: 0.1,
      cropScale: 1.05,
      playbackRate: 1.0,
      filter: 'cold-slate',
      audioMode: 'soft',
      audioVolume: 0.4,
    },
    frameShape: 'win-44',
    grainOpacity: 0.12,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p4-paper',
    part: 'p4',
    kind: 'paper-slip',
    durationMs: 2000,
    text: enOnly('control'),
    frameShape: 'card',
    hushTailMs: 300,
    grainOpacity: 0.12,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p4-carry',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.m10BareShoulders,
      trimStart: 0.2,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'thermal-rage',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: enOnly('You just carry it.'),
    textStyle: 'serif-italic',
    fullBleed: true,
    grainOpacity: 0.15,
    pulse: false,
    impact: 'hard',
  },

  // ── PART 5 · REPETITION (37.9 – 48.5s · 10.60s · ZERO VO, >=0.36s floor) ──
  {
    id: 'p5-p1-hand', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.m07TremblingHand, trimStart: 0.2, cropScale: 1.04, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.4 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p1-cells', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.p3CrimsonCells, trimStart: 0.3, cropScale: 1.06, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p1-lightning', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.p3LightningCrack, trimStart: 0.2, cropScale: 1.05, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.45 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p1-jaw', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.p3JawSwallow, trimStart: 0.2, cropScale: 1.05, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p1-pupil', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.p3PupilDrag, trimStart: 0.3, cropScale: 1.08, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p1-blink', part: 'p5', kind: 'full-clip', durationMs: 760,
    clip: { src: FILM_CLIPS.a03EyeBlink, trimStart: 0.2, cropScale: 1.05, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    fullBleed: true, stress: true, grainOpacity: 0.2, impact: 'none',
  },

  {
    id: 'p5-p2-hand', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.m07TremblingHand, trimStart: 1.0, cropScale: 1.12, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.4 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p2-cells', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.p3CrimsonCells, trimStart: 1.1, cropScale: 1.14, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p2-lightning', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.p3LightningCrack, trimStart: 1.0, cropScale: 1.12, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.4 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p2-jaw', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.p3JawSwallow, trimStart: 1.0, cropScale: 1.14, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p2-pupil', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.p3PupilDrag, trimStart: 1.1, cropScale: 1.16, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p2-blink', part: 'p5', kind: 'contained-clip', durationMs: 400,
    clip: { src: FILM_CLIPS.a03EyeBlink, trimStart: 1.0, cropScale: 1.12, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-70', stress: true, grainOpacity: 0.2, impact: 'none',
  },

  {
    id: 'p5-p3-hand', part: 'p5', kind: 'contained-clip', durationMs: 360,
    clip: { src: FILM_CLIPS.m07TremblingHand, trimStart: 1.8, cropScale: 1.2, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-44', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p3-lightning', part: 'p5', kind: 'contained-clip', durationMs: 360,
    clip: { src: FILM_CLIPS.p3LightningCrack, trimStart: 1.8, cropScale: 1.2, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-44', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p3-jaw', part: 'p5', kind: 'contained-clip', durationMs: 360,
    clip: { src: FILM_CLIPS.p3JawSwallow, trimStart: 1.8, cropScale: 1.2, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-44', stress: true, grainOpacity: 0.2, impact: 'none',
  },
  {
    id: 'p5-p3-blink', part: 'p5', kind: 'contained-clip', durationMs: 360,
    clip: { src: FILM_CLIPS.a03EyeBlink, trimStart: 1.8, cropScale: 1.2, filter: 'dark-press', audioMode: 'soft', audioVolume: 0.35 },
    frameShape: 'win-44', stress: true, hushTailMs: 300, grainOpacity: 0.2, impact: 'none',
  },

  {
    id: 'p5-heart',
    part: 'p5',
    kind: 'still-awake',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.b22Heart,
      trimStart: 0.2,
      cropScale: 1.08,
      playbackRate: 1.0,
      filter: 'mono-matte',
      audioMode: 'mute',
    },
    text: enOnly('STILL AWAKE'),
    frameShape: 'win-44',
    grainOpacity: 0.16,
    stress: false,
    suppressSynthHeartbeat: true,
    impact: 'hard',
  },
  {
    id: 'p5-dim',
    part: 'p5',
    kind: 'dim-out',
    durationMs: 150,
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p5-vacuum',
    part: 'p5',
    kind: 'black-out',
    durationMs: 850,
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },

  // ── PART 6 · HELP & TURN (48.5 – 66.9s · 18.40s) ─────────────────────────
  {
    id: 'p6-hinge',
    part: 'p6',
    kind: 'hinge-script',
    durationMs: 4300,
    textSub: enOnly('STOP FOR A SECOND.'),
    text: enOnly('Look at you.'),
    fullBleed: true,
    dust: true,
    grainOpacity: 0.05,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p6-hands',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 1600,
    clip: {
      src: FILM_CLIPS.p5HandsOak,
      trimStart: 0.1,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.5,
    },
    text: enOnly('You built it.'),
    textStyle: 'serif-italic',
    frameShape: 'win-60',
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.55,
    impact: 'none',
  },
  {
    id: 'p6-lake',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 3000,
    clip: {
      src: FILM_CLIPS.p5MirrorLake,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    text: enOnly('You don’t have to disappear inside it.'),
    textStyle: 'serif-italic',
    frameShape: 'win-60',
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.5,
    impact: 'none',
  },
  {
    id: 'p6-curtain',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 2600,
    clip: {
      src: FILM_CLIPS.p5CurtainSky,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    text: enOnly('It shouldn’t break when you rest.'),
    textStyle: 'serif-italic',
    frameShape: 'win-60',
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.45,
    impact: 'none',
  },
  {
    id: 'p6-should-it',
    part: 'p6',
    kind: 'black-out',
    durationMs: 900,
    text: enOnly('Should it?'),
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p6-joy',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.p5SunPalmLeaves,
      trimStart: 0.1,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: enOnly('Joy.'),
    textAlign: 'left',
    textStyle: 'serif-italic',
    frameShape: 'win-left',
    mobileFull: true,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.65,
    impact: 'none',
  },
  {
    id: 'p6-relief',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.p5ShouldersDrop,
      trimStart: 0.1,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: enOnly('Relief.'),
    textAlign: 'center',
    textStyle: 'serif-italic',
    frameShape: 'win-center',
    mobileFull: true,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.65,
    impact: 'none',
  },
  {
    id: 'p6-pride',
    part: 'p6',
    kind: 'contained-clip',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.b16RunnerTape,
      trimStart: 0.2,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: enOnly('Pride.'),
    textAlign: 'right',
    textStyle: 'serif-italic',
    frameShape: 'win-right',
    mobileFull: true,
    hushTailMs: 300,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.65,
    impact: 'none',
  },
  {
    id: 'p6-eyes',
    part: 'p6',
    kind: 'full-clip',
    durationMs: 2400,
    clip: {
      src: FILM_CLIPS.p5SteadyEyes,
      trimStart: 0.1,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    text: enOnly('YOUR OWN NAME BACK.'),
    textStyle: 'condensed',
    frameShape: 'win-60',
    growingFrame: true,
    gateLeak: 'faint-in',
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.45,
    impact: 'none',
  },

  // ── PART 7 · WE (66.9 – 75.8s · 8.90s · sole "we") ───────────────────────
  {
    id: 'p7-wall',
    part: 'p7',
    kind: 'proof-wall',
    durationMs: 2100,
    clips: [
      { src: FILM_CLIPS.b20Notebook, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.b18TableTail, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.b14Shutter, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.b24Embrace, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.b25Huddle, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.p5TwoShadows, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
      { src: FILM_CLIPS.b19Forge, trimStart: 0.1, filter: 'clean-day', audioMode: 'mute' },
    ],
    text: enOnly('THAT’S WHAT WE FIGHT FOR'),
    frameShape: 'wall',
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.85,
    impact: 'hard',
  },
  {
    id: 'p7-hold',
    part: 'p7',
    kind: 'full-clip',
    durationMs: 2100,
    clip: {
      src: FILM_CLIPS.p5CollarboneSun,
      trimStart: 0.1,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.5,
    },
    textSub: enOnly('HOLD · HOLD · HOLD'),
    text: enOnly('Systems that hold.'),
    textStyle: 'micro-whisper',
    fullBleed: true,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.72,
    impact: 'none',
  },
  {
    id: 'p7-stay',
    part: 'p7',
    kind: 'outline-fill-word',
    durationMs: 2100,
    clip: {
      src: FILM_CLIPS.b25Huddle,
      trimStart: 0.3,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: enOnly('STAY'),
    textSub: enOnly('Teams that stay.'),
    fullBleed: true,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.65,
    impact: 'none',
  },
  {
    id: 'p7-life',
    part: 'p7',
    kind: 'full-clip',
    durationMs: 2600,
    clip: {
      src: FILM_CLIPS.p5TwoShadows,
      trimStart: 0.2,
      cropScale: 1.02,
      playbackRate: 1.0,
      filter: 'clean-day',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    text: enOnly('A life that’s yours.'),
    textStyle: 'serif-italic',
    fullBleed: true,
    grainOpacity: 0.08,
    pulse: true,
    pulseVolume: 0.32,
    impact: 'none',
  },

  // ── PART 8 · THE END (75.8 – 85.6s · 9.80s · RAW bookend) ────────────────
  {
    id: 'p8-black',
    part: 'p8',
    kind: 'black-out',
    durationMs: 1300,
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'e2-ledger-finale',
    part: 'p8',
    kind: 'entrance',
    durationMs: 4000,
    clip: {
      src: FILM_CLIPS.e2Ledger,
      trimStart: 0.0,
      cropScale: 1.0,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.92,
    },
    text: enOnly('Now… remember yourself.'),
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p8-wordmark',
    part: 'p8',
    kind: 'black-out',
    durationMs: 4500,
    text: enOnly('ATRIUM'),
    fullBleed: true,
    grainOpacity: 0,
    pulse: false,
    impact: 'none',
  },
];
