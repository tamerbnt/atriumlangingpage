import { SITE_CONFIG } from './siteConfig';
import type { LocalizedText } from '../types';

export const MANAGEMENT_APP_URL = 'https://atriumwebapp-production.up.railway.app/';

export type SectorFamilyId = 'all' | 'commerce' | 'wellness' | 'field' | 'services';

export interface SectorActivity {
  en: string;
  fr: string;
  ar: string;
  comingSoon?: boolean;
}

export interface ManagementSector {
  id: string;
  family: Exclude<SectorFamilyId, 'all'>;
  rolesCount: number;
  image: string;
  thumb: string;
  name: LocalizedText;
  tagline: LocalizedText;
  pain: LocalizedText;
  relief: LocalizedText;
  screens: Record<'fr' | 'ar' | 'en', string[]>;
  coreModules: Record<'fr' | 'ar' | 'en', string[]>;
  optionalModules: Record<'fr' | 'ar' | 'en', string[]>;
  hardware: Record<'fr' | 'ar' | 'en', string[]>;
  algeriaFit: LocalizedText;
  activities: SectorActivity[];
}

export const PLATFORM_FAMILY_TABS: Array<{ id: SectorFamilyId; label: LocalizedText }> = [
  { id: 'all', label: { fr: 'Tous les 16 secteurs', ar: 'كل الـ 16 قطاعاً', en: 'All 16 sectors' } },
  {
    id: 'commerce',
    label: {
      fr: 'Commerce, Resto & Location',
      ar: 'التجارة والمطاعم والكراء',
      en: 'Retail, Dining & Rentals',
    },
  },
  {
    id: 'wellness',
    label: {
      fr: 'Sport, Beauté & Santé',
      ar: 'الرياضة والتجميل والصحة',
      en: 'Sport, Beauty & Health',
    },
  },
  {
    id: 'field',
    label: {
      fr: 'Terrain, Atelier & Logistique',
      ar: 'الميدان والورشات والنقل',
      en: 'Field, Workshop & Logistics',
    },
  },
  {
    id: 'services',
    label: {
      fr: 'Agences, Écoles & Cabinets',
      ar: 'الوكالات والمدارس والمكاتب',
      en: 'Agencies, Schools & Firms',
    },
  },
];

export const PLATFORM_HERO_COPY = {
  eyebrow: {
    fr: 'Application Atrium',
    ar: 'تطبيق أتريوم',
    en: 'Atrium App',
  },
  title: {
    fr: 'Un outil prêt pour votre métier.',
    ar: 'تطبيق مهيّأ لنشاطك بدقة.',
    en: 'Built for your exact trade.',
  },
  highlight: {
    fr: 'votre métier.',
    ar: 'لنشاطك بدقة.',
    en: 'exact trade.',
  },
  subtitle: {
    fr: 'Ventes, caisse, stock et équipe dans une seule application — pensée pour l’Algérie, en FR, AR et EN.',
    ar: 'المبيعات والصندوق والمخزون والفريق في تطبيق واحد — مصمّم للجزائر بالعربية والفرنسية والإنجليزية.',
    en: 'Sales, cash, stock, and staff in one app — built for Algeria in FR, AR, and EN.',
  },
  stats: [
    { value: '16', label: { fr: 'secteurs prêts', ar: 'قطاعاً جاهزاً', en: 'ready sectors' } },
    { value: '240', label: { fr: 'métiers configurés', ar: 'نشاطاً مهيّأً', en: 'trade presets' } },
    { value: '144', label: { fr: 'rôles d’équipe', ar: 'دوراً وظيفياً', en: 'team roles' } },
    { value: '58', label: { fr: 'wilayas intégrées', ar: 'ولاية جزائرية', en: 'wilayas built in' } },
  ],
};

export const PLATFORM_EXPLORER_COPY = {
  eyebrow: {
    fr: '16 secteurs prêts',
    ar: '16 قطاعاً جاهزاً',
    en: '16 ready sectors',
  },
  title: {
    fr: 'Choisissez votre métier. Tout est prêt.',
    ar: 'اختر نشاطك. كل شيء جاهز.',
    en: 'Pick your trade. Everything is ready.',
  },
  highlight: {
    fr: 'Tout est prêt.',
    ar: 'كل شيء جاهز.',
    en: 'Everything is ready.',
  },
  subtitle: {
    fr: 'Cliquez sur un secteur pour voir ses écrans, options et ses 15 métiers préconfigurés.',
    ar: 'اضغط على أي قطاع لترى الشاشات والخيارات وقائمة الـ 15 نشاطاً كاملة.',
    en: 'Select any sector to open its screens, options, and 15 prebuilt trades.',
  },
  searchPlaceholder: {
    fr: 'Rechercher un métier : pizzeria, garage, avocat, grossiste…',
    ar: 'ابحث عن نشاط : بيتزا، ورشة، محامٍ، جملة…',
    en: 'Search a trade: pizzeria, garage, law firm, wholesale…',
  },
};

export const MANAGEMENT_SECTORS: ManagementSector[] = [
  {
    id: 'membership_session',
    family: 'wellness',
    rolesCount: 8,
    image: SITE_CONFIG.images.sectorGym,
    thumb: SITE_CONFIG.thumbs.sectorGym,
    name: {
      fr: 'Clubs & Abonnements',
      ar: 'النوادي والاشتراكات',
      en: 'Clubs & Memberships',
    },
    tagline: {
      fr: 'Chaque passage est contrôlé, chaque dinar encaissé.',
      ar: 'كل دخول مراقب، وكل دينار محصّل بدقة.',
      en: 'Every entry verified, every dinar collected.',
    },
    pain: {
      fr: 'Fini les entrées gratuites, les abonnements expirés qui passent inaperçus et les carnets de séances impossibles à vérifier.',
      ar: 'وداعاً للدخول غير المبرّر والاشتراكات المنتهية التي تمرّ دون انتباه ودفاتر الحصص المبعثرة.',
      en: 'No more unpaid walk-ins, expired memberships slipping through, or messy paper session logs.',
    },
    relief: {
      fr: 'À l’accueil, un bip QR ou NFC valide ou bloque instantanément. Vous savez qui est venu, qui doit renouveler et ce que chaque coach rapporte.',
      ar: 'في الاستقبال، مسحة واحدة بالبطاقة أو الهاتف تحسم الدخول فوراً وتوضح من يجب عليه التجديد بدقة.',
      en: 'One QR or NFC tap approves or flags entry in a split second — with renewals, freezes, and coach payouts automated.',
    },
    screens: {
      fr: ['Tableau de bord', 'Borne d’accès rapide', 'Fichier adhérents & gels', 'Planning & terrains', 'Comptoir pro-shop', 'Finance & historique'],
      ar: ['لوحة التحكم', 'نقطة الدخول السريعة', 'ملفات المنخرطين والتجميد', 'الجدول والملاعب', 'متجر النادي', 'المالية والسجل'],
      en: ['Overview', 'Check-in desk', 'Members & freezes', 'Schedule & courts', 'Pro-shop counter', 'History & finance'],
    },
    coreModules: {
      fr: ['Contrôle d’accès & tourniquet', 'Abonnements & carnets de séances', 'Renouvellements & suspensions'],
      ar: ['بوابة الدخول ومتابعة الحضور', 'الاشتراكات وباقات الحصص', 'التجديد والتجميد التلقائي'],
      en: ['Turnstile & check-in control', 'Plans & session packs', 'Recurring billing & freeze'],
    },
    optionalModules: {
      fr: ['Planning & commissions coachs', 'Comptoir pro-shop (boissons, accessoires)', 'Réservation de terrains / couloirs'],
      ar: ['جداول المدربين والعمولات', 'نقطة بيع منتجات النادي', 'حجز الملاعب أو الممرات بالساعة'],
      en: ['Coach schedules & commissions', 'Club pro-shop counter', 'Court & lane slot booking'],
    },
    hardware: {
      fr: ['Scanner caméra QR', 'Lecteur USB', 'Cartes NFC', 'Cartes membres CR80', 'Badge équipe', 'Ticket thermique 80 mm', 'Documents A4'],
      ar: ['قارئ QR بالكاميرا', 'قارئ USB', 'بطاقات NFC', 'بطاقات منخرطين CR80', 'شارة فريق العمل', 'تذاكر 80 مم', 'طباعة A4'],
      en: ['Camera QR scanner', 'USB HID reader', 'WebNFC tap', 'CR80 member cards', 'Staff badges', '80mm thermal receipts', 'A4 documents'],
    },
    algeriaFit: {
      fr: 'Inscription publique depuis votre site intégré, badges CR80 imprimables sur place et gestion des paiements en dinars sans connexion obligatoire.',
      ar: 'تسجيل مباشر من موقع النادي الإلكتروني، بطاقات منخرطين احترافية جاهزة للطباعة ومتابعة كاملة للاشتراكات بالدينار.',
      en: 'Direct online sign-ups from your included club site, printable CR80 smart passes, and seamless DZD renewals.',
    },
    activities: [
      { en: 'Gym & Fitness Center', fr: 'Salle de sport & Fitness', ar: 'قاعة رياضة ولياقة بدنية' },
      { en: 'CrossFit Box', fr: 'Box CrossFit', ar: 'قاعة كروس فيت' },
      { en: 'Tennis & Padel Club', fr: 'Club de Tennis & Padel', ar: 'نادي تنس وبادل' },
      { en: 'Martial Arts & Judo Dojo', fr: 'Dojo Karaté & Judo', ar: 'نادي فنون قتالية وجودو' },
      { en: 'Boxing & MMA Club', fr: 'Club de Boxe & MMA', ar: 'نادي ملاكمة وفنون قتال مختلطة' },
      { en: 'Yoga & Pilates Studio', fr: 'Studio Yoga & Pilates', ar: 'استوديو يوغا وبيلاتس' },
      { en: 'Dance & Movement Studio', fr: 'École de danse & Rythme', ar: 'مدرسة رقص وحركة' },
      { en: 'Swimming Pool & Academy', fr: 'Piscine & Académie de Natation', ar: 'مسبح وأكاديمية سباحة' },
      { en: 'Bodybuilding & Power Gym', fr: 'Salle de Musculation & Force', ar: 'قاعة كمال الأجسام والقوة' },
      { en: 'Climbing & Athletics Hub', fr: 'Centre d’Athlétisme & Escalade', ar: 'مركز ألعاب القوى والتسلّق' },
      { en: 'Indoor Cycling & Spin Studio', fr: 'Studio Spinning & Indoor Cycling', ar: 'استوديو دراجات داخلية' },
      { en: 'Personal Training Studio', fr: 'Studio Coaching Privé & Prépa Physique', ar: 'استوديو تدريب شخصي وإعداد بدني' },
      { en: '5-a-Side Futsal Complex', fr: 'Complexe Foot à 5 & Terrains Synthétiques', ar: 'مركب كرة قدم خماسية وملاعب اصطناعية' },
      { en: 'Equestrian & Riding Club', fr: 'Centre Équestre & Club d’Équitation', ar: 'نادي فروسية وركوب الخيل' },
      { en: 'Squash & Badminton Club', fr: 'Club de Squash & Badminton Indoor', ar: 'نادي سكواش وريشة طائرة' },
    ],
  },
  {
    id: 'appointment_service',
    family: 'wellness',
    rolesCount: 7,
    image: SITE_CONFIG.images.sectorBeauty,
    thumb: SITE_CONFIG.thumbs.sectorBeauty,
    name: {
      fr: 'Rendez-vous & Beauté',
      ar: 'المواعيد والتجميل',
      en: 'Salons & Appointments',
    },
    tagline: {
      fr: 'Des fauteuils remplis, zéro rendez-vous oublié.',
      ar: 'مواعيد منظّمة، كراسٍ ممتلئة وصفر نسيان.',
      en: 'Full chairs, zero forgotten bookings.',
    },
    pain: {
      fr: 'Fini les créneaux vides, les doubles réservations sur WhatsApp et les calculs approximatifs de commissions en fin de mois.',
      ar: 'وداعاً للساعات الفارغة، وتضارب الحجوزات في واتساب وحساب عمولات الفريق بالدفتر.',
      en: 'No more empty time slots, double-booked WhatsApp messages, or month-end commission arguments.',
    },
    relief: {
      fr: 'Chaque praticien voit son planning, ses acomptes, ses cabines et ses commissions. Vos clientes reçoivent un accueil fluide et fidélisé.',
      ar: 'كل أخصائي يتابع مواعيده وغرفه وعمولاته بدقة، مع سجل واضح لكل زبونة وباقات العناية.',
      en: 'Every stylist and room stays synchronized with deposits, treatment packs, consent logs, and automatic commissions.',
    },
    screens: {
      fr: ['Tableau de bord', 'Agenda & tableau des fauteuils', 'File d’attente sans RDV', 'Fichier clientes', 'Prestations, forfaits & cartes cadeaux'],
      ar: ['لوحة التحكم', 'الأجندة وتوزيع الكراسي', 'قائمة الانتظار الفورية', 'سجل الزبائن', 'الخدمات والباقات وبطاقات الهدايا'],
      en: ['Overview', 'Chair agenda & board', 'Walk-in queue', 'Client profiles', 'Services, packs & gift cards'],
    },
    coreModules: {
      fr: ['Agenda par praticien', 'Catalogue de soins & tarifs', 'Suivi des postes & fauteuils'],
      ar: ['أجندة كل موظف', 'قائمة الخدمات والباقات', 'تتبع الكراسي والغرف'],
      en: ['Stylist agenda', 'Service & care catalog', 'Chair & station flow'],
    },
    optionalModules: {
      fr: ['Tableau express sans rendez-vous', 'Calcul des commissions équipe', 'Gestion des cabines hammam & rituels', 'Consentements signés & suivi avant/après'],
      ar: ['توزيع سريع للزبائن دون موعد', 'عمولات الفريق التلقائية', 'غرف الحمام التقليدي والطقوس', 'موافقات موقعة وصور قبل/بعد'],
      en: ['Walk-in chair board', 'Practitioner commissions', 'Hammam & ritual cabins', 'Signed consent & before/after log'],
    },
    hardware: {
      fr: ['Scanner QR', 'Lecteur USB', 'Cartes NFC', 'Cartes fidélité CR80', 'Ticket thermique 80 mm', 'Étiquettes produits', 'Documents A4'],
      ar: ['قارئ QR', 'قارئ USB', 'بطاقات NFC', 'بطاقات وفاء CR80', 'تذاكر 80 مم', 'ملصقات باركود', 'طباعة A4'],
      en: ['Camera QR', 'USB reader', 'WebNFC option', 'CR80 loyalty cards', '80mm receipts', 'Product barcodes', 'A4 documents'],
    },
    algeriaFit: {
      fr: 'Pensé aussi pour les instituts hammam, maquillage mariée / tesdira, hijama et équipes beauté à domicile avec encaissement rapide et acomptes.',
      ar: 'مهيّأ أيضاً للحمام التقليدي، ماكياج العروس والتصديرة، الحجامة وخدمات التجميل المنزلية مع نظام العربون.',
      en: 'Ready for hammams, bridal tesdira studios, hijama centers, and home-visit beauty teams with clear deposits.',
    },
    activities: [
      { en: "Men's Barbershop", fr: 'Barbershop & Coiffure Homme', ar: 'حلاقة رجالية وباربر شوب' },
      { en: "Women's Hair Studio", fr: 'Salon de Coiffure Femme', ar: 'صالون حلاقة وتجميل نسائي' },
      { en: 'Beauty Institute & Care', fr: 'Institut de Beauté & Soins', ar: 'معهد تجميل وعناية' },
      { en: 'Nail Bar & Pedicure Studio', fr: 'Onglerie & Nail Bar', ar: 'صالون عناية بالأظافر' },
      { en: 'Urban Spa & Bath House', fr: 'Spa Urbain & Hammam Traditionnel', ar: 'سبا وحمام تقليدي' },
      { en: 'Lash & Brow Lounge', fr: 'Bar à Cils & Sourcils', ar: 'استوديو رموش وحواجب' },
      { en: 'Tanning Studio', fr: 'Centre de Bronzage', ar: 'مركز تسمير وبشرة' },
      { en: 'Tattoo & Piercing Parlor', fr: 'Studio Tatouage & Piercing', ar: 'استوديو تجميل ورسوم' },
      { en: 'Massage Therapy Clinic', fr: 'Massothérapie & Réflexologie', ar: 'مركز تدليك واسترخاء' },
      { en: 'Advanced Aesthetics & Laser', fr: 'Centre d’Esthétique Avancée', ar: 'مركز تجميل متقدّم وليزر' },
      { en: 'Bridal Makeup & Styling Suite', fr: 'Studio Maquillage Mariée & Tesdira', ar: 'استوديو ماكياج العروس والتصديرة' },
      { en: 'Cupping & Traditional Wellness', fr: 'Centre Hijama & Bien-Être Traditionnel', ar: 'مركز حجامة وعافية تقليدية' },
      { en: "Men's Grooming Lounge & Facial", fr: 'Lounge Soin Visage & Barbier VIP', ar: 'لاونج عناية رجالية VIP' },
      { en: 'Permanent Makeup & Microshading', fr: 'Atelier Dermopigmentation & Microshading', ar: 'ورشة تجميل شبه دائم وميكروشيدينغ' },
      { en: 'On-Demand Home Beauty Team', fr: 'Coiffure & Esthétique à Domicile', ar: 'فريق تجميل وحلاقة منزلي' },
    ],
  },
  {
    id: 'pos_inventory',
    family: 'commerce',
    rolesCount: 11,
    image: SITE_CONFIG.images.sectorRetailPos,
    thumb: SITE_CONFIG.thumbs.sectorRetailPos,
    name: {
      fr: 'Restauration & Retail POS',
      ar: 'المطاعم ونقاط البيع',
      en: 'Restaurants & POS Retail',
    },
    tagline: {
      fr: 'Le coup de feu ne doit plus jamais créer de trou en caisse.',
      ar: 'وقت الذروة لن يسبّب أي فرق في الصندوق بعد اليوم.',
      en: 'Rush hour should never leave a cash gap again.',
    },
    pain: {
      fr: 'Fini les tickets perdus, les écarts de caisse à la fermeture, le carnet de dettes illisible et les ruptures surprises.',
      ar: 'وداعاً للطلبيات الضائعة، وفروقات الصندوق عند الإغلاق، ودفتر الكريدي المشطّب ونفاد السلع المفاجئ.',
      en: 'No more lost tickets, end-of-day cash gaps, messy credit notebooks, or surprise stockouts.',
    },
    relief: {
      fr: 'Encaissez en quelques secondes, envoyez les commandes en cuisine, suivez vos variantes, vos recettes et chaque crédit client au dinar près.',
      ar: 'بيع سريع في ثوانٍ، شاشة مطبخ فورية، مخزون مرتبط بالوصفات، ومتابعة دقيقة لحسابات الكريدي لكل زبون.',
      en: 'Ring up sales in seconds, sync kitchen screens, track recipes and variants, and close shifts with exact Z-reports.',
    },
    screens: {
      fr: ['Tableau des ventes', 'Caisse rapide & clôtures Z', 'Plan de salle & tickets en attente', 'Écran cuisine (KDS)', 'Stock & mouvements', 'Clients, fidélité & carnet crédit'],
      ar: ['لوحة المبيعات', 'الصندوق وإغلاق Z اليومي', 'خريطة الطاولات والطلبيات', 'شاشة المطبخ', 'المخزون والحركات', 'الزبائن والوفاء ودفتر الكريدي'],
      en: ['Sales analytics', 'Register & Z-closures', 'Tables & parked orders', 'Kitchen display', 'Inventory & moves', 'Customers & credit book'],
    },
    coreModules: {
      fr: ['Caisse tactile ultra-rapide', 'Ouvertures / fermetures de caisse', 'Stock boutique temps réel', 'Clôtures Z & totaux fiscaux'],
      ar: ['صندوق بيع سريع', 'تسيير نوبات الصندوق', 'متابعة المخزون لحظياً', 'تقارير Z اليومية والمالية'],
      en: ['Fast POS checkout', 'Cash drawer shifts', 'Real-time store stock', 'Z-closures & fiscal totals'],
    },
    optionalModules: {
      fr: ['Plan de salle restaurant', 'Écran cuisine / KDS', 'Carnet crédit clients', 'Ordonnances optiques', 'Tournées de livraison', 'Variantes taille/couleur, recettes & balance'],
      ar: ['خريطة الطاولات', 'شاشة المطبخ الفورية', 'دفتر ديون الزبائن', 'ملفات البصريات والنظارات', 'جولات التوصيل', 'المقاسات والألوان والوصفات والميزان'],
      en: ['Table floor plan', 'Kitchen display (KDS)', 'Client credit book', 'Optical Rx records', 'Delivery rounds', 'Variants, recipes & scale support'],
    },
    hardware: {
      fr: ['Scanner QR / code-barres', 'Douchette USB', 'Ticket thermique 80 mm', 'Étiquettes codes-barres', 'Bordereau AWB 100×150 mm', 'Cartes fidélité CR80', 'Documents A4'],
      ar: ['قارئ باركود وكاميرا', 'قارئ USB', 'طابعة تذاكر 80 مم', 'ملصقات باركود', 'بوليصة 100×150 مم', 'بطاقات وفاء CR80', 'طباعة A4'],
      en: ['Camera barcode scan', 'USB wedge scanner', '80mm thermal printer', 'Barcode labels', '100×150mm AWB labels', 'CR80 loyalty cards', 'A4 documents'],
    },
    algeriaFit: {
      fr: 'Carnet de dettes intégré, commandes gâteaux sur mesure, partage d’addition, gestion des péremptions et modes restaurant ou boutique en 1 clic.',
      ar: 'دفتر كريدي رقمي مضبوط، طلبيات الحلويات الخاصة، تقسيم الفاتورة وتاريخ صلاحية المنتجات في واجهة عربية سلسة.',
      en: 'Digital client credit book, custom pastry orders, split bills, expiry tracking, and instant restaurant or retail modes.',
    },
    activities: [
      { en: 'Traditional Restaurant', fr: 'Restaurant Traditionnel & Gastro', ar: 'مطعم تقليدي وراقي' },
      { en: 'Woodfire Pizzeria', fr: 'Pizzeria au feu de bois', ar: 'بيتزيريا على الحطب' },
      { en: 'Specialty Café & Tea Lounge', fr: 'Café & Salon de thé', ar: 'مقهى وصالون شاي' },
      { en: 'Bakery & Fine Pastry', fr: 'Pâtisserie & Boulangerie', ar: 'مخبزة وحلويات فاخرة' },
      { en: 'Fast-Food & Burger Joint', fr: 'Fast-Food & Burger Bar', ar: 'وجبات سريعة وبرغر' },
      { en: 'Supermarket & Fine Grocery', fr: 'Supérette & Épicerie fine', ar: 'سوبر ماركت وبقالة ممتازة' },
      { en: 'Fashion Apparel Boutique', fr: 'Boutique de Prêt-à-Porter', ar: 'محل ملابس جاهزة' },
      { en: 'Shoes & Leather Goods', fr: 'Magasin de Chaussures & Cuir', ar: 'محل أحذية ومصنوعات جلدية' },
      { en: 'Perfumery & Beauty Shop', fr: 'Parfumerie & Cosmétiques', ar: 'محل عطور ومستحضرات تجميل' },
      { en: 'Optical & Eyewear Store', fr: 'Magasin d’Optique & Lunetterie', ar: 'محل بصريات ونظارات' },
      { en: 'Butcher Shop & Poultry Market', fr: 'Boucherie, Volaille & Charcuterie', ar: 'جزارة ودواجن ولحوم' },
      { en: 'Deli Traiteur & Ready Meals', fr: 'Traiteur & Plats Préparés à Emporter', ar: 'متعهد طعام ووجبات جاهزة' },
      { en: 'Florist & Gift Boutique', fr: 'Fleuriste, Bouquets & Coffrets Cadeaux', ar: 'محل زهور وهدايا' },
      { en: 'Bookstore & Office Stationery', fr: 'Librairie, Papeterie & Fournitures', ar: 'مكتبة ووراقة ومستلزمات مكتبية' },
      { en: 'Electronics & Smartphone Retail', fr: 'Boutique Téléphonie, High-Tech & Accessoires', ar: 'محل هواتف وتجهيزات إلكترونية' },
    ],
  },
  {
    id: 'project_milestone',
    family: 'services',
    rolesCount: 9,
    image: SITE_CONFIG.images.sectorProjectsAgency,
    thumb: SITE_CONFIG.thumbs.sectorProjectsAgency,
    name: {
      fr: 'Projets & Agences',
      ar: 'المشاريع والوكالات',
      en: 'Projects & Agencies',
    },
    tagline: {
      fr: 'Ne travaillez plus deux semaines gratuitement sur un projet flou.',
      ar: 'لا تعمل أسبوعين مجاناً على مشروع دون حدود واضحة.',
      en: 'Stop delivering extra weeks for free on unclear scopes.',
    },
    pain: {
      fr: 'Fini les retouches sans fin non facturées, les validations dispersées, les équipes créa débordées et la trésorerie à l’aveugle.',
      ar: 'وداعاً للتعديلات اللانهائية، والموافقات الضائعة بين الرسائل، وضغط الفريق دون معرفة ربحية كل مشروع.',
      en: 'No more unpaid scope creep, scattered sign-offs, overwhelmed studios, or guessing project margins.',
    },
    relief: {
      fr: 'Chaque rôle dispose de son espace dédié : direction, chef de projet, studio créatif, terrain, RH et comptabilité — du brief jusqu’à l’encaissement.',
      ar: 'كل دور له مساحته الخاصة: الإدارة، مسؤول المشروع، الإبداع، الميدان، الموارد البشرية والمحاسبة حتى التحصيل.',
      en: 'Role-partitioned workspaces unite executives, PMs, creatives, field teams, HR, and finance from brief to payout.',
    },
    screens: {
      fr: ['Espace Direction & marges', 'Portefeuille projets & validations', 'Planning chef de projet & BAT', 'Tableau créatif Kanban', 'Missions terrain & superviseurs', 'RH talents, paie, CCP & dépenses'],
      ar: ['لوحة الإدارة والهوامش', 'محفظة المشاريع والمصادقات', 'تخطيط المشاريع واعتماد BAT', 'لوحة الإبداع Kanban', 'المهام الميدانية', 'المواهب والرواتب ومدفوعات CCP والمصاريف'],
      en: ['Executive margin desk', 'Portfolio & approvals', 'PM timeline & proofing', 'Creative Kanban', 'Field missions', 'Talent HR, payroll & CCP'],
    },
    coreModules: {
      fr: ['Projets, jalons & livrables', 'Commandes & facturation client', 'Validation des budgets & marges'],
      ar: ['المشاريع والمراحل والتسليمات', 'طلبيات وفواتير العملاء', 'مراقبة الميزانية والربحية'],
      en: ['Projects & milestones', 'Client orders & billing', 'Budget & margin oversight'],
    },
    optionalModules: {
      fr: ['Spécifications impression & PLV', 'Validation BAT signée', 'Diagramme de Gantt & dépendances', 'Feuilles de temps & notes de frais'],
      ar: ['مواصفات الطباعة والإشهار', 'اعتماد BAT النهائي', 'جدول Gantt وترابط المهام', 'ساعات العمل ومصاريف المهام'],
      en: ['Print & POSM specs', 'BAT proofing sign-off', 'Gantt & dependencies', 'Timesheets & expenses'],
    },
    hardware: {
      fr: ['Badge équipe CR80', 'Scanner QR (option)', 'Documents & rapports A4'],
      ar: ['شارات الفريق CR80', 'قارئ QR (اختياري)', 'مستندات وتقارير A4'],
      en: ['Staff CR80 badges', 'Camera QR (optional)', 'A4 official documents'],
    },
    algeriaFit: {
      fr: 'Bordereaux Algérie Poste CCP / SFP-01 prêts pour vos prestataires terrain, gestion de matériel en prêt et portail de candidature talents intégré.',
      ar: 'كشوف بريد الجزائر CCP / SFP-01 جاهزة لدفع المتعاونين الميدانيين مع متابعة العهدة واستقطاب الكفاءات.',
      en: 'Built-in Algérie Poste CCP / SFP-01 payout slips for field staff, equipment custody, and talent signup portal.',
    },
    activities: [
      { en: 'Creative Agency', fr: 'Agence de Communication Globale', ar: 'وكالة اتصال شاملة' },
      { en: 'Digital Marketing Firm', fr: 'Agence de Marketing Digital', ar: 'وكالة تسويق رقمي' },
      { en: 'Graphic & Brand Studio', fr: 'Studio de Création Graphique', ar: 'استوديو تصميم غرافيكي وهوية بصرية' },
      { en: 'Audiovisual Production House', fr: 'Maison de Production Audiovisuelle', ar: 'دار إنتاج سمعي بصري' },
      { en: 'Event Planning Agency', fr: 'Agence Événementielle & Foires', ar: 'وكالة فعاليات ومعارض' },
      { en: 'Field Activation & Promoters', fr: 'Activation Terrain & Street Marketing', ar: 'تنشيط ميداني وترويج' },
      { en: 'Public Relations Agency', fr: 'Agence de Relations Presse (RP)', ar: 'وكالة علاقات عامة وصحافة' },
      { en: 'IT Services & Software House', fr: 'Société de Services IT & Dev Web', ar: 'شركة برمجيات وتطوير ويب' },
      { en: 'Motion Design & 3D Lab', fr: 'Studio Motion Design & 3D', ar: 'استوديو موشن غرافيك وثلاثي الأبعاد' },
      { en: 'Brand Strategy Consultancy', fr: 'Cabinet Conseil en Stratégie de Marque', ar: 'مكتب استشارات استراتيجية العلامة' },
      { en: 'Architecture & Urban Design Firm', fr: 'Cabinet d’Architecture & Urbanisme', ar: 'مكتب هندسة معمارية وعمران' },
      { en: 'Interior Architecture & Fit-Out', fr: 'Agence d’Architecture d’Intérieur & Déco', ar: 'وكالة تصميم داخلي وديكور' },
      { en: 'Technical Engineering Bureau (BET)', fr: 'Bureau d’Études Techniques (BET) & Génie', ar: 'مكتب دراسات تقنية وهندسة' },
      { en: 'Management & ISO Consulting Firm', fr: 'Cabinet Conseil Organisation & ISO', ar: 'مكتب استشارات التنظيم وISO' },
      { en: 'Stage Production & LED Scenography', fr: 'Régie Scénique, Éclairage & Écrans LED', ar: 'تجهيز منصات وإضاءة وشاشات LED' },
    ],
  },
  {
    id: 'rental_booking',
    family: 'commerce',
    rolesCount: 8,
    image: SITE_CONFIG.images.sectorRentalBooking,
    thumb: SITE_CONFIG.thumbs.sectorRentalBooking,
    name: {
      fr: 'Locations Universelles',
      ar: 'الكراء والحجوزات',
      en: 'Universal Rentals',
    },
    tagline: {
      fr: 'Fini les cautions oubliées et les doubles réservations.',
      ar: 'وداعاً لتضارب الحجوزات والضمانات المنسية.',
      en: 'No more forgotten deposits or double bookings.',
    },
    pain: {
      fr: 'Une salle promise deux fois, une voiture rendue sans état des lieux clair ou du matériel sorti sans numéro de série — c’est un litige garanti.',
      ar: 'قاعة محجوزة لمناسبتين، سيارة بدون محضر معاينة واضح، أو عتاد يخرج دون تتبع — كلها خسائر مضمونة.',
      en: 'Double-booked venues, unchecked car returns, or unlogged gear create instant disputes and lost revenue.',
    },
    relief: {
      fr: 'Un calendrier unique visualise chaque disponibilité, chaque contrat, chaque caution et chaque retour au centime près.',
      ar: 'تقويم واحد يضبط التوفّر، العقود، مبلغ الضمان ومواعيد التسليم والاسترجاع بدقة.',
      en: 'One live timeline controls availability, check-ins, security deposits, ID checks, and refunds cleanly.',
    },
    screens: {
      fr: ['Tableau de bord', 'Calendrier timeline', 'Réservations, départs & retours', 'Cautions & règlements', 'Parc, salles & matériel', 'Locataires & pièces d’identité'],
      ar: ['لوحة التحكم', 'الجدول الزمني', 'الحجوزات والتسليم والاسترجاع', 'الضمانات والتسويات', 'المساحات والأسطول والعتاد', 'المستأجرون والهويات'],
      en: ['Overview', 'Timeline calendar', 'Check-in / out bookings', 'Deposits & settlements', 'Spaces & fleet inventory', 'Renters & ID records'],
    },
    coreModules: {
      fr: ['Calendrier visuel des réservations', 'Gestion des cautions & remboursements', 'Contrats & états des lieux'],
      ar: ['جدول الحجوزات الزمني', 'الضمانات والاسترداد', 'العقود ومحاضر المعاينة'],
      en: ['Visual reservation timeline', 'Security deposits & refunds', 'Rental contracts & checklists'],
    },
    optionalModules: {
      fr: ['Bureaux coworking & packs d’heures', 'Flotte auto & kilométrage', 'Sortie matériel par numéro de série'],
      ar: ['مكاتب كووركينغ وباقات الساعات', 'تسيير السيارات والعداد', 'تتبع العتاد بالرقم التسلسلي'],
      en: ['Coworking desks & hour packs', 'Car fleet & mileage', 'Serial-tracked gear checkout'],
    },
    hardware: {
      fr: ['Documents & contrats A4', 'Scanner QR / USB (option)', 'Cartes d’accès CR80 (option)', 'Reçu thermique 80 mm (option)'],
      ar: ['عقود ووثائق A4', 'قارئ QR / USB (اختياري)', 'بطاقات دخول CR80 (اختياري)', 'وصل 80 مم (اختياري)'],
      en: ['A4 contracts & checklists', 'QR / USB scanner (opt)', 'CR80 access cards (opt)', '80mm receipts (opt)'],
    },
    algeriaFit: {
      fr: 'Idéal pour les salles des fêtes, agences de location auto, studios photo/podcast, box de stockage et locations matériel événementiel.',
      ar: 'مناسب لقاعات الأفراح، وكالات كراء السيارات، استوديوهات التصوير والبودكاست وتأجير تجهيزات المناسبات.',
      en: 'Tailored for Algerian banquet halls, car rentals, studios, storage units, and event gear fleets.',
    },
    activities: [
      { en: 'Wedding & Event Banquet Hall', fr: 'Salle des Fêtes & Mariage', ar: 'قاعة أفراح ومناسبات' },
      { en: 'Coworking Hub & Shared Desks', fr: 'Espace de Coworking & Bureaux', ar: 'مساحة عمل مشتركة ومكاتب' },
      { en: 'Conference & Seminar Hall', fr: 'Salle de Conférence & Séminaires', ar: 'قاعة مؤتمرات وندوات' },
      { en: 'Professional Photo Studio', fr: 'Studio Photo Professionnel', ar: 'استوديو تصوير احترافي' },
      { en: 'Sound Recording Studio', fr: 'Studio d’Enregistrement Musical', ar: 'استوديو تسجيل صوتي' },
      { en: 'Car Rental Agency', fr: 'Agence de Location de Véhicules', ar: 'وكالة كراء السيارات' },
      { en: 'AV & Sound Gear Rental', fr: 'Location Matériel Audiovisuel & Sono', ar: 'كراء تجهيزات الصوت والصورة' },
      { en: 'Pop-Up Store & Gallery', fr: 'Espace Pop-up & Galerie Éphémère', ar: 'مساحة عرض ومتجر مؤقت' },
      { en: 'Equipped Training Room Rental', fr: 'Location Salles de Formation', ar: 'كراء قاعات تكوين مجهّزة' },
      { en: 'Event Furniture & Decor Rental', fr: 'Location Mobilier Événementiel', ar: 'كراء أثاث وديكور المناسبات' },
      { en: 'Self-Storage & Locker Vaults', fr: 'Box de Stockage & Garde-Meubles', ar: 'مخازن مؤمّنة وحفظ الأثاث' },
      { en: 'Shared Cloud Kitchen Rental', fr: 'Cuisine Partagée & Labo Culinaire à Louer', ar: 'مطبخ مشترك ومخبر طبخ للكراء' },
      { en: 'Bikes, Scooters & Quad Rental', fr: 'Location Vélos, Trottinettes & Quads', ar: 'كراء دراجات وسكوترات وكواد' },
      { en: 'Pro Tools & Generator Rental', fr: 'Location Outillage Pro & Groupes Électrogènes', ar: 'كراء معدات مهنية ومولدات' },
      { en: 'Podcast & Streaming Room Rental', fr: 'Studio Podcast, Streaming & Plateau Vidéo', ar: 'استوديو بودكاست وبث مباشر' },
    ],
  },
  {
    id: 'education_cohort',
    family: 'services',
    rolesCount: 7,
    image: SITE_CONFIG.images.sectorEducationTraining,
    thumb: SITE_CONFIG.thumbs.sectorEducationTraining,
    name: {
      fr: 'Éducation & Formation',
      ar: 'التعليم والتكوين',
      en: 'Education & Training',
    },
    tagline: {
      fr: 'Parents rassurés, élèves suivis, encaissements clairs.',
      ar: 'أولياء مطمئنون، طلبة متابَعون وتحصيل واضح.',
      en: 'Reassured parents, tracked students, clear tuition.',
    },
    pain: {
      fr: 'Fini les feuilles d’appel perdues, les tranches de paiement oubliées et les attestations refaites à la main chaque semaine.',
      ar: 'وداعاً لورقات الحضور الضائعة، والأقساط الدراسية غير المتابَعة، والشهادات المحررة يدوياً.',
      en: 'No more lost attendance sheets, overdue tuition slipping by, or manually retyping certificates.',
    },
    relief: {
      fr: 'Inscriptions en ligne, appel en un geste, suivi des notes, paiement par tranches, paie des vacataires et certificats officiels prêts.',
      ar: 'تسجيلات إلكترونية، نداء حضور سريع، متابعة النقاط والأقساط، مستحقات الأساتذة المتعاقدين وشهادات جاهزة.',
      en: 'Manage cohorts, rapid roll-call, grades, installment plans, adjunct payroll, and official certificates effortlessly.',
    },
    screens: {
      fr: ['Tableau de bord', 'Emploi du temps & appel', 'Élèves, notes & tranches', 'Groupes & capacités', 'Admissions en ligne', 'Paie des formateurs vacataires'],
      ar: ['لوحة التحكم', 'الجدول والنداء اليومي', 'الطلبة والنقاط والأقساط', 'الأفواج والطاقة الاستيعابية', 'التسجيلات عبر الموقع', 'أجور الأساتذة المتعاقدين'],
      en: ['Overview', 'Timetable & roll-call', 'Students & installments', 'Cohorts & capacities', 'Online admissions', 'Adjunct payroll'],
    },
    coreModules: {
      fr: ['Groupes, promotions & inscriptions', 'Appel numérique des présences', 'Frais de scolarité & échéanciers'],
      ar: ['الأفواج والتسجيلات', 'تسجيل الحضور والغياب', 'تسيير الرسوم والأقساط'],
      en: ['Cohorts & enrollments', 'Roll-call attendance', 'Tuition & installments'],
    },
    optionalModules: {
      fr: ['Cantine & transport scolaire', 'Carnet auto-école (Code / Créneau / Circulation)', 'Émission de certificats officiels'],
      ar: ['المطعم والنقل المدرسي', 'سجل مدرسة السياقة (قانون / مناورات / سياقة)', 'إصدار الشهادات الرسمية'],
      en: ['Canteen & bus routes', 'Driving school exam log', 'Official certificate issuance'],
    },
    hardware: {
      fr: ['Cartes étudiant CR80', 'Scanner caméra QR', 'Badge équipe (option)', 'Certificats & documents A4'],
      ar: ['بطاقات طلبة CR80', 'قارئ QR بالكاميرا', 'شارة الموظفين (اختياري)', 'شهادات ومستندات A4'],
      en: ['CR80 student cards', 'Camera QR scan', 'Staff badge (opt)', 'A4 certificates & docs'],
    },
    algeriaFit: {
      fr: 'Suivi auto-école Code / Créneau / Circulation, gestion des crèches, centres de langues, écoles privées et paie des vacataires intégrée.',
      ar: 'يدعم مدارس السياقة (قانون / كرينو / سياقة)، الروضات، معاهد اللغات، المدارس الخاصة وحساب ساعات الأساتذة.',
      en: 'Dedicated driving-school exam logs, private K-12, language academies, nurseries, and adjunct teacher payroll.',
    },
    activities: [
      { en: 'Private K-12 Academy', fr: 'École Privée Primaire & Collège', ar: 'مدرسة خاصة ابتدائي ومتوسط' },
      { en: 'Language Learning Academy', fr: 'Académie de Langues Étrangères', ar: 'أكاديمية لغات أجنبية' },
      { en: 'Vocational Training Institute', fr: 'Centre de Formation Professionnelle', ar: 'مركز تكوين مهني' },
      { en: 'Coding & Tech Bootcamp', fr: 'École de Code & Informatique', ar: 'مدرسة برمجة وإعلام آلي' },
      { en: 'Tutoring & After-School Center', fr: 'Centre de Soutien Scolaire', ar: 'مركز دعم مدرسي' },
      { en: 'Certified Driving School', fr: 'Auto-École Agréée', ar: 'مدرسة سياقة معتمدة' },
      { en: 'Music School & Conservatory', fr: 'École de Musique & Conservatoire', ar: 'مدرسة موسيقى ومعهد فني' },
      { en: 'Fine Arts & Drawing Studio', fr: 'École d’Art & Dessin', ar: 'مدرسة فنون ورسم' },
      { en: 'Kids STEM & Robotics Lab', fr: 'Académie de Robotique & STEM', ar: 'أكاديمية روبوتيك وعلوم للأطفال' },
      { en: 'Business Management Academy', fr: 'Institut de Gestion & Management', ar: 'معهد تسيير وإدارة أعمال' },
      { en: 'Nursery, Crèche & Preschool', fr: 'Crèche, Jardin d’Enfants & Maternelle', ar: 'روضة أطفال وحضانة' },
      { en: 'Culinary & Pastry Academy', fr: 'École de Cuisine, Pâtisserie & Hôtellerie', ar: 'مدرسة طبخ وحلويات وفندقة' },
      { en: 'Heavy Fleet & Moto Driving School', fr: 'Formation Permis Moto & Poids Lourds', ar: 'تعليم سياقة الدراجات والوزن الثقيل' },
      { en: 'Hair & Beauty Training Academy', fr: 'Académie Coiffure, Maquillage & Esthétique', ar: 'أكاديمية حلاقة وماكياج وتجميل' },
      { en: 'Certification & Exam Prep Center', fr: 'Centre Préparation Concours & Certifs Pro', ar: 'مركز تحضير المسابقات والشهادات' },
    ],
  },
  {
    id: 'freelance_solo',
    family: 'services',
    rolesCount: 5,
    image: SITE_CONFIG.images.sectorFreelanceSolo,
    thumb: SITE_CONFIG.thumbs.sectorFreelanceSolo,
    name: {
      fr: 'Freelance & Solo',
      ar: 'العمل الحر والمستقلون',
      en: 'Freelancers & Solo',
    },
    tagline: {
      fr: 'Votre temps vaut trop cher pour être facturé « à peu près ».',
      ar: 'وقتك أثمن من أن يُفوتر بالتقريب.',
      en: 'Your time is too valuable for rough estimates.',
    },
    pain: {
      fr: 'Entre les missions qui débordent, les devis bricolés et la peur de dépasser votre plafond fiscal, vous perdez de l’argent et de la sérénité.',
      ar: 'بين المهام التي تمتد دون مقابل، والعروض غير المنظمة، وقلق تجاوز السقف الجبائي، يضيع دخلك وتركيزك.',
      en: 'Unlogged hours, improvised quotes, and tax-ceiling guesswork quietly shrink your solo income.',
    },
    relief: {
      fr: 'Chrono flottant, livrables suivis, devis pro et factures en un clic — avec alerte automatique sur le plafond Auto-Entrepreneur.',
      ar: 'مؤقّت عمل، تسليمات واضحة، عروض وفواتير احترافية بضغطة زر — مع متابعة تلقائية لسقف المقاول الذاتي.',
      en: 'Floating timer, clean proposals, multi-currency invoices in one click, and live auto-entrepreneur ceiling tracking.',
    },
    screens: {
      fr: ['Tableau de revenus', 'Portefeuille clients', 'Missions, livrables & chrono', 'Devis, factures & dépenses', 'Suivi plafond IFU / CASNOS'],
      ar: ['لوحة المداخيل', 'قائمة العملاء', 'المهام والتسليمات والمؤقّت', 'العروض والفواتير والمصاريف', 'متابعة سقف IFU / CASNOS'],
      en: ['Income overview', 'Client book', 'Missions & timer', 'Proposals & invoices', 'IFU / CASNOS ceiling'],
    },
    coreModules: {
      fr: ['Chrono & heures facturables', 'Devis & propositions clients', 'Notes d’honoraires & multi-devises'],
      ar: ['مؤقّت الساعات القابلة للفوترة', 'عروض الأسعار للعملاء', 'الفواتير ومتعدّد العملات'],
      en: ['Time tracker & billable hours', 'Client proposals', 'Multi-currency fee invoices'],
    },
    optionalModules: {
      fr: ['Alerte plafond Auto-Entrepreneur 5M DA', 'Registre de traduction assermentée', 'Réservation shooting & galerie photo'],
      ar: ['تنبيه سقف المقاول الذاتي 5 مليون دج', 'سجل الترجمة المحلّفة', 'حجز جلسات التصوير ومعرض الصور'],
      en: ['5M DZD auto-entrepreneur ceiling', 'Sworn translation register', 'Photo shoot & gallery delivery'],
    },
    hardware: {
      fr: ['Devis & factures A4 PDF propres'],
      ar: ['عروض وفواتير A4 احترافية'],
      en: ['Clean A4 PDF proposals & invoices'],
    },
    algeriaFit: {
      fr: 'Suivi natif du plafond Auto-Entrepreneur / IFU (5M DA), CASNOS et facturation propre en dinars ou devises pour clients locaux et internationaux.',
      ar: 'متابعة مدمجة لسقف المقاول الذاتي (5 مليون دج) وCASNOS وفوترة واضحة للعملاء داخل الجزائر وخارجها.',
      en: 'Built-in 5M DZD IFU/Auto-Entrepreneur tracking, CASNOS awareness, and DZD or foreign-currency billing.',
    },
    activities: [
      { en: 'Solo Full-Stack Developer', fr: 'Développeur Web & Mobile Solo', ar: 'مطوّر ويب وموبايل مستقل' },
      { en: 'Solo UI/UX Product Designer', fr: 'Designer UI/UX & Produit Solo', ar: 'مصمّم واجهات وتجربة مستخدم مستقل' },
      { en: 'Solo Video Editor & Motion', fr: 'Monteur Vidéo & Motion Solo', ar: 'مونتير فيديو وموشن مستقل' },
      { en: 'Solo Copywriter & Content Lead', fr: 'Rédacteur Web & Copywriter Solo', ar: 'كاتب محتوى وإعلانات مستقل' },
      { en: 'Certified Freelance Translator', fr: 'Traducteur Assermenté Indépendant', ar: 'مترجم محلّف مستقل' },
      { en: 'Solo SEO & Growth Strategist', fr: 'Consultant SEO & Growth Solo', ar: 'مستشار SEO ونمو مستقل' },
      { en: 'Solo Event & Brand Photographer', fr: 'Photographe & Vidéaste Solo', ar: 'مصوّر فوتوغرافي وفيديو مستقل' },
      { en: 'Solo Social Media Manager', fr: 'Community Manager Freelance', ar: 'مدير حسابات تواصل اجتماعي مستقل' },
      { en: 'Digital Illustrator & 2D Artist', fr: 'Illustrateur & Artiste Digital', ar: 'رسام ومصمم رقمي مستقل' },
      { en: 'Solo Data & Analytics Analyst', fr: 'Consultant Data & Analytics Solo', ar: 'محلل بيانات مستقل' },
      { en: 'Solo Architect & Interior Stylist', fr: 'Architecte & Décorateur Indépendant', ar: 'مهندس معماري ومصمم ديكور مستقل' },
      { en: 'Independent Tutor & Trainer', fr: 'Professeur Particulier & Formateur Solo', ar: 'أستاذ ومدرب مستقل' },
      { en: 'Solo Finance & CFO Advisor', fr: 'Consultant Finance & Contrôle de Gestion Solo', ar: 'مستشار مالي وتسيير مستقل' },
      { en: 'Solo Cloud & DevOps Engineer', fr: 'Ingénieur Cloud, DevOps & Sécurité Solo', ar: 'مهندس سحابة وأمن سيبراني مستقل' },
      { en: 'Solo Voice-Over & Sound Artist', fr: 'Comédien Voix-Off & Ingénieur Son Solo', ar: 'معلق صوتي ومهندس صوت مستقل' },
    ],
  },
  {
    id: 'trading_commercial',
    family: 'commerce',
    rolesCount: 10,
    image: SITE_CONFIG.images.sectorWholesaleTrading,
    thumb: SITE_CONFIG.thumbs.sectorWholesaleTrading,
    name: {
      fr: 'Négoce & Gros',
      ar: 'التجارة بالجملة والاستيراد',
      en: 'Trading & Wholesale',
    },
    tagline: {
      fr: 'Verrouillez vos crédits, domptez vos dépôts et vos chèques.',
      ar: 'اضبط الديون والمخازن والشيكات قبل أن تحبس سيولتك.',
      en: 'Control credit limits, multi-depot stock, and cheques.',
    },
    pain: {
      fr: 'Un seul client qui dépasse son plafond de crédit ou un lot oublié dans un second dépôt suffit à bloquer toute votre trésorerie.',
      ar: 'زبون واحد يتجاوز سقف الدين أو بضاعة ضائعة بين مخزنين كفيلة بإرباك سيولة شركتك كلها.',
      en: 'One over-extended buyer or forgotten warehouse lot can freeze your entire cashflow.',
    },
    relief: {
      fr: 'Devis, BL, factures B2B, achats fournisseurs, coûts de revient import, chèques/traites et stock multi-dépôts reliés en temps réel.',
      ar: 'عروض الأسعار، وصولات التسليم، فواتير B2B، مشتريات الموردين، الشيكات والأوراق التجارية والمخازن في منظومة واحدة.',
      en: 'Quotes, delivery slips, B2B invoices, supplier POs, landed costs, cheques, and multi-depot stock in one tight flow.',
    },
    screens: {
      fr: ['Tableau négoce & marges', 'Ventes, BL, factures & échéances', 'Achats fournisseurs & entrées stock', 'Inventaire multi-dépôts & lots', 'Partenaires & plafonds de crédit', 'Catalogue & tarifs gros'],
      ar: ['لوحة الجملة والهوامش', 'المبيعات ووصولات التسليم والتحصيل', 'المشتريات والاستيراد والمخزون', 'الجرد متعدد المخازن والدفعات', 'العملاء وسقوف الدين', 'الكتالوج وأسعار الجملة'],
      en: ['Wholesale dashboard', 'Sales, BL & aging', 'Purchases & landed cost', 'Multi-depot stock', 'Partners & credit limits', 'SKU tiers & catalog'],
    },
    coreModules: {
      fr: ['Devis, BL & factures B2B', 'Écritures trésorerie & SCF', 'Suivi des impayés & encaissements'],
      ar: ['وثائق البيع بالجملة وB2B', 'القيود المالية والخزينة SCF', 'متابعة الديون والتحصيل'],
      en: ['B2B commercial docs', 'SCF treasury & payables', 'Receivables aging'],
    },
    optionalModules: {
      fr: ['Blocage automatique des plafonds crédit', 'Portefeuille chèques & traites', 'Tournées de distribution livreurs', 'Lots FEFO, consignes & coûts import'],
      ar: ['منع البيع عند تجاوز سقف الدين', 'حافظة الشيكات والكمبيالات', 'جولات الموزعين', 'دفعات الصلاحية وتكاليف الاستيراد'],
      en: ['Credit limit enforcement', 'Cheques & traites portfolio', 'Driver delivery rounds', 'FEFO lots & landed import cost'],
    },
    hardware: {
      fr: ['Scanner caméra QR / code-barres', 'Douchette USB', 'Étiquettes codes-barres', 'Bordereau AWB (option)', 'Documents A4 officiels'],
      ar: ['قارئ باركود وكاميرا', 'قارئ USB', 'ملصقات باركود', 'بوليصة شحن (اختياري)', 'مستندات A4 رسمية'],
      en: ['Camera barcode scan', 'USB wedge scanner', 'Barcode labels', 'AWB labels (opt)', 'A4 B2B documents'],
    },
    algeriaFit: {
      fr: 'Gestion native des chèques & traites, plafonds crédit B2B, commissions commerciaux et intégration directe à la comptabilité SCF.',
      ar: 'تسيير متكامل للشيكات والأوراق التجارية وسقوف دين الزبائن وعمولات المندوبين مع ربط مباشر بالمحاسبة SCF.',
      en: 'Algerian cheques & traites handling, strict B2B credit control, rep commissions, and automatic SCF posting.',
    },
    activities: [
      { en: 'Wholesale Food & Groceries', fr: 'Grossiste Produits Agroalimentaires', ar: 'تاجر جملة مواد غذائية' },
      { en: 'Building Materials Trading', fr: 'Négoce de Matériaux de Construction', ar: 'تجارة مواد البناء' },
      { en: 'Industrial Hardware Wholesale', fr: 'Quincaillerie Industrielle en Gros', ar: 'خردوات صناعية بالجملة' },
      { en: 'Auto Spare Parts Distributor', fr: 'Distributeur Pièces Détachées Auto', ar: 'موزّع قطع غيار السيارات' },
      { en: 'Electrical Supplies Wholesaler', fr: 'Grossiste Matériel Électrique & Éclairage', ar: 'تاجر جملة عتاد كهربائي وإنارة' },
      { en: 'Import-Export & Global Trading', fr: 'Société d’Import-Export & Négoce B2B', ar: 'شركة استيراد وتصدير وتجارة B2B' },
      { en: 'Packaging & Box Supplies', fr: 'Fournisseur d’Emballage & Carton', ar: 'مورّد تغليف وكرتون' },
      { en: 'Cosmetics & Drugstore Wholesale', fr: 'Grossiste en Cosmétiques & Droguerie', ar: 'تاجر جملة تجميل ومواد تنظيف' },
      { en: 'Timber, Aluminum & Steel Trading', fr: 'Négoce Bois, Profilés Aluminium & Inox', ar: 'تجارة الخشب والألمنيوم والحديد' },
      { en: 'Beverages Distribution Depot', fr: 'Dépôt de Distribution de Boissons', ar: 'مستودع توزيع المشروبات' },
      { en: 'B2B Auto Parts & Lubricants Trade', fr: 'Négociant Pièces Auto & Lubrifiants B2B', ar: 'تجارة قطع الغيار والزيوت B2B' },
      { en: 'Medical & Parapharma Wholesaler', fr: 'Grossiste Parapharmacie & Matériel Médical', ar: 'تاجر جملة شبه صيدلة وعتاد طبي' },
      { en: 'Plumbing & HVAC Supply Wholesaler', fr: 'Grossiste Plomberie, Chauffage & Climatisation', ar: 'تاجر جملة ترصيص وتكييف وتدفئة' },
      { en: 'Solar Panels & Energy Wholesaler', fr: 'Distributeur Panneaux Solaires & Onduleurs', ar: 'موزّع الألواح الشمسية والطاقات' },
      { en: 'Agri-Inputs & Livestock Feed Supply', fr: 'Grossiste Semences, Engrais & Aliments Bétail', ar: 'تاجر جملة بذور وأسمدة وأعلاف' },
    ],
  },
  {
    id: 'medical_clinic',
    family: 'wellness',
    rolesCount: 8,
    image: SITE_CONFIG.images.sectorMedical,
    thumb: SITE_CONFIG.thumbs.sectorMedical,
    name: {
      fr: 'Cliniques & Santé',
      ar: 'العيادات والصحة',
      en: 'Clinics & Healthcare',
    },
    tagline: {
      fr: 'Votre temps appartient à vos patients, pas à la paperasse.',
      ar: 'وقتك لمرضاك وليس للأوراق المتراكمة.',
      en: 'Your time belongs to patients, not paperwork.',
    },
    pain: {
      fr: 'Salle d’attente tendue, dossiers papier introuvables, ordonnances recopiées et bordereaux Chifa chronophages.',
      ar: 'قاعة انتظار متوترة، ملفات ورقية مبعثرة، وصفات مكررة وكشوف شفاء تستهلك ساعات العمل.',
      en: 'Tense waiting rooms, missing paper files, repetitive prescriptions, and exhausting Chifa claim batches.',
    },
    relief: {
      fr: 'Accueil fluide avec écran TV de salle d’attente, dossier patient complet, ordonnances personnalisées, certificats et bordereaux CNAS/Chifa.',
      ar: 'استقبال هادئ مع شاشة انتظار، ملف طبي متكامل، وصفات جاهزة، شهادات طبية وكشوف CNAS/شفاء منظمة.',
      en: 'Calm triage queue with waiting-room TV view, digital patient charts, custom prescriptions, and CNAS/Chifa claims.',
    },
    screens: {
      fr: ['Tableau de bord cabinet', 'File d’attente & triage', 'Agenda médecins & salles', 'Dossiers patients & constantes', 'Ordonnances personnalisées', 'Certificats & arrêts de travail'],
      ar: ['لوحة العيادة', 'قائمة الانتظار والفرز', 'مواعيد الأطباء والقاعات', 'ملفات المرضى والعلامات الحيوية', 'الوصفات الطبية الجاهزة', 'الشهادات والعطل المرضية'],
      en: ['Clinic analytics', 'Queue & triage', 'Doctor & room agenda', 'Patient records & vitals', 'Printable prescriptions', 'Medical certificates'],
    },
    coreModules: {
      fr: ['Dossiers médicaux patients', 'Gestion salle d’attente & TV', 'Consultations & ordonnances'],
      ar: ['الملفات الطبية للمرضى', 'تنظيم قاعة الانتظار والشاشة', 'الفحوصات والوصفات الطبية'],
      en: ['Patient medical records', 'Waiting-room queue & TV', 'Consultations & prescriptions'],
    },
    optionalModules: {
      fr: ['Bordereaux CNAS / Chifa & CASNOS', 'Répartition des honoraires médecins'],
      ar: ['كشوف CNAS / شفاء وCASNOS', 'تقسيم أتعاب الأطباء'],
      en: ['CNAS / Chifa & CASNOS claims', 'Practitioner fee splits'],
    },
    hardware: {
      fr: ['Cartes patients CR80', 'Ordonnances & certificats A4/A5', 'Scanner QR / NFC (option)', 'Ticket d’attente 80 mm (option)'],
      ar: ['بطاقات مرضى CR80', 'وصفات وشهادات A4/A5', 'قارئ QR / NFC (اختياري)', 'تذكرة انتظار 80 مم (اختياري)'],
      en: ['CR80 patient cards', 'A4/A5 prescriptions', 'QR / NFC (opt)', '80mm queue ticket (opt)'],
    },
    algeriaFit: {
      fr: 'Bordereaux Chifa/CNAS/CASNOS intégrés, personnalisation des ordonnances et lecteur d’examens labo. 7 spécialités dédiées sont en préparation (« Bientôt »).',
      ar: 'يدعم كشوف شفاء وCNAS وCASNOS وتخصيص الوصفات الطبية وعرض نتائج التحاليل (7 تخصصات إضافية قريباً).',
      en: 'CNAS/Chifa/CASNOS claim workflows, custom prescription headers, and lab viewers. 7 additional specialties marked Coming Soon.',
    },
    activities: [
      { en: 'General Medical Practice', fr: 'Cabinet Médical Généraliste', ar: 'عيادة طب عام' },
      { en: 'Dental & Implantology Clinic', fr: 'Cabinet Dentaire & Implantologie', ar: 'عيادة أسنان وزراعة', comingSoon: true },
      { en: 'Pediatric Medical Practice', fr: 'Cabinet de Pédiatrie', ar: 'عيادة طب الأطفال', comingSoon: true },
      { en: 'Physical Therapy & Rehab', fr: 'Centre de Kinésithérapie & Rééducation', ar: 'مركز علاج طبيعي وتأهيل', comingSoon: true },
      { en: 'Ophthalmology Clinic', fr: 'Cabinet d’Ophtalmologie', ar: 'عيادة طب العيون', comingSoon: true },
      { en: 'Cardiology Medical Practice', fr: 'Cabinet de Cardiologie', ar: 'عيادة طب القلب' },
      { en: 'Ultrasound & Radiology Lab', fr: 'Centre d’Échographie & Radiologie', ar: 'مركز أشعة وإيكوغرافيا', comingSoon: true },
      { en: 'Dermatology Medical Office', fr: 'Cabinet de Dermatologie', ar: 'عيادة الأمراض الجلدية' },
      { en: 'Obstetrics & Gynecology Clinic', fr: 'Cabinet de Gynécologie & Obstétrique', ar: 'عيادة نساء وتوليد', comingSoon: true },
      { en: 'Speech Therapy & Psychology', fr: 'Cabinet d’Orthophonie & Psychologie', ar: 'عيادة أرطوفونيا وعلم نفس', comingSoon: true },
      { en: 'Clinical Medical Analysis Lab', fr: 'Laboratoire d’Analyses Médicales', ar: 'مخبر تحاليل طبية' },
      { en: 'Community Pharmacy & Dispensary', fr: 'Pharmacie d’Officine & Parapharmacie', ar: 'صيدلية وشبه صيدلية' },
      { en: 'Veterinary Clinic & Animal Care', fr: 'Clinique Vétérinaire & Soins Animaux', ar: 'عيادة بيطرية وعناية بالحيوانات' },
      { en: 'Clinical Nutrition & Dietetics', fr: 'Cabinet de Nutrition & Diététique', ar: 'عيادة تغذية وحمية' },
      { en: 'Multi-Specialty Polyclinic', fr: 'Polyclinique & Centre Médico-Chirurgical', ar: 'عيادة متعددة التخصصات' },
    ],
  },
  {
    id: 'auto_garage',
    family: 'field',
    rolesCount: 11,
    image: SITE_CONFIG.images.sectorAuto,
    thumb: SITE_CONFIG.thumbs.sectorAuto,
    name: {
      fr: 'Garages & Flottes',
      ar: 'الورشات وأساطيل السيارات',
      en: 'Auto Garages & Fleets',
    },
    tagline: {
      fr: 'Chaque réparation, pièce et facture tracées de la clé à la sortie.',
      ar: 'كل عملية إصلاح، قطعة غيار وفاتورة مضبوطة من الاستلام للتسليم.',
      en: 'Every repair, part, and invoice traced key-in to key-out.',
    },
    pain: {
      fr: 'Pièces sorties sans être facturées, véhicules immobilisés sans explication et clients flottes qui réclament des justificatifs clairs.',
      ar: 'قطع غيار تخرج دون فوترة، سيارات متوقفة دون تتبع، وشركات تطلب كشوف صيانة دقيقة.',
      en: 'Unbilled spare parts, stalled bays with no updates, and fleet clients waiting for clean statements.',
    },
    relief: {
      fr: 'Ordres de réparation numérotés, suivi des ponts et mécaniciens, historique VIN/immatriculation, stock OEM et facturation flottes B2B.',
      ar: 'أوامر إصلاح مرقّمة، متابعة الورشات والميكانيكيين، سجل كل مركبة ومخزون قطع الغيار وفوترة الأساطيل.',
      en: 'Track repair orders, active bays, VIN service history, OEM parts, insurance claims, and corporate fleet billing.',
    },
    screens: {
      fr: ['Tableau de bord atelier', 'Ordres de réparation & ponts', 'Fiches véhicules (plaque / VIN)', 'Propriétaires & flottes B2B', 'Pièces détachées & achats'],
      ar: ['لوحة الورشة', 'أوامر الإصلاح والجسور', 'سجل المركبات ورقم الهيكل', 'العملاء والأساطيل', 'قطع الغيار والمشتريات'],
      en: ['Workshop dashboard', 'Repair orders & bays', 'Vehicles & VIN history', 'Owners & corporate fleets', 'Spare parts & purchasing'],
    },
    coreModules: {
      fr: ['Ordres de réparation (OR)', 'Planning des ponts & mécaniciens', 'Stock & achats pièces détachées'],
      ar: ['أوامر الإصلاح (OR)', 'توزيع الجسور والتقنيين', 'مخزون ومشتريات قطع الغيار'],
      en: ['Repair orders (OR)', 'Service bays & techs', 'Spare parts purchasing'],
    },
    optionalModules: {
      fr: ['Dossiers sinistres & assurances', 'Gardiennage pneus (hôtel pneus)', 'Relevés flottes B2B', 'PV contrôle technique & rappels vidange'],
      ar: ['ملفات التأمين والحوادث', 'تخزين الإطارات', 'كشوف صيانة الشركات', 'محاضر المراقبة وتذكيرات الصيانة'],
      en: ['Insurance claims', 'Tire hotel storage', 'B2B fleet statements', 'Inspection PV & reminders'],
    },
    hardware: {
      fr: ['Scanner QR / code-barres', 'Douchette USB', 'Étiquettes pièces', 'Documents & factures DGI A4', 'Badge équipe (opt)', 'Reçu 80 mm (opt)'],
      ar: ['قارئ باركود وكاميرا', 'قارئ USB', 'ملصقات قطع الغيار', 'فواتير رسمية A4', 'شارة تقني (اختياري)', 'وصل 80 مم (اختياري)'],
      en: ['Camera barcode scan', 'USB scanner', 'Parts labels', 'A4 DGI invoices', 'Staff badge (opt)', '80mm receipt (opt)'],
    },
    algeriaFit: {
      fr: 'Factures conformes DGI, suivi des commissions techniciens, dossiers assurance carrosserie et relevés mensuels pour flottes d’entreprises.',
      ar: 'فواتير مطابقة لقواعد DGI، عمولات التقنيين، ملفات تأمين الهياكل وكشوف شهرية لأساطيل الشركات.',
      en: 'DGI-ready invoicing, technician commissions, body-shop insurance claims, and monthly corporate fleet billing.',
    },
    activities: [
      { en: 'General Mechanical Garage', fr: 'Garage de Mécanique Générale', ar: 'ورشة ميكانيك عامة' },
      { en: 'Auto Body & Paint Workshop', fr: 'Atelier de Tôlerie & Peinture Auto', ar: 'ورشة سمكرة وطلاء سيارات' },
      { en: 'Electronic Diagnostics & Scanner', fr: 'Centre de Diagnostic Électronique Scanner', ar: 'مركز فحص إلكتروني وسكانير' },
      { en: 'Oil Change & Tire Center', fr: 'Station de Vidange & Pneumatique', ar: 'محطة تغيير زيوت وإطارات' },
      { en: 'Auto Electrical & AC Service', fr: 'Atelier Électricité & Climatisation Auto', ar: 'ورشة كهرباء وتكييف سيارات' },
      { en: 'Vehicle Inspection Center', fr: 'Centre de Contrôle Technique Agréé', ar: 'مركز مراقبة تقنية معتمد' },
      { en: 'Wheel Alignment & Suspension', fr: 'Atelier Géométrie & Suspension', ar: 'ورشة ميزان عجلات وتعليق' },
      { en: 'Engine Machining & Head Rebuild', fr: 'Atelier d’Usinage Culasses & Moteurs', ar: 'ورشة خراطة وتوضيب المحركات' },
      { en: 'Auto Detailing & Ceramic Coat', fr: 'Centre de Detailing & Protection Céramique', ar: 'مركز تلميع وحماية سيراميك' },
      { en: 'Motorcycle & Scooter Repair', fr: 'Garage de Réparation Motos & Scooters', ar: 'ورشة صيانة دراجات نارية' },
      { en: 'Heavy Truck & Diesel Fleet Garage', fr: 'Garage Poids Lourds, Camions & Engins', ar: 'ورشة شاحنات ووزن ثقيل وآليات' },
      { en: 'Auto Glass & Windshield Workshop', fr: 'Atelier Pare-Brise & Vitrage Automobile', ar: 'ورشة زجاج السيارات' },
      { en: 'Radiator, Exhaust & DPF Service', fr: 'Atelier Radiateurs, Échappement & FAP', ar: 'ورشة رادياتور وعادم وفلاتر' },
      { en: 'Hybrid & EV High-Voltage Service', fr: 'Atelier Hybride, Batteries & Véhicules Élec.', ar: 'ورشة سيارات هجينة وكهربائية' },
      { en: 'Automatic Gearbox & Clutch Lab', fr: 'Spécialiste Boîtes Automatiques & Embrayages', ar: 'متخصص علب السرعة الأوتوماتيكية' },
    ],
  },
  {
    id: 'real_estate',
    family: 'services',
    rolesCount: 9,
    image: SITE_CONFIG.images.sectorRealEstate,
    thumb: SITE_CONFIG.thumbs.sectorRealEstate,
    name: {
      fr: 'Immobilier & Syndic',
      ar: 'العقار والتسيير العقاري',
      en: 'Real Estate & Property',
    },
    tagline: {
      fr: 'Une commission méritée ne doit jamais dépendre d’une fiche perdue.',
      ar: 'عمولتك المستحقة لن تضيع بسبب ورقة مفقودة بعد اليوم.',
      en: 'Never lose a hard-earned deal to a misplaced sheet.',
    },
    pain: {
      fr: 'Mandats éparpillés, acheteurs non relancés, quittances de loyer faites à la main et versements propriétaires difficiles à justifier.',
      ar: 'تفويضات مبعثرة، مشترون دون متابعة، وصولات كراء يدوية وحسابات ملاك يصعب ضبطها.',
      en: 'Scattered mandates, cold buyer leads, handwritten rent receipts, and confusing landlord payouts.',
    },
    relief: {
      fr: 'Rapprochement acheteurs/biens, bons de visite, baux & quittances, simulateur frais notaire, commissions agents et suivi syndic/VEFA.',
      ar: 'مطابقة تلقائية بين المشترين والعقارات، وصولات الزيارة والكراء، محاكي أتعاب الموثق وعمولات الوسطاء.',
      en: 'Match buyers to listings, issue visit slips and rent receipts, simulate notary fees, and manage VEFA or syndic.',
    },
    screens: {
      fr: ['Tableau de bord agence', 'Mandats & portefeuille', 'Biens disponibles', 'Acheteurs, propriétaires & locataires', 'Baux, quittances & reversements', 'Visites & remises de clés'],
      ar: ['لوحة الوكالة', 'التفويضات والمحفظة', 'العقارات المتاحة', 'المشترون والملاك والمستأجرون', 'العقود ووصولات الكراء والتحويلات', 'الزيارات وتسليم المفاتيح'],
      en: ['Agency dashboard', 'Mandates & portfolio', 'Property listings', 'Buyers, owners & tenants', 'Leases & receipts', 'Viewings & handovers'],
    },
    coreModules: {
      fr: ['Mandats & catalogue biens', 'Bons de visite & états des lieux', 'Baux & quittances de loyer'],
      ar: ['التفويضات وقائمة العقارات', 'وصولات الزيارة والمعاينة', 'عقود ووصولات الكراء'],
      en: ['Mandates & listings', 'Visits & inspections', 'Leases & rent receipts'],
    },
    optionalModules: {
      fr: ['Promotion immobilière VEFA & échéanciers', 'Appels de fonds syndic & copropriété', 'Simulateur frais notariés & entretien'],
      ar: ['مشاريع البيع على المخطط VEFA', 'اشتراكات تسيير العمارات', 'محاكي الموثق ومتابعة الصيانة'],
      en: ['VEFA off-plan programs', 'Syndic & co-op calls', 'Notary fee simulator & maintenance'],
    },
    hardware: {
      fr: ['Contrats, bons de visite & quittances A4', 'Scanner QR / Badge agent (opt)'],
      ar: ['عقود ووصولات زيارة وكراء A4', 'قارئ QR / شارة وسيط (اختياري)'],
      en: ['A4 mandates, visit slips & receipts', 'QR / staff badge (opt)'],
    },
    algeriaFit: {
      fr: 'Bons de visite officiels, quittances, simulateur notaire, ventes sur plan VEFA et gestion locative / syndic adaptée à la pratique algérienne.',
      ar: 'وصولات زيارة رسمية، وصولات كراء، محاكي أتعاب الموثق وبرامج VEFA مطابقة للسوق الجزائري.',
      en: 'Official visit slips, rent receipts, notary simulator, VEFA staged payments, and local syndic operations.',
    },
    activities: [
      { en: 'Real Estate Brokerage & Sales', fr: 'Agence Immobilière de Transaction', ar: 'وكالة عقارية للبيع والشراء' },
      { en: 'Residential Property Developer', fr: 'Promoteur Immobilier Résidentiel', ar: 'مرقٍّ عقاري سكني' },
      { en: 'Rental Property Management', fr: 'Cabinet de Gestion Locative', ar: 'مكتب تسيير الأملاك والكراء' },
      { en: 'HOA & Building Syndic', fr: 'Syndic de Copropriété Professionnel', ar: 'تسيير ملكية مشتركة وسانديك' },
      { en: 'Real Estate Valuation & Appraisal', fr: 'Cabinet d’Expertise Foncière & Évaluation', ar: 'مكتب خبرة وتقييم عقاري' },
      { en: 'Commercial Real Estate Broker', fr: 'Immobilier Commercial & Bureaux', ar: 'عقار تجاري ومكاتب' },
      { en: 'Student Housing & Coliving', fr: 'Gestion de Résidences Étudiantes & Colocation', ar: 'إقامات طلابية وسكن مشترك' },
      { en: 'Property Asset Management', fr: 'Cabinet d’Administration de Biens', ar: 'إدارة وتثمين الأملاك العقارية' },
      { en: 'Land & Lot Acquisition', fr: 'Transaction de Terrains & Lots Foncier', ar: 'تجارة الأراضي والقطع العقارية' },
      { en: 'Holiday & Vacation Rentals', fr: 'Gestion de Résidences de Vacances', ar: 'تسيير إقامات العطل' },
      { en: 'Serviced Office & Business Center', fr: 'Gestionnaire Bureaux Équipés & Business Center', ar: 'مكاتب مجهّزة ومراكز أعمال' },
      { en: 'Industrial Warehouses & Logistics RE', fr: 'Zones Industrielles & Locaux Logistiques', ar: 'مستودعات ومناطق صناعية ولوجستية' },
      { en: 'Property Concierge & Key Holding', fr: 'Conciergerie Immobilière & Gestion Clés', ar: 'خدمة كونسيرج عقاري وحفظ مفاتيح' },
      { en: 'Shopping Mall & Retail Leasing', fr: 'Commercialisation Centres Commerciaux', ar: 'تسويق مراكز تجارية ومحلات' },
      { en: 'Luxury Villas & Prestige Realty', fr: 'Immobilier de Prestige & Villas Standing', ar: 'فيلات فاخرة وعقار راقٍ' },
    ],
  },
  {
    id: 'manufacturing_production',
    family: 'field',
    rolesCount: 10,
    image: SITE_CONFIG.images.sectorManufacturing,
    thumb: SITE_CONFIG.thumbs.sectorManufacturing,
    name: {
      fr: 'Production & Ateliers',
      ar: 'التصنيع والورشات',
      en: 'Manufacturing & Workshops',
    },
    tagline: {
      fr: 'La matière gaspillée, c’est votre bénéfice qui part en fumée.',
      ar: 'المادة المهدرة هي أرباحك التي تضيع بصمت.',
      en: 'Wasted raw material is pure profit going in the bin.',
    },
    pain: {
      fr: 'Coûts de fabrication flous, chutes excessives, commandes en retard et défauts qualité découverts trop tard.',
      ar: 'تكلفة إنتاج غير معروفة، هدر في المواد الأولية، تأخر في التسليم وأخطاء جودة تُكتشف متأخرة.',
      en: 'Blurry unit costs, excessive scrap, late orders, and quality defects caught after delivery.',
    },
    relief: {
      fr: 'Recettes (nomenclatures), ordres de fabrication, borne atelier chronométrée, contrôle qualité/rebuts et primes au rendement maîtrisés.',
      ar: 'وصفات إنتاج دقيقة، أوامر تصنيع، شاشة ورشة بالمؤقت، مراقبة الجودة والهدر ومكافآت الإنتاجية.',
      en: 'BOM recipes, work orders, live shopfloor terminals, QC/scrap logs, and operator piece-rate bonuses.',
    },
    screens: {
      fr: ['Tableau de bord production', 'Planning des lots & ordres (OF)', 'Terminal atelier & temps réel', 'Contrôle qualité & quarantaine', 'Nomenclatures & recettes', 'Matières premières & clients B2B'],
      ar: ['لوحة الإنتاج', 'أوامر التصنيع والدفعات', 'شاشة الورشة والتنفيذ', 'مراقبة الجودة والحجز', 'وصفات الإنتاج والمواد', 'المواد الأولية وعملاء B2B'],
      en: ['Production analytics', 'Batches & orders (OF)', 'Workstation terminal', 'QC & quarantine', 'BOM recipes', 'Raw materials & B2B'],
    },
    coreModules: {
      fr: ['Nomenclatures & recettes de fabrication', 'Ordres de fabrication (OF) & lots'],
      ar: ['وصفات التصنيع والمكونات', 'أوامر الإنتاج والدفعات'],
      en: ['BOM & production recipes', 'Manufacturing orders (OF)'],
    },
    optionalModules: {
      fr: ['Optimiseur de découpe (bois, alu, marbre)', 'Alertes arrêt atelier (Andon)', 'Primes opérateurs à la pièce', 'Suivi rebuts & non-conformités'],
      ar: ['تحسين التقطيع (خشب، ألمنيوم، رخام)', 'تنبيهات توقف الآلات', 'مكافآت العمال حسب القطعة', 'تتبع الهدر وعدم المطابقة'],
      en: ['Cutting plan optimizer', 'Shopfloor Andon alerts', 'Piece-rate bonuses', 'QC / NCR / scrap tracking'],
    },
    hardware: {
      fr: ['Scanner QR / code-barres', 'Douchette USB', 'Étiquettes lots & produits', 'NFC / Badge opérateur (opt)', 'Documents A4'],
      ar: ['قارئ باركود وكاميرا', 'قارئ USB', 'ملصقات الدفعات والمنتجات', 'NFC / شارة عامل (اختياري)', 'مستندات A4'],
      en: ['Camera barcode scan', 'USB wedge scanner', 'Batch barcode labels', 'NFC / staff badge (opt)', 'A4 documents'],
    },
    algeriaFit: {
      fr: 'Pensé pour la confection textile, menuiserie bois/alu/PVC, marbrerie, inox, CNC, agroalimentaire et ateliers de formulation locaux.',
      ar: 'مصمم لورشات الخياطة، النجارة والألمنيوم وPVC، الرخام، الإينوكس، CNC، والصناعات الغذائية المحلية.',
      en: 'Built for textile, woodworking, aluminum/PVC, marble, CNC, stainless, food processing, and packaging units.',
    },
    activities: [
      { en: 'Apparel & Textile Workshop', fr: 'Atelier de Confection Textile & Vêtements', ar: 'ورشة خياطة وألبسة' },
      { en: 'Custom Furniture & Woodworking', fr: 'Menuiserie Bois & Fabrication de Meubles', ar: 'نجارة خشب وصناعة أثاث' },
      { en: 'Aluminum & PVC Fabrication', fr: 'Atelier Menuiserie Aluminium & PVC', ar: 'ورشة ألمنيوم وPVC' },
      { en: 'Metalworks & Iron Craft Workshop', fr: 'Ferronnerie & Serrurerie Métallique', ar: 'حدادة وهياكل معدنية' },
      { en: 'Plastic Injection & Molding', fr: 'Unité d’Injection & Plasturgie', ar: 'وحدة حقن وصناعة البلاستيك' },
      { en: 'Industrial Print Press & Packaging', fr: 'Imprimerie Industrielle & Packaging', ar: 'مطبعة صناعية وتغليف' },
      { en: 'Upholstery & Sofa Workshop', fr: 'Atelier de Tapisserie & Salons Marocains', ar: 'ورشة تنجيد وصالونات' },
      { en: 'Marble & Granite Stone Cutting', fr: 'Marbrerie & Découpe de Pierres Naturelles', ar: 'ورشة رخام وغرانيت' },
      { en: 'Stainless Steel Commercial Kitchens', fr: 'Fabrication Équipements Inox & Cuisines Pro', ar: 'صناعة تجهيزات إينوكس ومطابخ مهنية' },
      { en: 'CNC Machining & Laser Cutting', fr: 'Usinage CNC & Découpe Laser Industrielle', ar: 'تشغيل CNC وقص بالليزر' },
      { en: 'Food Processing & Packaging Plant', fr: 'Unité Agroalimentaire & Conditionnement', ar: 'وحدة صناعة غذائية وتعليب' },
      { en: 'Detergent & Cosmetic Formulation Lab', fr: 'Unité Fabrication Détergents & Cosmétiques', ar: 'وحدة منظفات ومستحضرات تجميل' },
      { en: 'Central Bakery & Pastry Production', fr: 'Laboratoire Central Boulangerie & Pâtisserie', ar: 'مخبر مركزي للمخبوزات والحلويات' },
      { en: 'Switchgear & Electrical Panel Assembly', fr: 'Atelier Câblage Armoires Électriques & TGBT', ar: 'ورشة تركيب الخزائن الكهربائية' },
      { en: 'Footwear & Leather Goods Factory', fr: 'Unité Fabrication Chaussures & Maroquinerie', ar: 'مصنع أحذية ومصنوعات جلدية' },
    ],
  },
  {
    id: 'legal_accounting',
    family: 'services',
    rolesCount: 10,
    image: SITE_CONFIG.images.sectorLegalAccounting,
    thumb: SITE_CONFIG.thumbs.sectorLegalAccounting,
    name: {
      fr: 'Cabinets Juridiques & Comptables',
      ar: 'مكاتب المحاماة والمحاسبة والتوثيق',
      en: 'Legal, Notary & Accounting',
    },
    tagline: {
      fr: 'Audiences, dossiers scellés et honoraires maîtrisés au millimètre.',
      ar: 'الجلسات والملفات المؤرشفة والأتعاب مضبوطة بدقة كاملة.',
      en: 'Hearings, sealed vaults, and fees tracked to the day.',
    },
    pain: {
      fr: 'Un délai d’appel raté, une pièce originale introuvable ou un débours non refacturé peut coûter cher à votre cabinet.',
      ar: 'أجل قانوني فائت، وثيقة أصلية غير موجودة أو مصاريف ملف منسية قد تكلّف المكتب سمعته.',
      en: 'One missed court deadline, misplaced deed, or unbilled disbursement puts client trust at risk.',
    },
    relief: {
      fr: 'Dossiers clients centralisés, calendrier des audiences & échéances, coffre d’archives, séquestre et suivi multi-clients G50.',
      ar: 'ملفات منظمة، تقويم الجلسات والآجال القانونية، خزينة أرشيف، أموال الودائع ومتابعة G50 لكل عميل.',
      en: 'Centralized matters, court calendar, sealed document vault, escrow handling, and multi-client G50 prep.',
    },
    screens: {
      fr: ['Tableau de bord cabinet', 'Dossiers, provisions & honoraires', 'Clients & parties adverses', 'Audiences & délais légaux', 'Coffre d’archives & scellés'],
      ar: ['لوحة المكتب', 'الملفات والودائع والأتعاب', 'الموكلون والخصوم', 'الجلسات والآجال القانونية', 'خزينة الأرشيف والأختام'],
      en: ['Practice dashboard', 'Matters & fee billing', 'Clients & parties', 'Hearings & deadlines', 'Document vault'],
    },
    coreModules: {
      fr: ['Dossiers clients & coffre numérique', 'Agenda des audiences & échéances', 'Facturation du temps & débours'],
      ar: ['الملفات والأرشيف المحمي', 'تقويم الجلسات والمواعيد', 'فوترة الوقت والمصاريف'],
      en: ['Matters & archive vault', 'Hearings & deadlines', 'Time & fee billing'],
    },
    optionalModules: {
      fr: ['Séquestre CARPA & études notariales', 'Actes d’huissier & significations', 'Préparation G50 & liasse multi-clients'],
      ar: ['حسابات الودائع والتوثيق', 'محاضر المحضر القضائي والتبليغات', 'تحضير G50 والميزانية لعدة عملاء'],
      en: ['Escrow & notarial funds', 'Bailiff acts & notices', 'Multi-client G50 & filings'],
    },
    hardware: {
      fr: ['Documents & actes officiels A4', 'Scanner QR archivage (option)'],
      ar: ['مستندات ومحاضر رسمية A4', 'قارئ QR للأرشيف (اختياري)'],
      en: ['Official A4 deeds & filings', 'QR archive scan (opt)'],
    },
    algeriaFit: {
      fr: 'Modèles d’actes adaptés aux avocats, notaires, huissiers, commissaires aux comptes et suivi fiscal G50 / liasse pour cabinets algériens.',
      ar: 'مصمم للمحامين والموثقين والمحضرين القضائيين ومحافظي الحسابات مع متابعة G50 والجباية الجزائرية.',
      en: 'Ready for Algerian law firms, notaries, bailiffs, CPAs, and multi-client G50 tax compliance.',
    },
    activities: [
      { en: 'Law Firm & Counsel', fr: 'Cabinet d’Avocat à la Cour', ar: 'مكتب محاماة لدى المجلس' },
      { en: 'Chartered Accounting & Audit Firm', fr: 'Cabinet d’Expertise Comptable & Audit', ar: 'مكتب خبرة محاسبية وتدقيق' },
      { en: 'Notary Public Office', fr: 'Étude Notariale', ar: 'مكتب توثيق' },
      { en: 'Tax & Legal Advisory Practice', fr: 'Cabinet de Conseil Juridique & Fiscal', ar: 'مكتب استشارات قانونية وجبائية' },
      { en: 'Statutory Auditing Practice', fr: 'Commissariat aux Comptes Agréé', ar: 'مكتب محافظ حسابات معتمد' },
      { en: 'Judicial Bailiff Office', fr: 'Étude d’Huissier de Justice', ar: 'مكتب محضر قضائي' },
      { en: 'Corporate & Commercial Law Firm', fr: 'Avocat d’Affaires & Droit des Sociétés', ar: 'محامي أعمال وقانون شركات' },
      { en: 'Payroll & Social Security Advisory', fr: 'Cabinet d’Externalisation Paie & Social', ar: 'مكتب تسيير الرواتب والضمان الاجتماعي' },
      { en: 'Arbitration & Commercial Mediation', fr: 'Cabinet d’Arbitrage & Médiation Commerciale', ar: 'مكتب تحكيم ووساطة تجارية' },
      { en: 'Financial Advisory & Valuation', fr: 'Cabinet de Conseil Financier & Investissement', ar: 'مكتب استشارات مالية واستثمار' },
      { en: 'IP, Patents & Trademark Counsel', fr: 'Cabinet Propriété Industrielle & Marques', ar: 'مكتب حماية العلامات وبراءات الاختراع' },
      { en: 'Customs & Trade Regulation Counsel', fr: 'Conseil Juridique Douanes & Commerce Extérieur', ar: 'استشارات الجمارك والتجارة الخارجية' },
      { en: 'Real Estate & Land Law Practice', fr: 'Cabinet Juridique Foncier & Urbanisme', ar: 'مكتب قانون العقار والعمران' },
      { en: 'Tax Audit Defense & G50 Compliance', fr: 'Cabinet Accompagnement Contrôle Fiscal & G50', ar: 'مرافقة الرقابة الجبائية وتصريحات G50' },
      { en: 'Family Law & Estate Practice', fr: 'Cabinet Droit de la Famille & Successions', ar: 'مكتب قانون الأسرة والمواريث' },
    ],
  },
  {
    id: 'logistics_delivery',
    family: 'field',
    rolesCount: 11,
    image: SITE_CONFIG.images.sectorLogistics,
    thumb: SITE_CONFIG.thumbs.sectorLogistics,
    name: {
      fr: 'Logistique & Livraison',
      ar: 'اللوجستيك والتوصيل',
      en: 'Logistics & Delivery',
    },
    tagline: {
      fr: 'Suivez chaque colis et chaque dinar encaissé jusqu’au virement.',
      ar: 'تتبّع كل طرد وكل دينار عند الاستلام حتى التسوية.',
      en: 'Track every parcel and every COD dinar to payout.',
    },
    pain: {
      fr: 'Un colis égaré, un retour non pointé ou une décharge livreur floue grignote votre marge sur des centaines de courses.',
      ar: 'طرد مفقود، مرتجع غير مسجّل أو تصفية غير دقيقة مع السائق تكفي لاستنزاف أرباح الشهر.',
      en: 'Lost parcels, missed returns, and sloppy cash-on-delivery discharges silently wipe out courier margins.',
    },
    relief: {
      fr: 'Scan codes-barres, bordereaux 100×150 mm, suivi public en temps réel, feuilles de route, tarifs 58 wilayas et reversements CCP/SFP-01.',
      ar: 'مسح باركود، بوالص 100×150 مم، تتبع حي للزبائن، أوراق طريق، تسعير 58 ولاية وتحويلات CCP/SFP-01.',
      en: 'Barcode sorting, 100×150mm waybills, live public tracking, driver manifests, 58-wilaya tariffs, and SFP-01 payouts.',
    },
    screens: {
      fr: ['Tableau de bord hub', 'Colis, bordereaux & exceptions', 'Marchands & reversements COD', 'Tournées, manifestes & décharges', 'Scanner de tri & retrait OTP'],
      ar: ['لوحة المركز', 'الطرود والبوالص والاستثناءات', 'التجار وتسويات الدفع عند الاستلام', 'المسارات والتصفيات والأسطول', 'ماسح الفرز والتسليم برمز OTP'],
      en: ['Hub dashboard', 'Parcels & exceptions', 'Merchants & COD payouts', 'Routes & manifests', 'Sorting & OTP pickup'],
    },
    coreModules: {
      fr: ['Suivi des colis & hubs', 'Feuilles de route & preuve de livraison', 'Décharges & règlements COD marchands'],
      ar: ['تتبع الطرود والمحطات', 'أوراق الطريق وإثبات التسليم', 'تصفية مبالغ الدفع عند الاستلام'],
      en: ['Parcel tracking & hubs', 'Manifests & POD', 'COD merchant settlements'],
    },
    optionalModules: {
      fr: ['Paie & commissions livreurs', 'Relevés température chaîne du froid', 'Grille tarifaire 58 wilayas', 'Entretien & carburant flotte'],
      ar: ['عمولات وأجور السائقين', 'سجلات سلسلة التبريد', 'تسعيرة التوصيل لـ 58 ولاية', 'الوقود وصيانة الأسطول'],
      en: ['Driver payroll & payouts', 'Cold-chain temp logs', '58-wilaya shipping tariffs', 'Fleet fuel & maintenance'],
    },
    hardware: {
      fr: ['Bordereaux AWB 100×150 mm', 'Étiquettes codes-barres', 'Scanner caméra QR / USB', 'NFC (opt)', 'Badge livreur (opt)', 'Documents A4'],
      ar: ['بوالص شحن 100×150 مم', 'ملصقات باركود', 'قارئ QR / USB', 'NFC (اختياري)', 'شارة سائق (اختياري)', 'مستندات A4'],
      en: ['100×150mm AWB labels', 'Barcode stickers', 'Camera / USB scanner', 'WebNFC (opt)', 'Driver badge (opt)', 'A4 manifests'],
    },
    algeriaFit: {
      fr: 'Tarifs inter-wilayas complets (58 wilayas), retrait stop-desk par code OTP, bordereaux Algérie Poste SFP-01 et suivi client direct en ligne.',
      ar: 'تسعير شامل لـ 58 ولاية، تسليم نقاط Stop-Desk برمز OTP، كشوف بريد الجزائر SFP-01 وصفحة تتبع مباشرة للزبون.',
      en: 'Complete 58-wilaya tariff tables, OTP stop-desk pickup, Algérie Poste SFP-01 remittances, and public parcel tracker.',
    },
    activities: [
      { en: 'Last-Mile Express Courier', fr: 'Entreprise de Livraison Express à Domicile', ar: 'شركة توصيل سريع للمنازل' },
      { en: 'National COD Parcel Network', fr: 'Réseau Messagerie & Encaissement COD', ar: 'شبكة طرود وتحصيل عند الاستلام' },
      { en: 'Heavy Freight & Road Haulage', fr: 'Transporteur Routier de Marchandises & Fret', ar: 'نقل بري للبضائع والشحن الثقيل' },
      { en: 'Moving, Relocation & Heavy Handling', fr: 'Entreprise de Déménagement & Manutention', ar: 'شركة نقل أثاث ورفع ثقيل' },
      { en: 'Freight Forwarding & Customs Broker', fr: 'Société de Transitaire & Dédouanement', ar: 'شركة عبور وجمركة' },
      { en: 'Urban Moto Courier Fleet', fr: 'Flotte de Coursiers Urbains à Moto', ar: 'أسطول توصيل بالدراجات النارية' },
      { en: 'Refrigerated & Cold Chain Logistics', fr: 'Transport Frigorifique & Chaîne du Froid', ar: 'نقل مبرّد وسلسلة تبريد' },
      { en: 'E-Commerce Warehousing & Fulfillment', fr: 'Centre de Stockage & Fulfillment E-Commerce', ar: 'مركز تخزين وتجهيز طلبات التجارة الإلكترونية' },
      { en: 'Cross-Docking & Distribution Hub', fr: 'Plateforme de Groupage & Hub Logistique', ar: 'منصة تجميع وتوزيع لوجستي' },
      { en: 'Vehicle Recovery & Heavy Towing', fr: 'Société de Dépannage & Remorquage Lourd', ar: 'شركة نجدة وسحب مركبات ثقيلة' },
      { en: 'Medical Specimen & Pharma Courier', fr: 'Coursier Médical & Échantillons Biologiques', ar: 'توصيل طبي وأدوية وعينات' },
      { en: 'B2B Pallet & Linehaul Distribution', fr: 'Distribution Palettes & Navettes Inter-Dépôts', ar: 'توزيع طبليات ورحلات بين المخازن' },
      { en: 'Hyperlocal Food & Grocery Fleet', fr: 'Livraison Express Courses & Repas Multi-Points', ar: 'توصيل سريع للمشتريات والوجبات' },
      { en: 'Stop-Desk Parcel Pickup Network', fr: 'Réseau Points Relais & Consignes Stop-Desk', ar: 'شبكة نقاط استلام Stop-Desk' },
      { en: 'Port Drayage & Air Cargo Transfer', fr: 'Fret Aérien, Liaison Portuaire & Bagages', ar: 'شحن جوي ونقل موانئ وأمتعة' },
    ],
  },
  {
    id: 'construction_contractor',
    family: 'field',
    rolesCount: 10,
    image: SITE_CONFIG.images.sectorConstruction,
    thumb: SITE_CONFIG.thumbs.sectorConstruction,
    name: {
      fr: 'BTP & Chantiers',
      ar: 'البناء والأشغال العمومية',
      en: 'Construction & BTP',
    },
    tagline: {
      fr: 'Situations, matériaux et rentabilité chantier visibles en direct.',
      ar: 'الوضعيات والمواد وربحية كل ورشة واضحة أمامك مباشرة.',
      en: 'Progress billing, site stock, and real margin live.',
    },
    pain: {
      fr: 'Devis quantitatifs modifiés sans trace, bons de commande chantier égarés, retenues de garantie oubliées et pointage journalier flou.',
      ar: 'تغييرات في المقايسات دون توثيق، وصولات مواد ضائعة، ضمانات غير متابَعة وحضور عمال غير مضبوط.',
      en: 'Untracked BOQ shifts, missing material slips, forgotten retention guarantees, and messy daily crew logs.',
    },
    relief: {
      fr: 'Pilotez chaque chantier du devis quantitatif jusqu’à la réception provisoire : situations, révisions de prix, CACOBATPH et sécurité HSE.',
      ar: 'تسيير كامل من دراسة الصفقة إلى الاستلام المؤقت: الوضعيات، مراجعة الأسعار، CACOBATPH والسلامة المهنية.',
      en: 'Run every site from BOQ tender to handover with progress billing, price revisions, CACOBATPH dossiers, and HSE logs.',
    },
    screens: {
      fr: ['Tableau de bord chantiers', 'Projets, permis & retenues de garantie', 'Maîtres d’ouvrage & marchés', 'Devis quantitatifs / BOQ', 'Journal de chantier & pointage équipe'],
      ar: ['لوحة الورشات', 'المشاريع والرخص والضمانات', 'أصحاب المشاريع والصفقات', 'المقايسات وعروض الأسعار', 'دفتر الورشة وحضور العمال'],
      en: ['Site analytics', 'Sites & retentions', 'Owners & contracts', 'BOQ estimates', 'Daily site log & crew'],
    },
    coreModules: {
      fr: ['Suivi coûts & devis chantier (BOQ)', 'Situations & décomptes d’avancement', 'Demandes de matériaux chantier'],
      ar: ['تكاليف ومقايسات الورشات', 'الوضعيات والكشوف المرحلية', 'طلبات المواد للورشة'],
      en: ['Site & BOQ costing', 'Progress billing / situations', 'Material requisitions'],
    },
    optionalModules: {
      fr: ['Ouvriers journaliers & dossiers CACOBATPH', 'Inspections HSE & incidents', 'Appels d’offres publics & cautions'],
      ar: ['العمال اليوميون وملفات CACOBATPH', 'فحوصات السلامة HSE والحوادث', 'الصفقات العمومية والكفالات'],
      en: ['Daily workers & CACOBATPH', 'HSE safety & incident log', 'Public tenders & guarantees'],
    },
    hardware: {
      fr: ['Situations & décomptes A4 officiels', 'Badge chantier CR80', 'Scanner QR / NFC (opt)'],
      ar: ['كشوف ووضعيات A4 رسمية', 'شارة عامل CR80', 'قارئ QR / NFC (اختياري)'],
      en: ['Official A4 progress bills', 'Site CR80 badges', 'QR / NFC (opt)'],
    },
    algeriaFit: {
      fr: 'Dossiers CACOBATPH, décomptes et situations imprimables, formules de révision de prix et suivi des retenues de garantie algériennes.',
      ar: 'ملفات CACOBATPH، كشوف الوضعيات الرسمية، مراجعة الأسعار ومتابعة اقتطاعات الضمان وفق المعمول به في الجزائر.',
      en: 'Dedicated CACOBATPH dossiers, printable décomptes, price-revision formulas, and retention-guarantee tracking.',
    },
    activities: [
      { en: 'General Building Contractor', fr: 'Entreprise Générale de Bâtiment (BTP)', ar: 'مقاولة عامة للبناء والأشغال' },
      { en: 'Civil Engineering, Earthworks & Paving', fr: 'Travaux Publics, Terrassement & Voirie', ar: 'أشغال عمومية وتجريف وتعبيد' },
      { en: 'Commercial & Building Electrical', fr: 'Électricité du Bâtiment & Tertiaire', ar: 'كهرباء البناء والمباني التجارية' },
      { en: 'Plumbing & HVAC Contractor', fr: 'Plomberie, Chauffage Central & Climatisation', ar: 'ترصيص صحي وتدفئة وتكييف' },
      { en: 'Drywall, BA13 & Interior Finishing', fr: 'Peinture, Plâtrerie & Faux-Plafonds (BA13)', ar: 'دهن وجبس وأسقف معلقة BA13' },
      { en: 'Roof Waterproofing & Insulation', fr: 'Étanchéité Terrasses & Isolation Thermique', ar: 'عزل الأسطح والعزل الحراري' },
      { en: 'Steel Framing & Industrial Sheds', fr: 'Charpente Métallique & Hangars Industriels', ar: 'هياكل معدنية ومخازن صناعية' },
      { en: 'Tiling, Flooring & Screed', fr: 'Carrelage, Faïence & Chape de Sol', ar: 'بلاط وخزف وتجهيز الأرضيات' },
      { en: 'External Groundworks & Landscaping', fr: 'Aménagement Extérieur & Espaces Verts', ar: 'تهيئة خارجية ومساحات خضراء' },
      { en: 'Site Demolition & Debris Clearing', fr: 'Démolition & Nettoyage de Chantiers', ar: 'هدم وتنظيف الورشات' },
      { en: 'Solar PV & Energy Contractor', fr: 'Installateur Solaire Photovoltaïque & Énergie', ar: 'تركيب الطاقة الشمسية' },
      { en: 'Fire Protection & Smoke Control', fr: 'Sécurité Incendie, Désenfumage & RIA', ar: 'أنظمة الحماية من الحريق' },
      { en: 'Formwork, Scaffolding & Concrete', fr: 'Entreprise Coffrage, Échafaudage & Béton', ar: 'أشغال القولبة والسقالات والخرسانة' },
      { en: 'Curtain Wall & Cladding Contractor', fr: 'Pose Façades Vitrées, Mur-Rideau & Alucobond', ar: 'واجهات زجاجية وألمنيوم وألوكوبوند' },
      { en: 'Water Well Drilling & Hydraulic Works', fr: 'Entreprise Forage Hydraulique & Réseaux AEP', ar: 'حفر الآبار وشبكات المياه' },
    ],
  },
  {
    id: 'agriculture_farming',
    family: 'field',
    rolesCount: 10,
    image: SITE_CONFIG.images.sectorAgri,
    thumb: SITE_CONFIG.thumbs.sectorAgri,
    name: {
      fr: 'Agriculture & Élevage',
      ar: 'الفلاحة وتربية المواشي',
      en: 'Agri-Business & Farming',
    },
    tagline: {
      fr: 'Ce qui se récolte à l’aube mérite des comptes justes le soir.',
      ar: 'ما يُحصد فجراً يستحق حسابات دقيقة مساءً.',
      en: 'Hard harvest work deserves exact evening numbers.',
    },
    pain: {
      fr: 'Intrants consommés sans suivi, pesées notées sur papier humide, collectes laitières non rapprochées et rentabilité par parcelle inconnue.',
      ar: 'بذور وأسمدة دون جرد، أوزان على أوراق مبللة، تسليم حليب دون مطابقة وربحية كل قطعة أرض غير معروفة.',
      en: 'Untracked inputs, paper weigh slips, mismatched milk pickups, and unknown profit per parcel.',
    },
    relief: {
      fr: 'Suivez chaque parcelle, chaque traitement, chaque pesée, chaque chambre froide et chaque bête — avec bordereaux ONIL et quotas d’eau ANRH.',
      ar: 'تتبّع كل قطعة أرض وكل معالجة ووزن وغرفة تبريد وقطيع — مع وصولات ONIL وحصص مياه ANRH.',
      en: 'Track parcels, treatments, weighbridge tickets, cold vaults, and livestock health with ONIL and ANRH ready.',
    },
    screens: {
      fr: ['Tableau de bord exploitation', 'Parcelles, surfaces & irrigation', 'Acheteurs gros, laiteries & fournisseurs', 'Cycles culturaux & traitements', 'Récoltes, pont-bascule & chambres froides', 'Cheptel, traite & suivi vétérinaire'],
      ar: ['لوحة المستثمرة', 'الأراضي والمساحات والسقي', 'المشترون والملبنات والموردون', 'الدورات الفلاحية والمعالجات', 'الحصاد والميزان وغرف التبريد', 'القطيع والحليب والمتابعة البيطرية'],
      en: ['Farm analytics', 'Parcels & irrigation', 'Buyers & dairies', 'Crop cycles & treatments', 'Harvest & weighbridge', 'Livestock & vet logs'],
    },
    coreModules: {
      fr: ['Parcelles & cycles de culture', 'Stock d’intrants agricoles', 'Récoltes & tickets de pesée'],
      ar: ['القطع الأرضية ودورات الإنتاج', 'مخزون البذور والأسمدة', 'الحصاد وتذاكر الوزن'],
      en: ['Parcels & crop cycles', 'Farm inputs stock', 'Harvest & weighbridge'],
    },
    optionalModules: {
      fr: ['Collecte laitière & bordereaux ONIL', 'Irrigation & quotas forage ANRH', 'Chambres froides & lots agricoles', 'Suivi avicole, huilerie, ruches & cheptel'],
      ar: ['جمع الحليب وكشوف ONIL', 'السقي وحصص الآبار ANRH', 'غرف التبريد والدفعات', 'الدواجن، المعاصر، المناحل والقطعان'],
      en: ['ONIL dairy collection', 'ANRH irrigation quotas', 'Cold storage & lots', 'Poultry, olive mill & herd logs'],
    },
    hardware: {
      fr: ['Bons de pesée & bordereaux A4', 'Scanner caméra QR', 'Étiquettes lots (opt)', 'Badge équipe (opt)', 'NFC (opt)'],
      ar: ['تذاكر وزن وكشوف A4', 'قارئ QR بالكاميرا', 'ملصقات دفعات (اختياري)', 'شارة عامل (اختياري)', 'NFC (اختياري)'],
      en: ['A4 weighbridge & ONIL slips', 'Camera QR scan', 'Lot barcodes (opt)', 'Staff badge (opt)', 'WebNFC (opt)'],
    },
    algeriaFit: {
      fr: 'Prêt pour les exploitations dattes Deglet Nour, maraîchage sous serres, fermes laitières ONIL, aviculture, huileries et grandes cultures.',
      ar: 'مصمم لمستثمرات التمور دقلة نور، البيوت البلاستيكية، مزارع الحليب ONIL، الدواجن، معاصر الزيتون والحبوب.',
      en: 'Tailored for Deglet Nour date palms, greenhouses, ONIL dairy farms, poultry, olive mills, and grain estates.',
    },
    activities: [
      { en: 'Greenhouse & Vegetable Farming', fr: 'Maraîchage sous Serres & Légumes', ar: 'زراعة الخضر تحت البيوت البلاستيكية' },
      { en: 'Fruit Orchards & Arboriculture', fr: 'Arboriculture Fruitière & Vergers', ar: 'أشجار مثمرة وبساتين' },
      { en: 'Poultry & Egg Production Farm', fr: 'Ferme Avicole', ar: 'مزرعة دواجن وإنتاج البيض' },
      { en: 'Dairy & Beef Cattle Ranch', fr: 'Élevage Bovin Laitier & Engraissement', ar: 'تربية الأبقار الحلوب والتسمين' },
      { en: 'Sheep & Goat Farming', fr: 'Élevage Ovin & Caprin', ar: 'تربية الأغنام والماعز' },
      { en: 'Cereal & Grain Crop Farming', fr: 'Exploitation Céréalière', ar: 'مستثمرة حبوب' },
      { en: 'Olive Groves & Olive Oil Mill', fr: 'Exploitation Oléicole & Huilerie Traditionnelle', ar: 'بساتين زيتون ومعصرة' },
      { en: 'Apiculture & Honey Production', fr: 'Apiculture & Production de Miel', ar: 'تربية النحل وإنتاج العسل' },
      { en: 'Horticultural & Plant Nursery', fr: 'Pépinière Horticole & Plants Maraîchers', ar: 'مشتلة نباتات وشتلات' },
      { en: 'Fruit & Vegetable Packing Station', fr: 'Station de Conditionnement de Fruits & Légumes', ar: 'محطة فرز وتوضيب الفواكه والخضر' },
      { en: 'Date Palm Oasis & Deglet Nour Farm', fr: 'Phœniciculture & Exploitation Dattes Deglet Nour', ar: 'واحة نخيل وإنتاج تمور دقلة نور' },
      { en: 'Aquaculture & Fish Farming', fr: 'Ferme Aquacole & Élevage Piscicole', ar: 'مزرعة تربية الأسماك والأحياء المائية' },
      { en: 'Mushroom & Hydroponic Farm', fr: 'Champignonnière & Culture Hydroponique', ar: 'مزرعة فطر وزراعة مائية' },
      { en: 'Potato, Onion & Cold-Vault Farming', fr: 'Grande Culture Pomme de Terre & Stockage', ar: 'زراعة البطاطا والبصل والتخزين المبرّد' },
      { en: 'Camel, Equine & Pastoral Ranch', fr: 'Élevage Camelin, Équin & Pastoralisme', ar: 'تربية الإبل والخيول والرعي' },
    ],
  },
];

export const SHARED_PLATFORM_PILLARS: Array<{
  id: string;
  title: LocalizedText;
  desc: LocalizedText;
}> = [
  {
    id: 'multibranch',
    title: {
      fr: 'Multi-agences & Multi-entreprises',
      ar: 'إدارة عدة فروع وعدة شركات',
      en: 'Multi-branch & multi-company',
    },
    desc: {
      fr: 'Voyez toutes vos agences sans appeler personne. 13 vues consolidées (ventes, caisse, stock, équipe, alertes, objectifs) sans jamais mélanger les comptes.',
      ar: 'تابع جميع فروعك دون الحاجة للاتصال بأحد. 13 لوحة موحّدة دون خلط الحسابات بين الفروع.',
      en: 'Monitor every site without chasing phone calls. 13 consolidated views with clean branch separation.',
    },
  },
  {
    id: 'website',
    title: {
      fr: 'Votre site web professionnel intégré',
      ar: 'موقع إلكتروني احترافي مدمج',
      en: 'Built-in public website studio',
    },
    desc: {
      fr: 'Soyez crédible en ligne dès ce soir : 21 blocs modulaires, carte Google Maps, commandes, inscriptions et suivi de colis en direct.',
      ar: 'واجهة إلكترونية احترافية جاهزة: 21 قسماً قابلاً للتخصيص، خريطة، طلبات، تسجيلات وتتبع مباشر للطرود.',
      en: 'Publish a credible storefront tonight with 21 modular sections, Google Maps, bookings, and live parcel tracking.',
    },
  },
  {
    id: 'cards',
    title: {
      fr: 'Cartes, badges & impressions pro',
      ar: 'بطاقات وشارات وطباعة احترافية',
      en: 'Smart cards, badges & print',
    },
    desc: {
      fr: '80 modèles de cartes CR80, passes clients QR/NFC vérifiables par téléphone, tickets thermiques 80 mm, étiquettes codes-barres et bordereaux AWB.',
      ar: '80 قالباً لبطاقات CR80، بطاقات QR/NFC قابلة للتحقق، تذاكر 80 مم، ملصقات باركود وبوالص شحن.',
      en: '80 CR80 card templates, verifiable QR/NFC passes, 80mm receipts, barcode labels, and 100×150mm waybills.',
    },
  },
  {
    id: 'crm',
    title: {
      fr: 'Clients 360° & Relances automatiques',
      ar: 'ملف عميل شامل وتذكيرات تلقائية',
      en: 'Customer 360° & reminders',
    },
    desc: {
      fr: 'Plus aucun client oublié, plus aucun impayé qui traîne : fiche unique, doublons fusionnés, WhatsApp en 1 clic, emails et rappels avant échéance.',
      ar: 'لا زبون منسي ولا دين متأخر: ملف واحد لكل عميل، واتساب بنقرة واحدة، رسائل وتذكيرات دفع تلقائية.',
      en: 'No forgotten buyers or stale receivables: unified profiles, duplicate merge, one-click WhatsApp, email, and scheduled reminders.',
    },
  },
  {
    id: 'invoicing',
    title: {
      fr: 'Facturation & Conformité sans stress',
      ar: 'فوترة مطابقة دون توتّر',
      en: 'Invoicing & fiscal readiness',
    },
    desc: {
      fr: 'Devis, bons de livraison et factures impeccables, numérotation personnalisée, clôture d’exercice et mentions DGI / NIF / wilaya.',
      ar: 'عروض أسعار ووصولات وفواتير احترافية، ترقيم مخصص، إغلاق السنة المالية ومعلومات DGI / NIF والولاية.',
      en: 'Custom numbering series, document templates, fiscal period closures, and Algerian DGI / NIF compliance.',
    },
  },
  {
    id: 'accounting',
    title: {
      fr: 'Comptabilité SCF & Trésorerie réelle',
      ar: 'محاسبة SCF وخزينة حقيقية',
      en: 'SCF accounting & treasury',
    },
    desc: {
      fr: 'Sachez exactement ce qui est à vous aujourd’hui : journal, grand livre, balance, rapprochement bancaire, aide G50 et écritures automatiques.',
      ar: 'اعرف ما لك وما عليك بدقة: اليومية، دفتر الأستاذ، ميزان المراجعة، التسوية البنكية ومساعد G50.',
      en: 'See real cash positions with journal, ledger, trial balance, reconciliation, G50 aid, and automated postings.',
    },
  },
  {
    id: 'wms',
    title: {
      fr: 'Stocks multi-dépôts sous contrôle',
      ar: 'مخازن متعدّدة تحت السيطرة',
      en: 'Multi-warehouse stock',
    },
    desc: {
      fr: 'Arrêtez d’acheter ce que vous avez déjà et de manquer ce qui se vend : transferts inter-dépôts, emplacements, lots et dates de péremption (FEFO).',
      ar: 'توقف عن شراء ما لديك وتفادي نفاد الأكثر طلباً: تحويلات بين المخازن، رفوف وتتبع دفعات الصلاحية.',
      en: 'Track multi-depot stock values, transfers, bins, FEFO expiry batches, cycle counts, and barcode labels.',
    },
  },
  {
    id: 'hr_payroll',
    title: {
      fr: 'Équipe, Pointage & Paie algérienne',
      ar: 'الفريق والحضور والرواتب الجزائرية',
      en: 'Team, attendance & payroll',
    },
    desc: {
      fr: 'Payez juste, à l’heure et sans casse-tête : présences rapides, avances sur salaire, barème IRG 2022, CNAS et fiches de paie en FR, AR et EN.',
      ar: 'ادفع بدقة وفي الوقت المحدد: حضور سريع، تسبيقات، سلّم IRG 2022، CNAS وكشوف رواتب بالعربية والفرنسية.',
      en: 'Fast attendance, salary advances, built-in IRG 2022 & CNAS calculations, and printable payslips in FR/AR/EN.',
    },
  },
  {
    id: 'bi',
    title: {
      fr: 'La vérité en chiffres (19 graphiques)',
      ar: 'الحقيقة بالأرقام (19 مخطّطاً واضحاً)',
      en: 'Decision analytics (19 charts)',
    },
    desc: {
      fr: 'Décidez avec des faits, plus jamais avec des suppositions : tendances, entonnoirs, heures de pointe, jauges de capacité et rapports imprimables.',
      ar: 'اتخذ قراراتك من الأرقام لا من التخمين: اتجاهات المبيعات، ساعات الذروة، الأداء وتقارير جاهزة للطباعة.',
      en: 'Visual trends, funnels, hourly heatmaps, capacity gauges, and printable executive summaries.',
    },
  },
  {
    id: 'tasks_loyalty',
    title: {
      fr: 'Routines d’équipe & Fidélisation',
      ar: 'مهام الفريق وبرامج الوفاء',
      en: 'Routines & loyalty engine',
    },
    desc: {
      fr: 'Une équipe qui sait quoi faire même quand vous êtes absent : tâches quotidiennes, points, tampons, portefeuille client, codes promo et parrainage.',
      ar: 'فريق يعرف مهامه حتى عند غيابك: روتين يومي، نقاط وطوابع، محافظ ولاء، رموز تخفيض وإحالة.',
      en: 'Daily routines and automations paired with points, stamp wallets, referral vouchers, and promo codes.',
    },
  },
  {
    id: 'boutique',
    title: {
      fr: 'Comptoir & Boutique prêts',
      ar: 'نقطة بيع ومتجر مدمجان',
      en: 'Integrated counter POS',
    },
    desc: {
      fr: 'Encaissez sans ralentir aux heures de pointe : catalogue, fournisseurs, tickets et paiements reliés instantanément à votre stock central.',
      ar: 'بيع سريع دون تعطيل الزبائن: كتالوج، موردون، تذاكر ومدفوعات مربوطة فوراً بالمخزون المركزي.',
      en: 'Fast counter sales linked directly to catalog, suppliers, ticket panel, and central inventory.',
    },
  },
];

export interface StructureToolPillar {
  id: 'diagnostic' | 'roles' | 'procedures' | 'autonomy';
  number: string;
  tab: LocalizedText;
  title: LocalizedText;
  desc: LocalizedText;
  before: LocalizedText[];
  after: LocalizedText[];
  points: Record<'fr' | 'ar' | 'en', string[]>;
}

export const STRUCTURE_TOOL_PILLARS: StructureToolPillar[] = [
  {
    id: 'diagnostic',
    number: '01',
    tab: { fr: 'Diagnostic', ar: 'التشخيص', en: 'Diagnostic' },
    title: {
      fr: 'Des constats terrain aux priorités quotidiennes.',
      ar: 'من معاينة الميدان إلى أولويات اليوم.',
      en: 'From floor findings to daily priorities.',
    },
    desc: {
      fr: 'Après 8 à 10 jours sur place, le rapport ne finit pas dans un tiroir. Les vraies pertes repérées deviennent des indicateurs suivis chaque matin dans Atrium.',
      ar: 'بعد 8 إلى 10 أيام في الميدان، لا ينتهي التقرير داخل درج. كل نقطة خسارة مكتشفة تتحول إلى مؤشر يُتابَع كل صباح داخل أتريوم.',
      en: 'After 8–10 days on site, the report never sits in a drawer. Every real leak uncovered becomes a live daily indicator inside Atrium.',
    },
    before: [
      {
        fr: 'Un rapport PDF lu une fois puis oublié',
        ar: 'تقرير PDF يُقرأ مرة واحدة ثم يُنسى',
        en: 'A PDF report read once and forgotten',
      },
      {
        fr: 'Décisions prises à l’intuition en fin de mois',
        ar: 'قرارات بالتخمين في نهاية الشهر',
        en: 'End-of-month decisions made on guesswork',
      },
    ],
    after: [
      {
        fr: 'Messages en attente, devis ouverts et écarts visibles en direct',
        ar: 'الرسائل المعلّقة والعروض المفتوحة والفروقات ظاهرة لحظياً',
        en: 'Pending replies, open quotes, and variances visible live',
      },
      {
        fr: 'Priorités classées par impact financier réel',
        ar: 'أولويات مرتبة حسب الأثر المالي الفعلي',
        en: 'Priorities ranked by real financial impact',
      },
    ],
    points: {
      fr: ['Audit 8–10 j traduit en écrans utiles', 'Suivi hebdomadaire sur chiffres réels'],
      ar: ['تشخيص 8–10 أيام يتحول إلى شاشات عملية', 'متابعة أسبوعية بأرقام حقيقية'],
      en: ['8–10 day audit mapped to real screens', 'Weekly reviews on live numbers'],
    },
  },
  {
    id: 'roles',
    number: '02',
    tab: { fr: 'Rôles', ar: 'الأدوار', en: 'Roles' },
    title: {
      fr: 'Des fiches de poste transformées en accès précis.',
      ar: 'من بطاقات مهام ورقية إلى صلاحيات واضحة.',
      en: 'Role cards enforced as clear workspaces.',
    },
    desc: {
      fr: 'Les responsabilités et les remplaçants que nous écrivons avec vous sont directement appliqués par code PIN. Chacun voit uniquement son écran utile, et vos marges restent protégées.',
      ar: 'المسؤوليات والبدائل التي نكتبها معك تُطبَّق مباشرة برمز PIN. كل موظف يرى شاشته فقط، وتبقى الهوامش والصندوق محمية.',
      en: 'The roles and backups we write with you are enforced directly by PIN access. Each person sees only their daily desk, while margins stay protected.',
    },
    before: [
      {
        fr: 'Tout remonte vers le dirigeant par téléphone',
        ar: 'كل تفصيل يعود لصاحب الشركة عبر الهاتف',
        en: 'Every decision waits on the owner’s phone',
      },
      {
        fr: 'Un poste absent bloque la vente ou le stock',
        ar: 'غياب موظف واحد يعطّل البيع أو المخزون',
        en: 'One absent person stalls sales or stock',
      },
    ],
    after: [
      {
        fr: '144 rôles prêts adaptés à la taille de votre équipe',
        ar: '144 دوراً جاهزاً مهيّأً حسب حجم فريقك',
        en: '144 ready roles scaled to your team size',
      },
      {
        fr: 'Accès séparés : caisse, stock, marges et historique d’actions',
        ar: 'صلاحيات مفصولة: الصندوق والمخزون والهوامش وسجل العمليات',
        en: 'Clean separation of cash, stock, margins, and action logs',
      },
    ],
    points: {
      fr: ['Remplaçants prêts dès le premier jour', 'Double vérification propriétaire 2FA'],
      ar: ['بديل جاهز لكل منصب منذ اليوم الأول', 'حماية مضاعفة لصلاحيات المالك'],
      en: ['Backups ready from day one', 'Owner 2FA protection on sensitive views'],
    },
  },
  {
    id: 'procedures',
    number: '03',
    tab: { fr: 'Procédures', ar: 'الإجراءات', en: 'Procedures' },
    title: {
      fr: 'Des règles écrites qui deviennent un réflexe.',
      ar: 'قواعد مكتوبة تتحول إلى عادة يومية.',
      en: 'Written rules turned into daily habits.',
    },
    desc: {
      fr: 'Au lieu d’un classeur oublié, le rappel client sous 15 min, la relance des devis, la sortie de stock et la clôture de caisse sont guidés directement dans le flux de travail.',
      ar: 'بدلاً من ملف منسي، يصبح الرد خلال 15 دقيقة ومتابعة العروض وحركة المخزون وإغلاق الصندوق خطوات واضحة داخل التطبيق.',
      en: 'Instead of a dusty binder, 15-minute callbacks, quote follow-ups, stock moves, and daily cash close are guided directly inside the workflow.',
    },
    before: [
      {
        fr: 'Carnet papier, fichiers isolés et messages WhatsApp perdus',
        ar: 'دفتر ورقي وملفات متفرقة ورسائل واتساب ضائعة',
        en: 'Notebooks, scattered files, and lost WhatsApp chats',
      },
      {
        fr: 'Chacun improvise sa méthode quand le rythme monte',
        ar: 'كل موظف يتصرف بطريقته عند ضغط العمل',
        en: 'Everyone improvises under busy-hour pressure',
      },
    ],
    after: [
      {
        fr: 'Enchaînement guidé : message → rappel 15 min → devis → facture',
        ar: 'مسار موحّد: رسالة ← رد خلال 15 د ← عرض ← فاتورة',
        en: 'Guided chain: message → 15-min call → quote → invoice',
      },
      {
        fr: 'Mouvements de stock et clôture caisse tracés sans oubli',
        ar: 'حركة المخزون وإغلاق الصندوق مسجّلان دون نسيان',
        en: 'Stock movements and cash close logged cleanly every day',
      },
    ],
    points: {
      fr: ['Zéro double saisie entre vente et stock', 'Fonctionne même hors-ligne au comptoir'],
      ar: ['لا تكرار في الإدخال بين البيع والمخزون', 'يعمل حتى عند انقطاع الإنترنت'],
      en: ['Zero double entry between sales and stock', 'Keeps working offline at the counter'],
    },
  },
  {
    id: 'autonomy',
    number: '04',
    tab: { fr: 'Autonomie', ar: 'الاستقلالية', en: 'Handover' },
    title: {
      fr: 'Un système qui tient quand vous recrutez ou grandissez.',
      ar: 'نظام يبقى ثابتاً مع كل توظيف أو فرع جديد.',
      en: 'A system that holds as you hire and expand.',
    },
    desc: {
      fr: 'Nous formons chaque personne à son poste et vous remettons le manuel complet. Comme les règles vivent dans l’outil en FR, AR (RTL) et EN, les nouveaux s’intègrent vite et vos sites partagent le même standard.',
      ar: 'ندرّب كل موظف في منصبه ونسلمك الدليل الكامل. لأن القواعد داخل الأداة بالعربية والفرنسية والإنجليزية، يندمج أي موظف جديد بسرعة وتعمل كل الفروع بنفس المعيار.',
      en: 'We train every person at their desk and hand over the complete manual. Because rules live inside the app in FR, AR (RTL), and EN, new hires onboard fast and every branch runs on one standard.',
    },
    before: [
      {
        fr: 'Reformer chaque nouvelle recrue à partir de zéro',
        ar: 'إعادة شرح كل تفصيل من الصفر مع كل موظف جديد',
        en: 'Retraining every new hire from scratch',
      },
      {
        fr: 'Une nouvelle agence multiplie les écarts et le désordre',
        ar: 'كل فرع جديد يضاعف الفروقات والفوضى',
        en: 'Opening a new branch multiplies gaps and chaos',
      },
    ],
    after: [
      {
        fr: 'Manuel remis + règles actives directement dans les écrans',
        ar: 'دليل مكتوب + قواعد مدمجة مباشرة في الشاشات',
        en: 'Written manual paired with live in-app workflows',
      },
      {
        fr: 'Même cadre partagé sur toutes vos agences et dépôts',
        ar: 'نفس المعيار الموحّد عبر جميع الفروع والمخازن',
        en: 'One shared standard across every branch and depot',
      },
    ],
    points: {
      fr: ['100 % propriété de vos données et procédures', 'Zéro dépendance imposée après Phase 4'],
      ar: ['ملكية كاملة 100% لبياناتك وإجراءاتك', 'لا تبعية مفروضة بعد المرحلة الرابعة'],
      en: ['100% ownership of your data and manual', 'Zero lock-in after Phase 4 handover'],
    },
  },
];

export const CONTROL_PILLARS: Array<{
  title: LocalizedText;
  desc: LocalizedText;
}> = [
  {
    title: {
      fr: '144 rôles prêts selon la taille de votre entreprise',
      ar: '144 دوراً جاهزاً حسب حجم شركتك',
      en: '144 ready roles scaled to your team size',
    },
    desc: {
      fr: 'Solo, petite, moyenne ou grande structure : chacun voit uniquement ce qu’il doit voir. Changement rapide par code PIN sur les postes partagés et double vérification propriétaire.',
      ar: 'من العمل الفردي إلى الشركات الكبرى: كل موظف يرى صلاحياته فقط. تبديل سريع برمز PIN وحماية مضاعفة للمالك.',
      en: 'From solo to large enterprises, everyone sees only what they need — with fast PIN switching and owner 2FA.',
    },
  },
  {
    title: {
      fr: 'Zéro panique : historique complet & annulation',
      ar: 'صفر قلق: سجل كامل وإمكانية التراجع',
      en: 'Zero panic: full history & safe undo',
    },
    desc: {
      fr: 'Chaque modification reste tracée. Une erreur de saisie ? Revenez en arrière proprement sans casser vos chiffres ni votre clôture.',
      ar: 'كل عملية مسجّلة وموثقة. خطأ في الإدخال؟ يمكنك التراجع بسهولة دون الإضرار بالأرقام.',
      en: 'Every change is logged cleanly. Mistakes can be rolled back safely without corrupting your books.',
    },
  },
  {
    title: {
      fr: 'Même quand Internet coupe, l’activité continue',
      ar: 'حتى عند انقطاع الإنترنت، العمل لا يتوقف',
      en: 'Built to keep moving offline',
    },
    desc: {
      fr: 'Application installable sur ordinateur, tablette et téléphone. Vos opérations restent enregistrées et se synchronisent automatiquement dès le retour du réseau.',
      ar: 'تطبيق قابل للتثبيت على الحاسوب واللوحة والهاتف، يستمر في العمل ويزامن بياناتك تلقائياً فور عودة الاتصال.',
      en: 'Installable app that queues actions safely offline and syncs automatically when connectivity returns.',
    },
  },
  {
    title: {
      fr: 'Confort visuel & prise en main immédiate',
      ar: 'راحة بصرية وتدريب مدمج فوري',
      en: 'Comfortable & instantly learnable',
    },
    desc: {
      fr: '18 palettes de couleurs, modes Clair / Sombre / Auto, recherche globale instantanée, raccourcis clavier et guides interactifs pas à pas par métier.',
      ar: '18 لوحة ألوان، وضع نهاري/ليلي، بحث فوري شامل وأدلة تفاعلية خطوة بخطوة لكل نشاط.',
      en: '18 color palettes, Light/Dark/Auto modes, global instant search, shortcuts, and built-in guided tours.',
    },
  },
];

export const PLATFORM_COMPANION_COPY = {
  eyebrow: {
    fr: 'Déploiement',
    ar: 'الانطلاق',
    en: 'Rollout',
  },
  title: {
    fr: 'Testez seul. Ou déployons ensemble.',
    ar: 'جرّبه وحدك. أو نركّبه معاً.',
    en: 'Try it solo. Or roll out together.',
  },
  highlight: {
    fr: 'déployons ensemble.',
    ar: 'نركّبه معاً.',
    en: 'roll out together.',
  },
  steps: [
    {
      num: '01',
      title: { fr: 'Essayez librement', ar: 'جرّب مجاناً', en: 'Try it free' },
      desc: {
        fr: 'Ouvrez votre secteur en quelques minutes et parcourez les écrans.',
        ar: 'افتح قطاعك في دقائق وجرّب شاشات العمل اليومية.',
        en: 'Open your sector in minutes and test the daily screens.',
      },
    },
    {
      num: '02',
      title: { fr: 'Alignons le terrain', ar: 'نضبط الميدان', en: 'Align the floor' },
      desc: {
        fr: 'Optionnel : 8 à 10 jours sur site pour corriger les fuites avant déploiement.',
        ar: 'اختيارياً: 8–10 أيام ميدانية لضبط الأولويات قبل التشغيل.',
        en: 'Optional: 8–10 days on site to fix leaks before rollout.',
      },
    },
    {
      num: '03',
      title: { fr: 'Formons chaque poste', ar: 'ندرّب كل منصب', en: 'Train every seat' },
      desc: {
        fr: 'Rôles, données et coaching sur poste jusqu’à l’autonomie complète.',
        ar: 'إعداد الأدوار وتدريب الفريق على ملفاته الفعلية حتى الاستقلالية.',
        en: 'Roles, live data, and desk coaching until fully independent.',
      },
    },
  ],
};

export const PLATFORM_CLOSING_COPY = {
  eyebrow: {
    fr: 'Passer à l’action',
    ar: 'ابدأ الآن',
    en: 'Get started',
  },
  title: {
    fr: 'Reprenez une gestion claire aujourd’hui.',
    ar: 'تسيير أوضح ابتداءً من اليوم.',
    en: 'Run with clarity starting today.',
  },
  highlight: {
    fr: 'claire aujourd’hui.',
    ar: 'من اليوم.',
    en: 'starting today.',
  },
  subtitle: {
    fr: 'Ouvrez l’application pour votre secteur ou écrivez-nous sur WhatsApp pour cadrer votre besoin.',
    ar: 'افتح التطبيق لنشاطك أو راسلنا عبر واتساب لتحديد الإعداد الأنسب.',
    en: 'Open the app for your trade or message us on WhatsApp to scope your setup.',
  },
};
