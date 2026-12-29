// Plain-language Algerian SME translations (FR + AR) marked 'needs_review' until reviewed.
// Covers: 23 Universal (+ 5 solo variants), 15 Variant-group questions, and 7 Modifier questions.

export interface QuestionLocalePack {
  prompt: { fr: string; ar: string };
  options: [
    { fr: string; ar: string },
    { fr: string; ar: string },
    { fr: string; ar: string },
    { fr: string; ar: string },
  ];
  leak: { fr: string; ar: string };
  fix: { fr: string; ar: string };
  solo?: {
    prompt: { fr: string; ar: string };
    options: [
      { fr: string; ar: string },
      { fr: string; ar: string },
      { fr: string; ar: string },
      { fr: string; ar: string },
    ];
    leak: { fr: string; ar: string };
    fix: { fr: string; ar: string };
  };
}

export const UNIVERSAL_MODIFIER_VARIANT_TRANSLATIONS: Record<string, QuestionLocalePack> = {
  U01: {
    prompt: {
      fr: 'Connaissez-vous votre bénéfice du mois dernier ?',
      ar: 'هل تعرف ربحك الصافي للشهر الماضي؟',
    },
    options: [
      { fr: 'Aucune idée', ar: 'ليست لدي أي فكرة' },
      { fr: 'À peu près, selon le solde en banque ou en caisse', ar: 'تقريباً، من رصيد البنك أو الصندوق فقط' },
      { fr: 'Je connais les ventes et les principales charges, en gros', ar: 'أعرف المبيعات والمصاريف الرئيسية بشكل تقريبي' },
      { fr: 'Je connais le bénéfice par mois et par produit ou service, par écrit', ar: 'أعرف الربح الشهري ولكل منتج أو خدمة بالأرقام المكتوبة' },
    ],
    leak: { fr: 'Bénéfice inconnu', ar: 'الربح الحقيقي غير معروف' },
    fix: { fr: 'Tenir une fiche mensuelle de bénéfice sur une page', ar: 'إعداد ورقة شهريّة للربح في صفحة واحدة' },
  },
  U02: {
    prompt: {
      fr: 'Comment savez-vous si vos publicités ou publications amènent des clients ?',
      ar: 'كيف تعرف أن إعلاناتك أو منشوراتك تجلب زبائن فعليين؟',
    },
    options: [
      { fr: 'On ne suit pas, on publie juste', ar: 'لا نتابع ذلك، ننشر فقط' },
      { fr: 'On regarde les j’aime et les messages', ar: 'نراقب الإعجابات والرسائل فقط' },
      { fr: 'On demande parfois aux clients comment ils nous ont connus', ar: 'نسأل الزبائن أحياناً كيف عرفونا' },
      { fr: 'Chaque demande a une source ; on connaît le coût par client', ar: 'لكل طلب مصدر مسجّل ونعرف تكلفة كسب كل زبون' },
    ],
    leak: { fr: 'Publicités sans suivi', ar: 'إعلانات دون قياس النتائج' },
    fix: { fr: 'Noter la source de chaque demande dès aujourd’hui', ar: 'تسجيل مصدر كل طلب جديد ابتداءً من اليوم' },
  },
  U03: {
    prompt: {
      fr: 'Chaque personne sait-elle exactement ce dont elle est responsable ?',
      ar: 'هل يعرف كل فرد في الفريق مسؤولياته بدقة؟',
    },
    options: [
      { fr: 'Tout le monde fait un peu de tout', ar: 'الجميع يفعلون كل شيء تقريباً' },
      { fr: 'Les rôles sont donnés à l’oral', ar: 'الأدوار تُقال شفهياً فقط' },
      { fr: 'Rôles écrits pour les personnes clés', ar: 'مهام مكتوبة للمسؤولين الأساسيين فقط' },
      { fr: 'Rôles écrits, objectifs par semaine et suivi pour tous', ar: 'مهام مكتوبة وأهداف أسبوعية ومراجعة للجميع' },
    ],
    leak: { fr: 'Rôles flous', ar: 'عدم وضوح الأدوار' },
    fix: { fr: 'Écrire une fiche d’une page par poste', ar: 'كتابة بطاقة دور من صفحة واحدة لكل موظف' },
    solo: {
      prompt: {
        fr: 'Quelle part de votre semaine va au travail qui rapporte de l’argent ?',
        ar: 'كم من وقت أسبوعك يذهب فعلياً للعمل الذي يجلب المال؟',
      },
      options: [
        { fr: 'Surtout les urgences et la paperasse', ar: 'أغلبه يضيع في الطوارئ والأعمال الإدارية' },
        { fr: 'Environ la moitié', ar: 'حوالي النصف' },
        { fr: 'La plupart, mais la gestion s’accumule', ar: 'أغلبه، لكن الأعمال الإدارية تتراكم' },
        { fr: 'Temps protégé pour le travail payé ; gestion traitée par blocs', ar: 'وقت محمي للعمل المربح، والإدارة في أوقات محددة' },
      ],
      leak: { fr: 'Temps perdu en tâches non payées', ar: 'ضياع الوقت في مهام غير مدفوعة' },
      fix: { fr: 'Bloquer 3 heures fixes par semaine pour le travail facturé', ar: 'حجز 3 ساعات ثابتة أسبوعياً للعمل المباشر مع الزبائن' },
    },
  },
  U04: {
    prompt: {
      fr: 'Avez-vous des objectifs écrits et les vérifiez-vous ?',
      ar: 'هل لديك أهداف مكتوبة وهل تراجعها بانتظام؟',
    },
    options: [
      { fr: 'Aucun objectif', ar: 'لا توجد أهداف' },
      { fr: 'Des objectifs dans ma tête', ar: 'أهداف في ذهني فقط' },
      { fr: 'Objectifs de ventes écrits, vérifiés rarement', ar: 'أهداف مبيعات مكتوبة تُراجع نادراً' },
      { fr: 'Objectifs écrits de ventes et de marge, vérifiés chaque semaine', ar: 'أهداف مكتوبة للمبيعات والربح تُراجع كل أسبوع' },
    ],
    leak: { fr: 'Pas d’objectifs clairs', ar: 'غياب الأهداف الواضحة' },
    fix: { fr: 'Écrire 3 objectifs pour les 90 prochains jours', ar: 'كتابة 3 أهداف للـ 90 يوماً القادمة' },
  },
  U05: {
    prompt: {
      fr: 'Où gardez-vous les informations et dossiers de votre entreprise ?',
      ar: 'أين تحفظ سجلات وبيانات عملك؟',
    },
    options: [
      { fr: 'Sur papier ou de mémoire', ar: 'على الورق أو في الذاكرة' },
      { fr: 'Messages de discussion et cahiers', ar: 'في رسائل المحادثة والدفاتر' },
      { fr: 'Tableurs mis à jour en partie', ar: 'جداول بيانات تُحدّث أحياناً' },
      { fr: 'Un seul outil mis à jour chaque jour', ar: 'نظام واحد يُحدّث يومياً' },
    ],
    leak: { fr: 'Données éparpillées', ar: 'تشتّت السجلات والبيانات' },
    fix: { fr: 'Regrouper les dossiers dans un seul système', ar: 'نقل كل السجلات إلى نظام واحد موحد' },
  },
  U06: {
    prompt: {
      fr: 'Une nouvelle demande arrive (appel, WhatsApp, réseaux). Que se passe-t-il ?',
      ar: 'يصل طلب جديد من زبون (مكالمة، واتساب، شبكات التواصل). ماذا يحدث؟',
    },
    options: [
      { fr: 'Celui qui la voit répond, parfois tard ou jamais', ar: 'من يراها يرد، وأحياناً يتأخر الرد أو يُنسى' },
      { fr: 'Je réponds moi-même quand j’ai le temps', ar: 'أرد بنفسي عندما أجد وقتاً' },
      { fr: 'Quelqu’un s’en occupe, sans mesurer le délai', ar: 'شخص مسؤول عن الرد، لكننا لا نقيس سرعة الرد' },
      { fr: 'Une personne attitrée répond en quelques minutes et note tout', ar: 'شخص محدد يرد خلال دقائق ويسجل كل طلب للمتابعة' },
    ],
    leak: { fr: 'Demandes lentes ou perdues', ar: 'تأخر أو ضياع طلبات الزبائن' },
    fix: { fr: 'Noter chaque demande et répondre sous 15 minutes', ar: 'تسجيل كل طلب والرد خلال 15 دقيقة' },
  },
  U07: {
    prompt: {
      fr: 'Combien de vos clients reviennent acheter ?',
      ar: 'كم من زبائنك يعودون للشراء منك مرة أخرى؟',
    },
    options: [
      { fr: 'Peu reviennent et on ne fait rien pour cela', ar: 'قليلون يعودون ولا نفعل شيئاً لجذبهم مجدداً' },
      { fr: 'Certains reviennent par hasard', ar: 'بعضهم يعود بالصدفة' },
      { fr: 'On relance quelques clients', ar: 'نتواصل مع بعض الزبائن أحياناً' },
      { fr: 'On suit les retours et on a un système pour les faire revenir', ar: 'نتابع عودة الزبائن ولدينا طريقة منظمة لإعادتهم' },
    ],
    leak: { fr: 'Pas de suivi pour faire revenir les clients', ar: 'غياب نظام لعودة الزبائن' },
    fix: { fr: 'Tenir une liste clients et les contacter chaque mois', ar: 'الاحتفاظ بقائمة زبائن والتواصل معهم شهرياً' },
  },
  U08: {
    prompt: {
      fr: 'Si vous deviez vous absenter deux semaines, que se passerait-il ?',
      ar: 'لو غبت عن العمل لمدة أسبوعين، ماذا سيحدث؟',
    },
    options: [
      { fr: 'Le travail s’arrêterait ou partirait mal', ar: 'سيتوقف العمل أو تحدث أخطاء كبيرة' },
      { fr: 'Seules les tâches simples continueraient', ar: 'ستستمر المهام البسيطة فقط' },
      { fr: 'La plupart continuerait, les décisions attendraient', ar: 'سيستمر أغلب العمل لكن القرارات المهمة ستتوقف' },
      { fr: 'L’équipe suit des règles écrites ; je reçois un point par semaine', ar: 'يعمل الفريق وفق قواعد مكتوبة وأتلقى تقريراً أسبوعياً' },
    ],
    leak: { fr: 'Tout repose sur le dirigeant', ar: 'العمل يعتمد كلياً على صاحب المؤسسة' },
    fix: { fr: 'Écrire les 5 procédures que vous seul connaissez', ar: 'كتابة أهم 5 خطوات عمل لا يعرفها غيرك' },
    solo: {
      prompt: {
        fr: 'Si vous étiez malade deux semaines, qu’arriverait-il à vos revenus ?',
        ar: 'لو مرضت لمدة أسبوعين، ماذا سيحدث لدخلك؟',
      },
      options: [
        { fr: 'Ils s’arrêteraient', ar: 'سيتوقف بالكامل' },
        { fr: 'La plupart s’arrêteraient', ar: 'سيتوقف أغلبه' },
        { fr: 'Une partie continuerait', ar: 'سيستمر جزء منه فقط' },
        { fr: 'Le travail continue grâce à un remplaçant et une note écrite', ar: 'يستمر العمل بفضل شخص بديل وورقة تسليم مكتوبة' },
      ],
      leak: { fr: 'Revenus coupés sans vous', ar: 'توقف الدخل عند غيابك' },
      fix: { fr: 'Écrire une fiche de relais et trouver un remplaçant', ar: 'كتابة ورقة تسليم مهام والاتفاق مع شخص بديل' },
    },
  },
  U09: {
    prompt: {
      fr: 'À quel point connaissez-vous votre trésorerie à l’avance ?',
      ar: 'إلى أي مدى تعرف وضع السيولة النقدية لديك مسبقاً؟',
    },
    options: [
      { fr: 'Au jour le jour', ar: 'يوماً بيوم فقط' },
      { fr: 'Environ une semaine à l’avance', ar: 'حوالي أسبوع مسبقاً' },
      { fr: 'Environ un mois à l’avance', ar: 'حوالي شهر مسبقاً' },
      { fr: 'Trois mois à l’avance, avec un tableau écrit', ar: 'ثلاثة أشهر مسبقاً بتقدير مكتوب' },
    ],
    leak: { fr: 'Mauvaises surprises de trésorerie', ar: 'مفاجآت ونقص مفاجئ في السيولة' },
    fix: { fr: 'Démarrer une prévision de trésorerie chaque semaine', ar: 'بدء جدول أسبوعي لتوقعات السيولة' },
  },
  U10: {
    prompt: {
      fr: 'Un client comprend-il en 10 secondes pourquoi vous choisir plutôt qu’un concurrent ?',
      ar: 'هل يفهم الزبون في 10 ثوانٍ لماذا يختارك بدلاً من منافسيك؟',
    },
    options: [
      { fr: 'Non ; on bataille sur le prix', ar: 'لا، نحن ننافس بالسعر فقط' },
      { fr: 'Peut-être ; ce n’est écrit nulle part', ar: 'ربما، لكننا لم نكتب ذلك أبداً' },
      { fr: 'Oui, on a un message clair', ar: 'نعم، لدينا رسالة واضحة' },
      { fr: 'Oui : offre claire, preuves et garantie utilisées partout', ar: 'نعم، عرض واضح مدعوم بدليل وضمان في كل مكان' },
    ],
    leak: { fr: 'Offre peu différenciante', ar: 'عرض غير مقنع أو غير واضح' },
    fix: { fr: 'Rédiger une offre claire avec preuve et garantie', ar: 'صياغة عرض واضح مع دليل وضمان للزبون' },
  },
  U11: {
    prompt: {
      fr: 'Quand quelqu’un cherche le nom de votre entreprise, que trouve-t-il ?',
      ar: 'عندما يبحث أحدهم عن اسم شركتك على الإنترنت، ماذا يجد؟',
    },
    options: [
      { fr: 'Rien, ou des infos dépassées', ar: 'لا شيء أو معلومات قديمة' },
      { fr: 'Une page sociale pas mise à jour', ar: 'صفحة تواصل غير محدثة' },
      { fr: 'Une page sociale et une fiche sur la carte, mises à jour parfois', ar: 'صفحة وموقع على الخريطة يُحدّثان أحياناً' },
      { fr: 'Pages à jour, avis récents, contacts et offres claires', ar: 'صفحات محدثة، تقييمات حديثة، وأرقام وعروض واضحة' },
    ],
    leak: { fr: 'Présence en ligne faible', ar: 'حضور رقمي ضعيف' },
    fix: { fr: 'Mettre à jour votre fiche carte et demander 5 avis clients', ar: 'تحديث موقعك على الخريطة وطلب 5 تقييمات من زبائنك' },
  },
  U12: {
    prompt: {
      fr: 'Comment décidez-vous du montant à mettre en publicité ou promotion ?',
      ar: 'كيف تقرر حجم الميزانية المخصصة للإعلانات؟',
    },
    options: [
      { fr: 'Aucune pub, ou je sponsorise quand j’y pense', ar: 'لا نعلن، أو أموّل منشوراً بشكل عشوائي' },
      { fr: 'Ce qu’il reste en fin de mois', ar: 'ما يتبقى من مال أحياناً' },
      { fr: 'Un budget mensuel, sans comparer les résultats', ar: 'ميزانية شهرية دون مقارنة النتائج' },
      { fr: 'Un budget basé sur le coût par client, revu chaque mois', ar: 'ميزانية مبنية على تكلفة كل زبون وتُراجع شهرياً' },
    ],
    leak: { fr: 'Budget pub non maîtrisé', ar: 'صرف إعلاني غير مدروس' },
    fix: { fr: 'Fixer un budget pub mensuel et compter les clients obtenus', ar: 'تحديد ميزانية إعلانات شهرية وحساب عدد الزبائن منها' },
  },
  U13: {
    prompt: {
      fr: 'Quand une nouvelle recrue arrive, comment apprend-elle le travail ?',
      ar: 'عندما ينضم موظف جديد، كيف يتعلم العمل؟',
    },
    options: [
      { fr: 'Elle regarde et se débrouille', ar: 'يراقب الآخرين ويحاول الفهم بنفسه' },
      { fr: 'Un collègue lui montre sans programme fixe', ar: 'زميل يشرح له دون خطة محددة' },
      { fr: 'Une liste de base', ar: 'قائمة نقاط أساسية فقط' },
      { fr: 'Étapes écrites, pratique encadrée et bilan après 2 semaines', ar: 'خطوات مكتوبة، تدريب عملي ومراجعة بعد أسبوعين' },
    ],
    leak: { fr: 'Intégration lente et inégale', ar: 'تدريب بطيء وغير منظم للجدد' },
    fix: { fr: 'Créer une fiche des deux premières semaines', ar: 'إعداد قائمة مهام واضحة لأول أسبوعين' },
    solo: {
      prompt: {
        fr: 'À qui demandez-vous conseil ou aide quand vous bloquez ?',
        ar: 'إلى من تلجأ عندما تحتاج نصيحة أو مساعدة في عملك؟',
      },
      options: [
        { fr: 'Personne', ar: 'لا أحد' },
        { fr: 'Des amis, quand j’y pense', ar: 'أصدقاء أحياناً' },
        { fr: 'Quelques personnes de confiance, sans rythme', ar: 'أشخاص أثق بهم لكن دون انتظام' },
        { fr: 'Un conseiller ou mentor avec qui je fais le point régulièrement', ar: 'مستشار أو خبير ألتقي به بانتظام' },
      ],
      leak: { fr: 'Travailler seul sans appui', ar: 'العمل منفرداً دون دعم أو توجيه' },
      fix: { fr: 'Planifier un appel mensuel avec un conseiller ou pair', ar: 'تحديد مكالمة شهرية مع مستشار أو زميل مهنة' },
    },
  },
  U14: {
    prompt: {
      fr: 'Comment savez-vous si un employé travaille bien ?',
      ar: 'كيف تعرف أن أحد أعضاء فريقك يؤدي عمله بشكل جيد؟',
    },
    options: [
      { fr: 'Je ne le mesure pas', ar: 'لا أقيس ذلك' },
      { fr: 'Au ressenti', ar: 'حسب الإحساس فقط' },
      { fr: 'Selon les plaintes ou les résultats de temps en temps', ar: 'حسب الشكاوى أو النتائج أحياناً' },
      { fr: 'Avec des chiffres chaque semaine et un point régulier', ar: 'بأرقام أسبوعية وحوار منتظم' },
    ],
    leak: { fr: 'Performance d’équipe non mesurée', ar: 'أداء الفريق غير مقاس' },
    fix: { fr: 'Choisir 2 chiffres par poste et les revoir chaque semaine', ar: 'تحديد رقمين لكل موظف ومراجعتهما أسبوعياً' },
    solo: {
      prompt: {
        fr: 'Que se passe-t-il quand vous êtes débordé ou indisponible ?',
        ar: 'ماذا يحدث عندما تتراكم عليك الأعمال أو تغيب؟',
      },
      options: [
        { fr: 'Le travail s’arrête et les clients attendent', ar: 'يتوقف العمل وينتظر الزبائن' },
        { fr: 'Je travaille tard jusqu’à finir', ar: 'أعمل لساعات متأخرة حتى أنهيه' },
        { fr: 'Quelqu’un dépanne parfois', ar: 'يساعدني أحدهم أحياناً' },
        { fr: 'Un partenaire relais et une fiche écrite de passation', ar: 'شريك بديل وورقة تسليم مكتوبة جاهزة' },
      ],
      leak: { fr: 'Surcharge sans solution de secours', ar: 'ضغط عمل دون بديل' },
      fix: { fr: 'Prévoir un partenaire relais pour les semaines chargées', ar: 'الاتفاق مع بديل لأسابيع الضغط' },
    },
  },
  U15: {
    prompt: {
      fr: 'Comment fixez-vous vos prix face aux concurrents ?',
      ar: 'كيف تحدد أسعارك مقارنة بالمنافسين؟',
    },
    options: [
      { fr: 'Comme les voisins', ar: 'مثل جيراني في نفس النشاط' },
      { fr: 'Au feeling', ar: 'بالتقدير فقط' },
      { fr: 'Selon mes coûts', ar: 'بناءً على تكاليفي' },
      { fr: 'Selon coûts, valeur et positionnement, revus 2 fois par an', ar: 'حسب التكلفة والقيمة والمكانة، وتُراجع مرتين في السنة' },
    ],
    leak: { fr: 'Prix non calculés', ar: 'تسعير غير مدروس' },
    fix: { fr: 'Lister vos coûts et vérifier le prix de vos 3 offres phares', ar: 'حساب التكاليف ومراجعة أسعار أفضل 3 خدمات أو منتجات' },
  },
  U16: {
    prompt: {
      fr: 'Comment savez-vous ce que veulent vraiment vos clients ?',
      ar: 'كيف تعرف ما يحتاجه زبائنك فعلاً؟',
    },
    options: [
      { fr: 'On devine', ar: 'نخمّن ذلك فقط' },
      { fr: 'Ils nous le disent parfois', ar: 'يخبروننا بذلك أحياناً' },
      { fr: 'On leur demande régulièrement', ar: 'نسألهم بانتظام' },
      { fr: 'On recueille les avis chaque mois pour ajuster l’offre', ar: 'نجمع آراءهم شهرياً ونطوّر عرضنا بناءً عليها' },
    ],
    leak: { fr: 'Besoins clients mal connus', ar: 'عدم معرفة حاجات الزبون بدقة' },
    fix: { fr: 'Demander à vos 5 meilleurs clients ce qu’ils apprécient le plus', ar: 'سؤال أفضل 5 زبائن عمّا يقدّرونه أكثر في خدمتك' },
  },
  U17: {
    prompt: {
      fr: 'Comment recevez-vous vos chiffres clés (ventes, coûts, stock, réservations) ?',
      ar: 'كيف تحصل على أرقامك الرئيسية (المبيعات، التكاليف، المخزون أو الحجوزات)؟',
    },
    options: [
      { fr: 'Je demande aux gens', ar: 'أسأل الموظفين' },
      { fr: 'Quelqu’un les prépare à la main quand je demande', ar: 'يجهزها أحدهم يدوياً عندما أطلبها' },
      { fr: 'Un rapport hebdomadaire fait à la main', ar: 'تقرير أسبوعي يُعدّ يدوياً' },
      { fr: 'Un rapport automatique tiré du système', ar: 'تقرير تلقائي جاهز من النظام' },
    ],
    leak: { fr: 'Chiffres reçus trop tard', ar: 'تأخر وصول الأرقام المهمة' },
    fix: { fr: 'Choisir 5 chiffres clés à recevoir chaque semaine', ar: 'اختيار 5 أرقام أساسية تصلك كل أسبوع' },
  },
  U18: {
    prompt: {
      fr: 'À quelle fréquence passez-vous vos chiffres en revue avec l’équipe ?',
      ar: 'كم مرة تراجع الأرقام مع فريقك؟',
    },
    options: [
      { fr: 'Jamais', ar: 'أبداً' },
      { fr: 'Seulement quand il y a un problème', ar: 'فقط عند حدوث مشكلة' },
      { fr: 'Une fois par mois', ar: 'مرة كل شهر' },
      { fr: 'Chaque semaine, avec actions et responsables', ar: 'كل أسبوع مع خطوات ومسؤول عن كل خطوة' },
    ],
    leak: { fr: 'Pas de routine de suivi', ar: 'غياب روتين مراجعة الأرقام' },
    fix: { fr: 'Tenir un point chiffres de 30 minutes chaque semaine', ar: 'عقد اجتماع أسبوعي لمدة 30 دقيقة لمراجعة الأرقام' },
    solo: {
      prompt: {
        fr: 'À quelle fréquence passez-vous vos chiffres en revue vous-même ?',
        ar: 'كم مرة تراجع أرقام عملك بنفسك؟',
      },
      options: [
        { fr: 'Jamais', ar: 'أبداً' },
        { fr: 'Quand il y a un souci', ar: 'عندما تظهر مشكلة' },
        { fr: 'Une fois par mois', ar: 'مرة في الشهر' },
        { fr: 'Chaque semaine, avec une liste courte d’actions', ar: 'كل أسبوع مع قائمة مهام قصيرة' },
      ],
      leak: { fr: 'Pas de routine de suivi', ar: 'غياب روتين مراجعة الأرقام' },
      fix: { fr: 'Réserver 30 minutes par semaine pour vos chiffres', ar: 'تخصيص 30 دقيقة أسبوعياً لمراجعة أرقامك' },
    },
  },
  U19: {
    prompt: {
      fr: 'Quand le même problème revient, que faites-vous ?',
      ar: 'عندما تتكرر نفس المشكلة مرة أخرى، ماذا تفعل؟',
    },
    options: [
      { fr: 'On répare à chaque fois', ar: 'نعالجها في كل مرة وتعود مجدداً' },
      { fr: 'On râle et on passe à autre chose', ar: 'نتذمر ثم نواصل العمل' },
      { fr: 'On en parle, sans suivi après', ar: 'نناقشها دون متابعة للتنفيذ' },
      { fr: 'On cherche la cause, on nomme un responsable et un délai', ar: 'نحدد السبب، ونعين مسؤولاً وموعداً للتأكد من حلها' },
    ],
    leak: { fr: 'Problèmes répétitifs', ar: 'تكرار نفس المشاكل' },
    fix: { fr: 'Choisir 1 problème récurrent avec responsable et date limite', ar: 'اختيار مشكلة متكررة وتعيين مسؤول وموعد لحلها' },
  },
  U20: {
    prompt: {
      fr: 'Comment vos outils fonctionnent-ils ensemble ?',
      ar: 'كيف تعمل أدوات العمل لديك مع بعضها البعض؟',
    },
    options: [
      { fr: 'Discussions et papiers séparés', ar: 'محادثات متفرقة وأوراق منفصلة' },
      { fr: 'Plusieurs outils, données ressaisies à la main', ar: 'عدة أدوات ونعيد كتابة البيانات يدوياً' },
      { fr: 'Un outil principal et des tableurs, quelques doublons', ar: 'أداة رئيسية وجداول إضافية مع بعض التكرار' },
      { fr: 'Un seul système ; la donnée est saisie une seule fois', ar: 'نظام واحد تدخل فيه المعلومة مرة واحدة' },
    ],
    leak: { fr: 'Outils non reliés', ar: 'أدوات متفرقة غير مترابطة' },
    fix: { fr: 'Lister vos outils et garder un seul système central', ar: 'حصر أدواتك والاعتماد على نظام رئيسي واحد' },
  },
  R1: {
    prompt: {
      fr: 'Par rapport à il y a 6 mois, vos ventes sont :',
      ar: 'مقارنة بما قبل 6 أشهر، مبيعاتك اليوم:',
    },
    options: [
      { fr: 'Nettement plus basses', ar: 'أقل بوضوح' },
      { fr: 'À peu près pareilles', ar: 'نفس المستوى تقريباً' },
      { fr: 'Un peu plus hautes', ar: 'أعلى قليلاً' },
      { fr: 'Nettement plus hautes', ar: 'أعلى بوضوح' },
    ],
    leak: { fr: 'Ventes stagnantes', ar: 'المبيعات لا تنمو' },
    fix: { fr: 'Comparer ce mois au même mois de l’an dernier', ar: 'مقارنة مبيعات هذا الشهر بنفس الشهر من العام الماضي' },
  },
  R2: {
    prompt: {
      fr: 'Combien de temps votre trésorerie couvrirait-elle vos charges fixes ?',
      ar: 'لكم من الوقت تغطي سيولتك الحالية مصاريفك الثابتة؟',
    },
    options: [
      { fr: 'Moins de 2 semaines', ar: 'أقل من أسبوعين' },
      { fr: '2 à 4 semaines', ar: 'من أسبوعين إلى 4 أسابيع' },
      { fr: '1 à 3 mois', ar: 'من شهر إلى 3 أشهر' },
      { fr: 'Plus de 3 mois', ar: 'أكثر من 3 أشهر' },
    ],
    leak: { fr: 'Réserve de cash faible', ar: 'احتياطي نقدي ضعيف' },
    fix: { fr: 'Calculer vos charges fixes et viser 1 mois d’avance', ar: 'حساب المصاريف الثابتة وتكوين غطاء لشهر واحد' },
  },
  R3: {
    prompt: {
      fr: 'Quelle part de votre semaine part à gérer des urgences ?',
      ar: 'كم من أسبوعك يضيع في معالجة المشاكل الطارئة؟',
    },
    options: [
      { fr: 'Presque tout le temps', ar: 'معظم الأسبوع تقريباً' },
      { fr: 'Plus de la moitié', ar: 'أكثر من النصف' },
      { fr: 'Environ un quart', ar: 'حوالي الربع' },
      { fr: 'Peu ; l’essentiel va au travail planifié', ar: 'قليل؛ أغلب الوقت يذهب للعمل المخطط له' },
    ],
    leak: { fr: 'Gestion permanente dans l’urgence', ar: 'إدارة يومية تحت ضغط الطوارئ' },
    fix: { fr: 'Noter les urgences pendant 1 semaine et corriger la n°1', ar: 'تسجيل كل مشكلة طارئة لأسبوع وحل أكبرها سبباً' },
  },

  // 15 Variant-group questions
  'medical_clinic.V.pharmacy_lab.cust': {
    prompt: {
      fr: 'Combien de temps les clients ou échantillons attendent-ils le service ou les résultats ?',
      ar: 'كم ينتظر الزبائن أو العينات للحصول على الخدمة أو النتائج؟',
    },
    options: [
      { fr: 'Souvent plus d’une heure, ou résultats avec des jours de retard', ar: 'غالباً أكثر من ساعة أو تأخر النتائج لأيام' },
      { fr: 'Retards fréquents', ar: 'التأخير متكرر' },
      { fr: 'À l’heure la plupart du temps', ar: 'في الوقت غالباً' },
      { fr: 'Délai promis, respecté et suivi', ar: 'موعد تسليم محدد يُحترم ويُتابع' },
    ],
    leak: { fr: 'Attentes trop longues', ar: 'انتظار طويل للزبائن أو النتائج' },
    fix: { fr: 'Donner à chaque client ou dossier une heure promise', ar: 'تحديد وقت تسليم واضح لكل زبون أو عينة' },
  },
  'medical_clinic.V.pharmacy_lab.fin': {
    prompt: {
      fr: 'Comment suivez-vous la marge par produit ou analyse, et les crédits non payés ?',
      ar: 'كيف تتابع هامش الربح لكل دواء أو تحليل، والحسابات غير المدفوعة؟',
    },
    options: [
      { fr: 'On ne suit pas', ar: 'لا نتابع ذلك' },
      { fr: 'Seulement le total des ventes', ar: 'مجموع المبيعات فقط' },
      { fr: 'Marge sur les principaux articles ; quelques crédits suivis', ar: 'هامش أهم المواد ومتابعة بعض الديون' },
      { fr: 'Marge par article ou analyse ; impayés listés chaque semaine', ar: 'هامش كل منتج أو تحليل وقائمة الديون أسبوعياً' },
    ],
    leak: { fr: 'Marge et impayés non suivis', ar: 'هامش ربح مجهول وديون غير متابعة' },
    fix: { fr: 'Lister les impayés et la marge des 20 articles clés', ar: 'حصر الديون وهامش أهم 20 منتجاً أو تحليلاً' },
  },
  'medical_clinic.V.pharmacy_lab.ops': {
    prompt: {
      fr: 'Comment gérez-vous les péremptions ou la traçabilité des échantillons et les contrôles qualité ?',
      ar: 'كيف تتابع تواريخ الصلاحية أو تتبع العينات وفحوصات الجودة؟',
    },
    options: [
      { fr: 'On voit les problèmes trop tard', ar: 'نكتشف المشاكل متأخرين' },
      { fr: 'Vérifications occasionnelles', ar: 'فحوصات متفرقة أحياناً' },
      { fr: 'Une fiche de contrôle, pas toujours suivie', ar: 'قائمة فحص لا تُطبق دائماً' },
      { fr: 'Suivi péremption ou échantillons avec contrôles planifiés', ar: 'تتبع دقيق للصلاحية أو العينات مع فحص دوري مجدول' },
    ],
    leak: { fr: 'Risque péremption et qualité', ar: 'مخاطر انتهاء الصلاحية والجودة' },
    fix: { fr: 'Vérifier les dates limites ou fiches échantillons chaque semaine', ar: 'مراجعة تواريخ الصلاحية أو سجل العينات أسبوعياً' },
  },

  'real_estate.V.rental_management.cust': {
    prompt: {
      fr: 'Combien de temps vos biens ou espaces restent-ils vides entre deux locataires ?',
      ar: 'كم تبقى الوحدات أو العقارات شاغرة دون كراء؟',
    },
    options: [
      { fr: 'Des mois, sans relance active', ar: 'أشهراً دون متابعة نشطة' },
      { fr: 'Quelques mois', ar: 'بضعة أشهر' },
      { fr: 'Quelques semaines', ar: 'بضعة أسابيع' },
      { fr: 'Quelques jours ; liste d’attente et routine de relocation', ar: 'أيام قليلة بفضل قائمة انتظار وخطة تأجير مبكرة' },
    ],
    leak: { fr: 'Longues vacances locatives', ar: 'بقاء العقارات فارغة لوقت طويل' },
    fix: { fr: 'Lancer la relocation 60 jours avant la fin du bail', ar: 'بدء البحث عن مستأجر قبل 60 يوماً من انتهاء العقد' },
  },
  'real_estate.V.rental_management.fin': {
    prompt: {
      fr: 'Quelle part des loyers ou charges est payée en retard ?',
      ar: 'ما حجم الإيجارات أو الأعباء التي تُدفع متأخرة؟',
    },
    options: [
      { fr: 'Beaucoup ; on relance rarement', ar: 'كثيرة، ونادراً ما نطالب بها' },
      { fr: 'Assez souvent', ar: 'نسبة معتبرة تتأخر' },
      { fr: 'Peu ; on rappelle par téléphone', ar: 'قليلة؛ نذكرهم بالهاتف' },
      { fr: 'Presque aucune ; rappels automatiques avant échéance', ar: 'شبه منعدمة بفضل التذكير التلقائي' },
    ],
    leak: { fr: 'Loyers payés en retard', ar: 'تأخر تحصيل الإيجارات' },
    fix: { fr: 'Envoyer un rappel 3 jours avant chaque échéance', ar: 'إرسال تذكير قبل 3 أيام من تاريخ الاستحقاق' },
  },
  'real_estate.V.rental_management.ops': {
    prompt: {
      fr: 'Comment traitez-vous les demandes de réparation des locataires ou occupants ?',
      ar: 'كيف تتعاملون مع طلبات الصيانة من المستأجرين أو الشاغلين؟',
    },
    options: [
      { fr: 'Par téléphone ; certaines sont oubliées', ar: 'بالهاتف وبعضها يُنسى' },
      { fr: 'Dans un cahier', ar: 'تُسجل في دفتر' },
      { fr: 'Liste partagée ; délais fréquents', ar: 'قائمة مشتركة لكن التأخير متكرر' },
      { fr: 'Chaque demande a un responsable, un statut et un délai', ar: 'لكل طلب مسؤول وحالة وموعد إنجاز' },
    ],
    leak: { fr: 'Réparations oubliées', ar: 'نسيان طلبات الصيانة' },
    fix: { fr: 'Noter chaque demande avec un responsable et une date', ar: 'تسجيل كل طلب صيانة مع اسم المسؤول والتاريخ' },
  },

  'real_estate.V.valuation.cust': {
    prompt: {
      fr: 'En combien de temps envoyez-vous un devis après une demande d’expertise ?',
      ar: 'ما سرعة إرسالك لعرض السعر بعد استلام طلب التقييم العقاري؟',
    },
    options: [
      { fr: 'Plusieurs jours', ar: 'بعد أيام أو أكثر' },
      { fr: 'Le lendemain', ar: 'في اليوم الموالي' },
      { fr: 'Le jour même', ar: 'في نفس اليوم' },
      { fr: 'Sous 2 heures, avec une grille tarifaire standard', ar: 'خلال ساعتين انطلاقاً من قائمة أسعار واضحة' },
    ],
    leak: { fr: 'Devis envoyés trop tard', ar: 'بطء إرسال عروض الأسعار' },
    fix: { fr: 'Utiliser une grille standard et répondre sous 2 heures', ar: 'اعتماد قائمة أسعار جاهزة والرد خلال ساعتين' },
  },
  'real_estate.V.valuation.fin': {
    prompt: {
      fr: 'Comment tarifiez-vous une expertise, et combien de clients paient en retard ?',
      ar: 'كيف تسعّر التقييم العقاري، وكم من الزبائن يتأخرون في الدفع؟',
    },
    options: [
      { fr: 'À la négociation ; paiement souvent en retard', ar: 'بالتفاوض، والدفع يتأخر كثيراً' },
      { fr: 'Grille approximative ; certains paient tard', ar: 'تسعيرة تقريبية وبعض الزبائن يتأخرون' },
      { fr: 'Grille claire ; la plupart paient à la remise', ar: 'قائمة أسعار واضحة والأغلبية يدفعون عند التسليم' },
      { fr: 'Grille + avance au départ ; solde à la remise', ar: 'تسعيرة ثابتة مع تسبيق قبل البدء والباقي عند التسليم' },
    ],
    leak: { fr: 'Expertises sous-tarifées ou impayées', ar: 'تسعير غير مضبوط أو تأخر التحصيل' },
    fix: { fr: 'Demander une avance avant de démarrer le dossier', ar: 'أخذ تسبيق قبل بدء مهمة التقييم' },
  },
  'real_estate.V.valuation.ops': {
    prompt: {
      fr: 'Comment vérifiez-vous que chaque rapport suit la même méthode et est relu ?',
      ar: 'كيف تضمن أن كل تقرير يتبع نفس المنهجية ويُراجع قبل التسليم؟',
    },
    options: [
      { fr: 'Chacun fait à sa manière', ar: 'كل شخص يعمل بطريقته' },
      { fr: 'Un modèle, sans relecture', ar: 'نموذج جاهز دون مراجعة' },
      { fr: 'Un modèle relu parfois', ar: 'نموذج يُراجع أحياناً' },
      { fr: 'Méthode unique et relecture par une 2e personne avant envoi', ar: 'منهجية موحدة ومراجعة من شخص ثانٍ قبل الإرسال' },
    ],
    leak: { fr: 'Rapports inégaux', ar: 'تفاوت جودة التقارير' },
    fix: { fr: 'Instaurer une relecture par une deuxième personne', ar: 'اعتماد مراجعة ثانية قبل تسليم أي تقرير' },
  },

  'logistics_delivery.V.freight_heavy.cust': {
    prompt: {
      fr: 'En combien de temps envoyez-vous un devis et confirmez-vous un transport ?',
      ar: 'كم تستغرق لإرسال عرض سعر وتأكيد رحلة شحن؟',
    },
    options: [
      { fr: 'Plusieurs jours', ar: 'أيام' },
      { fr: 'Le lendemain', ar: 'في اليوم التالي' },
      { fr: 'Le jour même', ar: 'في نفس اليوم' },
      { fr: 'En quelques heures depuis une grille tarifaire', ar: 'خلال ساعات من جدول أسعار جاهز' },
    ],
    leak: { fr: 'Devis trop lents', ar: 'بطء الرد بعروض الأسعار' },
    fix: { fr: 'Créer une grille tarifaire pour chiffrer en quelques heures', ar: 'إعداد جدول أسعار للرد خلال ساعات' },
  },
  'logistics_delivery.V.freight_heavy.fin': {
    prompt: {
      fr: 'Connaissez-vous le bénéfice réel sur chaque mission ou trajet ?',
      ar: 'هل تعرف صافي الربح لكل رحلة أو مهمة نقل؟',
    },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'Seulement le montant facturé par trajet', ar: 'نعرف فقط قيمة الفاتورة لكل رحلة' },
      { fr: 'Coûts estimés en gros', ar: 'تكاليف تقريبية فقط' },
      { fr: 'Coûts réels et marge vérifiés après chaque livraison', ar: 'التكاليف الفعلية والربح تُحسب بعد كل رحلة' },
    ],
    leak: { fr: 'Marge par trajet inconnue', ar: 'ربح الرحلة غير معروف' },
    fix: { fr: 'Calculer la marge sur vos 10 derniers trajets', ar: 'حساب صافي الربح لآخر 10 رحلات' },
  },
  'logistics_delivery.V.freight_heavy.ops': {
    prompt: {
      fr: 'Comment suivez-vous les documents et l’avancement de chaque mission (chargement, douane, livraison) ?',
      ar: 'كيف تتابع وثائق وحالة كل شحنة (الشحن، الجمارك، التسليم)؟',
    },
    options: [
      { fr: 'Appels et mémoire', ar: 'بالمكالمات والذاكرة' },
      { fr: 'Dossiers papier', ar: 'ملفات ورقية' },
      { fr: 'Tableau partagé mis à jour en retard', ar: 'جدول مشترك يُحدّث متأخراً' },
      { fr: 'Chaque mission a un statut et une liste de pièces contrôlée', ar: 'لكل شحنة حالة محدثة وقائمة وثائق مكتملة' },
    ],
    leak: { fr: 'Documents de mission égarés', ar: 'ضياع أو تأخر وثائق الشحن' },
    fix: { fr: 'Donner un statut et une liste de pièces à chaque dossier', ar: 'إعطاء كل شحنة حالة واضحة وقائمة وثائق' },
  },

  'agriculture_farming.V.processing.cust': {
    prompt: {
      fr: 'Comment prévenez-vous les clients ou producteurs quand leur lot est prêt ?',
      ar: 'كيف تُعلم الزبائن أو الفلاحين عندما يكون منتجهم جاهزاً؟',
    },
    options: [
      { fr: 'Ils passent demander', ar: 'يأتون للسؤال بأنفسهم' },
      { fr: 'On en appelle quelques-uns', ar: 'نتصل ببعضهم' },
      { fr: 'On envoie un message parfois', ar: 'نرسل رسالة أحياناً' },
      { fr: 'Message automatique avec l’heure de retrait', ar: 'رسالة تلقائية بموعد الاستلام' },
    ],
    leak: { fr: 'Clients qui attendent sans nouvelles', ar: 'انتظار الزبائن دون إشعار' },
    fix: { fr: 'Envoyer un message dès qu’un lot est prêt', ar: 'إرسال رسالة لكل زبون فور جاهزية دفعته' },
  },
  'agriculture_farming.V.processing.fin': {
    prompt: {
      fr: 'Connaissez-vous votre coût et votre marge par lot ou par kilo ?',
      ar: 'هل تعرف تكلفتك وهامش ربحك لكل دفعة أو لكل كيلوغرام؟',
    },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'En gros', ar: 'بشكل تقريبي' },
      { fr: 'Sur les principaux produits', ar: 'للمنتجات الرئيسية فقط' },
      { fr: 'Par lot exact', ar: 'لكل دفعة بدقة' },
    ],
    leak: { fr: 'Marge par lot inconnue', ar: 'ربح الدفعة غير معروف' },
    fix: { fr: 'Calculer le coût par kilo sur vos 5 derniers lots', ar: 'حساب تكلفة الكيلوغرام لآخر 5 دفعات' },
  },
  'agriculture_farming.V.processing.ops': {
    prompt: {
      fr: 'Comment enregistrez-vous chaque lot (poids, qualité, propriétaire, date) ?',
      ar: 'كيف تسجل بيانات كل دفعة (الوزن، الجودة، المالك، التاريخ)؟',
    },
    options: [
      { fr: 'De mémoire', ar: 'من الذاكرة' },
      { fr: 'Un bout de papier', ar: 'ورقة صغيرة قد تضيع' },
      { fr: 'Une liste tenue parfois en retard', ar: 'قائمة تُملأ متأخراً أحياناً' },
      { fr: 'Chaque lot enregistré avec poids, qualité et propriétaire', ar: 'كل دفعة مسجلة بالوزن والجودة واسم المالك' },
    ],
    leak: { fr: 'Erreurs ou mélanges de lots', ar: 'اختلاط الدفعات أو فقدان بياناتها' },
    fix: { fr: 'Enregistrer poids, qualité et propriétaire à chaque entrée', ar: 'تسجيل الوزن والجودة والمالك لكل دفعة عند الاستلام' },
  },

  // 7 Modifier questions
  'M.multi_site': {
    prompt: {
      fr: 'Comment comparez-vous vos différentes agences ou sites ?',
      ar: 'كيف تقارن أداء فروعك أو مواقع عملك؟',
    },
    options: [
      { fr: 'On ne compare pas', ar: 'لا نقارن بينها' },
      { fr: 'Au ressenti', ar: 'بالتقدير فقط' },
      { fr: 'Chiffre d’affaires mensuel par site', ar: 'مبيعات الشهر لكل فرع فقط' },
      { fr: 'Un écran résumé par site avec objectifs', ar: 'ملخص واحد لكل فرع مع أهداف واضحة' },
    ],
    leak: { fr: 'Sites suivis à l’aveugle', ar: 'فروع دون متابعة مقارنة' },
    fix: { fr: 'Comparer vos sites sur 3 chiffres chaque mois', ar: 'مقارنة الفروع شهرياً على 3 أرقام رئيسية' },
  },
  'M.shift_staff': {
    prompt: {
      fr: 'Comment planifiez-vous les équipes et horaires de travail ?',
      ar: 'كيف تخطط مناوبات وجداول عمل الموظفين؟',
    },
    options: [
      { fr: 'Décidé le jour même', ar: 'تُقرر في نفس اليوم' },
      { fr: 'Liste papier pour la semaine', ar: 'قائمة ورقية أسبوعية' },
      { fr: 'Planning partagé mais modifié souvent', ar: 'جدول مشترك يتغير باستمرار' },
      { fr: 'Planning publié une semaine avant selon la charge', ar: 'جدول يُنشر قبل أسبوع حسب ضغط العمل' },
    ],
    leak: { fr: 'Désordre dans les horaires', ar: 'فوضى في جداول المناوبات' },
    fix: { fr: 'Publier les plannings une semaine à l’avance', ar: 'نشر جدول العمل قبل أسبوع مسبقاً' },
  },
  'M.credit_sales': {
    prompt: {
      fr: 'Comment décidez-vous qui a droit au crédit client ?',
      ar: 'كيف تقرر من يحصل على البيع بالدين (الكريدي)؟',
    },
    options: [
      { fr: 'À quiconque le demande', ar: 'لكل من يطلبه' },
      { fr: 'Aux connaissances', ar: 'لمن أعرفهم فقط' },
      { fr: 'Une règle rarement respectée', ar: 'قاعدة موجودة لكنها لا تُطبق دائماً' },
      { fr: 'Plafond écrit par client, vérifié avant chaque vente', ar: 'سقف مكتوب لكل زبون يُفحص قبل كل بيع' },
    ],
    leak: { fr: 'Créances douteuses', ar: 'ديون متعثرة غير مضبوطة' },
    fix: { fr: 'Fixer un plafond de crédit écrit par client', ar: 'تحديد سقف دين مكتوب لكل زبون' },
  },
  'M.delivery': {
    prompt: {
      fr: 'Comment suivez-vous les livraisons chez vos clients ?',
      ar: 'كيف تتابع عمليات التسليم للزبائن؟',
    },
    options: [
      { fr: 'On ne suit pas', ar: 'لا نتابعها' },
      { fr: 'Par téléphone', ar: 'بالاتصال الهاتفي فقط' },
      { fr: 'Une liste de livraisons', ar: 'قائمة بالطلبيات المرسلة' },
      { fr: 'Chaque livraison a un statut et une preuve signée', ar: 'لكل تسليم حالة محددة وإثبات استلام موقع' },
    ],
    leak: { fr: 'Livraisons sans trace', ar: 'توصيلات دون تتبع أو إثبات' },
    fix: { fr: 'Donner un statut et une preuve à chaque livraison', ar: 'توثيق حالة كل توصيلة وإثبات تسليمها' },
  },
  'M.cash_heavy': {
    prompt: {
      fr: 'Comment contrôlez-vous les espèces dans votre entreprise ?',
      ar: 'كيف تراقب السيولة النقدية (الكاش) داخل شركتك؟',
    },
    options: [
      { fr: 'Le patron garde la caisse', ar: 'صاحب العمل يحتفظ بالمال مباشرة' },
      { fr: 'Comptée de temps en temps', ar: 'تُعدّ أحياناً فقط' },
      { fr: 'Comptée chaque jour, sans comparer aux ventes', ar: 'تُعدّ يومياً دون مطابقتها مع المبيعات' },
      { fr: 'Espèces comptées et comparées aux ventes chaque jour', ar: 'تُعدّ يومياً وتُطابق مع فواتير المبيعات' },
    ],
    leak: { fr: 'Pertes et écarts de caisse', ar: 'تسرب أو نقص في الصندوق' },
    fix: { fr: 'Comparer la caisse aux ventes chaque soir', ar: 'مطابقة الصندوق مع المبيعات نهاية كل يوم' },
  },
  'M.seasonal': {
    prompt: {
      fr: 'Comment préparez-vous vos saisons fortes et vos périodes calmes ?',
      ar: 'كيف تستعد لمواسم الذروة والفترات الهادئة؟',
    },
    options: [
      { fr: 'On réagit quand la saison arrive', ar: 'نتصرف عندما يبدأ الموسم فجأة' },
      { fr: 'Une idée vague', ar: 'فكرة عامة غير مكتوبة' },
      { fr: 'Un plan seulement pour la haute saison', ar: 'خطة لموسم الذروة فقط' },
      { fr: 'Un plan écrit pour les pics et les creux', ar: 'خطة مكتوبة لمواسم النشاط والهدوء معاً' },
    ],
    leak: { fr: 'Chocs de saisonnalité', ar: 'مفاجآت تقلب المواسم' },
    fix: { fr: 'Préparer prochaine haute et basse saison sur une page', ar: 'كتابة خطة للموسم القادم (الذروة والهدوء) في صفحة' },
  },
  'M.regulated': {
    prompt: {
      fr: 'Comment gardez-vous agréments, contrôles et documents obligatoires à jour ?',
      ar: 'كيف تحافظ على الرخص والفحوصات والوثائق القانونية محينة؟',
    },
    options: [
      { fr: 'On s’en occupe quand on nous le réclame', ar: 'نتحرك فقط عند التفتيش أو الطلب' },
      { fr: 'Une personne essaie de s’en souvenir', ar: 'شخص واحد يتذكرها شفهياً' },
      { fr: 'Une liste de dates rarement relue', ar: 'قائمة تواريخ لا تُراجع بانتظام' },
      { fr: 'Calendrier de conformité avec responsables et alertes', ar: 'جدول مواعيد مع مسؤولين وتنبيهات مسبقة' },
    ],
    leak: { fr: 'Risque d’infraction ou blocage', ar: 'مخاطر غياب الرخص أو التوقف' },
    fix: { fr: 'Créer un calendrier des échéances réglementaires', ar: 'إعداد جدول سنوي لتجديد الرخص والوثائق' },
  },
};
