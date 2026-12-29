import type { QuestionLocalePack } from './quizTranslationsUniversal';

// First 8 categories (48 questions) — FR & AR marked 'needs_review' until reviewed.
export const CATEGORY_TRANSLATIONS_A: Record<string, QuestionLocalePack> = {
  'membership_session.C1': {
    prompt: { fr: 'Quelle part des membres renouvellent à la fin de leur abonnement ?', ar: 'كم من المشتركين يجددون اشتراكهم عند انتهائه؟' },
    options: [
      { fr: 'Moins de 40 %', ar: 'أقل من 40%' },
      { fr: '40 à 60 %', ar: 'بين 40% و 60%' },
      { fr: '60 à 80 %', ar: 'بين 60% و 80%' },
      { fr: 'Plus de 80 %, suivi chaque mois', ar: 'أكثر من 80% مع متابعة شهرية' },
    ],
    leak: { fr: 'Abonnements non renouvelés', ar: 'مشتركون لا يجددون' },
    fix: { fr: 'Contacter les membres 7 jours avant fin avec une offre', ar: 'الاتصال بالمشترك قبل الانتهاء بـ 7 أيام مع عرض تجديد' },
  },
  'membership_session.C2': {
    prompt: { fr: 'Quand un membre arrête de venir, que faites-vous ?', ar: 'عندما يتوقف مشترك عن الحضور، ماذا تفعل؟' },
    options: [
      { fr: 'Rien ; on le remarque des mois plus tard', ar: 'لا شيء، ننتبه بعد أشهر فقط' },
      { fr: 'L’accueil le mentionne parfois', ar: 'الاستقبال يذكر ذلك أحياناً' },
      { fr: 'On regarde les présences parfois et on écrit un message', ar: 'نراجع الحضور أحياناً ونرسل رسالة' },
      { fr: 'Alerte automatique après 10 jours d’absence plus appel perso', ar: 'تنبيه تلقائي بعد 10 أيام غياب مع تواصل شخصي' },
    ],
    leak: { fr: 'Départs silencieux', ar: 'انقطاع صامت للمشتركين' },
    fix: { fr: 'Mettre une alerte d’absence à 10 jours', ar: 'تفعيل تنبيه الغياب بعد 10 أيام' },
  },
  'membership_session.C3': {
    prompt: { fr: 'Comment encaissez-vous les paiements d’abonnement ?', ar: 'كيف تحصّل مستحقات الاشتراكات؟' },
    options: [
      { fr: 'Ils paient quand ils y pensent ; on relance au téléphone', ar: 'يدفعون حين يتذكرون ونطاردهم بالهاتف' },
      { fr: 'Espèces à l’accueil notées sur papier', ar: 'نقداً في الاستقبال على ورقة' },
      { fr: 'Noté dans un tableau ; rappels envoyés à la main', ar: 'مسجل في جدول مع تذكير يدوي' },
      { fr: 'Un système avec rappels automatiques d’échéance', ar: 'نظام واحد يرسل تذكيراً تلقائياً عند الاستحقاق' },
    ],
    leak: { fr: 'Cotisations en retard ou impayées', ar: 'اشتراكات متأخرة أو غير مدفوعة' },
    fix: { fr: 'Noter chaque abonnement avec date d’échéance et rappel', ar: 'تسجيل كل اشتراك بتاريخ انتهاء وتنبيه للدفع' },
  },
  'membership_session.C4': {
    prompt: { fr: 'Comment contrôlez-vous qui entre dans la salle ou le club ?', ar: 'كيف تتحكم في دخول الأعضاء إلى القاعة أو النادي؟' },
    options: [
      { fr: 'L’accueil reconnaît les visages', ar: 'الاستقبال يتعرف على الوجوه فقط' },
      { fr: 'Liste papier ou carte vérifiée parfois', ar: 'قائمة ورقية أو بطاقة تُفحص أحياناً' },
      { fr: 'Cartes vérifiées mais pas reliées au paiement', ar: 'بطاقات تُفحص لكنها غير مرتبطة بالدفع' },
      { fr: 'Entrée autorisée seulement avec abonnement actif (carte ou badge)', ar: 'الدخول فقط باشتراك ساري المفعول (بطاقة أو شارة)' },
    ],
    leak: { fr: 'Entrées sans abonnement valide', ar: 'دخول دون اشتراك ساري المفعول' },
    fix: { fr: 'Relier l’entrée à la validité du paiement', ar: 'ربط الدخول مباشرة بحالة الدفع' },
  },
  'membership_session.C5': {
    prompt: { fr: 'Quel est le taux de remplissage de vos séances ou heures de pointe ?', ar: 'ما مدى امتلاء الحصص أو ساعات الذروة لديك؟' },
    options: [
      { fr: 'On ne compte pas', ar: 'لا نحسب ذلك' },
      { fr: 'Au jugé', ar: 'بالتقدير فقط' },
      { fr: 'On compte par semaine sans agir', ar: 'نعدّ الحضور أسبوعياً دون تعديل' },
      { fr: 'Taux suivi par créneau pour ajuster horaires ou tarifs', ar: 'نحسب نسبة الامتلاء لكل حصة ونعدّل الجدول أو السعر' },
    ],
    leak: { fr: 'Créneaux vides et heures saturées', ar: 'حصص فارغة وساعات مكتظة' },
    fix: { fr: 'Compter les présences par créneau pendant 4 semaines', ar: 'حساب الحضور في كل فترة زمنية لمدة 4 أسابيع' },
  },
  'membership_session.C6': {
    prompt: { fr: 'Comment transformez-vous les séances d’essai en abonnés ?', ar: 'كيف تحوّل زوار الحصص التجريبية إلى مشتركين؟' },
    options: [
      { fr: 'Ils laissent un nom ; on rappelle rarement', ar: 'يتركون أسماءهم ونادراً ما نتصل بهم' },
      { fr: 'On rappelle parfois', ar: 'نتصل بهم أحياناً' },
      { fr: 'On relance dans la semaine', ar: 'نتابع معهم خلال الأسبوع' },
      { fr: 'Appel le jour même, offre dédiée, conversion comptée', ar: 'اتصال في نفس اليوم مع عرض واضح وحساب نسبة التحويل' },
    ],
    leak: { fr: 'Essais non transformés', ar: 'ضياع زوار التجربة دون اشتراك' },
    fix: { fr: 'Appeler chaque visiteur d’essai sous 24 heures', ar: 'الاتصال بكل زائر تجريبي خلال 24 ساعة' },
  },

  'appointment_service.C1': {
    prompt: { fr: 'Combien de rendez-vous réservés ne viennent pas ?', ar: 'كم من المواعيد المحجوزة لا يحضر أصحابها؟' },
    options: [
      { fr: 'Plus d’1 sur 5', ar: 'أكثر من 1 من كل 5' },
      { fr: 'Environ 1 sur 10', ar: 'حوالي 1 من كل 10' },
      { fr: 'Environ 1 sur 20', ar: 'حوالي 1 من كل 20' },
      { fr: 'Moins d’1 sur 20, avec rappels envoyés', ar: 'أقل من 1 من كل 20 مع إرسال تذكيرات' },
    ],
    leak: { fr: 'Rendez-vous non honorés', ar: 'غيابات عن المواعيد المحجوزة' },
    fix: { fr: 'Envoyer un rappel 24 h avant chaque rendez-vous', ar: 'إرسال تذكير قبل كل موعد بـ 24 ساعة' },
  },
  'appointment_service.C2': {
    prompt: { fr: 'Comment gérez-vous le planning de la journée ?', ar: 'كيف تدير جدول المواعيد اليومي؟' },
    options: [
      { fr: 'Cahier ou mémoire ; doubles réservations fréquentes', ar: 'دفتر أو ذاكرة، وتحدث حجوزات مكررة' },
      { fr: 'Agenda sur téléphone tenu par qui décroche', ar: 'تقويم هاتف يملؤه من يرد على المكالمات' },
      { fr: 'Un agenda partagé ; trous non remplis', ar: 'تقويم مشترك لكن الفراغات لا تُستغل' },
      { fr: 'Système par poste ou fauteuil avec liste d’attente', ar: 'نظام لكل مختص أو كرسي مع قائمة انتظار لملء الفراغ' },
    ],
    leak: { fr: 'Doublons et heures creuses perdues', ar: 'تداخل المواعيد وساعات فارغة' },
    fix: { fr: 'Centraliser tous les rendez-vous dans un seul agenda', ar: 'جمع كل الحجوزات في تقويم واحد مشترك' },
  },
  'appointment_service.C3': {
    prompt: { fr: 'Savez-vous quelle prestation rapporte le plus de bénéfice par heure ?', ar: 'هل تعرف أي خدمة تحقق أكبر ربح في الساعة؟' },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'Je pense savoir', ar: 'أظن أنني أعرف' },
      { fr: 'Je connais la recette par prestation', ar: 'أعرف المداخيل لكل خدمة فقط' },
      { fr: 'Je connais le bénéfice horaire par soin et par employé', ar: 'أعرف الربح في الساعة لكل خدمة ولكل عامل' },
    ],
    leak: { fr: 'Rentabilité par soin inconnue', ar: 'الربح الحقيقي لكل خدمة غير معروف' },
    fix: { fr: 'Calculer le bénéfice horaire de vos 5 soins principaux', ar: 'حساب الربح في الساعة لأهم 5 خدمات لديك' },
  },
  'appointment_service.C4': {
    prompt: { fr: 'Que se passe-t-il une fois que le client a fini sa séance ?', ar: 'ماذا يحدث بعد انتهاء جلسة الزبون ومغادرته؟' },
    options: [
      { fr: 'Rien', ar: 'لا شيء' },
      { fr: 'On espère qu’il revienne', ar: 'ننتظر عودته بالصدفة' },
      { fr: 'On propose parfois de reprendre rendez-vous', ar: 'نعرض عليه الحجز مجدداً أحياناً' },
      { fr: 'Prochain rendez-vous proposé en caisse avec rappel au bon délai', ar: 'عرض الموعد القادم عند الدفع مع تذكير في الموعد المناسب' },
    ],
    leak: { fr: 'Clients qui ne reprennent pas rendez-vous', ar: 'زبائن لا يعيدون الحجز' },
    fix: { fr: 'Proposer le prochain rendez-vous avant le départ', ar: 'اقتراح الموعد القادم قبل مغادرة الزبون' },
  },
  'appointment_service.C5': {
    prompt: { fr: 'Comment vendez-vous vos forfaits ou cartes de séances ?', ar: 'كيف تبيع الباقات أو حزم الجلسات؟' },
    options: [
      { fr: 'On n’en propose pas', ar: 'لا نقدم باقات' },
      { fr: 'Seulement si le client demande', ar: 'فقط عندما يطلبها الزبون' },
      { fr: 'On en parle à certains clients', ar: 'نذكرها لبعض الزبائن' },
      { fr: 'Proposé à chaque client, ventes suivies chaque mois', ar: 'تُعرض على كل زبون وتُتابع مبيعاتها شهرياً' },
    ],
    leak: { fr: 'Forfaits sous-vendus', ar: 'ضعف مبيعات الباقات' },
    fix: { fr: 'Proposer un forfait à chaque client pendant 30 jours', ar: 'عرض باقة على كل زبون لمدة 30 يوماً' },
  },
  'appointment_service.C6': {
    prompt: { fr: 'Comment l’équipe est-elle payée et évaluée ?', ar: 'كيف يُقاس ويُكافأ أداء الموظفين؟' },
    options: [
      { fr: 'Salaire fixe sans objectif', ar: 'راتب ثابت دون أهداف' },
      { fr: 'Commissions calculées de tête', ar: 'عمولات تُحسب بالتقدير' },
      { fr: 'Commissions notées chaque mois', ar: 'عمولات تُسجل شهرياً' },
      { fr: 'Paie et objectifs calculés sur les données du système', ar: 'الأجر والأهداف مبنية على أرقام النظام' },
    ],
    leak: { fr: 'Rémunération non liée aux résultats', ar: 'أجور غير مرتبطة بالإنتاجية' },
    fix: { fr: 'Suivre les ventes de chacun avec un objectif mensuel', ar: 'تسجيل مبيعات كل موظف وتحديد هدف شهري' },
  },

  'pos_inventory.C1': {
    prompt: { fr: 'Comment connaissez-vous votre marge sur chaque produit ou plat ?', ar: 'كيف تعرف هامش ربحك في كل منتج أو وجبة؟' },
    options: [
      { fr: 'On ne la connaît pas', ar: 'لا نعرفه' },
      { fr: 'Seulement pour quelques articles phares', ar: 'لبعض الأصناف الرئيسية فقط' },
      { fr: 'Calculée une fois, rarement mise à jour', ar: 'حسبناه مرة واحدة ونادراً ما نحدّثه' },
      { fr: 'Coûts mis à jour souvent ; marge connue par article', ar: 'التكاليف محينة والربح معروف لكل صنف' },
    ],
    leak: { fr: 'Marges inconnues', ar: 'هوامش ربح غير معروفة' },
    fix: { fr: 'Calculer le coût réel de vos 10 produits phares cette semaine', ar: 'حساب تكلفة أهم 10 أصناف هذا الأسبوع' },
  },
  'pos_inventory.C2': {
    prompt: { fr: 'Comment comptez-vous votre stock ?', ar: 'كيف تقوم بجرد المخزون؟' },
    options: [
      { fr: 'Rarement ; on voit quand ça manque', ar: 'نادراً؛ ننتبه فقط عند نفاد السلعة' },
      { fr: 'Une fois par an', ar: 'مرة واحدة في السنة' },
      { fr: 'Chaque mois, sans analyser les écarts', ar: 'شهرياً دون دراسة الفروقات' },
      { fr: 'Comptages réguliers ; chaque écart est expliqué', ar: 'جرد منتظم مع تفسير كل فرق' },
    ],
    leak: { fr: 'Ruptures et pertes cachées', ar: 'انقطاع المخزون وخسائر خفية' },
    fix: { fr: 'Compter vos 20 articles principaux chaque semaine', ar: 'جرد أهم 20 منتجاً كل أسبوع' },
  },
  'pos_inventory.C3': {
    prompt: { fr: 'Combien de marchandises ou denrées sont jetées, périmées ou perdues ?', ar: 'كم من السلع أو الأطعمة يتلف أو تنتهي صلاحيته أو يضيع؟' },
    options: [
      { fr: 'On ne mesure jamais', ar: 'لا نقيس ذلك أبداً' },
      { fr: 'On sent que c’est beaucoup', ar: 'نشعر أنه كبير' },
      { fr: 'On note quelques pertes', ar: 'نسجل بعض الخسائر' },
      { fr: 'Pertes enregistrées et comparées à un plafond fixé', ar: 'التلف والخسائر مسجلة وتُقارن بسقف محدد' },
    ],
    leak: { fr: 'Gaspillage et casse', ar: 'الهدر وتلف المخزون' },
    fix: { fr: 'Noter chaque perte pendant 30 jours', ar: 'تسجيل كل خسارة أو تلف لمدة 30 يوماً' },
  },
  'pos_inventory.C4': {
    prompt: { fr: 'Comment vérifiez-vous ventes et caisse à la fermeture ?', ar: 'كيف تتحقق من المبيعات والصندوق عند الإغلاق؟' },
    options: [
      { fr: 'Aucune vérification', ar: 'لا يوجد فحص' },
      { fr: 'Le gérant compte les espèces', ar: 'صاحب العمل يعدّ النقود فقط' },
      { fr: 'La caisse correspond à peu près la plupart des jours', ar: 'الصندوق يطابق المبيعات في أغلب الأيام' },
      { fr: 'Rapport de clôture quotidien ; chaque écart vérifié', ar: 'تقرير إغلاق يومي وفحص كل فرق فوراً' },
    ],
    leak: { fr: 'Écarts de caisse', ar: 'فروقات في الصندوق' },
    fix: { fr: 'Faire une fiche de clôture caisse chaque soir', ar: 'إعداد تقرير إغلاق يومي للصندوق' },
  },
  'pos_inventory.C5': {
    prompt: { fr: 'Connaissez-vous vos articles les plus vendus et les plus lents ?', ar: 'هل تعرف أكثر الأصناف مبيعاً والأبطأ حركة؟' },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'Au feeling', ar: 'بالتقدير فقط' },
      { fr: 'Une liste mensuelle', ar: 'قائمة شهرية فقط' },
      { fr: 'Un rapport hebdo ; décisions prises sur les lents', ar: 'تقرير أسبوعي مع قرارات للأصناف البطيئة' },
    ],
    leak: { fr: 'Stock dormant', ar: 'بضاعة راكدة في المخزن' },
    fix: { fr: 'Lister vos 10 articles les plus lents et agir dessus', ar: 'تحديد أبطأ 10 منتجات ومعالجتها' },
  },
  'pos_inventory.C6': {
    prompt: { fr: 'Comment récompensez-vous les clients fidèles ?', ar: 'كيف تشجع الزبائن الدائمين على العودة؟' },
    options: [
      { fr: 'Rien', ar: 'لا شيء' },
      { fr: 'Remises au hasard', ar: 'تخفيضات عشوائية أحياناً' },
      { fr: 'Une carte ou liste pour certains', ar: 'بطاقة أو قائمة لبعض الزبائن' },
      { fr: 'Fichier clients avec achats et offres ciblées', ar: 'قائمة زبائن بسجل المشتريات وعروض موجهة' },
    ],
    leak: { fr: 'Pas de fidélisation client', ar: 'غياب نظام لوفاء الزبائن' },
    fix: { fr: 'Démarrer un fichier clients et une offre de retour', ar: 'إنشاء قائمة زبائن وعرض خاص للعودة' },
  },

  'project_milestone.C1': {
    prompt: { fr: 'À quelle fréquence les projets dépassent-ils le travail prévu sans supplément facturé ?', ar: 'كم مرة تتجاوز المشاريع الوقت أو العمل المتفق عليه دون مقابل إضافي؟' },
    options: [
      { fr: 'La plupart des projets', ar: 'أغلب المشاريع' },
      { fr: 'Environ la moitié', ar: 'حوالي النصف' },
      { fr: 'Parfois ; on s’en rend compte après coup', ar: 'أحياناً، ونكتشف ذلك متأخرين' },
      { fr: 'Rarement ; tout ajout est chiffré avant d’agir', ar: 'نادراً؛ كل إضافة تُسعّر وتُعتمد مسبقاً' },
    ],
    leak: { fr: 'Travail supplémentaire gratuit', ar: 'عمل إضافي غير مدفوع' },
    fix: { fr: 'Faire signer chaque demande supplémentaire', ar: 'اعتماد موافقة مكتوبة لأي تعديل إضافي' },
  },
  'project_milestone.C2': {
    prompt: { fr: 'Comment suivez-vous les heures ou l’effort passés par projet ?', ar: 'كيف تتابع الساعات أو الجهد المبذول في كل مشروع؟' },
    options: [
      { fr: 'On ne suit pas', ar: 'لا نتابع ذلك' },
      { fr: 'Estimé à la fin', ar: 'نقدّره عند الانتهاء' },
      { fr: 'L’équipe note ses heures parfois', ar: 'الفريق يسجل وقته أحياناً' },
      { fr: 'Temps noté chaque semaine et comparé au budget', ar: 'الوقت يُسجل أسبوعياً ويُقارن بالميزانية' },
    ],
    leak: { fr: 'Temps passé non mesuré', ar: 'جهد وساعات عمل غير محسوبة' },
    fix: { fr: 'Noter le temps par projet pendant 4 semaines', ar: 'تسجيل ساعات العمل لكل مشروع لمدة 4 أسابيع' },
  },
  'project_milestone.C3': {
    prompt: { fr: 'Comment découpez-vous chaque projet en étapes ?', ar: 'كيف تقسم كل مشروع إلى مراحل؟' },
    options: [
      { fr: 'Un gros rendu final seulement', ar: 'تسليم واحد كبير في النهاية' },
      { fr: 'Étapes floues', ar: 'مراحل غير محددة بوضوح' },
      { fr: 'Étapes écrites, validation informelle', ar: 'مراحل مكتوبة دون مصادقة رسمية' },
      { fr: 'Étapes écrites, chacune validée et payée', ar: 'مراحل مكتوبة، كل مرحلة تُعتمد وتُدفع' },
    ],
    leak: { fr: 'Livraison sans étapes claires', ar: 'تسليم غير منظم بدون مراحل واضحة' },
    fix: { fr: 'Définir 3 à 5 étapes avec validation à chacune', ar: 'تقسيم المشروع إلى 3–5 مراحل بموافقة على كل مرحلة' },
  },
  'project_milestone.C4': {
    prompt: { fr: 'Quand envoyez-vous vos factures ?', ar: 'متى ترسل الفواتير؟' },
    options: [
      { fr: 'À la fin, parfois en retard', ar: 'في النهاية وأحياناً متأخراً' },
      { fr: 'Quand on y pense', ar: 'عندما نتذكر' },
      { fr: 'À chaque étape, parfois en retard', ar: 'عند كل مرحلة مع تأخر أحياناً' },
      { fr: 'À la date d’étape, relancée sous 7 jours', ar: 'في تاريخ نهاية المرحلة مع متابعة خلال 7 أيام' },
    ],
    leak: { fr: 'Facturation tardive', ar: 'تأخر إرسال الفواتير' },
    fix: { fr: 'Facturer le jour même où une étape se termine', ar: 'إصدار الفاتورة يوم انتهاء المرحلة' },
  },
  'project_milestone.C5': {
    prompt: { fr: 'Quelle part de votre chiffre vient de contrats mensuels récurrents ?', ar: 'ما نسبة دخلك من العقود الشهرية المستمرة؟' },
    options: [
      { fr: 'Aucune', ar: 'لا توجد' },
      { fr: 'Moins de 20 %', ar: 'أقل من 20%' },
      { fr: '20 à 50 %', ar: 'بين 20% و 50%' },
      { fr: 'Plus de 50 %, avec suivi des renouvellements', ar: 'أكثر من 50% مع متابعة تواريخ التجديد' },
    ],
    leak: { fr: 'Pas de revenus réguliers', ar: 'غياب الدخل الشهري المتكرر' },
    fix: { fr: 'Proposer un contrat mensuel à vos meilleurs clients', ar: 'عرض عقد شهري على أفضل زبائنك' },
  },
  'project_milestone.C6': {
    prompt: { fr: 'Comment gérez-vous les retours et modifications des clients ?', ar: 'كيف تدير ملاحظات وتعديلات الزبائن؟' },
    options: [
      { fr: 'Illimités par messagerie', ar: 'مفتوحة بلا حد عبر المحادثات' },
      { fr: 'Une limite floue', ar: 'حد غير مكتوب' },
      { fr: 'Un nombre de retouches annoncé', ar: 'عدد محدد من التعديلات معلن' },
      { fr: 'Limite écrite et un seul canal pour les retours', ar: 'حد مكتوب للتعديلات وقناة واحدة للملاحظات' },
    ],
    leak: { fr: 'Allers-retours sans fin', ar: 'تعديلات متكررة بلا نهاية' },
    fix: { fr: 'Fixer par écrit un nombre maximum de modifications', ar: 'تحديد سقف مكتوب لعدد التعديلات' },
  },

  'rental_booking.C1': {
    prompt: { fr: 'Quelle part de votre temps ou espace disponible est réservée ?', ar: 'كم نسبة إشغال مساحاتك أو أوقاتك المتاحة؟' },
    options: [
      { fr: 'On ne mesure jamais', ar: 'لا نقيس ذلك أبداً' },
      { fr: 'Moins de 40 % (à vue d’œil)', ar: 'أقل من 40% تقريباً' },
      { fr: '40 à 60 %, suivi approximatif', ar: 'بين 40% و 60% بمتابعة تقريبية' },
      { fr: 'Suivi par créneau ; plus de 60 % occupé', ar: 'متابعة لكل فترة وبنسبة إشغال فوق 60%' },
    ],
    leak: { fr: 'Créneaux vides', ar: 'أوقات أو مساحات شاغرة' },
    fix: { fr: 'Suivre le taux d’occupation par créneau sur 4 semaines', ar: 'حساب نسبة الإشغال لكل فترة لمدة 4 أسابيع' },
  },
  'rental_booking.C2': {
    prompt: { fr: 'Comment évitez-vous les doubles réservations ?', ar: 'كيف تتجنب الحجوزات المزدوجة؟' },
    options: [
      { fr: 'Elles arrivent souvent', ar: 'تحدث كثيراً' },
      { fr: 'Agenda papier ou téléphone', ar: 'دفتر ورقي أو مكالمات' },
      { fr: 'Calendrier partagé avec quelques erreurs', ar: 'تقويم مشترك مع أخطاء أحياناً' },
      { fr: 'Un outil affichant les disponibilités en direct', ar: 'نظام حجز واحد يعرض التوفر مباشرة' },
    ],
    leak: { fr: 'Doubles réservations', ar: 'تضارب في الحجوزات' },
    fix: { fr: 'Utiliser un seul calendrier en direct', ar: 'اعتماد تقويم واحد مباشر للجميع' },
  },
  'rental_booking.C3': {
    prompt: { fr: 'Comment gérez-vous acomptes et paiements ?', ar: 'كيف تدير العربون والمدفوعات؟' },
    options: [
      { fr: 'Espèces le jour même ou après', ar: 'نقداً يوم المناسبة أو بعدها' },
      { fr: 'Petit acompte à la confiance', ar: 'عربون بسيط على الثقة' },
      { fr: 'Acompte écrit, souvent encaissé', ar: 'عربون مكتوب يُحصّل في الغالب' },
      { fr: 'Acompte encaissé avant toute confirmation', ar: 'عربون مدفوع قبل تأكيد الحجز' },
    ],
    leak: { fr: 'Réservations non garanties', ar: 'حجوزات غير مضمونة الدفع' },
    fix: { fr: 'Exiger un acompte pour bloquer la date', ar: 'اشتراط عربون مسبق قبل تأكيد أي حجز' },
  },
  'rental_booking.C4': {
    prompt: { fr: 'Comment gérez-vous casse, matériel manquant ou retours tardifs ?', ar: 'كيف تتعامل مع الأضرار أو النقص أو التأخر في الإرجاع؟' },
    options: [
      { fr: 'On le découvre après coup', ar: 'نكتشفه بعد مغادرة الزبون' },
      { fr: 'Coup d’œil sans trace écrite', ar: 'فحص بالنظر دون توثيق' },
      { fr: 'Une fiche parfois', ar: 'قائمة فحص أحياناً' },
      { fr: 'État des lieux entrée/sortie signé avec photos', ar: 'محضر استلام وتسليم موقع مع صور' },
    ],
    leak: { fr: 'Frais de casse non récupérés', ar: 'خسائر أضرار غير مسترجعة' },
    fix: { fr: 'Faire signer un état entrée et sortie', ar: 'استخدام استمارة استلام وتسليم موقعة' },
  },
  'rental_booking.C5': {
    prompt: { fr: 'Comment vos clients vous trouvent-ils ?', ar: 'كيف يجدك الزبائن؟' },
    options: [
      { fr: 'Bouche-à-oreille uniquement', ar: 'عبر المعارف فقط' },
      { fr: 'Publications sociales non suivies', ar: 'منشورات دون تتبع' },
      { fr: 'Quelques sources suivies', ar: 'بعض المصادر متابعة' },
      { fr: 'Sources suivies et coût par réservation connu', ar: 'المصادر مسجلة وتكلفة كل حجز معروفة' },
    ],
    leak: { fr: 'Sources de réservations inconnues', ar: 'مصادر الحجز غير معروفة' },
    fix: { fr: 'Demander à chaque client comment il vous a trouvé', ar: 'سؤال كل زبون كيف وصل إليك' },
  },
  'rental_booking.C6': {
    prompt: { fr: 'Adaptez-vous vos tarifs selon le jour ou la saison ?', ar: 'هل تغيّر الأسعار حسب اليوم أو الموسم؟' },
    options: [
      { fr: 'Même tarif toute l’année', ar: 'نفس السعر دائماً' },
      { fr: 'Remises ponctuelles', ar: 'تخفيضات أحياناً' },
      { fr: 'Grille saisonnière rarement revue', ar: 'قائمة موسمية نادراً ما تُحدّث' },
      { fr: 'Tarifs pointe et hors-pointe revus chaque saison', ar: 'أسعار للذروة وأوقات الهدوء تُراجع كل موسم' },
    ],
    leak: { fr: 'Manque à gagner les jours forts', ar: 'خسارة ربح إضافي في أيام الذروة' },
    fix: { fr: 'Créer un tarif haute demande et un tarif calme', ar: 'تحديد أسعار خاصة بأيام الذروة وأوقات الهدوء' },
  },

  'education_cohort.C1': {
    prompt: { fr: 'Quel est le taux de remplissage de vos classes ou groupes ?', ar: 'كم نسبة امتلاء أقسامك أو أفواجك مقارنة بالطاقة؟' },
    options: [
      { fr: 'On ne compte jamais', ar: 'لا نحسب ذلك أبداً' },
      { fr: 'Moins de 50 %', ar: 'أقل من 50%' },
      { fr: '50 à 80 %', ar: 'بين 50% و 80%' },
      { fr: 'Plus de 80 %, avec liste d’attente', ar: 'أكثر من 80% مع قائمة انتظار' },
    ],
    leak: { fr: 'Places vides dans les groupes', ar: 'مقاعد شاغرة في الأفواج' },
    fix: { fr: 'Suivre le taux de remplissage par groupe chaque mois', ar: 'متابعة نسبة امتلاء كل فوج شهرياً' },
  },
  'education_cohort.C2': {
    prompt: { fr: 'Quelle part des frais de scolarité est payée en retard ou jamais ?', ar: 'كم من الأقساط الدراسية يُدفع متأخراً أو لا يُدفع؟' },
    options: [
      { fr: 'Beaucoup ; on relance rarement', ar: 'كثير؛ ونادراً ما نطالب به' },
      { fr: 'Assez souvent', ar: 'نسبة ملحوظة' },
      { fr: 'Peu ; on relance par téléphone', ar: 'قليل؛ نتابع بالهاتف' },
      { fr: 'Presque aucune ; échéancier avec rappels automatiques', ar: 'شبه منعدم بفضل جدول دفع وتذكير تلقائي' },
    ],
    leak: { fr: 'Frais de scolarité impayés', ar: 'أقساط دراسية غير محصلة' },
    fix: { fr: 'Fixer les dates de paiement et rappels dès l’inscription', ar: 'تحديد مواعيد الدفع والتذكير عند التسجيل' },
  },
  'education_cohort.C3': {
    prompt: { fr: 'Combien d’élèves abandonnent avant la fin du cursus ?', ar: 'كم من الطلبة ينقطعون قبل إتمام الدورة؟' },
    options: [
      { fr: 'On ne suit pas', ar: 'لا نتابع ذلك' },
      { fr: 'Beaucoup', ar: 'كثيرون' },
      { fr: 'Quelques-uns ; on sait pourquoi', ar: 'بعضهم ونعرف السبب' },
      { fr: 'Très peu ; alerte rapide dès les premières absences', ar: 'قليل جداً بفضل تنبيه مبكر عند الغياب' },
    ],
    leak: { fr: 'Abandons en cours d’année', ar: 'انقطاع الطلبة خلال الدورة' },
    fix: { fr: 'Alerter après 2 absences et appeler la famille', ar: 'تنبيه بعد غيابين والاتصال بالعائلة' },
  },
  'education_cohort.C4': {
    prompt: { fr: 'Comment l’emploi du temps est-il organisé ?', ar: 'كيف يُعدّ جدول الحصص؟' },
    options: [
      { fr: 'Modifié chaque jour par téléphone', ar: 'يتغير يومياً بالهاتف' },
      { fr: 'Planning sur papier', ar: 'جدول ورقي' },
      { fr: 'Tableau partagé ; conflits fréquents', ar: 'ملف مشترك مع تداخلات متكررة' },
      { fr: 'Un outil vérifie salles et enseignants', ar: 'نظام يتحقق من القاعات والأساتذة تلقائياً' },
    ],
    leak: { fr: 'Conflits de salles et d’horaires', ar: 'تضارب القاعات والأوقات' },
    fix: { fr: 'Construire l’emploi du temps dans un outil partagé', ar: 'إعداد جدول الحصص في نظام واحد مشترك' },
  },
  'education_cohort.C5': {
    prompt: { fr: 'Comment transformez-vous une demande d’info en inscription ?', ar: 'كيف تحوّل استفساراً إلى تسجيل فعلي؟' },
    options: [
      { fr: 'On répond quand on est libre', ar: 'نرد عندما نكون متفرغين' },
      { fr: 'On envoie juste les tarifs', ar: 'نرسل الأسعار فقط' },
      { fr: 'Visite ou séance d’essai parfois', ar: 'زيارة أو حصة تجريبية أحياناً' },
      { fr: 'Séance d’essai suivie d’un rappel programmé', ar: 'حصة تجريبية تليها متابعة في موعد محدد' },
    ],
    leak: { fr: 'Demandes non converties', ar: 'استفسارات لا تتحول إلى تسجيلات' },
    fix: { fr: 'Proposer un essai et rappeler sous 48 heures', ar: 'عرض حصة تجريبية والاتصال خلال 48 ساعة' },
  },
  'education_cohort.C6': {
    prompt: { fr: 'Comment évaluez-vous vos enseignants ou formateurs ?', ar: 'كيف تقيّم الأساتذة أو المدربين؟' },
    options: [
      { fr: 'Pas du tout', ar: 'لا نقيّمهم' },
      { fr: 'Uniquement sur plaintes', ar: 'عند الشكاوى فقط' },
      { fr: 'Visites de classe de temps en temps', ar: 'زيارات صفية أحياناً' },
      { fr: 'Visites régulières et avis des élèves', ar: 'زيارات منتظمة واستطلاع آراء الطلبة' },
    ],
    leak: { fr: 'Qualité pédagogique non mesurée', ar: 'جودة التعليم غير مقاسة' },
    fix: { fr: 'Faire un point qualité formateur chaque trimestre', ar: 'إجراء تقييم فصلي منتظم لكل أستاذ' },
  },

  'freelance_solo.C1': {
    prompt: { fr: 'Comment fixez-vous vos tarifs ?', ar: 'كيف تحدد أسعارك؟' },
    options: [
      { fr: 'Ce que propose le client', ar: 'ما يعرضه الزبون' },
      { fr: 'Une estimation selon les heures', ar: 'تقدير حسب ساعات العمل' },
      { fr: 'Une grille revue chaque année', ar: 'قائمة أسعار تُراجع سنوياً' },
      { fr: 'Tarif selon la valeur, au-dessus d’une marge minimale', ar: 'تسعير حسب القيمة وفوق حد ربح أدنى' },
    ],
    leak: { fr: 'Tarifs trop bas', ar: 'تسعير أقل من القيمة المستحقة' },
    fix: { fr: 'Fixer un tarif minimum par mission', ar: 'تحديد سعر أدنى ثابت لكل مشروع' },
  },
  'freelance_solo.C2': {
    prompt: { fr: 'En combien de temps vos factures sont-elles payées ?', ar: 'ما سرعة تحصيل فواتيرك؟' },
    options: [
      { fr: 'Souvent plus de 60 jours de retard', ar: 'غالباً بتأخر يفوق 60 يوماً' },
      { fr: '30 à 60 jours', ar: '30 إلى 60 يوماً' },
      { fr: 'Sous 30 jours', ar: 'خلال 30 يوماً' },
      { fr: 'Acompte au départ ; solde sous 14 jours', ar: 'تسبيق مسبق والباقي خلال 14 يوماً' },
    ],
    leak: { fr: 'Paiements tardifs', ar: 'تأخر تحصيل المستحقات' },
    fix: { fr: 'Demander 30 à 50 % d’acompte avant de démarrer', ar: 'طلب تسبيق 30 إلى 50% قبل البدء' },
  },
  'freelance_solo.C3': {
    prompt: { fr: 'D’où vient votre prochain client ?', ar: 'من أين يأتي زبونك القادم؟' },
    options: [
      { fr: 'La chance', ar: 'بالصدفة والحظ' },
      { fr: 'Uniquement le bouche-à-oreille', ar: 'من التوصيات فقط' },
      { fr: 'Deux ou trois sources', ar: 'مصدران أو ثلاثة' },
      { fr: 'Flux régulier de contacts suivi chaque semaine', ar: 'تدفق منتظم من الزبائن المحتملين يُتابع أسبوعياً' },
    ],
    leak: { fr: 'Revenus imprévisibles', ar: 'دخل متقلب غير مضمون' },
    fix: { fr: 'Recontacter 5 anciens clients cette semaine', ar: 'التواصل مع 5 زبائن سابقين هذا الأسبوع' },
  },
  'freelance_solo.C4': {
    prompt: { fr: 'Comment mesurez-vous votre temps de travail ?', ar: 'كيف تتابع وقت عملك؟' },
    options: [
      { fr: 'Pas du tout', ar: 'لا أتابعه' },
      { fr: 'De mémoire', ar: 'من الذاكرة' },
      { fr: 'Parfois avec un chrono', ar: 'أحياناً بمؤقت' },
      { fr: 'Toujours, par projet', ar: 'دائماً ولكل مشروع' },
    ],
    leak: { fr: 'Heures passées non facturées', ar: 'ساعات عمل ضائعة غير مفوترة' },
    fix: { fr: 'Chronométrer chaque mission pendant 2 semaines', ar: 'حساب وقت كل مشروع لمدة أسبوعين' },
  },
  'freelance_solo.C5': {
    prompt: { fr: 'Quelle part de votre revenu est récurrente (contrats mensuels) ?', ar: 'كم من دخلك شهري ثابت من عقود مستمرة؟' },
    options: [
      { fr: 'Aucune', ar: 'لا شيء' },
      { fr: 'Moins de 20 %', ar: 'أقل من 20%' },
      { fr: '20 à 50 %', ar: 'بين 20% و 50%' },
      { fr: 'Plus de 50 %, renouvellements suivis', ar: 'أكثر من 50% مع متابعة التجديد' },
    ],
    leak: { fr: 'Aucun revenu régulier', ar: 'غياب الدخل المستقر' },
    fix: { fr: 'Proposer un forfait mensuel à deux clients', ar: 'عرض عقد شهري على زبونين' },
  },
  'freelance_solo.C6': {
    prompt: { fr: 'Comment gérez-vous les demandes de travail en plus ?', ar: 'كيف تتعامل مع طلبات العمل الإضافية؟' },
    options: [
      { fr: 'Je le fais sans rien dire', ar: 'أنجزها مجاناً' },
      { fr: 'Je le signale mais je facture rarement', ar: 'أشير إليها لكن نادراً ما أحاسب عليها' },
      { fr: 'Travaux écrits ; ajouts facturés parfois', ar: 'العمل مكتوب وتُحاسب الإضافات أحياناً' },
      { fr: 'Liste signée ; chaque ajout chiffré avant exécution', ar: 'قائمة عمل موقعة وكل إضافة تُسعّر قبل البدء' },
    ],
    leak: { fr: 'Extras offerts gratuitement', ar: 'عمل إضافي مجاني' },
    fix: { fr: 'Chiffrer tout ajout avant de commencer', ar: 'تسعير أي طلب إضافي قبل الشروع فيه' },
  },

  'trading_commercial.C1': {
    prompt: { fr: 'Quel montant vos clients mettent-ils trop de temps à vous payer ?', ar: 'كم من الأموال يتأخر الزبائن في دفعها لك؟' },
    options: [
      { fr: 'Une grosse somme, non suivie', ar: 'مبلغ كبير غير متابع' },
      { fr: 'Beaucoup ; on appelle au téléphone', ar: 'كثير ونلاحقهم بالهاتف' },
      { fr: 'Noté dans une liste ; des retards s’accumulent', ar: 'مسجل في قائمة مع تراكم متأخرات' },
      { fr: 'Plafonds de crédit et relance hebdomadaire des retards', ar: 'سقوف دين ومتابعة أسبوعية للمتأخرات' },
    ],
    leak: { fr: 'Créances clients non encaissées', ar: 'ديون ومستحقات غير محصلة' },
    fix: { fr: 'Lister chaque facture en retard et appeler cette semaine', ar: 'حصر كل فاتورة متأخرة والاتصال هذا الأسبوع' },
  },
  'trading_commercial.C2': {
    prompt: { fr: 'À quelle fréquence manquez-vous de produits phares ou gardez-vous des invendus ?', ar: 'كم مرة ينفد منك المنتج المطلوب أو تتكدس سلع راكدة؟' },
    options: [
      { fr: 'Souvent les deux', ar: 'كلاهما يحدث كثيراً' },
      { fr: 'Souvent l’un des deux', ar: 'أحدهما يحدث كثيراً' },
      { fr: 'Parfois', ar: 'أحياناً' },
      { fr: 'Rarement ; seuils de réapprovisionnement fixés', ar: 'نادراً بفضل حدود إعادة الطلب المحددة' },
    ],
    leak: { fr: 'Ruptures et stock mort', ar: 'نقص السلع المطلوبة وتكدس الراكدة' },
    fix: { fr: 'Fixer des seuils de commande pour les 20 articles clés', ar: 'وضع حد أدنى لإعادة طلب أهم 20 صنفاً' },
  },
  'trading_commercial.C3': {
    prompt: { fr: 'Comment fixez-vous vos prix de vente et remises ?', ar: 'كيف تحدد أسعار البيع والتخفيضات؟' },
    options: [
      { fr: 'On copie les concurrents', ar: 'نقلد المنافسين' },
      { fr: 'Coût plus une estimation', ar: 'التكلفة مع هامش تقديري' },
      { fr: 'Liste de marges revue de temps en temps', ar: 'جدول هوامش يُحدّث أحياناً' },
      { fr: 'Marge connue par produit ; remises plafonnées', ar: 'الهامش معروف لكل منتج والتخفيض له حد أقصى' },
    ],
    leak: { fr: 'Érosion des marges', ar: 'تسرب وتآكل في الهامش' },
    fix: { fr: 'Fixer une marge minimale et un plafond de remise', ar: 'تحديد حد أدنى للربح وسقف للتخفيض' },
  },
  'trading_commercial.C4': {
    prompt: { fr: 'Comment suivez-vous le stock entre dépôts ou camions ?', ar: 'كيف تتابع المخزون بين المستودعات أو شاحنات التوزيع؟' },
    options: [
      { fr: 'Tout est dans la tête des gens', ar: 'في أذهان العمال فقط' },
      { fr: 'On compte sur demande', ar: 'نعدّه عند الحاجة فقط' },
      { fr: 'Un tableau par dépôt ; écarts fréquents', ar: 'جدول لكل مخزن مع أخطاء متكررة' },
      { fr: 'Stock en direct par dépôt ; transferts enregistrés', ar: 'رصيد مباشر لكل مخزن وتوثيق كل تحويل' },
    ],
    leak: { fr: 'Stock non suivi entre sites', ar: 'مخزون غير مضبوط بين المستودعات' },
    fix: { fr: 'Enregistrer chaque transfert entre dépôts', ar: 'تسجيل كل عملية تحويل بين المخازن' },
  },
  'trading_commercial.C5': {
    prompt: { fr: 'Comment gardez-vous vos meilleurs acheteurs et en trouvez-vous de nouveaux ?', ar: 'كيف تحافظ على أفضل زبائنك وتكسب زبائن جدداً؟' },
    options: [
      { fr: 'Ceux qui appellent ; pas de suivi', ar: 'من يتصل بنا فقط دون متابعة' },
      { fr: 'Le gérant passe quand il peut', ar: 'المدير يزورهم عندما يجد وقتاً' },
      { fr: 'Liste d’acheteurs avec visites régulières', ar: 'قائمة زبائن مع زيارات منتظمة' },
      { fr: 'Planning de visites, rappels de réachat et ventes suivies', ar: 'جدول زيارات وتذكير بإعادة الطلب ومتابعة المبيعات' },
    ],
    leak: { fr: 'Acheteurs qui partent ailleurs', ar: 'تسرّب الزبائن وابتعادهم' },
    fix: { fr: 'Lister vos 20 meilleurs acheteurs et les visiter ce mois-ci', ar: 'حصر أهم 20 مشترياً وزيارتهم أو الاتصال بهم هذا الشهر' },
  },
  'trading_commercial.C6': {
    prompt: { fr: 'Comment vérifiez-vous livraisons et retours ?', ar: 'كيف تتحقق من التسليمات والمرتجعات؟' },
    options: [
      { fr: 'Bons de livraison souvent perdus ou non signés', ar: 'وصولات التسليم تضيع أو لا تُوقع' },
      { fr: 'Signés parfois', ar: 'تُوقّع أحياناً' },
      { fr: 'Signés et classés sur papier', ar: 'موقعة ومحفوظة ورقياً' },
      { fr: 'Bon signé lié à la facture ; retours enregistrés', ar: 'وصل موقع مرتبط بالفاتورة وتسجيل كل إرجاع' },
    ],
    leak: { fr: 'Litiges de livraison', ar: 'خلافات حول التسليم والمرتجع' },
    fix: { fr: 'Exiger un bon signé pour chaque commande livrée', ar: 'إلزامية وصل تسليم موقع لكل طلبية' },
  },
};
