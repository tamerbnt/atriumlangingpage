import { VerbEntry } from './verbsTypes';

export const VERBS_DATA_A: VerbEntry[] = [
  // ── CUSTOMERS (4 Batch A + 3 Batch B = 7 verbs, 32 questions) ──────────────
  {
    id: 'attract',
    familyId: 'customers',
    batch: 'A',
    index: '01',
    verb: { en: 'Attract', fr: 'Attirer', ar: 'جذب الزبائن' },
    solution: {
      en: 'A clear offer and a plan that brings the right customers',
      fr: 'Une offre claire et un plan qui amène les bons clients',
      ar: 'عرض واضح وخطة تجلب الزبائن المناسبين فعلاً',
    },
    questions: [
      {
        en: 'Your posts get likes. Where are the customers?',
        fr: 'Vos publications font des likes. Où sont les clients ?',
        ar: 'منشوراتك تحصد الإعجابات. أين هم الزبائن؟',
      },
      {
        en: 'Can a stranger tell in ten seconds why to choose you?',
        fr: 'Un inconnu comprend-il en dix secondes pourquoi vous choisir ?',
        ar: 'هل يفهم غريب في عشر ثوانٍ لماذا يختارك أنت؟',
      },
      {
        en: 'How do people find you when you stop advertising?',
        fr: 'Comment vous trouve-t-on quand vous coupez la publicité ?',
        ar: 'كيف يجدك الناس عندما توقف الإعلانات؟',
      },
      {
        en: 'Which channel brought your last ten customers?',
        fr: 'Quel canal a amené vos dix derniers clients ?',
        ar: 'أي قناة جلبت لك آخر عشرة زبائن؟',
      },
      {
        en: 'Do you know what one new customer costs you?',
        fr: 'Savez-vous combien vous coûte un nouveau client ?',
        ar: 'هل تعرف كم يكلفك اكتساب زبون واحد جديد؟',
      },
    ],
    ownerGets: {
      en: 'One clear offer and a count of customers per channel',
      fr: 'Une offre claire et un décompte de clients par canal',
      ar: 'عرض واضح وعدد الزبائن القادمين من كل قناة',
    },
    suggestedPackage: 'social-starter',
  },
  {
    id: 'price',
    familyId: 'customers',
    batch: 'A',
    index: '02',
    verb: { en: 'Price', fr: 'Tarifer', ar: 'التسعير' },
    solution: {
      en: 'Prices that cover the real cost and the real value',
      fr: 'Des prix qui couvrent le coût réel et la vraie valeur',
      ar: 'أسعار تغطي التكلفة الحقيقية والقيمة الفعلية',
    },
    questions: [
      {
        en: 'Does your price cover what the work really costs?',
        fr: 'Votre prix couvre-t-il ce que le travail coûte vraiment ?',
        ar: 'هل يغطي سعرك التكلفة الحقيقية للعمل؟',
      },
      {
        en: 'How often do you discount just to close a sale?',
        fr: 'Combien de fois bradez-vous juste pour conclure une vente ?',
        ar: 'كم مرة تقدّم تخفيضاً فقط لإغلاق البيع؟',
      },
      {
        en: 'How many jobs lost money because the quote was too low?',
        fr: 'Combien de chantiers ont perdu de l’argent faute de devis juste ?',
        ar: 'كم صفقة خسرت مالاً لأن العرض كان أقل من اللازم؟',
      },
      {
        en: 'Why are you worth more than the cheapest competitor?',
        fr: 'Pourquoi valez-vous plus que le concurrent le moins cher ?',
        ar: 'لماذا تستحق أكثر من أرخص منافس في السوق؟',
      },
      {
        en: 'When did you last raise your prices?',
        fr: 'Quand avez-vous augmenté vos tarifs pour la dernière fois ?',
        ar: 'متى رفعت أسعارك آخر مرة؟',
      },
    ],
    ownerGets: {
      en: 'A cost-per-job check, a price list, a discount rule',
      fr: 'Un calcul de coût réel, une grille tarifaire, une règle de remise',
      ar: 'حساب تكلفة كل عمل، قائمة أسعار، وقاعدة للخصومات',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'win',
    familyId: 'customers',
    batch: 'A',
    index: '03',
    verb: { en: 'Win', fr: 'Convaincre', ar: 'الإقناع والبيع' },
    solution: {
      en: 'A simple path from enquiry to sale',
      fr: 'Un parcours simple du premier message à la vente',
      ar: 'مسار واضح وبسيط من أول استفسار إلى البيع',
    },
    questions: [
      {
        en: 'How fast do you answer a new enquiry?',
        fr: 'En combien de temps répondez-vous à une nouvelle demande ?',
        ar: 'كم تستغرق للرد على استفسار جديد؟',
      },
      {
        en: 'How many enquiries become sales, and why not the rest?',
        fr: 'Combien de demandes deviennent des ventes, et pourquoi pas les autres ?',
        ar: 'كم استفساراً يتحول إلى بيع، ولماذا يضيع الباقي؟',
      },
      {
        en: 'Who follows up a quote that gets no reply?',
        fr: 'Qui relance un devis resté sans réponse ?',
        ar: 'من يتابع عرض سعر لم يأتِ عليه رد؟',
      },
      {
        en: 'Can a customer buy or book without calling you?',
        fr: 'Un client peut-il acheter ou réserver sans vous appeler ?',
        ar: 'هل يستطيع الزبون الشراء أو الحجز دون الاتصال بك شخصياً؟',
      },
      {
        en: "What do you say when someone says it's too expensive?",
        fr: 'Que répondez-vous quand on vous dit que c’est trop cher ?',
        ar: 'ماذا تقول عندما يخبرك الزبون أن السعر غالٍ؟',
      },
    ],
    ownerGets: {
      en: 'A reply rule, a follow-up routine, a short sales script',
      fr: 'Une règle de réponse, une routine de relance, un script court',
      ar: 'قاعدة للرد، روتين للمتابعة، ونص بيع مختصر',
    },
    suggestedPackage: 'social-starter',
  },
  {
    id: 'keep',
    familyId: 'customers',
    batch: 'A',
    index: '04',
    verb: { en: 'Keep', fr: 'Fidéliser', ar: 'الحفاظ على الزبائن' },
    solution: {
      en: 'Customers who return and recommend',
      fr: 'Des clients qui reviennent et vous recommandent',
      ar: 'زبائن يعودون إليك ويوصون بك غيرهم',
    },
    questions: [
      {
        en: 'How many customers left last month, and why?',
        fr: 'Combien de clients sont partis le mois dernier, et pourquoi ?',
        ar: 'كم زبوناً غادر الشهر الماضي، ولماذا؟',
      },
      {
        en: 'Who answers a complaint, and how fast?',
        fr: 'Qui répond à une réclamation, et en combien de temps ?',
        ar: 'من يعالج الشكاوى، وبأي سرعة؟',
      },
      {
        en: 'What do your reviews say?',
        fr: 'Que disent vos avis clients ?',
        ar: 'ماذا تقول تقييمات زبائنك عنك؟',
      },
      {
        en: 'How do you thank a loyal customer?',
        fr: 'Comment remerciez-vous un client fidèle ?',
        ar: 'كيف تكافئ أو تشكر زبوناً وفياً؟',
      },
      {
        en: 'Do you know your 20 best customers by name?',
        fr: 'Connaissez-vous vos 20 meilleurs clients par leur nom ?',
        ar: 'هل تعرف أفضل 20 زبوناً لديك بالاسم؟',
      },
    ],
    ownerGets: {
      en: 'A customer list, a win-back routine, a complaint routine',
      fr: 'Un fichier client, une routine de retour, une gestion des plaintes',
      ar: 'قائمة زبائن، روتين استرجاع، وإجراء لمعالجة الشكاوى',
    },
    suggestedPackage: 'retainer',
  },
  {
    id: 'stand-out',
    familyId: 'customers',
    batch: 'B',
    index: '05',
    verb: { en: 'Stand out', fr: 'Se démarquer', ar: 'التميّز' },
    solution: {
      en: 'Be chosen for more than price',
      fr: 'Être choisi pour autre chose que le prix',
      ar: 'أن يختارك الزبون لغير السعر',
    },
    questions: [
      {
        en: "What do customers get from you that they can't get next door?",
        fr: 'Qu’obtiennent vos clients chez vous qu’ils ne trouvent pas à côté ?',
        ar: 'ما الذي يحصل عليه الزبون عندك ولا يجده عند غيرك؟',
      },
      {
        en: 'What happens when a competitor copies your offer?',
        fr: 'Que se passe-t-il quand un concurrent copie votre offre ?',
        ar: 'ماذا يحدث عندما يقلد منافس عرضك؟',
      },
      {
        en: 'Do you win on price alone?',
        fr: 'Gagnez-vous uniquement grâce au prix ?',
        ar: 'هل تفوز بالصفقة فقط لأنك الأرخص؟',
      },
      {
        en: 'What would make customers pay more?',
        fr: 'Qu’est-ce qui ferait payer vos clients plus cher ?',
        ar: 'ما الذي يجعل الزبائن مستعدين لدفع أكثر؟',
      },
    ],
    ownerGets: {
      en: 'A positioning line, proof points, a stop-competing-on list',
      fr: 'Un positionnement net, des preuves, ce sur quoi arrêter de lutter',
      ar: 'عبارة تموضع واضحة، نقاط إثبات، وقائمة ما تتوقف عن التنافس فيه',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'renew',
    familyId: 'customers',
    batch: 'B',
    index: '06',
    verb: { en: 'Renew', fr: 'Renouveler', ar: 'التجديد' },
    solution: {
      en: 'An offer that stays fresh',
      fr: 'Une offre qui reste actuelle et désirée',
      ar: 'عرض يبقى حياً ومطلوباً مع الوقت',
    },
    questions: [
      {
        en: 'When did you last launch something new?',
        fr: 'Quand avez-vous lancé quelque chose de nouveau pour la dernière fois ?',
        ar: 'متى أطلقت شيئاً جديداً آخر مرة؟',
      },
      {
        en: 'What have customers stopped asking for?',
        fr: 'Qu’est-ce que les clients ont arrêté de demander ?',
        ar: 'ما الذي توقف الزبائن عن طلبه؟',
      },
      {
        en: "What does a competitor do now that you don't?",
        fr: 'Que fait déjà un concurrent que vous ne faites pas encore ?',
        ar: 'ما الذي يفعله منافسك الآن ولا تفعله أنت؟',
      },
      {
        en: 'How do you test an idea before spending on it?',
        fr: 'Comment testez-vous une idée avant d’y dépenser de l’argent ?',
        ar: 'كيف تختبر فكرة جديدة قبل أن تنفق عليها؟',
      },
    ],
    ownerGets: {
      en: 'An idea-testing routine and a refresh calendar',
      fr: 'Une méthode de test simple et un calendrier de renouvellement',
      ar: 'روتين لاختبار الأفكار وجدول دوري للتجديد',
    },
    suggestedPackage: 'retainer',
  },
  {
    id: 'ship',
    familyId: 'customers',
    batch: 'B',
    index: '07',
    verb: { en: 'Ship', fr: 'Expédier', ar: 'الشحن والتوصيل' },
    solution: {
      en: 'Online orders that arrive and stay sold',
      fr: 'Des commandes en ligne livrées et encaissées',
      ar: 'طلبات إلكترونية تصل وتُحصّل فعلاً',
    },
    sectorNote: {
      en: 'E-commerce & COD',
      fr: 'E-commerce & COD',
      ar: 'التجارة الإلكترونية والدفع عند الاستلام',
    },
    questions: [
      {
        en: 'How many cash-on-delivery orders were refused or returned?',
        fr: 'Combien de commandes en paiement à la livraison ont été refusées ?',
        ar: 'كم طلباً بالدفع عند الاستلام تم رفضه أو إرجاعه؟',
      },
      {
        en: 'How long from order to delivery?',
        fr: 'Combien de temps entre la commande et la livraison ?',
        ar: 'كم يستغرق الوقت من الطلب حتى التسليم؟',
      },
      {
        en: 'How do you handle returns and complaints?',
        fr: 'Comment gérez-vous les retours et les réclamations ?',
        ar: 'كيف تتعامل مع المرتجعات والشكاوى؟',
      },
      {
        en: 'Do you know what delivery costs per order?',
        fr: 'Connaissez-vous le coût réel de livraison par commande ?',
        ar: 'هل تعرف تكلفة التوصيل الحقيقية لكل طلب؟',
      },
    ],
    ownerGets: {
      en: 'A delivery cost sheet, a return rule, order tracking',
      fr: 'Une fiche coût livraison, une règle de retour, un suivi de colis',
      ar: 'جدول تكلفة التوصيل، قاعدة المرتجعات، وتتبع الطلبات',
    },
    suggestedPackage: 'restructure',
  },

  // ── MONEY (4 Batch A + 3 Batch B = 7 verbs, 32 questions) ──────────────────
  {
    id: 'diagnose',
    familyId: 'money',
    batch: 'A',
    index: '01',
    verb: { en: 'Diagnose', fr: 'Diagnostiquer', ar: 'التشخيص المالي' },
    solution: {
      en: 'Know where every dinar goes',
      fr: 'Savoir exactement où part chaque dinar',
      ar: 'معرفة أين يذهب كل دينار بالضبط',
    },
    questions: [
      {
        en: 'Sales went up. Why is there still no money left?',
        fr: 'Les ventes ont monté. Pourquoi ne reste-t-il toujours rien en caisse ?',
        ar: 'المبيعات ارتفعت. لماذا لا يبقى مال في الصندوق؟',
      },
      {
        en: "Do you know last month's profit, to the dinar?",
        fr: 'Connaissez-vous le bénéfice du mois dernier au dinar près ?',
        ar: 'هل تعرف ربح الشهر الماضي بالدينار؟',
      },
      {
        en: "Do you mix your own money with the business's?",
        fr: 'Mélangez-vous votre argent personnel et celui de l’entreprise ?',
        ar: 'هل تخلط مالك الشخصي بمال الشركة؟',
      },
      {
        en: 'Which products or customers lose you money?',
        fr: 'Quels produits ou clients vous font perdre de l’argent ?',
        ar: 'أي منتجات أو زبائن يخسرونك مالاً؟',
      },
      {
        en: 'What are your fixed costs each month?',
        fr: 'Quel est le montant exact de vos charges fixes chaque mois ?',
        ar: 'ما هي تكاليفك الثابتة كل شهر بالضبط؟',
      },
    ],
    ownerGets: {
      en: 'A ranked list of leaks and a one-page profit sheet',
      fr: 'La liste classée des pertes et une fiche de marge sur une page',
      ar: 'قائمة مرتبة لنقاط التسرب وصفحة واحدة واضحة للربح',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'collect',
    familyId: 'money',
    batch: 'A',
    index: '02',
    verb: { en: 'Collect', fr: 'Encaisser', ar: 'التحصيل' },
    solution: {
      en: 'Get paid on time, every time',
      fr: 'Être payé à temps, systématiquement',
      ar: 'تحصيل مستحقاتك في وقتها دائماً',
    },
    questions: [
      {
        en: 'Who owes you money, and since when?',
        fr: 'Qui vous doit de l’argent, et depuis combien de temps ?',
        ar: 'من يدين لك بالمال، ومنذ متى؟',
      },
      {
        en: 'Customers pay in 60 days while suppliers want 15. Who covers the gap?',
        fr: 'Les clients paient à 60 jours, les fournisseurs à 15. Qui couvre l’écart ?',
        ar: 'الزبائن يدفعون خلال 60 يوماً والموردون يطلبون 15. من يغطي الفجوة؟',
      },
      {
        en: 'Do you invoice on the day of the sale?',
        fr: 'Facturez-vous le jour même de la vente ?',
        ar: 'هل تصدر الفاتورة في نفس يوم البيع؟',
      },
      {
        en: 'Do you take a deposit before you start?',
        fr: 'Encaissez-vous un acompte avant de commencer ?',
        ar: 'هل تأخذ دفعة أولية قبل بدء العمل؟',
      },
      {
        en: "What happens when someone doesn't pay?",
        fr: 'Que se passe-t-il concrètement quand quelqu’un ne paie pas ?',
        ar: 'ماذا يحدث عملياً عندما يتأخر أحد عن الدفع؟',
      },
    ],
    ownerGets: {
      en: 'An overdue list, a deposit rule, a collection routine',
      fr: 'Un suivi des retards, une règle d’acompte, une routine de recouvrement',
      ar: 'قائمة المتأخرات، قاعدة الدفعة الأولية، وروتين التحصيل',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'buy',
    familyId: 'money',
    batch: 'A',
    index: '03',
    verb: { en: 'Buy', fr: 'Acheter', ar: 'الشراء والمخزون' },
    solution: {
      en: "Stock and suppliers that don't strangle your cash",
      fr: 'Un stock et des fournisseurs qui n’étouffent pas votre trésorerie',
      ar: 'مخزون وموردون لا يخنقون سيولتك',
    },
    questions: [
      {
        en: 'How much cash is sitting on a shelf?',
        fr: 'Combien de cash dort actuellement sur vos étagères ?',
        ar: 'كم من السيولة متجمّد حالياً فوق الرفوف؟',
      },
      {
        en: 'What happens if your main supplier fails or raises prices?',
        fr: 'Que faites-vous si votre fournisseur principal bloque ou augmente ses prix ?',
        ar: 'ماذا تفعل إذا توقف موردك الرئيسي أو رفع أسعاره؟',
      },
      {
        en: 'Do you order from numbers or from feeling?',
        fr: 'Commandez-vous selon les chiffres ou à l’instinct ?',
        ar: 'هل تطلب المخزون بالأرقام أم بالحدس؟',
      },
      {
        en: 'Do you compare supplier prices?',
        fr: 'Comparez-vous réellement les prix fournisseurs ?',
        ar: 'هل تقارن أسعار الموردين بانتظام؟',
      },
      {
        en: 'How much stock expires or goes unsold?',
        fr: 'Quelle part de votre stock périme ou reste invendue ?',
        ar: 'كم من مخزونك ينتهي أو يبقى دون بيع؟',
      },
    ],
    ownerGets: {
      en: 'A stock review, a second-supplier list, a reorder rule',
      fr: 'Un état du stock, une liste de secours, une règle de réapprovisionnement',
      ar: 'مراجعة للمخزون، قائمة موردين بديلين، وقاعدة لإعادة الطلب',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'budget',
    familyId: 'money',
    batch: 'A',
    index: '04',
    verb: { en: 'Budget', fr: 'Budgétiser', ar: 'التخطيط المالي' },
    solution: {
      en: "A plan for your money before it's spent",
      fr: 'Un plan clair pour votre argent avant de le dépenser',
      ar: 'خطة واضحة لمالك قبل أن يُصرف',
    },
    questions: [
      {
        en: "Do you know next month's cash today?",
        fr: 'Connaissez-vous dès aujourd’hui votre trésorerie du mois prochain ?',
        ar: 'هل تعرف وضع سيولتك للشهر القادم منذ اليوم؟',
      },
      {
        en: 'How many months could you survive on your cash?',
        fr: 'Combien de mois tenez-vous avec votre réserve actuelle ?',
        ar: 'كم شهراً تصمد الشركة باحتياطيها الحالي؟',
      },
      {
        en: 'What do you pay yourself, and is it planned?',
        fr: 'Quel salaire vous versez-vous, et est-il planifié ?',
        ar: 'كم تتقاضى لنفسك شهرياً، وهل هو مخطط مسبقاً؟',
      },
      {
        en: 'What is your monthly break-even point?',
        fr: 'Quel est votre seuil de rentabilité mensuel ?',
        ar: 'ما هي نقطة التعادل الشهرية لشركتك؟',
      },
      {
        en: 'Do you have a buffer for a bad month?',
        fr: 'Avez-vous un coussin pour encaisser un mois creux ?',
        ar: 'هل لديك احتياطي لتغطية شهر ضعيف؟',
      },
    ],
    ownerGets: {
      en: 'A 12-week cash forecast, a break-even number, an owner-pay rule',
      fr: 'Une prévision à 12 semaines, votre point mort, une règle de rémunération',
      ar: 'توقع سيولة لـ 12 أسبوعاً، نقطة التعادل، وقاعدة لراتب المدير',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'guard',
    familyId: 'money',
    batch: 'B',
    index: '05',
    verb: { en: 'Guard', fr: 'Sécuriser', ar: 'حماية الصندوق' },
    solution: {
      en: 'Stop cash and stock from leaking unseen',
      fr: 'Empêcher le cash et le stock de fuir sans bruit',
      ar: 'إيقاف تسرب المال والمخزون دون علمك',
    },
    questions: [
      {
        en: 'Who counts the cash, and who checks the count?',
        fr: 'Qui compte la caisse, et qui vérifie le comptage ?',
        ar: 'من يعدّ الصندوق، ومن يراجع العدّ بعده؟',
      },
      {
        en: 'Does one person handle orders, cash, and the books?',
        fr: 'La même personne gère-t-elle commandes, caisse et registres ?',
        ar: 'هل يتولى شخص واحد الطلبات والصندوق والسجلات معاً؟',
      },
      {
        en: "Do you know this month's stock loss, in dinars?",
        fr: 'Connaissez-vous la perte de stock du mois en dinars ?',
        ar: 'هل تعرف قيمة خسائر المخزون هذا الشهر بالدينار؟',
      },
      {
        en: 'Who can cancel, refund, or discount a sale without approval?',
        fr: 'Qui peut annuler, rembourser ou remiser sans validation ?',
        ar: 'من يستطيع الإلغاء أو الاسترجاع أو الخصم دون موافقتك؟',
      },
    ],
    ownerGets: {
      en: 'A blind-count routine, split duties, a stock-count calendar',
      fr: 'Un comptage à l’aveugle, tâches séparées, calendrier d’inventaire',
      ar: 'روتين جرد محايد، فصل للمهام، وجدول لعدّ المخزون',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'negotiate',
    familyId: 'money',
    batch: 'B',
    index: '06',
    verb: { en: 'Negotiate', fr: 'Négocier', ar: 'التفاوض' },
    solution: {
      en: 'Better terms with suppliers, landlords and clients',
      fr: 'De meilleures conditions avec fournisseurs, bailleurs et clients',
      ar: 'شروط أفضل مع الموردين والمؤجرين والزبائن',
    },
    questions: [
      {
        en: "When did you last renegotiate a supplier's price or terms?",
        fr: 'Quand avez-vous renégocié pour la dernière fois un tarif fournisseur ?',
        ar: 'متى تفاوضت آخر مرة على سعر أو شروط مورد؟',
      },
      {
        en: 'Do you accept the first offer from a landlord or client?',
        fr: 'Acceptez-vous la première offre d’un bailleur ou d’un client ?',
        ar: 'هل تقبل العرض الأول من المؤجر أو الزبون؟',
      },
      {
        en: 'Do you know your alternatives before you negotiate?',
        fr: 'Connaissez-vous vos alternatives avant d’entrer en négociation ?',
        ar: 'هل تعرف بدائلك قبل الجلوس للتفاوض؟',
      },
      {
        en: 'Do you set payment terms or just accept them?',
        fr: 'Fixez-vous vos conditions de paiement ou les subissez-vous ?',
        ar: 'هل تحدد شروط الدفع أم تقبل ما يُفرض عليك؟',
      },
    ],
    ownerGets: {
      en: 'A negotiation brief, an alternatives list, a terms checklist',
      fr: 'Un dossier de négociation, une liste de secours, une grille de clauses',
      ar: 'ملف تفاوض، قائمة بدائل، وقائمة مراجعة للشروط',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'fund',
    familyId: 'money',
    batch: 'B',
    index: '07',
    verb: { en: 'Fund', fr: 'Financer', ar: 'التمويل' },
    solution: {
      en: 'Pay for growth from the right source',
      fr: 'Financer la croissance par la bonne source',
      ar: 'تمويل النمو من المصدر الأنسب',
    },
    questions: [
      {
        en: 'How do you pay for growth: savings, supplier credit, or a loan?',
        fr: 'Comment financez-vous la croissance : fonds propres, crédit fournisseur ou prêt ?',
        ar: 'كيف تمول النمو: من مدخراتك، دين الموردين، أم قرض؟',
      },
      {
        en: 'How much funding does the business really need?',
        fr: 'De quel montant réel l’entreprise a-t-elle besoin ?',
        ar: 'كم تحتاج الشركة فعلاً من تمويل؟',
      },
      {
        en: 'Have you looked at the public support schemes that might fit you?',
        fr: 'Avez-vous vérifié les dispositifs publics adaptés à votre activité ?',
        ar: 'هل اطّلعت على برامج الدعم العمومية المناسبة لنشاطك؟',
      },
      {
        en: 'Do you borrow for things that pay back, or to cover gaps?',
        fr: 'Empruntez-vous pour ce qui rapporte, ou pour combler des trous ?',
        ar: 'هل تستدين لما يعود بالربح أم فقط لسدّ العجز؟',
      },
    ],
    ownerGets: {
      en: 'A funding-need estimate, an options list, a pay-back check',
      fr: 'Une estimation du besoin, les options claires, un calcul de retour',
      ar: 'تقدير دقيق للاحتياج، قائمة الخيارات، وحساب مدة الاسترداد',
    },
    suggestedPackage: 'diagnostic',
  },
];
