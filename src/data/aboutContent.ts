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
