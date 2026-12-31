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
} as const;

export type MontageAudioMode = 'keep' | 'soft' | 'mute';
export type MontageFilterPreset =
  | 'none'
  | 'archive'
  | 'memory-8mm'
  | 'sage-archive'
  | 'daylight'
  | 'duotone-crema'
  | 'duotone-rose'
  | 'duotone-huddle'
  | 'negative-bw'
  | 'infrared-wash'
  | 'thermal-rage'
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
  logoVignette?: boolean;
}

export type MontageBeatKind =
  | 'countdown'
  | 'entrance'
  | 'ref-question'
  | 'ref-stack'
  | 'ref-reset'
  | 'sprocket-intro'
  | 'duotone-crema'
  | 'marker-strike'
  | 'terracotta-eye'
  | 'contained-clip'
  | 'infrared-bleach'
  | 'negative-burn'
  | 'nested-stack'
  | 'leader-bridge'
  | 'full-clip'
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
  | 'end-card'
  | 'black-out';

export interface FilmMontageBeat {
  id: string;
  kind: MontageBeatKind;
  durationMs: number;
  /** Primary video clip for single/background beats. */
  clip?: MontageClipRef;
  /** Secondary clip list for nested stacks or masked cuts. */
  clips?: MontageClipRef[];
  /** Optional still image source for sunlit finale. */
  image?: string;
  /** Optional localized text slots depending on beat kind. */
  text?: LocalizedText;
  textLeft?: LocalizedText;
  textRight?: LocalizedText;
  textSub?: LocalizedText;
  textAlign?: 'left' | 'center' | 'right';
  textStyle?: 'serif-italic' | 'condensed' | 'micro' | 'script' | 'split-dual' | 'micro-whisper';
  /** Enables Part B restrained low-passed sub-pulse under fast daylight montage. */
  pulse?: boolean;
  /** Optional pulse level scalar (0..1) so tender Part III shots breathe cleanly. */
  pulseVolume?: number;
  /** Enables escalating Part A tension heartbeat/drone riser that cuts dead silent on the bridge. */
  stress?: boolean;
  /** Suppresses the procedural heartbeat on stress clips that already carry a real recorded heartbeat. */
  suppressSynthHeartbeat?: boolean;
  /** Marks clean silent/contained Part A frames vs full-bleed Part B. */
  fullBleed?: boolean;
  /** Triggers subtle sub-impact thud on entry. */
  impact?: 'none' | 'soft' | 'hard';
  /** Triggers film burn flash entering this beat. */
  burnFlash?: boolean;
  /** Triggers crisp 1–2 frame white optical flash cut entering this beat. */
  whiteFlash?: boolean;
  /** Triggers Screenshot_32-style liquid orange/terracotta gate light-leak + rising white-out flash. */
  gateLeak?: 'in' | 'out' | 'both';
  /** Reveals left/right runner text progressively instead of popping statically. */
  progressiveText?: boolean;
  /** Part A geometric frame preset so consecutive prints vary sharply in aspect ratio. */
  frameShape?: 'wide-strip' | 'archival-4-3' | 'tight-box' | 'tiny-center' | 'nostalgic-8mm' | 'echo-sandwich' | 'wide-banner';
  /** Optional dimmed background echo clip rendered behind sharp foreground print. */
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
  /** Verbatim script lines spoken during this beat (or silent direction inside brackets). */
  lines: string[];
  /** Director delivery note for quick pace/energy scanning. */
  tone: string;
  /** True when the beat intentionally carries no spoken voiceover. */
  silent?: boolean;
  /** True when the script overlay should stay completely hidden during this beat (e.g. silent opening walk). */
  hidden?: boolean;
}

/**
 * Timed Master Script VO guide layered strictly for screening-room measurement.
 * Opening, Part 2, and Crossing match the user's Master Script verbatim; Part 3 matches current cut lines.
 */
export const SCRIPT_VO_CUES: Record<string, ScriptVoCue> = {
  'leader-countdown': {
    lines: ['[Silence — 35mm countdown leader]'],
    tone: 'SILENCE',
    silent: true,
  },
  'e1-library': {
    lines: [],
    tone: 'SILENCE',
    silent: true,
    hidden: true,
  },
  'a00-fincher-cut': {
    lines: ['[Short breath — pause]'],
    tone: 'PAUSE',
    silent: true,
  },
  'ref-question': {
    lines: ['What’s in a business?'],
    tone: 'WHISPER',
  },
  'ref-stack': {
    lines: ['Late again.', 'Keys in the lock.', 'Everyone asleep.'],
    tone: 'WHISPER',
  },
  'mem-doors-open': {
    lines: ['It’s not just the doors you open before the sun comes up.'],
    tone: 'WHISPER',
  },
  'mem-doors-lock': {
    lines: ['Or the ones you lock when the street is dead.'],
    tone: 'WHISPER',
  },
  'mem-money-dark': {
    lines: ['It’s not just the money you count twice in the dark.'],
    tone: 'WHISPER',
  },
  'mem-promises': {
    lines: ['The promises you made to people who believed in you.'],
    tone: 'SOFT',
  },
  'mem-cold-coffee': {
    lines: ['The coffee that went cold three hours ago.'],
    tone: 'SOFT',
  },
  'mem-afraid-calls': {
    lines: ['The calls you’re afraid to miss.'],
    tone: 'SOFT',
  },
  'mem-missed-dinner': {
    lines: ['The dinners you watched happen through a photograph.'],
    tone: 'SOFT',
  },
  'mem-birthdays-tired': {
    lines: ['The birthdays you showed up to tired.'],
    tone: 'SOFT',
  },
  'mem-waiting': {
    lines: ['The waiting.', 'The second-guessing.'],
    tone: 'HYPNOTIC',
  },
  'mem-smile-hands': {
    lines: ['The smile you put on so nobody sees your hands shaking.'],
    tone: 'SOFT',
  },
  'mem-late-nights': {
    lines: ['The late nights.'],
    tone: 'WHISPER',
  },
  'mem-silent-car': {
    lines: ['The quiet car ride home where you don’t even turn the radio on.'],
    tone: 'SOFT',
  },
  'mem-weight-room': {
    lines: ['The weight you carry into every room — and never put down.'],
    tone: 'WHISPER',
  },
  'mem-pause-before-drop': {
    lines: ['[Pause 1.2s — voice drops half a step lower]'],
    tone: 'PAUSE',
    silent: true,
  },
  'ref-reset': {
    lines: ['It’s what keeps you awake…'],
    tone: 'DROP',
  },
  'a02b-marker-strike': {
    lines: ['when nothing you’ve written down holds it together.'],
    tone: 'SHARP',
  },
  'a03-terracotta-eye': {
    lines: ['It’s truth. Isn’t it?'],
    tone: 'COMMAND',
  },
  'a01-raw-texture': {
    lines: ['Raw.'],
    tone: 'HARD',
  },
  'a01-manager': {
    lines: [
      'Honest.',
      'No hiding behind the front door.',
      'No pretending you have it all figured out.',
    ],
    tone: 'HARD',
  },
  'a04-memory-8mm': {
    lines: [
      'Every morning, the same weight hits your chest before your feet even touch the floor.',
      'Every pair of eyes in that room is waiting on you.',
      'One call breaks your whole week.',
      'One mistake stays in your stomach for days.',
    ],
    tone: 'HARD',
  },
  'a06-infrared-bleach': {
    lines: ['[145ms flash splice]'],
    tone: 'SPLICE',
    silent: true,
  },
  'a07-negative-rooftop': {
    lines: ['One missing piece and suddenly everything tilts — sideways.'],
    tone: 'HARD',
  },
  'a08-runner-stress': {
    lines: [
      'Sometimes it doesn’t ask how tired you are.',
      'Sometimes it just takes.',
      'And runs. Without you.',
    ],
    tone: 'DRIVE',
  },
  'a09-nested-buzz': {
    lines: ['Faster. Louder. Closer.'],
    tone: 'FAST',
  },
  'a10-phone-buzz': {
    lines: ['The phone lights up — you answer.', 'It rings again — you answer.'],
    tone: 'FAST',
  },
  'a12-phone-down': {
    lines: [
      'You fix it today. It breaks tomorrow.',
      'You lie down to sleep — and your mind won’t let you leave the room.',
    ],
    tone: 'TENSE',
  },
  'a13-ceiling-3am': {
    lines: [
      'It’s 2 AM. It’s 3 AM.',
      'Every voice, every worry, every face, pressing on your ribs at once.',
      'And nobody asks how long you can hold it.',
      'Because you’re the one holding everyone else.',
      'You can’t drop it. You can’t walk away.',
      'Like something deep inside your chest knows… you can’t lose this.',
    ],
    tone: 'WHISPER',
  },
  'dead-stop-silence': {
    lines: ['[DEAD STOP — total silence]'],
    tone: 'SILENCE',
    silent: true,
  },
  'bridge-space': {
    lines: [
      'Step back. Breathe.',
      'There’s another way to hold what you love.',
      'Without letting it break you.',
      'A real system says: This matters.',
    ],
    tone: 'AWE',
  },
  'bridge-clouds': {
    lines: ['[Two-part clouds — golden sky to cool mist, wind only]'],
    tone: 'BREATH',
    silent: true,
  },
  'bridge-silence-cut': {
    lines: ['[Silence & pure black cut]'],
    tone: 'SILENCE',
    silent: true,
  },
  'bridge-wolves': {
    lines: ['[Hold — small wolves on ice, natural sound only]'],
    tone: 'HOLD',
    silent: true,
  },
  'b14-shutter': {
    lines: ['A shop your father built.'],
    tone: 'WARM',
  },
  'b18-homecoming': {
    lines: ['A promise to your family.'],
    tone: 'WARM',
  },
  'b16b-expo': {
    lines: ['People who count on you.'],
    tone: 'WARM',
  },
  'b13-woman-light': {
    lines: ['A dream you kept alive.'],
    tone: 'WARM',
  },
  'n1-rain-calm': {
    lines: ['It’s calm.'],
    tone: 'SOFT',
  },
  'b16-pride': {
    lines: ['Pride.'],
    tone: 'WARM',
  },
  'n2-breeze': {
    lines: ['Your time back.'],
    tone: 'OPEN',
  },
  'b19-thermal-fight': {
    lines: ['A bit of fight.'],
    tone: 'DRIVE',
  },
  'b19b-pixel-bridge': {
    lines: ['[260ms optical snap]'],
    tone: 'SPLICE',
    silent: true,
  },
  'b20-notebook-handoff': {
    lines: ['Not louder. Not bigger.', 'Just lighter. Just clear. Just true.'],
    tone: 'CLEAR',
  },
  'b21-pupil-marquee': {
    lines: ['When it’s real, you feel it.'],
    tone: 'RISE',
  },
  'b22-heart-stack': {
    lines: ['You feel it.'],
    tone: 'PULSE',
  },
  'b23-brain-slash': {
    lines: ['And you never forget.', 'That’s what we fight for.'],
    tone: 'HOLD',
  },
  'b24-thermal-embrace': {
    lines: ['From exhaustion… to peace.'],
    tone: 'RELEASE',
  },
  'b25-huddle-repeat': {
    lines: ['Together.'],
    tone: 'WARM',
  },
  'b25b-masked-word': {
    lines: ['Yours.'],
    tone: 'PEAK',
  },
  'end-terracotta-card': {
    lines: ['Businesses that last.'],
    tone: 'RESOLVE',
  },
  'epilogue-exhale': {
    lines: ['[Pause — exhale]'],
    tone: 'SILENCE',
    silent: true,
  },
  'e2-ledger-finale': {
    lines: ['Now… go home on time.'],
    tone: 'WHISPER',
  },
  'end-black': {
    lines: ['[Silence — end]'],
    tone: 'SILENCE',
    silent: true,
  },
};

export const ATRIUM_MONTAGE_BEATS: FilmMontageBeat[] = [
  // ── Leader: 35mm Cinema Countdown (3 -> 2 -> 1) ──────────────────────────
  {
    id: 'leader-countdown',
    kind: 'countdown',
    durationMs: 2400,
    fullBleed: true,
    impact: 'none',
  },
  // ── Act 0: Raw, Dead-Silent Opening — Old Man Walking Alone in Library ───
  {
    id: 'e1-library',
    kind: 'entrance',
    durationMs: 5200,
    clip: {
      src: FILM_CLIPS.e1Library,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'none',
      audioMode: 'mute',
      audioVolume: 0,
    },
    fullBleed: true,
    gateLeak: 'out',
    impact: 'none',
  },
  {
    id: 'a00-fincher-cut',
    kind: 'black-out',
    durationMs: 650,
    fullBleed: true,
    impact: 'none',
  },

  // ── Act I: Confession — "What's in a business?" + Unhurried Original Memory Scenes ───
  {
    id: 'ref-question',
    kind: 'ref-question',
    durationMs: 2400,
    text: {
      fr: "C'est quoi, une entreprise ?",
      en: "What's in a business?",
      ar: 'ما معنى المشروع؟',
    },
    fullBleed: true,
    impact: 'none',
  },
  // ── Restored 5-Layer Stacked Scene immediately after the silent walking man & question ───
  {
    id: 'ref-stack',
    kind: 'ref-stack',
    durationMs: 6200,
    // Ordered L1 -> L5 (ZERO duplicates; every clip unique and cleanly cropped)
    clips: [
      { src: FILM_CLIPS.a06Parent, trimStart: 0.0, cropScale: 1.08, filter: 'warm-glow', audioMode: 'soft', audioVolume: 0.25 },
      { src: FILM_CLIPS.nColdCoffee, trimStart: 0.0, cropScale: 1.02, filter: 'memory-8mm', audioMode: 'mute' },
      { src: FILM_CLIPS.a04Receipt, trimStart: 0.0, cropScale: 1.04, filter: 'sage-archive', audioMode: 'mute' },
      { src: FILM_CLIPS.nMissedDinner, trimStart: 0.0, cropScale: 1.18, filter: 'warm-glow', audioMode: 'mute' },
      { src: FILM_CLIPS.nSilentCar, trimStart: 0.0, cropScale: 1.04, filter: 'archive', audioMode: 'soft', audioVolume: 0.45 },
    ],
    fullBleed: false,
    gateLeak: 'out',
    impact: 'none',
  },
  {
    id: 'mem-doors-open',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.nPredawnLock,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'memory-8mm',
      audioMode: 'keep',
      audioVolume: 0.72,
    },
    fullBleed: false,
    frameShape: 'archival-4-3',
    impact: 'none',
  },
  {
    id: 'mem-doors-lock',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'archive',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-money-dark',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.a04Receipt,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'sage-archive',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    fullBleed: false,
    frameShape: 'tight-box',
    impact: 'none',
  },
  {
    id: 'mem-promises',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.a06Parent,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'memory-8mm',
      audioMode: 'soft',
      audioVolume: 0.42,
    },
    fullBleed: false,
    frameShape: 'nostalgic-8mm',
    gateLeak: 'in',
    impact: 'none',
  },
  {
    id: 'mem-cold-coffee',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'memory-8mm',
      audioMode: 'soft',
      audioVolume: 0.48,
    },
    fullBleed: false,
    frameShape: 'wide-strip',
    impact: 'none',
  },
  {
    id: 'mem-afraid-calls',
    kind: 'contained-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.65,
    },
    fullBleed: false,
    frameShape: 'tight-box',
    impact: 'none',
  },
  {
    id: 'mem-missed-dinner',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: false,
    frameShape: 'archival-4-3',
    impact: 'none',
  },
  {
    id: 'mem-birthdays-tired',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.a10Doctor,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'archive',
      audioMode: 'soft',
      audioVolume: 0.38,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-waiting',
    kind: 'contained-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.n1Rain,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'memory-8mm',
      audioMode: 'soft',
      audioVolume: 0.42,
    },
    fullBleed: false,
    frameShape: 'tight-box',
    impact: 'none',
  },
  {
    id: 'mem-smile-hands',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.a01Manager,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    fullBleed: false,
    frameShape: 'archival-4-3',
    impact: 'none',
  },
  {
    id: 'mem-late-nights',
    kind: 'contained-clip',
    durationMs: 2400,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'archive',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    fullBleed: false,
    frameShape: 'wide-strip',
    impact: 'none',
  },
  {
    id: 'mem-silent-car',
    kind: 'full-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.58,
    },
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'mem-weight-room',
    kind: 'contained-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.a12PhoneDown,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'archive',
      audioMode: 'soft',
      audioVolume: 0.48,
    },
    fullBleed: false,
    frameShape: 'tight-box',
    impact: 'none',
  },
  {
    id: 'mem-pause-before-drop',
    kind: 'black-out',
    durationMs: 1200,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'ref-reset',
    kind: 'ref-reset',
    durationMs: 2400,
    clip: {
      src: FILM_CLIPS.a02Espresso,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'duotone-crema',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    text: {
      fr: "C'est",
      en: "It's",
      ar: 'إنّه',
    },
    textRight: {
      fr: 'ce qui vous tient éveillé…',
      en: 'what keeps you awake…',
      ar: 'ما يُبقيك مستيقظاً…',
    },
    fullBleed: false,
    burnFlash: true,
    impact: 'none',
  },

  // ── Act II: Confrontation & Accelerating Stress Spiral (Day -> Dusk -> 3 AM)
  {
    id: 'a02b-marker-strike',
    kind: 'marker-strike',
    durationMs: 1350,
    text: {
      fr: 'plans',
      en: 'plans',
      ar: 'الخطط',
    },
    fullBleed: true,
    impact: 'soft',
    whiteFlash: true,
  },
  {
    id: 'a03-terracotta-eye',
    kind: 'terracotta-eye',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.a03EyeBlink,
      trimStart: 0.2,
      cropScale: 1.18,
      objectPosition: '50% 48%',
      filter: 'daylight',
      audioMode: 'mute',
    },
    textLeft: { fr: "C'EST", en: "IT'S", ar: 'إنّه' },
    textRight: { fr: 'VRAI', en: 'TRUTH', ar: 'حقيقة' },
    textSub: { fr: 'pas vrai ?', en: "isn't it?", ar: 'أليس كذلك؟' },
    fullBleed: true,
    stress: true,
    impact: 'hard',
  },
  // Two-texture whiplash: gritty visceral RAW -> calm daylight HONEST
  {
    id: 'a01-raw-texture',
    kind: 'contained-clip',
    durationMs: 880,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.0,
      cropScale: 1.12,
      filter: 'duotone-crema',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    textLeft: { fr: 'BRUT', en: 'RAW', ar: 'خام' },
    fullBleed: false,
    frameShape: 'tight-box',
    stress: true,
    impact: 'soft',
  },
  {
    id: 'a01-manager',
    kind: 'contained-clip',
    durationMs: 1450,
    clip: {
      src: FILM_CLIPS.a01Manager,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.68,
    },
    textLeft: { fr: 'BRUT', en: 'RAW', ar: 'خام' },
    textRight: { fr: 'HONNÊTE', en: 'HONEST', ar: 'صادق' },
    fullBleed: false,
    frameShape: 'archival-4-3',
    stress: true,
  },
  // Screenshot_32-style nostalgic 8mm memory with liquid red/terracotta light-leak & white-out burn
  {
    id: 'a04-memory-8mm',
    kind: 'contained-clip',
    durationMs: 1950,
    clip: {
      src: FILM_CLIPS.a06Parent,
      trimStart: 1.0,
      cropScale: 1.08,
      filter: 'memory-8mm',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    text: {
      fr: 'Personne ne demande combien de temps vous tenez.',
      en: 'Nobody asks how long you can hold it.',
      ar: 'لا أحد يسأل كم من الوقت تستطيع تحمّله.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'nostalgic-8mm',
    gateLeak: 'both',
    stress: true,
  },
  // Screenshot_33-style subliminal 145ms (~3.5 frames) rose-infrared flash splice right into SIDEWAYS
  {
    id: 'a06-infrared-bleach',
    kind: 'infrared-bleach',
    durationMs: 145,
    clip: {
      src: FILM_CLIPS.b17Rooftop,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'infrared-wash',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
  },
  {
    id: 'a07-negative-rooftop',
    kind: 'negative-burn',
    durationMs: 1550,
    clip: {
      src: FILM_CLIPS.b17Rooftop,
      trimStart: 0.4,
      cropScale: 1.06,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    textSub: {
      fr: 'TOUT BASCULE',
      en: 'EVERYTHING TILTS',
      ar: 'يميل كل شيء',
    },
    text: {
      fr: 'DE TRAVERS',
      en: 'SIDEWAYS',
      ar: 'على حين غفلة',
    },
    fullBleed: false,
    whiteFlash: true,
    stress: true,
    impact: 'hard',
  },
  // Progressive left -> right text build synced to stride
  {
    id: 'a08-runner-stress',
    kind: 'contained-clip',
    durationMs: 1650,
    clip: {
      src: FILM_CLIPS.a08Runner,
      trimStart: 0.1,
      cropScale: 1.08,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.68,
      logoVignette: true,
    },
    textLeft: { fr: 'PARFOIS ÇA COURT', en: 'SOMETIMES IT RUNS', ar: 'أحياناً يركض' },
    textRight: { fr: 'SANS VOUS', en: 'WITHOUT YOU', ar: 'من دونك' },
    progressiveText: true,
    fullBleed: false,
    frameShape: 'wide-strip',
    stress: true,
    impact: 'soft',
  },
  // Restored claustrophobic nested-stack climax (runner underneath -> phone buzz/sweat slab -> PRESS / faster|closer)
  {
    id: 'a09-nested-buzz',
    kind: 'nested-stack',
    durationMs: 3250,
    clip: {
      src: FILM_CLIPS.a11Squint,
      trimStart: 0.0,
      cropScale: 1.06,
      objectPosition: '50% 35%',
      filter: 'daylight',
      audioMode: 'mute',
    },
    clips: [
      {
        src: FILM_CLIPS.a09Sweat,
        trimStart: 0.0,
        cropScale: 1.08,
        filter: 'archive',
        audioMode: 'mute',
      },
    ],
    textLeft: { fr: 'PLUS VITE', en: 'FASTER', ar: 'أسرع' },
    textRight: { fr: 'PLUS PRÈS', en: 'CLOSER', ar: 'أقرب' },
    text: { fr: 'BUZZ', en: 'BUZZ', ar: 'رنّة' },
    textSub: {
      fr: 'sans pause|sans répit',
      en: 'no pause|no breath',
      ar: 'بلا توقف|بلا راحة',
    },
    fullBleed: false,
    stress: true,
    impact: 'hard',
  },
  {
    id: 'a10-phone-buzz',
    kind: 'contained-clip',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.92,
    },
    text: {
      fr: 'Il sonne — vous répondez.',
      en: 'It rings — you answer.',
      ar: 'يرنّ الهاتف — فتُجيب.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'wide-banner',
    stress: true,
    impact: 'soft',
  },
  {
    id: 'a12-phone-down',
    kind: 'full-clip',
    durationMs: 1350,
    clip: {
      src: FILM_CLIPS.a12PhoneDown,
      trimStart: 0.0,
      cropScale: 1.05,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    fullBleed: true,
    stress: true,
    impact: 'soft',
  },
  {
    id: 'a13-ceiling-3am',
    kind: 'full-clip',
    durationMs: 2500,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 0.0,
      cropScale: 1.02,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    textLeft: { fr: '3 HEURES DU MATIN.', en: '3 AM.', ar: 'الثالثة فجراً.' },
    text: {
      fr: 'Vous ne pouvez pas perdre ça.',
      en: "You can't lose this.",
      ar: 'لا يمكنك أن تخسر هذا.',
    },
    textStyle: 'micro-whisper',
    fullBleed: true,
    stress: true,
    // n_ceiling_3am.mp4 already carries a real recorded heartbeat
    suppressSynthHeartbeat: true,
  },

  // ── DEAD STOP: 1.6s Total Silence & Pitch Black before Space ─────────────
  {
    id: 'dead-stop-silence',
    kind: 'black-out',
    durationMs: 1600,
    fullBleed: true,
    impact: 'none',
  },

  // ── Space Crossing: Dirty 35mm Leader Dust -> "This matters." -> Release ─
  {
    id: 'bridge-space',
    kind: 'leader-bridge',
    durationMs: 3600,
    textSub: {
      fr: 'UN VRAI SYSTÈME DIT',
      en: 'A REAL SYSTEM SAYS',
      ar: 'النظام الحقيقي يقول',
    },
    text: {
      fr: 'Ça compte.',
      en: 'This matters.',
      ar: 'هذا مهم.',
    },
    fullBleed: true,
    impact: 'none',
  },
  // Restored two-part cloud crossing: warm golden exhale (0-2s) -> cool blue drifting mist (2-4s)
  {
    id: 'bridge-clouds',
    kind: 'full-clip',
    durationMs: 3950,
    clip: {
      src: FILM_CLIPS.nCloudsBridge,
      trimStart: 0.0,
      cropScale: 1.03,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.42,
    },
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  // Hard cut to total silence & pure black resetting the nervous system before the wolves
  {
    id: 'bridge-silence-cut',
    kind: 'black-out',
    durationMs: 1100,
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  // Much smaller centered wolves floating inside deep black negative space
  {
    id: 'bridge-wolves',
    kind: 'full-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.nWolvesIce,
      trimStart: 0.0,
      cropScale: 1.0,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.65,
    },
    fullBleed: false,
    frameShape: 'tiny-center',
    pulse: false,
    impact: 'none',
  },

  // ── Act III: Slowed, Reframed Daylight Momentum & Body-Scan Climax ──────
  // 4 human anchors alternating clean prints & strips so cuts breathe instead of blurring together
  {
    id: 'b14-shutter',
    kind: 'full-clip',
    durationMs: 1850,
    clip: {
      src: FILM_CLIPS.b14Shutter,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.85,
    },
    text: {
      fr: 'La boutique de votre père.',
      en: 'A shop your father built.',
      ar: 'متجرٌ بناه والدك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'archival-4-3',
    pulse: true,
    pulseVolume: 0.45,
    impact: 'soft',
  },
  {
    id: 'b18-homecoming',
    kind: 'full-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.nHomecoming,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.62,
    },
    text: {
      fr: 'Une promesse faite à votre famille.',
      en: 'A promise to your family.',
      ar: 'وعدٌ قطعته لعائلتك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'tight-box',
    pulse: true,
    pulseVolume: 0.28,
  },
  {
    id: 'b16b-expo',
    kind: 'full-clip',
    durationMs: 1750,
    clip: {
      src: FILM_CLIPS.b16bExpo,
      trimStart: 0.2,
      cropScale: 1.04,
      objectPosition: '50% 34%',
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    text: {
      fr: 'Des gens qui comptent sur vous.',
      en: 'People who count on you.',
      ar: 'أناسٌ يعتمدون عليك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'wide-strip',
    pulse: true,
    pulseVolume: 0.52,
  },
  {
    id: 'b13-woman-light',
    kind: 'full-clip',
    durationMs: 1900,
    clip: {
      src: FILM_CLIPS.b13WomanLight,
      trimStart: 0.0,
      cropScale: 1.08,
      objectPosition: '50% 42%',
      filter: 'warm-glow',
      audioMode: 'mute',
    },
    text: {
      fr: 'Un rêve resté debout.',
      en: 'A dream you kept alive.',
      ar: 'حلمٌ رفضتَ أن يخبو.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'archival-4-3',
    pulse: true,
    pulseVolume: 0.55,
  },
  // Editorial stair-step serif triad opening outward: wide strip -> tight box -> full-bleed exhale
  {
    id: 'n1-rain-calm',
    kind: 'full-clip',
    durationMs: 1850,
    clip: {
      src: FILM_CLIPS.n1Rain,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: { fr: 'Du calme.', en: "It's calm.", ar: 'هدوء.' },
    textAlign: 'left',
    textStyle: 'serif-italic',
    fullBleed: false,
    frameShape: 'wide-strip',
    pulse: true,
    pulseVolume: 0.52,
  },
  {
    id: 'b16-pride',
    kind: 'full-clip',
    durationMs: 1800,
    clip: {
      src: FILM_CLIPS.b16RunnerTape,
      trimStart: 0.0,
      cropScale: 1.05,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    text: { fr: 'de la fierté.', en: 'pride.', ar: 'فخر.' },
    textAlign: 'center',
    textStyle: 'serif-italic',
    fullBleed: false,
    frameShape: 'tight-box',
    pulse: true,
    pulseVolume: 0.62,
  },
  {
    id: 'n2-breeze',
    kind: 'full-clip',
    durationMs: 2050,
    clip: {
      src: FILM_CLIPS.n2Breeze,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.5,
    },
    text: { fr: 'votre temps.', en: 'your time back.', ar: 'وقتك لك.' },
    textAlign: 'right',
    textStyle: 'serif-italic',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.62,
  },
  // Violent ultraviolet/terracotta thermal pattern interrupt slamming full screen ("A BIT / OF FIGHT.")
  {
    id: 'b19-thermal-fight',
    kind: 'thermal-fight',
    durationMs: 1350,
    clip: {
      src: FILM_CLIPS.b19Forge,
      trimStart: 0.2,
      cropScale: 1.12,
      filter: 'thermal-rage',
      audioMode: 'keep',
      audioVolume: 0.72,
    },
    textLeft: { fr: 'UN PEU', en: 'A BIT', ar: 'قليلٌ من' },
    textRight: { fr: 'DE RAGE.', en: 'OF FIGHT.', ar: 'الإصرار.' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.85,
    impact: 'hard',
  },
  // Crisp 260ms (~6 frames) RGB sub-pixel CRT phosphor snap back to daylight
  {
    id: 'b19b-pixel-bridge',
    kind: 'pixel-bridge',
    durationMs: 260,
    clip: {
      src: FILM_CLIPS.b20Notebook,
      trimStart: 0.0,
      cropScale: 1.1,
      filter: 'daylight',
      audioMode: 'mute',
    },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.58,
  },
  // Resolve onto calm sunlit human hands in letterboxed wide-banner ("JUST true.")
  {
    id: 'b20-notebook-handoff',
    kind: 'full-clip',
    durationMs: 2300,
    clip: {
      src: FILM_CLIPS.b20Notebook,
      trimStart: 0.8,
      cropScale: 1.05,
      filter: 'warm-glow',
      audioMode: 'keep',
      audioVolume: 0.58,
    },
    textSub: { fr: 'Juste léger. Juste clair.', en: 'Just lighter. Just clear.', ar: 'أخفّ. أوضح.' },
    textLeft: { fr: 'JUSTE', en: 'JUST', ar: 'فقط' },
    textRight: { fr: 'vrai.', en: 'true.', ar: 'صادق.' },
    textStyle: 'split-dual',
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.34,
  },
  // Body-Scan Triad 1/3: Wide Macro Eye Iris ("WHEN IT'S REAL YOU FEEL IT.")
  {
    id: 'b21-pupil-marquee',
    kind: 'pupil-marquee',
    durationMs: 1900,
    clip: {
      src: FILM_CLIPS.b21EyeSun,
      trimStart: 0.0,
      cropScale: 1.06,
      objectPosition: '50% 50%',
      filter: 'daylight',
      audioMode: 'mute',
    },
    textLeft: { fr: "QUAND C'EST", en: "WHEN IT'S", ar: 'حين يكون' },
    text: { fr: 'VRAI', en: 'REAL', ar: 'حقيقياً' },
    textRight: { fr: 'ÇA SE SENT.', en: 'YOU FEEL IT.', ar: 'تشعر به.' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.72,
  },
  // Body-Scan Triad 2/3: Slightly tighter Rose X-Ray MRI Beating Heart ("YOU FEEL IT" x 4)
  {
    id: 'b22-heart-stack',
    kind: 'heart-stack',
    durationMs: 1750,
    clip: {
      src: FILM_CLIPS.b22Heart,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'duotone-rose',
      audioMode: 'mute',
    },
    textLeft: { fr: 'VOUS', en: 'YOU', ar: 'أنت' },
    text: { fr: 'LE SENTEZ', en: 'FEEL IT', ar: 'تشعر به' },
    fullBleed: false,
    frameShape: 'archival-4-3',
    pulse: true,
    pulseVolume: 0.85,
    impact: 'hard',
  },
  // Body-Scan Triad 3/3: Wide Thermal PET Brain Scan + razor-thin electric cyan slash ("FORGET")
  {
    id: 'b23-brain-slash',
    kind: 'brain-slash',
    durationMs: 2350,
    clip: {
      src: FILM_CLIPS.b23Brain,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    textSub: { fr: 'ET VOUS NE L’OUBLIEZ', en: 'AND YOU NEVER', ar: 'ولا تنساه' },
    text: { fr: 'JAMAIS', en: 'FORGET', ar: 'أبداً' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.78,
    impact: 'soft',
  },
  // Letterboxed Molten Ember -> Ice Cyan Temperature Flip breathing slowly ("FROM EXHAUSTION" -> "TO PEACE.")
  {
    id: 'b24-thermal-embrace',
    kind: 'thermal-embrace',
    durationMs: 2550,
    clip: {
      src: FILM_CLIPS.b24Embrace,
      trimStart: 0.2,
      cropScale: 1.06,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    textSub: {
      fr: "DE L'ÉPUISEMENT",
      en: 'FROM EXHAUSTION',
      ar: 'من الإرهاق',
    },
    text: {
      fr: 'À LA PAIX.',
      en: 'TO PEACE.',
      ar: 'إلى السلام.',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.62,
    impact: 'soft',
  },
  // Raw, unfiltered Football Team Huddle bursting full screen ("TOGETHER" x 3)
  {
    id: 'b25-huddle-repeat',
    kind: 'huddle-repeat',
    durationMs: 2350,
    clip: {
      src: FILM_CLIPS.b25Huddle,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.88,
    },
    text: { fr: 'ENSEMBLE', en: 'TOGETHER', ar: 'معاً' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.8,
    impact: 'soft',
  },
  // Progressive 1 -> 3 rows distressed knockout typography cycling 3 clips evenly every ~780ms
  {
    id: 'b25b-masked-word',
    kind: 'masked-word',
    durationMs: 2350,
    clips: [
      { src: FILM_CLIPS.nTeamExit, trimStart: 0.0, cropScale: 1.04, audioMode: 'mute' },
      { src: FILM_CLIPS.b15Athlete, trimStart: 0.1, cropScale: 1.06, audioMode: 'mute' },
      { src: FILM_CLIPS.b16Cyclist, trimStart: 0.2, cropScale: 1.06, audioMode: 'mute' },
    ],
    text: { fr: 'À VOUS.', en: 'YOURS.', ar: 'ملككم.' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.88,
    impact: 'hard',
  },
  {
    id: 'end-terracotta-card',
    kind: 'end-card',
    durationMs: 3200,
    textSub: { fr: 'Des entreprises qui', en: 'Businesses that', ar: 'مشاريع' },
    text: { fr: 'durent.', en: 'last.', ar: 'تدوم.' },
    fullBleed: true,
    pulse: false,
  },
  // Clean black exhale separating the brand punch from the intimate lamp epilogue
  {
    id: 'epilogue-exhale',
    kind: 'black-out',
    durationMs: 650,
    fullBleed: true,
    pulse: false,
  },
  // ── Closing Bookend: Soft 8mm Return to Green Banker's Lamp ──────────────
  {
    id: 'e2-ledger-finale',
    kind: 'entrance',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.e2Ledger,
      trimStart: 0.0,
      cropScale: 1.02,
      filter: 'memory-8mm',
      audioMode: 'keep',
      audioVolume: 0.9,
    },
    text: {
      fr: "Maintenant… rentrez à l'heure.",
      en: 'Now… go home on time.',
      ar: 'الآن… عُد إلى بيتك في وقتك.',
    },
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'end-black',
    kind: 'black-out',
    durationMs: 1400,
    fullBleed: true,
    pulse: false,
  },
];

