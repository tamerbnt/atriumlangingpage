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
  playbackRate?: number;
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

export type FilmPartId = 'p1' | 'p2' | 'p3' | 'p4' | 'space' | 'p5';

export interface FilmPartRules {
  script: string;
  framing: string;
  cuts: string;
  sound: string;
  locked: ReadonlyArray<string>;
}

export const FILM_PARTS: ReadonlyArray<{
  id: FilmPartId;
  shortLabel: string;
  label: string;
  rules: FilmPartRules;
}> = [
  {
    id: 'p1',
    shortLabel: 'P1',
    label: 'Start',
    rules: {
      script: 'No talking, no script, no on-screen text.',
      framing: '35mm countdown leader into pure Full-Bleed raw walking shot.',
      cuts: 'Slow, unhurried opening hold into 0.65s black cut.',
      sound: 'Countdown ticks only; walking shot is raw and dead silent.',
      locked: [
        'No filter on the walking man shot.',
        'Keep full silence before "What\'s in a business?".',
      ],
    },
  },
  {
    id: 'p2',
    shortLabel: 'P2',
    label: 'Memory',
    rules: {
      script: 'Starts on "What\'s in a business?" through "when nothing you\'ve written down holds it together."',
      framing: 'Void question → 4-layer stack → Tall Pillar ↔ Wide Banner ↔ Soft Box → Wide Banner reset → Flat White card.',
      cuts: 'Gentle memory pacing with 1s black pauses and full breathing holds.',
      sound: 'Soft archival warmth; quiet pauses respected between memories.',
      locked: [
        'Keep the 4-layer stack right after the 1s black pause.',
        'Axis-flip alternation: never repeat the same cadre back-to-back.',
        'No duplicate clips — missing lines stay blank black.',
        'Marker strike reads "written down" (exact script).',
      ],
    },
  },
  {
    id: 'p3',
    shortLabel: 'P3',
    label: 'Truth',
    rules: {
      script: 'Starts on "It\'s truth. Isn\'t it?" through the full Part 2 stress build ending at "you can\'t lose this."',
      framing: 'Flat Red slit card → Soft Box (HONEST.) → Infrared → Wide Banner → Tall Pillar → Wide Banner → Soft Box → Full-Bleed.',
      cuts: 'Tight, grounded escalation — axis-flip contrast breaks monotony.',
      sound: 'Natural foley and tension bed; clean spoken space on every line.',
      locked: [
        'Eye slit animates "IT\'S" + "TRUTH" outward -> "isn\'t it?" in pupil.',
        'Manager card reads "HONEST." pinned on the soft-box right edge.',
        '3 AM card reads "2 AM. · 3 AM." (exact script).',
        'No rapid repetition here — save that strictly for P4.',
      ],
    },
  },
  {
    id: 'p4',
    shortLabel: 'P4',
    label: 'Repeat',
    rules: {
      script: 'Zero script, zero voiceover, zero on-screen text.',
      framing: 'Soft Box → Full-Bleed → Wide Banner → Tall Pillar → Nested Stack → Full-Bleed → Infrared → Soft Box → Wide Banner → Full-Bleed → Void.',
      cuts: 'Fastest pacing in the film — every cut snaps cadre ratio into a 1.6s dead stop.',
      sound: 'Existing foley/SFX storm + rising recorded heartbeat, cut dead silent at the end.',
      locked: [
        'ONLY part allowed to repeat earlier clips.',
        'Literally zero words anywhere on screen or in VO.',
        'Hard cut into 1.6s pure silent black before SPACE.',
      ],
    },
  },
  {
    id: 'space',
    shortLabel: 'SPACE',
    label: 'Crossing',
    rules: {
      script: '"Step back. Breathe." → "Without letting it break you." → "A real system says: This matters."',
      framing: 'Full-Bleed orbital Earth sunrise → Void → Full-Bleed clouds → Void → Tiny Center wolves shock.',
      cuts: 'Long, expansive breathing holds — total contrast after P4.',
      sound: 'Clean calm air, soft cloud ambiance, 1.3s dead silence, natural wolves audio.',
      locked: [
        'Orbital Earth sunrise plays across full 6s at 0.65× slow motion.',
        'Do not spoil "This matters." before the clouds shot.',
        'Keep tiny centered wolves hold silent of VO.',
      ],
    },
  },
  {
    id: 'p5',
    shortLabel: 'P5',
    label: 'Momentum',
    rules: {
      script: 'Full Part 3 + "Businesses that last." + exhale + "Now… go home on time."',
      framing: 'Tall Pillar ↔ Soft Box ↔ Wide Banner release into Full-Bleed daylight, Wide notebook, Eye (Full) → Brain (Wide) → Heart (4:3) → Embrace (Wide) → Full-Bleed finale.',
      cuts: 'Forward, open momentum — clean pauses after key emotional beats.',
      sound: 'Low warm sub-pulse lifting gently into natural quiet on the finale.',
      locked: [
        'Climax order: Eye ("peace?") → Brain ("never forget") → Heart ("fight for").',
        'No image-grid collage inside Part 3.',
        'Huddle card reads "BESIDE YOU." and masked word reads "YOURS.".',
        'Teamwork table clip sits on "but building it beside you.".',
      ],
    },
  },
];

export interface FilmMontageBeat {
  id: string;
  part: FilmPartId;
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
  /** Enables escalating tension heartbeat/drone riser + real foley samples that cut dead silent on the dead-stop black cut. */
  stress?: boolean;
  /** Suppresses the procedural heartbeat on stress clips that already carry a real recorded heartbeat. */
  suppressSynthHeartbeat?: boolean;
  /** Marks clean silent/contained frames vs full-bleed. */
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
  /** Geometric frame preset so consecutive prints vary sharply in aspect ratio. */
  frameShape?: 'soft-box' | 'tall-pillar' | 'wide-strip' | 'archival-4-3' | 'tight-box' | 'tiny-center' | 'nostalgic-8mm' | 'echo-sandwich' | 'wide-banner';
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
 * Timed Master Script VO guide aligned verbatim to film_script_77adf236.txt.
 * Every beat maps 1:1 to a cue. Blank black placeholders carry full spoken durations until new footage is added.
 * P1 opening walk and all of P4 (repetition) stay completely silent and script-hidden.
 */
export const SCRIPT_VO_CUES: Record<string, ScriptVoCue> = {
  // ── P1 · START ───────────────────────────────────────────────────────────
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

  // ── P2 · MEMORY (Opening — 140 spoken words verbatim) ───────────────────
  'ref-question': {
    lines: ['What’s in a business?'],
    tone: 'WHISPER',
  },
  'ref-question-pause': {
    lines: ['[Short breath — pause 1s]'],
    tone: 'PAUSE',
    silent: true,
  },
  'ref-stack': {
    lines: ['Late again.', 'Keys in the lock.', 'Everyone asleep.'],
    tone: 'WHISPER',
  },
  'mem-doors-open': {
    lines: ['It’s not just the doors you open before the sun comes up.'],
    tone: 'WHISPER',
  },
  'mem-doors-open-hold': {
    lines: ['[Hold — blank black breathing room]'],
    tone: 'PAUSE',
    silent: true,
  },
  'mem-doors-lock': {
    lines: ['Or the ones you lock when the street is dead.'],
    tone: 'WHISPER',
  },
  'mem-doors-lock-hold': {
    lines: ['[Hold — blank black breathing room]'],
    tone: 'PAUSE',
    silent: true,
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

  // ── P3 · TRUTH / STRESS (Part 2 — 176 spoken words verbatim) ────────────
  'a03-terracotta-eye': {
    lines: ['It’s truth. Isn’t it?'],
    tone: 'COMMAND',
  },
  'p3-raw-black': {
    lines: ['Raw.'],
    tone: 'HARD',
  },
  'a01-manager': {
    lines: ['Honest.'],
    tone: 'HARD',
  },
  'p3-no-hiding': {
    lines: ['No hiding behind the front door.'],
    tone: 'HARD',
  },
  'p3-no-pretending': {
    lines: ['No pretending you have it all figured out.'],
    tone: 'HARD',
  },
  'p3-morning-chest': {
    lines: [
      'Every morning, the same weight hits your chest before your feet even touch the floor.',
    ],
    tone: 'HARD',
  },
  'p3-eyes-waiting': {
    lines: ['Every pair of eyes in that room is waiting on you.'],
    tone: 'HARD',
  },
  'p3-one-call': {
    lines: ['One call breaks your whole week.'],
    tone: 'HARD',
  },
  'p3-one-mistake': {
    lines: ['One mistake stays in your stomach for days.'],
    tone: 'HARD',
  },
  'a06-infrared-bleach': {
    lines: ['[145ms optical flash splice]'],
    tone: 'SPLICE',
    silent: true,
  },
  'a07-negative-rooftop': {
    lines: ['One missing piece and suddenly everything tilts — sideways.'],
    tone: 'HARD',
  },
  'p3-doesnt-ask': {
    lines: ['Sometimes it doesn’t ask how tired you are.'],
    tone: 'DRIVE',
  },
  'a08-runner-stress': {
    lines: ['Sometimes it just takes.', 'And runs. Without you.'],
    tone: 'DRIVE',
  },
  'p3-faster-louder': {
    lines: ['Faster. Louder. Closer.'],
    tone: 'FAST',
  },
  'a10-phone-buzz': {
    lines: ['The phone lights up — you answer.'],
    tone: 'FAST',
  },
  'p3-rings-again': {
    lines: ['It rings again — you answer.'],
    tone: 'FAST',
  },
  'a12-phone-down': {
    lines: ['You fix it today. It breaks tomorrow.'],
    tone: 'TENSE',
  },
  'p3-lie-down': {
    lines: ['You lie down to sleep — and your mind won’t let you leave the room.'],
    tone: 'TENSE',
  },
  'a13-ceiling-3am': {
    lines: ['It’s 2 AM. It’s 3 AM.'],
    tone: 'WHISPER',
  },
  'p3-every-voice': {
    lines: ['Every voice, every worry, every face, pressing on your ribs at once.'],
    tone: 'TENSE',
  },
  'p3-nobody-asks': {
    lines: ['And nobody asks how long you can hold it.'],
    tone: 'HARD',
  },
  'p3-holding-everyone': {
    lines: ['Because you’re the one holding everyone else.'],
    tone: 'HARD',
  },
  'p3-cant-drop': {
    lines: ['You can’t drop it. You can’t walk away.'],
    tone: 'WHISPER',
  },
  'p3-cant-lose': {
    lines: ['Like something deep inside your chest knows… you can’t lose this.'],
    tone: 'WHISPER',
  },

  // ── P4 · REPEAT (Zero script, zero text — pure callbacks + sounds) ──────
  'p4-repeat-lock': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-eye': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-phone': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-runner': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'a09-nested-buzz': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-drop': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-flash': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-coffee': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-car': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'p4-repeat-3am': { lines: [], tone: 'REPEAT', silent: true, hidden: true },
  'dead-stop-silence': {
    lines: ['[DEAD STOP — total silence for 1.6s]'],
    tone: 'SILENCE',
    silent: true,
  },

  // ── SPACE · CROSSING (22 spoken words verbatim) ──────────────────────────
  'bridge-space': {
    lines: [
      'Step back. Breathe.',
      'There’s another way to hold what you love.',
    ],
    tone: 'AWE',
  },
  'space-without-breaking': {
    lines: ['Without letting it break you.'],
    tone: 'AWE',
  },
  'bridge-clouds': {
    lines: ['A real system says: This matters.'],
    tone: 'AWE',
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

  // ── P5 · MOMENTUM & CLOSE (Part 3 — 148 words + Close 5 words verbatim) ─
  'b14-shutter': {
    lines: ['It could be a shop your father built.'],
    tone: 'WARM',
  },
  'b18-homecoming': {
    lines: ['A promise you made to your family.'],
    tone: 'WARM',
  },
  'b16b-expo': {
    lines: ['A room full of people who count on you.'],
    tone: 'WARM',
  },
  'b13-woman-light': {
    lines: ['A dream you refused to let go quiet.'],
    tone: 'WARM',
  },
  'p5-dream-hold': {
    lines: ['[Hold — warm breath before lift]'],
    tone: 'PAUSE',
    silent: true,
  },
  'n1-rain-calm': {
    lines: ['It’s calm.'],
    tone: 'SOFT',
  },
  'b16-pride': {
    lines: ['It’s pride.'],
    tone: 'WARM',
  },
  'p5-breathing-in': {
    lines: ['It’s breathing all the way in.'],
    tone: 'OPEN',
  },
  'n2-breeze': {
    lines: ['It’s your time back.'],
    tone: 'OPEN',
  },
  'b19-thermal-fight': {
    lines: ['And yeah — still a little bit of fight.'],
    tone: 'DRIVE',
  },
  'p5-fight-hold': {
    lines: ['[Breath — energy settles]'],
    tone: 'PAUSE',
    silent: true,
  },
  'b19b-pixel-bridge': {
    lines: ['[260ms optical snap]'],
    tone: 'SPLICE',
    silent: true,
  },
  'p5-not-louder': {
    lines: ['Not louder.', 'Not bigger just to impress strangers.'],
    tone: 'CLEAR',
  },
  'b20-notebook-handoff': {
    lines: ['Just lighter.', 'Just clear.', 'Just true.'],
    tone: 'CLEAR',
  },
  'p5-weight-lifts': {
    lines: ['Because when the weight finally lifts, you feel it.'],
    tone: 'RISE',
  },
  'p5-shoulders-house': {
    lines: ['In your shoulders.', 'In your house.'],
    tone: 'WARM',
  },
  'p5-people-look': {
    lines: ['In the way your people look at you —'],
    tone: 'WARM',
  },
  'p5-not-saving': {
    lines: ['not waiting for you to save the day…'],
    tone: 'SOFT',
  },
  'p5-building-beside': {
    lines: ['but building it beside you.'],
    tone: 'WARM',
  },
  'b21-pupil-marquee': {
    lines: ['And once you feel that peace?'],
    tone: 'RISE',
  },
  'b23-brain-slash': {
    lines: ['You never forget it.'],
    tone: 'PULSE',
  },
  'b22-heart-stack': {
    lines: ['That’s what we fight for.'],
    tone: 'HOLD',
  },
  'b24-thermal-embrace': {
    lines: ['From exhaustion, to peace.'],
    tone: 'RELEASE',
  },
  'p5-holding-together': {
    lines: ['From carrying it alone, to holding it together.'],
    tone: 'RELEASE',
  },
  'p5-life-breathes': {
    lines: ['A life that breathes.'],
    tone: 'WARM',
  },
  'b25-huddle-repeat': {
    lines: ['People who stand beside you.'],
    tone: 'WARM',
  },
  'b25b-masked-word': {
    lines: ['Work that feels like yours again.'],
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
  // ── P1 · START: Cinema Countdown + Raw Dead-Silent Walk (Zero Script) ───
  {
    id: 'leader-countdown',
    part: 'p1',
    kind: 'countdown',
    durationMs: 2400,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'e1-library',
    part: 'p1',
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
    part: 'p1',
    kind: 'black-out',
    durationMs: 650,
    fullBleed: true,
    impact: 'none',
  },

  // ── P2 · MEMORY: "What's in a business?" -> 5-Layer Stack -> Opening ────
  // Zero duplicates: stack keeps its 5 unique clips; replaced memory slots run blank black until new shots are added.
  {
    id: 'ref-question',
    part: 'p2',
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
  {
    id: 'ref-question-pause',
    part: 'p2',
    kind: 'black-out',
    durationMs: 1000,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'ref-stack',
    part: 'p2',
    kind: 'ref-stack',
    durationMs: 6200,
    // Ordered L1 -> L4 (4 unique clips owned exclusively by this stack; birthday cake clip removed per edit)
    clips: [
      { src: FILM_CLIPS.a06Parent, trimStart: 0.0, cropScale: 1.08, filter: 'warm-glow', audioMode: 'soft', audioVolume: 0.25 },
      { src: FILM_CLIPS.nColdCoffee, trimStart: 0.0, cropScale: 1.02, filter: 'memory-8mm', audioMode: 'mute' },
      { src: FILM_CLIPS.a04Receipt, trimStart: 0.0, cropScale: 1.04, filter: 'sage-archive', audioMode: 'mute' },
      { src: FILM_CLIPS.nSilentCar, trimStart: 0.0, cropScale: 1.04, filter: 'archive', audioMode: 'soft', audioVolume: 0.45 },
    ],
    fullBleed: false,
    gateLeak: 'out',
    impact: 'none',
  },
  {
    id: 'mem-doors-open',
    part: 'p2',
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
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'mem-doors-open-hold',
    part: 'p2',
    kind: 'black-out',
    durationMs: 2050,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'mem-doors-lock',
    part: 'p2',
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
    id: 'mem-doors-lock-hold',
    part: 'p2',
    kind: 'black-out',
    durationMs: 1100,
    fullBleed: true,
    impact: 'none',
  },
  // Blank black placeholders running exact calm whisper timing until unique new footage is integrated
  {
    id: 'mem-money-dark',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 5500,
    clip: {
      src: FILM_CLIPS.m01ScaleDark,
      trimStart: 0.0,
      cropScale: 1.18,
      playbackRate: 0.72,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-promises',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 5000,
    clip: {
      src: FILM_CLIPS.m02ChildHand,
      trimStart: 0.0,
      cropScale: 1.24,
      playbackRate: 0.79,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'mem-cold-coffee',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 4200,
    clip: {
      src: FILM_CLIPS.m03FrostGlass,
      trimStart: 0.0,
      cropScale: 1.06,
      playbackRate: 0.94,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'mem-afraid-calls',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.m04EyeFlash,
      trimStart: 0.0,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-missed-dinner',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 4500,
    clip: {
      src: FILM_CLIPS.m05CandleMemory,
      trimStart: 0.0,
      cropScale: 1.24,
      playbackRate: 0.88,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'mem-birthdays-tired',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.42,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'mem-waiting',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.m06TideRecede,
      trimStart: 0.0,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-smile-hands',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 5500,
    clip: {
      src: FILM_CLIPS.m07TremblingHand,
      trimStart: 0.0,
      cropScale: 1.08,
      playbackRate: 0.72,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'mem-late-nights',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 2600,
    clip: {
      src: FILM_CLIPS.m08MothBulb,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'mem-silent-car',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 6500,
    clip: {
      src: FILM_CLIPS.m09DarkAsphalt,
      trimStart: 0.0,
      cropScale: 1.06,
      playbackRate: 0.60,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'mem-weight-room',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 6000,
    clip: {
      src: FILM_CLIPS.m10BareShoulders,
      trimStart: 0.0,
      cropScale: 1.16,
      playbackRate: 0.66,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'mem-pause-before-drop',
    part: 'p2',
    kind: 'black-out',
    durationMs: 1200,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'ref-reset',
    part: 'p2',
    kind: 'ref-reset',
    durationMs: 2900,
    clip: {
      src: FILM_CLIPS.a02Espresso,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'duotone-crema',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    text: { fr: "C'est", en: "It's", ar: 'إنّه' },
    textRight: {
      fr: 'ce qui vous tient éveillé…',
      en: 'what keeps you awake…',
      ar: 'ما يُبقيك مستيقظاً…',
    },
    fullBleed: false,
    burnFlash: true,
    impact: 'none',
  },
  {
    id: 'a02b-marker-strike',
    part: 'p2',
    kind: 'marker-strike',
    durationMs: 3600,
    text: { fr: 'ce que vous écrivez', en: 'written down', ar: 'ما كتبته' },
    fullBleed: true,
    impact: 'soft',
    whiteFlash: true,
  },

  // ── P3 · TRUTH / STRESS: Starts at "It's truth. Isn't it?" (176 words) ──
  // Full spoken Part 2 pacing (~69s) with unique clips + blank black holds where new scenes are needed.
  {
    id: 'a03-terracotta-eye',
    part: 'p3',
    kind: 'terracotta-eye',
    durationMs: 2600,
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
    impact: 'hard',
  },
  {
    id: 'p3-raw-black',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 1600,
    clip: {
      src: FILM_CLIPS.p3CrimsonCells,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'hard',
  },
  {
    id: 'a01-manager',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2400,
    clip: {
      src: FILM_CLIPS.a01Manager,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.68,
    },
    textRight: { fr: 'HONNÊTE.', en: 'HONEST.', ar: 'صادق.' },
    fullBleed: false,
    frameShape: 'soft-box',
  },
  {
    id: 'p3-no-hiding',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.p3DoorBlast,
      trimStart: 0.0,
      cropScale: 1.16,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'p3-no-pretending',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3400,
    clip: {
      src: FILM_CLIPS.p3FaceWater,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'p3-morning-chest',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 6000,
    clip: {
      src: FILM_CLIPS.p3DawnGasp,
      trimStart: 0.0,
      cropScale: 1.08,
      playbackRate: 0.66,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'p3-eyes-waiting',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 4200,
    clip: {
      src: FILM_CLIPS.p3CrowsSnap,
      trimStart: 0.0,
      cropScale: 1.24,
      playbackRate: 0.94,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'p3-one-call',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.p3LightningCrack,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.50,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'hard',
  },
  {
    id: 'p3-one-mistake',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.p3HotIron,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.42,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'a06-infrared-bleach',
    part: 'p3',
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
  },
  {
    id: 'a07-negative-rooftop',
    part: 'p3',
    kind: 'negative-burn',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.b17Rooftop,
      trimStart: 0.2,
      cropScale: 1.06,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    textSub: { fr: 'TOUT BASCULE', en: 'EVERYTHING TILTS', ar: 'يميل كل شيء' },
    text: { fr: 'DE TRAVERS', en: 'SIDEWAYS', ar: 'على حين غفلة' },
    fullBleed: false,
    whiteFlash: true,
    impact: 'hard',
  },
  {
    id: 'p3-doesnt-ask',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3400,
    clip: {
      src: FILM_CLIPS.p3IrStormPines,
      trimStart: 0.0,
      cropScale: 1.14,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'a08-runner-stress',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.a08Runner,
      trimStart: 0.1,
      cropScale: 1.08,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.68,
      logoVignette: true,
    },
    textLeft: { fr: 'ET COURT.', en: 'AND RUNS.', ar: 'ويركض.' },
    textRight: { fr: 'SANS VOUS.', en: 'WITHOUT YOU.', ar: 'من دونك.' },
    progressiveText: true,
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'soft',
  },
  {
    id: 'p3-faster-louder',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 1900,
    clip: {
      src: FILM_CLIPS.p3PupilDrag,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: true,
    impact: 'hard',
  },
  {
    id: 'a10-phone-buzz',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3200,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.92,
    },
    text: {
      fr: 'Le téléphone s’allume — vous répondez.',
      en: 'The phone lights up — you answer.',
      ar: 'يُضيء الهاتف — فتُجيب.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'soft',
  },
  {
    id: 'p3-rings-again',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.p3JawSwallow,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'a12-phone-down',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.a12PhoneDown,
      trimStart: 0.0,
      cropScale: 1.05,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'soft',
  },
  {
    id: 'p3-lie-down',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 5800,
    clip: {
      src: FILM_CLIPS.p3NegCeilingEyes,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 0.68,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'a13-ceiling-3am',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 0.0,
      cropScale: 1.02,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    textLeft: { fr: '2 H · 3 H DU MATIN.', en: '2 AM. · 3 AM.', ar: 'الثانية · الثالثة فجراً.' },
    fullBleed: true,
    suppressSynthHeartbeat: true,
  },
  {
    id: 'p3-every-voice',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 5200,
    clip: {
      src: FILM_CLIPS.p3Starlings,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 0.76,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'soft-box',
    impact: 'none',
  },
  {
    id: 'p3-nobody-asks',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.p3LoneTreeSnow,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'p3-holding-everyone',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3200,
    clip: {
      src: FILM_CLIPS.p3ForearmBeam,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    impact: 'none',
  },
  {
    id: 'p3-cant-drop',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.p3RopeRain,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    impact: 'none',
  },
  {
    id: 'p3-cant-lose',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 5000,
    clip: {
      src: FILM_CLIPS.p3EmberRain,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: true,
    impact: 'hard',
  },

  // ── P4 · REPEAT: Zero-Script Rapid Visual Callbacks + Stress Sound Storm ─
  // Intentional repetition section driven strictly by existing foley/SFX + recorded heartbeat, ending in dead stop.
  {
    id: 'p4-repeat-lock',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 700,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.5,
      cropScale: 1.14,
      filter: 'duotone-crema',
      audioMode: 'soft',
      audioVolume: 0.65,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    stress: true,
    impact: 'hard',
  },
  {
    id: 'p4-repeat-eye',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 550,
    clip: {
      src: FILM_CLIPS.a03EyeBlink,
      trimStart: 1.0,
      cropScale: 1.24,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    fullBleed: true,
    whiteFlash: true,
    stress: true,
  },
  {
    id: 'p4-repeat-phone',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 750,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.8,
      cropScale: 1.1,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    stress: true,
    impact: 'soft',
  },
  {
    id: 'p4-repeat-runner',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 750,
    clip: {
      src: FILM_CLIPS.a08Runner,
      trimStart: 1.5,
      cropScale: 1.12,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.72,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    stress: true,
  },
  {
    id: 'a09-nested-buzz',
    part: 'p4',
    kind: 'nested-stack',
    durationMs: 2800,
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
    fullBleed: false,
    stress: true,
    impact: 'hard',
  },
  {
    id: 'p4-repeat-drop',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 700,
    clip: {
      src: FILM_CLIPS.a12PhoneDown,
      trimStart: 0.6,
      cropScale: 1.08,
      filter: 'negative-bw',
      audioMode: 'keep',
      audioVolume: 0.95,
    },
    fullBleed: true,
    stress: true,
    impact: 'soft',
  },
  {
    id: 'p4-repeat-flash',
    part: 'p4',
    kind: 'infrared-bleach',
    durationMs: 150,
    clip: {
      src: FILM_CLIPS.b17Rooftop,
      trimStart: 0.9,
      cropScale: 1.12,
      filter: 'infrared-wash',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
  },
  {
    id: 'p4-repeat-coffee',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 550,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 0.4,
      cropScale: 1.12,
      filter: 'memory-8mm',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'soft-box',
    stress: true,
  },
  {
    id: 'p4-repeat-car',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 550,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 1.0,
      cropScale: 1.08,
      filter: 'archive',
      audioMode: 'soft',
      audioVolume: 0.6,
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    stress: true,
  },
  {
    id: 'p4-repeat-3am',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 2100,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 1.2,
      cropScale: 1.05,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.98,
    },
    fullBleed: true,
    stress: true,
    suppressSynthHeartbeat: true,
  },
  {
    id: 'dead-stop-silence',
    part: 'p4',
    kind: 'black-out',
    durationMs: 1600,
    fullBleed: true,
    impact: 'none',
  },

  // ── SPACE · CROSSING: Vast Release & Wolves Hold ─────────────────────────
  {
    id: 'bridge-space',
    part: 'space',
    kind: 'leader-bridge',
    durationMs: 6000,
    clip: {
      src: FILM_CLIPS.bridgeEarth,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 0.65,
      filter: 'none',
      audioMode: 'mute',
    },
    textSub: {
      fr: 'PRENEZ DU RECUL. RESPIREZ.',
      en: 'STEP BACK. BREATHE.',
      ar: 'تراجع خطوة. تنفّس.',
    },
    text: {
      fr: 'Ce que vous aimez.',
      en: 'Hold what you love.',
      ar: 'احمل ما تحب.',
    },
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'space-without-breaking',
    part: 'space',
    kind: 'contained-clip',
    durationMs: 3400,
    clip: {
      src: FILM_CLIPS.s01GlacialIce,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'tiny-center',
    pulse: false,
    impact: 'none',
  },
  {
    id: 'bridge-clouds',
    part: 'space',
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
  {
    id: 'bridge-silence-cut',
    part: 'space',
    kind: 'black-out',
    durationMs: 1300,
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'bridge-wolves',
    part: 'space',
    kind: 'full-clip',
    durationMs: 3200,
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

  // ── P5 · MOMENTUM & CLOSE: Full Part 3 (148 words) + Close (5 words) ────
  {
    id: 'b14-shutter',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.b14Shutter,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'daylight',
      audioMode: 'keep',
      audioVolume: 0.85,
    },
    text: {
      fr: 'Ce pourrait être la boutique que votre père a bâtie.',
      en: 'It could be a shop your father built.',
      ar: 'قد يكون متجراً بناه والدك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'tall-pillar',
    pulse: true,
    pulseVolume: 0.45,
    impact: 'soft',
  },
  {
    id: 'b18-homecoming',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3300,
    clip: {
      src: FILM_CLIPS.nHomecoming,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.62,
    },
    text: {
      fr: 'Une promesse que vous avez faite à votre famille.',
      en: 'A promise you made to your family.',
      ar: 'وعدٌ قطعته لعائلتك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.28,
  },
  {
    id: 'b16b-expo',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 4100,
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
      fr: 'Une pièce pleine de gens qui comptent sur vous.',
      en: 'A room full of people who count on you.',
      ar: 'غرفةٌ مليئة بأناس يعتمدون عليك.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.52,
  },
  {
    id: 'b13-woman-light',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 2950,
    clip: {
      src: FILM_CLIPS.b13WomanLight,
      trimStart: 0.0,
      cropScale: 1.08,
      objectPosition: '50% 42%',
      filter: 'warm-glow',
      audioMode: 'mute',
    },
    text: {
      fr: 'Un rêve que vous avez refusé de laisser s’éteindre.',
      en: 'A dream you refused to let go quiet.',
      ar: 'حلمٌ رفضتَ أن يخبو.',
    },
    textStyle: 'micro-whisper',
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.55,
  },
  {
    id: 'p5-dream-hold',
    part: 'p5',
    kind: 'black-out',
    durationMs: 1000,
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.32,
  },
  {
    id: 'n1-rain-calm',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 2100,
    clip: {
      src: FILM_CLIPS.n1Rain,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    text: { fr: "C'est calme.", en: "It's calm.", ar: 'إنّه هدوء.' },
    textAlign: 'left',
    textStyle: 'serif-italic',
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.52,
  },
  {
    id: 'b16-pride',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 2100,
    clip: {
      src: FILM_CLIPS.b16RunnerTape,
      trimStart: 0.0,
      cropScale: 1.05,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    text: { fr: "C'est de la fierté.", en: "It's pride.", ar: 'إنّه فخر.' },
    textAlign: 'center',
    textStyle: 'serif-italic',
    fullBleed: false,
    frameShape: 'tall-pillar',
    pulse: true,
    pulseVolume: 0.62,
  },
  {
    id: 'p5-breathing-in',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.p5CollarboneSun,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.42,
  },
  {
    id: 'n2-breeze',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 2500,
    clip: {
      src: FILM_CLIPS.n2Breeze,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.5,
    },
    text: { fr: "C'est votre temps retrouvé.", en: "It's your time back.", ar: 'إنّه وقتك يعود إليك.' },
    textAlign: 'right',
    textStyle: 'serif-italic',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.62,
  },
  {
    id: 'b19-thermal-fight',
    part: 'p5',
    kind: 'thermal-fight',
    durationMs: 2950,
    clip: {
      src: FILM_CLIPS.b19Forge,
      trimStart: 0.0,
      cropScale: 1.12,
      filter: 'thermal-rage',
      audioMode: 'keep',
      audioVolume: 0.72,
    },
    textLeft: { fr: 'ENCORE UN PEU', en: 'STILL A LITTLE BIT', ar: 'ما زال هناك قليلٌ' },
    textRight: { fr: 'DE RAGE.', en: 'OF FIGHT.', ar: 'من الإصرار.' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.85,
    impact: 'hard',
  },
  {
    id: 'p5-fight-hold',
    part: 'p5',
    kind: 'black-out',
    durationMs: 950,
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.35,
  },
  {
    id: 'b19b-pixel-bridge',
    part: 'p5',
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
  {
    id: 'p5-not-louder',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.p5MirrorLake,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    pulse: true,
    pulseVolume: 0.3,
  },
  {
    id: 'b20-notebook-handoff',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.b20Notebook,
      trimStart: 0.3,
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
  {
    id: 'p5-weight-lifts',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 4300,
    clip: {
      src: FILM_CLIPS.p5CurtainSky,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 0.92,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.32,
  },
  {
    id: 'p5-shoulders-house',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 3400,
    clip: {
      src: FILM_CLIPS.p5ShouldersDrop,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    pulse: true,
    pulseVolume: 0.35,
  },
  {
    id: 'p5-people-look',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 4100,
    clip: {
      src: FILM_CLIPS.p5SteadyEyes,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.38,
  },
  {
    id: 'p5-not-saving',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 3900,
    clip: {
      src: FILM_CLIPS.p5TwoShadows,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.4,
  },
  {
    id: 'p5-building-beside',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 2800,
    clip: {
      src: FILM_CLIPS.b18TableTail,
      trimStart: 0.6,
      cropScale: 1.04,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.32,
    },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.45,
    impact: 'none',
  },
  {
    id: 'b21-pupil-marquee',
    part: 'p5',
    kind: 'pupil-marquee',
    durationMs: 2950,
    clip: {
      src: FILM_CLIPS.b21EyeSun,
      trimStart: 0.0,
      cropScale: 1.06,
      objectPosition: '50% 50%',
      filter: 'daylight',
      audioMode: 'mute',
    },
    textLeft: { fr: 'ET UNE FOIS QUE VOUS', en: 'AND ONCE YOU', ar: 'وما إن' },
    text: { fr: 'SENTEZ', en: 'FEEL', ar: 'تشعر' },
    textRight: { fr: 'CETTE PAIX ?', en: 'THAT PEACE?', ar: 'بتلك السكينة؟' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.72,
  },
  {
    id: 'b23-brain-slash',
    part: 'p5',
    kind: 'brain-slash',
    durationMs: 2500,
    clip: {
      src: FILM_CLIPS.b23Brain,
      trimStart: 0.0,
      cropScale: 1.06,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    textSub: { fr: 'JAMAIS VOUS NE', en: 'YOU NEVER', ar: 'لن تنساها' },
    text: { fr: "L'OUBLIEZ.", en: 'FORGET IT.', ar: 'أبداً.' },
    fullBleed: false,
    frameShape: 'wide-banner',
    pulse: true,
    pulseVolume: 0.78,
    impact: 'soft',
  },
  {
    id: 'b22-heart-stack',
    part: 'p5',
    kind: 'heart-stack',
    durationMs: 2900,
    clip: {
      src: FILM_CLIPS.b22Heart,
      trimStart: 0.0,
      cropScale: 1.08,
      filter: 'duotone-rose',
      audioMode: 'mute',
    },
    textLeft: { fr: "C'EST CE POUR QUOI NOUS", en: "THAT'S WHAT WE", ar: 'هذا ما' },
    text: { fr: 'BATTONS.', en: 'FIGHT FOR.', ar: 'نقاتل لأجله.' },
    fullBleed: false,
    frameShape: 'archival-4-3',
    pulse: true,
    pulseVolume: 0.85,
    impact: 'hard',
  },
  {
    id: 'b24-thermal-embrace',
    part: 'p5',
    kind: 'thermal-embrace',
    durationMs: 3200,
    clip: {
      src: FILM_CLIPS.b24Embrace,
      trimStart: 0.2,
      cropScale: 1.06,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    textSub: {
      fr: "DE L'ÉPUISEMENT,",
      en: 'FROM EXHAUSTION,',
      ar: 'من الإرهاق،',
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
  {
    id: 'p5-holding-together',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.p5HandsOak,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
    },
    fullBleed: false,
    frameShape: 'tall-pillar',
    pulse: true,
    pulseVolume: 0.45,
  },
  {
    id: 'p5-life-breathes',
    part: 'p5',
    kind: 'contained-clip',
    durationMs: 2400,
    clip: {
      src: FILM_CLIPS.p5SunPalmLeaves,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    fullBleed: false,
    frameShape: 'soft-box',
    pulse: true,
    pulseVolume: 0.48,
  },
  {
    id: 'b25-huddle-repeat',
    part: 'p5',
    kind: 'huddle-repeat',
    durationMs: 3000,
    clip: {
      src: FILM_CLIPS.b25Huddle,
      trimStart: 0.0,
      cropScale: 1.04,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.88,
    },
    text: { fr: 'À VOS CÔTÉS.', en: 'BESIDE YOU.', ar: 'إلى جانبك.' },
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.8,
    impact: 'soft',
  },
  {
    id: 'b25b-masked-word',
    part: 'p5',
    kind: 'masked-word',
    durationMs: 3500,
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
    part: 'p5',
    kind: 'end-card',
    durationMs: 3200,
    textSub: { fr: 'Des entreprises qui', en: 'Businesses that', ar: 'مشاريع' },
    text: { fr: 'durent.', en: 'last.', ar: 'تدوم.' },
    fullBleed: true,
    pulse: false,
  },
  {
    id: 'epilogue-exhale',
    part: 'p5',
    kind: 'black-out',
    durationMs: 900,
    fullBleed: true,
    pulse: false,
  },
  {
    id: 'e2-ledger-finale',
    part: 'p5',
    kind: 'entrance',
    durationMs: 3800,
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
    part: 'p5',
    kind: 'black-out',
    durationMs: 1600,
    fullBleed: true,
    pulse: false,
  },
];


