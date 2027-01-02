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


export type FilmPartId = 'p1' | 'p2a' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6';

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
    label: 'Open',
    rules: {
      script: 'Silent walk as the book opens, then only: "What’s in a business?"',
      framing: 'Raw full-bleed library walk → pure black breath → void question card.',
      cuts: 'Unhurried 5.50s walk, 1.20s black breath, 3.00s question hold (9.70s total).',
      sound: 'Walk is dead silent; quiet typewriter ticks only on the question.',
      locked: [
        'No filter on the opening walking shot.',
        'Native 1.0× speed — zero slow-motion stretching.',
        'Only occurrence of the word "business" in the entire film.',
      ],
    },
  },
  {
    id: 'p2a',
    shortLabel: 'P2A',
    label: 'Memorial',
    rules: {
      script: '"A first spark." through "The first yes."',
      framing: 'Persistent 5-layer Super-8 stack (89 -> 85 -> 86 -> 87 -> 88) with unified edge vignette, chromatic fringe & unboxed lower-third serif.',
      cuts: '1.00s pause then sculpted 1.22s / 0.88s / 0.72s / 1.08s / 0.70s cadence (5.60s total).',
      sound: 'Warm Super-8 room tone, intimate gate tick per layer entry, and a cold padlock J-cut bridging into P2.',
      locked: [
        'Unified `memorial-16mm` stock + per-memory shoebox exposure/color shift across L0–L4.',
        'Bold rounded left sprocket ear + peeking strips locked to L0 (75.7% width).',
        'Rock-steady frame (zero gate-weave vibration) with highlight-visible grain.',
      ],
    },
  },
  {
    id: 'p2',
    shortLabel: 'P2',
    label: 'The Day',
    rules: {
      script: '[0.45s black guillotine] → "Then it grew." → "Late nights." → "Cold coffee." → "Missed dinners." → "And somewhere along the way… you forgot yourself." → "Still, you open it." / "Don’t you?"',
      framing: 'Pitch-black guillotine → white-on-black staged "Then / it grew." void card → tightening vice (94% → 76% → 68%) → full-bleed hollow drive → pre-dawn lock → tight manager portrait.',
      cuts: '0.45s / 2.30s / 1.30s / 1.20s / 1.90s / 3.85s (delayed text) → 3.60s / 2.20s (16.80s total).',
      sound: 'Cold padlock J-cut from P2A lands across the dead-black guillotine; quiet room tone & natural foley; zero stress music.',
      locked: [
        'Every clip plays natively at 1.0×.',
        'Warm serif italic subtitles centered over frames.',
        'Additive bridge from P2A Memorial into "Still, you open it." — sets up every P4 callback.',
      ],
    },
  },
  {
    id: 'p3',
    shortLabel: 'P3',
    label: 'The Weight',
    rules: {
      script: '"People wait on you." through "You just carry it."',
      framing: 'Tightening contained frames ending full-bleed on bare shoulders under one bulb.',
      cuts: 'Grounded escalation from 3.50s down to 2.00s beats (20.00s total).',
      sound: 'Quiet, heavy natural foley + real 3 AM heartbeat — NO repetition storm yet.',
      locked: [
        'No corporate jargon — purely human weight.',
        'All clips play natively at 1.0×.',
        'Keep stress:true strictly OUT of P3 so P4 hits with full shock.',
      ],
    },
  },
  {
    id: 'p4',
    shortLabel: 'P4',
    label: 'Repeat',
    rules: {
      script: 'Zero words, zero voiceover, zero on-screen text.',
      framing: '3 tightening passes of the same 6 human moments (18 flashes) → peak slam → flash → dead stop.',
      cuts: 'Pass 1 (0.85–0.95s) → Pass 2 (0.42–0.55s w/ buzz sting) → Pass 3 (0.18–0.26s) → 2.00s silence (12.30s total).',
      sound: 'Accelerating repetition loop & heartbeat start ONLY here + 1 close phone-buzz sting in Pass 2 → dead silence.',
      locked: [
        'ONLY part allowed to repeat earlier clips.',
        'Zero text anywhere on screen or in VO.',
        'Hard cut to 2.00s total silence before P5.',
      ],
    },
  },
  {
    id: 'p5',
    shortLabel: 'P5',
    label: 'Turn & Proof',
    rules: {
      script: '"It doesn’t have to be just you." → full advice line → 0.9s quiet + 0.5s J-cut → "Joy. / Relief. / Pride."',
      framing: 'Two long unbroken daylight shots → dark audio hinge → three bright daylight cuts.',
      cuts: '3.50s + 5.50s unbroken daylight → 1.40s J-cut hinge → 3.00s / 3.00s / 3.50s (19.90s total).',
      sound: 'Soft pulse at 0.25 → 0.9s total quiet → 0.5s key-turn & door chime J-cut → warm gentle pulse.',
      locked: [
        'No text card between "Should it?" and "Joy.".',
        'Only 3 human proof words: Joy. / Relief. / Pride.',
        'All daylight clips run natively at 1.0×.',
      ],
    },
  },
  {
    id: 'p6',
    shortLabel: 'P6',
    label: 'Return & Book',
    rules: {
      script: '"We built something you can always return to." → silence → "Now… remember yourself." → ATRIUM.',
      framing: 'Warm full-bleed homecoming → black exhale → closing book shot → pure black wordmark.',
      cuts: '4.00s homecoming, 1.20s silence, 4.00s book close, 4.00s ATRIUM hold (13.20s total).',
      sound: 'No music under the homecoming; natural room audio on the closing book; silence on ATRIUM.',
      locked: [
        '"We built something you can always return to." holds the ONLY "we" in the entire film.',
        'All clips play natively at 1.0×.',
        'End quietly on pure black with centered ATRIUM wordmark.',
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
  /** Enables restrained low-passed sub-pulse under daylight beats. */
  pulse?: boolean;
  /** Optional pulse level scalar (0..1) so tender shots breathe cleanly. */
  pulseVolume?: number;
  /** Enables escalating tension heartbeat/drone riser that cuts dead silent on the dead-stop black cut. */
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
  /** Triggers liquid orange/terracotta gate light-leak + rising white-out flash. */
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
  /** True when the script overlay should stay completely hidden during this beat. */
  hidden?: boolean;
}

/**
 * Timed Master Cut VO guide — 6 Parts · 38 Beats · 1:30.55 (90.55s) · 1.0× native speed.
 * Wording is locked verbatim. Only one "we" appears in the entire film (P6 · p6-return).
 */
export const SCRIPT_VO_CUES: Record<string, ScriptVoCue> = {
  // ── P1 · OPEN (9.70s) ────────────────────────────────────────────────────
  'e1-library': {
    lines: [],
    tone: 'SILENCE',
    silent: true,
    hidden: true,
  },
  'open-book-breath': {
    lines: ['[Silence — book opens]'],
    tone: 'SILENCE',
    silent: true,
  },
  'open-book-question': {
    lines: ['What’s in a business?'],
    tone: 'WHISPER',
  },

  // ── P2 · THE DAY (22.30s) ────────────────────────────────────────────────
  'question-pause': {
    lines: ['[Pause]'],
    tone: 'PAUSE',
    silent: true,
  },
  'p2-second-cup': {
    lines: ['A first spark.'],
    tone: 'WARM',
  },
  'p2-missed-dinner': {
    lines: ['The people who stayed.'],
    tone: 'WARM',
  },
  'p2-late-again': {
    lines: ['One quiet win.'],
    tone: 'SOFT',
  },
  'p2-silent-drive': {
    lines: ['Hands that built it.'],
    tone: 'PROUD',
  },
  'p2-every-night': {
    lines: ['The first yes.'],
    tone: 'BRIGHT',
  },
  'p2-guillotine': {
    lines: ['[Black guillotine — padlock clack]'],
    tone: 'CUT',
    silent: true,
  },
  'p2-then-it-grew': {
    lines: ['Then it grew.'],
    tone: 'SHOCK',
  },
  'p2-late-nights': {
    lines: ['Late nights.'],
    tone: 'COLD',
  },
  'p2-cold-coffee': {
    lines: ['Cold coffee.'],
    tone: 'COLD',
  },
  'p2-missed-dinners': {
    lines: ['Missed dinners.'],
    tone: 'COLD',
  },
  'p2-forgot-yourself': {
    lines: ['And somewhere along the way… you forgot yourself.'],
    tone: 'HOLLOW',
  },
  'p2-still-open': {
    lines: ['Still, you open it.'],
    tone: 'QUIET',
  },
  'p2-dont-you': {
    lines: ['Don’t you?'],
    tone: 'WHISPER',
  },

  // ── P3 · THE WEIGHT (20.00s) ─────────────────────────────────────────────
  'p3-people-wait': {
    lines: ['People wait on you.'],
    tone: 'HEAVY',
  },
  'p3-one-call': {
    lines: ['One call.'],
    tone: 'TIGHT',
  },
  'p3-whole-week': {
    lines: ['Whole week gone.'],
    tone: 'TIGHT',
  },
  'p3-dont-quit': {
    lines: ['You don’t quit.'],
    tone: 'STEADY',
  },
  'p3-2am-3am': {
    lines: ['2 AM. 3 AM.'],
    tone: 'TIGHT',
  },
  'p3-dont-sleep': {
    lines: ['You don’t sleep.'],
    tone: 'HEAVY',
  },
  'p3-carry-it': {
    lines: ['You just carry it.'],
    tone: 'PEAK',
  },

  // ── P4 · REPEAT (12.30s — 3 tightening passes, zero words) ───────────────
  'p4-p1-coffee': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p1-dinner': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p1-switch': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p1-car': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p1-buzz': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p1-3am': { lines: [], tone: 'PASS 1', silent: true, hidden: true },
  'p4-p2-coffee': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p4-p2-dinner': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p4-p2-switch': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p4-p2-car': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p4-p2-buzz': { lines: [], tone: 'STING', silent: true, hidden: true },
  'p4-p2-3am': { lines: [], tone: 'PASS 2', silent: true, hidden: true },
  'p4-p3-coffee': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-p3-dinner': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-p3-switch': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-p3-car': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-p3-buzz': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-p3-3am': { lines: [], tone: 'PASS 3', silent: true, hidden: true },
  'p4-peak-slam': { lines: [], tone: 'PEAK', silent: true, hidden: true },
  'p4-white-flash': { lines: [], tone: 'FLASH', silent: true, hidden: true },
  'dead-stop-silence': {
    lines: ['[Dead stop — 2s total silence]'],
    tone: 'SILENCE',
    silent: true,
  },

  // ── P5 · TURN & PROOF (19.90s) ───────────────────────────────────────────
  'p5-not-just-you-a': {
    lines: ['It doesn’t have to be just you.'],
    tone: 'WARM',
  },
  'p5-not-just-you-b': {
    lines: ['You started it. That doesn’t mean you carry it alone. And it shouldn’t fall apart the moment you let someone help. Should it?'],
    tone: 'HONEST',
  },
  'p5-should-it-hold': {
    lines: ['[0.9s quiet → 0.5s key-turn / door chime J-cut]'],
    tone: 'HINGE',
    silent: true,
  },
  'p5-joy': {
    lines: ['Joy.'],
    tone: 'OPEN',
  },
  'p5-relief': {
    lines: ['Relief.'],
    tone: 'OPEN',
  },
  'p5-pride': {
    lines: ['Pride.'],
    tone: 'OPEN',
  },

  // ── P6 · RETURN & BOOK (13.20s) ──────────────────────────────────────────
  'p6-return': {
    lines: ['We built something you can always return to.'],
    tone: 'RESOLVE',
  },
  'epilogue-exhale': {
    lines: ['[Silence]'],
    tone: 'SILENCE',
    silent: true,
  },
  'e2-ledger-finale': {
    lines: ['Now… remember yourself.'],
    tone: 'WHISPER',
  },
  'end-black': {
    lines: ['[Black — ATRIUM]'],
    tone: 'SILENCE',
    silent: true,
  },
};

export const ATRIUM_MONTAGE_BEATS: FilmMontageBeat[] = [
  // ── P1 · OPEN (3 beats · 9.70s · 1.0×) ───────────────────────────────────
  {
    id: 'e1-library',
    part: 'p1',
    kind: 'entrance',
    durationMs: 5500,
    clip: {
      src: FILM_CLIPS.e1Library,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'mute',
      audioVolume: 0,
    },
    fullBleed: true,
    gateLeak: 'out',
    impact: 'none',
  },
  {
    id: 'open-book-breath',
    part: 'p1',
    kind: 'black-out',
    durationMs: 1200,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'open-book-question',
    part: 'p1',
    kind: 'ref-question',
    durationMs: 3000,
    text: {
      fr: 'C’est quoi, une entreprise ?',
      en: 'What’s in a business?',
      ar: 'ما معنى المشروع؟',
    },
    fullBleed: true,
    impact: 'none',
  },

  // ── P2A · MEMORIAL (6 beats · 5.60s · 1.0×) ──────────────────────────────
  {
    id: 'question-pause',
    part: 'p2a',
    kind: 'black-out',
    durationMs: 1000,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'p2-second-cup',
    part: 'p2a',
    kind: 'contained-clip',
    durationMs: 1220,
    clip: {
      src: FILM_CLIPS.mMem0Spark,
      trimStart: 0.7,
      cropScale: 1.14,
      objectPosition: '56% 42%',
      playbackRate: 1.0,
      filter: 'memorial-16mm',
      audioMode: 'mute',
      audioVolume: 0,
    },
    text: {
      fr: 'Une première étincelle.',
      en: 'A first spark.',
      ar: 'شرارة أولى.',
    },
    textStyle: 'serif-italic',
    frameShape: 'nostalgic-8mm',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-missed-dinner',
    part: 'p2a',
    kind: 'contained-clip',
    durationMs: 880,
    clip: {
      src: FILM_CLIPS.mMem1People,
      trimStart: 0.25,
      cropScale: 1.2,
      objectPosition: '50% 38%',
      playbackRate: 1.0,
      filter: 'memorial-16mm',
      audioMode: 'mute',
      audioVolume: 0,
    },
    text: {
      fr: 'Ceux qui sont restés.',
      en: 'The people who stayed.',
      ar: 'من بقوا بجانبك.',
    },
    textStyle: 'serif-italic',
    frameShape: 'nostalgic-8mm',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-late-again',
    part: 'p2a',
    kind: 'contained-clip',
    durationMs: 720,
    clip: {
      src: FILM_CLIPS.mMem2Win,
      trimStart: 1.0,
      cropScale: 1.1,
      objectPosition: '50% 42%',
      playbackRate: 1.0,
      filter: 'memorial-16mm',
      audioMode: 'mute',
      audioVolume: 0,
    },
    text: {
      fr: 'Une victoire discrète.',
      en: 'One quiet win.',
      ar: 'انتصار هادئ.',
    },
    textStyle: 'serif-italic',
    frameShape: 'nostalgic-8mm',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-silent-drive',
    part: 'p2a',
    kind: 'contained-clip',
    durationMs: 1080,
    clip: {
      src: FILM_CLIPS.mMem3Hands,
      trimStart: 0.55,
      cropScale: 1.12,
      objectPosition: '50% 44%',
      playbackRate: 1.0,
      filter: 'memorial-16mm',
      audioMode: 'mute',
      audioVolume: 0,
    },
    text: {
      fr: 'Les mains qui l’ont bâti.',
      en: 'Hands that built it.',
      ar: 'الأيدي التي بنته.',
    },
    textStyle: 'serif-italic',
    frameShape: 'nostalgic-8mm',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-every-night',
    part: 'p2a',
    kind: 'contained-clip',
    durationMs: 700,
    clip: {
      src: FILM_CLIPS.mMem4FirstYes,
      trimStart: 0.72,
      cropScale: 1.17,
      objectPosition: '44% 36%',
      playbackRate: 1.0,
      filter: 'memorial-16mm',
      audioMode: 'mute',
      audioVolume: 0,
    },
    text: {
      fr: 'Le premier oui.',
      en: 'The first yes.',
      ar: 'أول كلمة نعم.',
    },
    textStyle: 'serif-italic',
    frameShape: 'nostalgic-8mm',
    fullBleed: false,
    impact: 'none',
  },
  // ── P2 · THE DAY (8 beats · 16.80s · 1.0× · Fincher × Tarantino hybrid) ──
  {
    id: 'p2-guillotine',
    part: 'p2',
    kind: 'black-out',
    durationMs: 450,
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'p2-then-it-grew',
    part: 'p2',
    kind: 'black-out',
    durationMs: 2300,
    text: {
      fr: 'Puis ça a grandi.',
      en: 'Then it grew.',
      ar: 'ثم كبر.',
    },
    textLeft: {
      fr: 'Puis',
      en: 'Then',
      ar: 'ثم',
    },
    textRight: {
      fr: 'ça a grandi.',
      en: 'it grew.',
      ar: 'كبر.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    impact: 'soft',
  },
  {
    id: 'p2-late-nights',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 1300,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.25,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    text: {
      fr: 'Nuits tardives.',
      en: 'Late nights.',
      ar: 'ليالٍ متأخرة.',
    },
    textStyle: 'serif-italic',
    frameShape: 'wide-strip',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-cold-coffee',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 1200,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 0.2,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'memory-8mm',
      audioMode: 'mute',
    },
    text: {
      fr: 'Café froid.',
      en: 'Cold coffee.',
      ar: 'قهوة باردة.',
    },
    textStyle: 'serif-italic',
    frameShape: 'archival-4-3',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-missed-dinners',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 1900,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 0.2,
      cropScale: 1.08,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    text: {
      fr: 'Dîners manqués.',
      en: 'Missed dinners.',
      ar: 'عشاء يفوتك.',
    },
    textStyle: 'serif-italic',
    frameShape: 'tight-box',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p2-forgot-yourself',
    part: 'p2',
    kind: 'full-clip',
    durationMs: 3850,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    text: {
      fr: 'Et quelque part en chemin… tu t’es oublié.',
      en: 'And somewhere along the way… you forgot yourself.',
      ar: 'وفي مكان ما على الطريق… نسيت نفسك.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'p2-still-open',
    part: 'p2',
    kind: 'full-clip',
    durationMs: 3600,
    clip: {
      src: FILM_CLIPS.nPredawnLock,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'memory-8mm',
      audioMode: 'soft',
      audioVolume: 0.45,
    },
    text: {
      fr: 'Et pourtant, tu ouvres.',
      en: 'Still, you open it.',
      ar: 'ومع ذلك، تفتحه.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'p2-dont-you',
    part: 'p2',
    kind: 'contained-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.a01Manager,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    text: {
      fr: 'Non ?',
      en: 'Don’t you?',
      ar: 'أليس كذلك؟',
    },
    textStyle: 'serif-italic',
    frameShape: 'tight-box',
    fullBleed: false,
    impact: 'none',
  },

  // ── P3 · THE WEIGHT (7 beats · 17.50s · 1.0× · circuit-breaker + Z-stack + thermal climax) ──
  {
    id: 'p3-people-wait',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 3100,
    clip: {
      src: FILM_CLIPS.p3ForearmBeam,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'soft',
      audioVolume: 0.25,
    },
    text: {
      fr: 'Des gens comptent sur toi.',
      en: 'People wait on you.',
      ar: 'هناك من ينتظرك.',
    },
    textStyle: 'serif-italic',
    frameShape: 'wide-banner',
    fullBleed: false,
    gateLeak: 'in',
    burnFlash: true,
    impact: 'none',
  },
  {
    id: 'p3-one-call',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 1700,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'oxblood-push',
      audioMode: 'soft',
      audioVolume: 0.55,
    },
    echoClip: {
      src: FILM_CLIPS.m07TremblingHand,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    text: {
      fr: 'Un appel.',
      en: 'One call.',
      ar: 'اتصال واحد.',
    },
    textStyle: 'serif-italic',
    frameShape: 'echo-sandwich',
    fullBleed: false,
    impact: 'soft',
  },
  {
    id: 'p3-whole-week',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.a12PhoneDown,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'oxblood-push',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    echoClip: {
      src: FILM_CLIPS.m07TremblingHand,
      trimStart: 1.7,
      cropScale: 1.08,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    text: {
      fr: 'Toute la semaine s’envole.',
      en: 'Whole week gone.',
      ar: 'ضاع الأسبوع كله.',
    },
    textStyle: 'serif-italic',
    frameShape: 'echo-sandwich',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p3-dont-quit',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2500,
    clip: {
      src: FILM_CLIPS.p3RopeRain,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    text: {
      fr: 'Tu ne lâches pas.',
      en: 'You don’t quit.',
      ar: 'أنت لا تستسلم.',
    },
    textStyle: 'serif-italic',
    frameShape: 'soft-box',
    fullBleed: false,
    impact: 'none',
  },
  {
    id: 'p3-2am-3am',
    part: 'p3',
    kind: 'contained-clip',
    durationMs: 2200,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'keep',
      audioVolume: 0.72,
    },
    text: {
      fr: '2h. 3h.',
      en: '2 AM. 3 AM.',
      ar: 'الثانية. الثالثة فجراً.',
    },
    textStyle: 'serif-italic',
    frameShape: 'wide-strip',
    fullBleed: false,
    suppressSynthHeartbeat: true,
    impact: 'none',
  },
  {
    id: 'p3-dont-sleep',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 2000,
    clip: {
      src: FILM_CLIPS.a03EyeBlink,
      trimStart: 0.0,
      cropScale: 1.04,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    text: {
      fr: 'Tu ne dors pas.',
      en: 'You don’t sleep.',
      ar: 'أنت لا تنام.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    impact: 'none',
  },
  {
    id: 'p3-carry-it',
    part: 'p3',
    kind: 'full-clip',
    durationMs: 3800,
    clip: {
      src: FILM_CLIPS.m10BareShoulders,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'thermal-rage',
      audioMode: 'mute',
    },
    text: {
      fr: 'Tu portes tout.',
      en: 'You just carry it.',
      ar: 'أنت فقط تحمله.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    impact: 'soft',
  },

  // ── P4 · REPEAT (21 beats · 12.30s · 3 Fincher tightening passes + 1 buzz sting · 1.0×) ──
  // Pass 1 — 5.40s: readable, exhausting familiarity ("same day again")
  {
    id: 'p4-p1-coffee',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 900,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 0.2,
      cropScale: 1.05,
      playbackRate: 1.0,
      filter: 'memory-8mm',
      audioMode: 'mute',
    },
    frameShape: 'soft-box',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p1-dinner',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 850,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 0.4,
      cropScale: 1.05,
      playbackRate: 1.0,
      filter: 'warm-glow',
      audioMode: 'mute',
    },
    frameShape: 'wide-banner',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p1-switch',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 850,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.2,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    frameShape: 'tall-pillar',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p1-car',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 950,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 0.5,
      cropScale: 1.05,
      playbackRate: 1.0,
      filter: 'archive',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p1-buzz',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 900,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.3,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'oxblood-push',
      audioMode: 'mute',
    },
    frameShape: 'tight-box',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p1-3am',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 950,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 0.4,
      cropScale: 1.06,
      playbackRate: 1.0,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    frameShape: 'wide-strip',
    fullBleed: false,
    stress: true,
    suppressSynthHeartbeat: true,
    impact: 'none',
  },

  // Pass 2 — 2.85s: tighter crops, harsher contrast + Tarantino close phone-buzz sting
  {
    id: 'p4-p2-coffee',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 450,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 0.9,
      cropScale: 1.12,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    frameShape: 'tall-pillar',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p2-dinner',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 420,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 1.1,
      cropScale: 1.12,
      playbackRate: 1.0,
      filter: 'oxblood-push',
      audioMode: 'mute',
    },
    frameShape: 'tight-box',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p2-switch',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 420,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 0.8,
      cropScale: 1.12,
      playbackRate: 1.0,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    frameShape: 'wide-strip',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p2-car',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 460,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 1.2,
      cropScale: 1.12,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    frameShape: 'soft-box',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p2-buzz',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 550,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 0.6,
      cropScale: 1.18,
      playbackRate: 1.0,
      filter: 'oxblood-push',
      audioMode: 'keep',
      audioVolume: 1.0,
    },
    fullBleed: true,
    stress: true,
    whiteFlash: true,
    impact: 'hard',
  },
  {
    id: 'p4-p2-3am',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 550,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 1.2,
      cropScale: 1.14,
      playbackRate: 1.0,
      filter: 'infrared-wash',
      audioMode: 'mute',
    },
    frameShape: 'wide-banner',
    fullBleed: false,
    stress: true,
    suppressSynthHeartbeat: true,
    impact: 'none',
  },

  // Pass 3 — 1.25s: frantic near-subliminal strobing
  {
    id: 'p4-p3-coffee',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 200,
    clip: {
      src: FILM_CLIPS.nColdCoffee,
      trimStart: 1.6,
      cropScale: 1.22,
      playbackRate: 1.0,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p3-dinner',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 180,
    clip: {
      src: FILM_CLIPS.nMissedDinner,
      trimStart: 1.8,
      cropScale: 1.22,
      playbackRate: 1.0,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    frameShape: 'tall-pillar',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p3-switch',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 180,
    clip: {
      src: FILM_CLIPS.a05Switch,
      trimStart: 1.4,
      cropScale: 1.22,
      playbackRate: 1.0,
      filter: 'infrared-wash',
      audioMode: 'mute',
    },
    frameShape: 'wide-strip',
    fullBleed: false,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p3-car',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 210,
    clip: {
      src: FILM_CLIPS.nSilentCar,
      trimStart: 1.9,
      cropScale: 1.22,
      playbackRate: 1.0,
      filter: 'mono-high',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
    impact: 'none',
  },
  {
    id: 'p4-p3-buzz',
    part: 'p4',
    kind: 'contained-clip',
    durationMs: 220,
    clip: {
      src: FILM_CLIPS.nPhoneBuzz,
      trimStart: 1.5,
      cropScale: 1.25,
      playbackRate: 1.0,
      filter: 'thermal-rage',
      audioMode: 'mute',
    },
    frameShape: 'tight-box',
    fullBleed: false,
    stress: true,
    whiteFlash: true,
    impact: 'none',
  },
  {
    id: 'p4-p3-3am',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 260,
    clip: {
      src: FILM_CLIPS.nCeiling3am,
      trimStart: 1.9,
      cropScale: 1.22,
      playbackRate: 1.0,
      filter: 'negative-bw',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
    suppressSynthHeartbeat: true,
    impact: 'none',
  },

  // Peak slam -> optical flash -> 2.00s dead stop
  {
    id: 'p4-peak-slam',
    part: 'p4',
    kind: 'full-clip',
    durationMs: 650,
    clip: {
      src: FILM_CLIPS.m10BareShoulders,
      trimStart: 1.2,
      cropScale: 1.18,
      playbackRate: 1.0,
      filter: 'thermal-ember',
      audioMode: 'mute',
    },
    fullBleed: true,
    stress: true,
    impact: 'hard',
  },
  {
    id: 'p4-white-flash',
    part: 'p4',
    kind: 'black-out',
    durationMs: 150,
    fullBleed: true,
    stress: true,
    whiteFlash: true,
    impact: 'none',
  },
  {
    id: 'dead-stop-silence',
    part: 'p4',
    kind: 'black-out',
    durationMs: 2000,
    fullBleed: true,
    impact: 'none',
  },

  // ── P5 · TURN & PROOF (6 beats · 19.90s · 1.0×) ──────────────────────────
  {
    id: 'p5-not-just-you-a',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3500,
    clip: {
      src: FILM_CLIPS.b20Notebook,
      trimStart: 0.0,
      cropScale: 1.02,
      playbackRate: 1.0,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    text: {
      fr: 'Tu n’as pas à être seul.',
      en: 'It doesn’t have to be just you.',
      ar: 'لا يجب أن تكون وحدك.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.25,
    impact: 'none',
  },
  {
    id: 'p5-not-just-you-b',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 5500,
    clip: {
      src: FILM_CLIPS.b18TableTail,
      trimStart: 0.0,
      cropScale: 1.02,
      playbackRate: 1.0,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.28,
    },
    text: {
      fr: 'Tu l’as lancé. Ça ne veut pas dire que tu dois le porter seul. Et ça ne devrait pas s’écrouler dès que tu laisses quelqu’un t’aider. Vraiment ?',
      en: 'You started it. That doesn’t mean you carry it alone. And it shouldn’t fall apart the moment you let someone help. Should it?',
      ar: 'أنت بدأته. لكن ذلك لا يعني أن تحمله وحدك. ولا يجب أن ينهار بمجرد أن تسمح لأحد أن يساعدك. أليس كذلك؟',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.25,
    impact: 'none',
  },
  {
    id: 'p5-should-it-hold',
    part: 'p5',
    kind: 'black-out',
    durationMs: 1400,
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'p5-joy',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3000,
    clip: {
      src: FILM_CLIPS.b14Shutter,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    text: {
      fr: 'Joie.',
      en: 'Joy.',
      ar: 'فرح.',
    },
    textStyle: 'condensed',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.55,
    impact: 'none',
  },
  {
    id: 'p5-relief',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3000,
    clip: {
      src: FILM_CLIPS.p5ShouldersDrop,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.30,
    },
    text: {
      fr: 'Soulagement.',
      en: 'Relief.',
      ar: 'راحة.',
    },
    textStyle: 'condensed',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.6,
    impact: 'none',
  },
  {
    id: 'p5-pride',
    part: 'p5',
    kind: 'full-clip',
    durationMs: 3500,
    clip: {
      src: FILM_CLIPS.b16RunnerTape,
      trimStart: 0.0,
      cropScale: 1.03,
      playbackRate: 1.0,
      filter: 'daylight',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    text: {
      fr: 'Fierté.',
      en: 'Pride.',
      ar: 'فخر.',
    },
    textStyle: 'condensed',
    fullBleed: true,
    pulse: true,
    pulseVolume: 0.65,
    impact: 'none',
  },

  // ── P6 · RETURN & BOOK (4 beats · 13.20s · 1.0×) ─────────────────────────
  {
    id: 'p6-return',
    part: 'p6',
    kind: 'full-clip',
    durationMs: 4000,
    clip: {
      src: FILM_CLIPS.nHomecoming,
      trimStart: 0.0,
      cropScale: 1.02,
      playbackRate: 1.0,
      filter: 'warm-glow',
      audioMode: 'soft',
      audioVolume: 0.35,
    },
    text: {
      fr: 'Nous avons bâti quelque chose où tu peux toujours revenir.',
      en: 'We built something you can always return to.',
      ar: 'بنَينا شيئاً يمكنك العودة إليه دائماً.',
    },
    textStyle: 'serif-italic',
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'epilogue-exhale',
    part: 'p6',
    kind: 'black-out',
    durationMs: 1200,
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'e2-ledger-finale',
    part: 'p6',
    kind: 'entrance',
    durationMs: 4000,
    clip: {
      src: FILM_CLIPS.e2Ledger,
      trimStart: 0.0,
      cropScale: 1.02,
      playbackRate: 1.0,
      filter: 'none',
      audioMode: 'keep',
      audioVolume: 0.9,
    },
    text: {
      fr: 'Maintenant… souviens-toi de toi.',
      en: 'Now… remember yourself.',
      ar: 'الآن… تذكّر نفسك.',
    },
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
  {
    id: 'end-black',
    part: 'p6',
    kind: 'black-out',
    durationMs: 4500,
    text: {
      fr: 'ATRIUM',
      en: 'ATRIUM',
      ar: 'ATRIUM',
    },
    fullBleed: true,
    pulse: false,
    impact: 'none',
  },
];
