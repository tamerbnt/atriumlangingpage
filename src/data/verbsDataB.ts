import { VerbEntry } from './verbsTypes';

export const VERBS_DATA_B: VerbEntry[] = [
  // ── OWNER & PEOPLE (4 Batch A + 4 Batch B = 8 verbs, 36 questions) ─────────
  {
    id: 'reorganise',
    familyId: 'owner-people',
    batch: 'A',
    index: '01',
    verb: { en: 'Reorganise', fr: 'Réorganiser', ar: 'إعادة التنظيم' },
    solution: {
      en: 'A business that runs by routine, not by you',
      fr: 'Une entreprise qui tourne par routine, pas grâce à votre présence',
      ar: 'شركة تسير بنظام وروتين، لا بمجهودك وحدك',
    },
    questions: [
      {
        en: 'If you stayed home for two weeks, who would run it?',
        fr: 'Si vous restiez chez vous deux semaines, qui la ferait tourner ?',
        ar: 'لو بقيت في المنزل أسبوعين، من سيدير الشركة؟',
      },
      {
        en: 'Where does work get stuck between order and delivery?',
        fr: 'Où le travail bloque-t-il entre la commande et la livraison ?',
        ar: 'أين يتعطل العمل بين الطلب والتسليم؟',
      },
      {
        en: 'Why does the same mistake keep coming back?',
        fr: 'Pourquoi la même erreur revient-elle chaque semaine ?',
        ar: 'لماذا يتكرر نفس الخطأ كل مرة؟',
      },
      {
        en: "Who decides when you're not there?",
        fr: 'Qui décide quand vous n’êtes pas là ?',
        ar: 'من يتخذ القرار في غيابك؟',
      },
      {
        en: 'What breaks if your best employee leaves tomorrow?',
        fr: 'Qu’est-ce qui casse si votre meilleur élément part demain ?',
        ar: 'ماذا يتوقف إذا غادر أفضل موظف لديك غداً؟',
      },
    ],
    ownerGets: {
      en: 'Roles, routines, a handover sheet',
      fr: 'Des rôles clairs, des routines, une fiche de passation',
      ar: 'أدوار واضحة، روتين عمل، وورقة تسليم المهام',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'delegate',
    familyId: 'owner-people',
    batch: 'A',
    index: '02',
    verb: { en: 'Delegate', fr: 'Déléguer', ar: 'التفويض' },
    solution: {
      en: 'Hand over the outcome, not the steps',
      fr: 'Confier le résultat attendu, pas chaque détail',
      ar: 'تسليم النتيجة المطلوبة، لا كل خطوة صغيرة',
    },
    questions: [
      {
        en: 'How many hours this week went to urgent problems?',
        fr: 'Combien d’heures cette semaine sont parties en urgences ?',
        ar: 'كم ساعة ضاعت هذا الأسبوع في إطفاء الحرائق المستعجلة؟',
      },
      {
        en: 'Which tasks can truly only you do?',
        fr: 'Quelles tâches ne peuvent vraiment être faites que par vous ?',
        ar: 'أي مهام لا يمكن لأحد سواك القيام بها حقاً؟',
      },
      {
        en: 'Do you recheck everything your team does?',
        fr: 'Revérifiez-vous absolument tout ce que fait votre équipe ?',
        ar: 'هل تعيد مراجعة كل ما ينجزه فريقك بنفسك؟',
      },
      {
        en: 'What would you do with ten free hours?',
        fr: 'Que feriez-vous avec dix heures libérées par semaine ?',
        ar: 'ماذا ستفعل بعشر ساعات إضافية كل أسبوع؟',
      },
      {
        en: 'What stops you from handing a task over?',
        fr: 'Qu’est-ce qui vous empêche vraiment de déléguer une tâche ?',
        ar: 'ما الذي يمنعك فعلاً من تسليم مهمة لفريقك؟',
      },
    ],
    ownerGets: {
      en: 'A delegation list and what-done-looks-like briefs',
      fr: 'Une liste à déléguer et des fiches de résultat attendu',
      ar: 'قائمة مهام للتفويض وبطاقات تعريف النتيجة المطلوبة',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'train',
    familyId: 'owner-people',
    batch: 'A',
    index: '03',
    verb: { en: 'Train', fr: 'Former', ar: 'التكوين' },
    solution: {
      en: 'Skills that stay when people leave',
      fr: 'Des savoir-faire qui restent même quand quelqu’un part',
      ar: 'مهارات تبقى في الشركة حتى لو غادر الموظفون',
    },
    questions: [
      {
        en: 'Does your team know what done looks like?',
        fr: 'Votre équipe sait-elle exactement à quoi ressemble un travail fini ?',
        ar: 'هل يعرف فريقك بدقة كيف يبدو العمل المكتمل؟',
      },
      {
        en: 'What does a new hire do on day one?',
        fr: 'Que fait concrètement une nouvelle recrue dès le premier jour ?',
        ar: 'ماذا يفعل الموظف الجديد في يومه الأول؟',
      },
      {
        en: 'How many times a day do you answer the same question?',
        fr: 'Combien de fois par jour répétez-vous la même réponse ?',
        ar: 'كم مرة في اليوم تجيب عن نفس السؤال؟',
      },
      {
        en: 'When did your team last learn something new?',
        fr: 'Quand votre équipe a-t-elle appris quelque chose de nouveau ?',
        ar: 'متى تعلّم فريقك مهارة جديدة آخر مرة؟',
      },
      {
        en: 'Who can do each job when someone is absent?',
        fr: 'Qui peut assurer chaque poste quand quelqu’un est absent ?',
        ar: 'من يغطي كل منصب عند غياب صاحبه؟',
      },
    ],
    ownerGets: {
      en: 'Checklists, a first-two-weeks plan, written answers, a backup per job',
      fr: 'Listes de contrôle, plan 15 jours, réponses écrites, un remplaçant par poste',
      ar: 'قوائم تحقق، خطة أول أسبوعين، إجابات مكتوبة، وبديل لكل منصب',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'hire',
    familyId: 'owner-people',
    batch: 'A',
    index: '04',
    verb: { en: 'Hire', fr: 'Recruter', ar: 'التوظيف' },
    solution: {
      en: 'The right people, kept',
      fr: 'Recruter les bonnes personnes et les garder',
      ar: 'استقطاب الأشخاص المناسبين والحفاظ عليهم',
    },
    questions: [
      {
        en: 'Who left this year, and what did it cost you?',
        fr: 'Qui est parti cette année, et combien cela vous a-t-il coûté ?',
        ar: 'من غادر هذه السنة، وكم كلّفك ذلك؟',
      },
      {
        en: 'Do you hire on a feeling or a written role?',
        fr: 'Recrutez-vous au feeling ou sur une fiche de poste écrite ?',
        ar: 'هل توظف بناءً على الانطباع أم على وصف وظيفي مكتوب؟',
      },
      {
        en: 'How do you know a team member is doing well?',
        fr: 'Comment savez-vous qu’un collaborateur travaille vraiment bien ?',
        ar: 'كيف تقيس أن الموظف يؤدي عمله جيداً؟',
      },
      {
        en: 'How do you reward good work?',
        fr: 'Comment récompensez-vous concrètement le bon travail ?',
        ar: 'كيف تكافئ العمل الجيد بوضوح؟',
      },
      {
        en: 'Do your people know how they can earn more or grow?',
        fr: 'Vos équipes savent-elles comment évoluer ou gagner plus ?',
        ar: 'هل يعرف فريقك كيف يمكنهم التطور أو زيادة دخلهم؟',
      },
    ],
    ownerGets: {
      en: 'Role sheets, a hiring checklist, weekly performance numbers',
      fr: 'Fiches de poste, grille de recrutement, suivi hebdomadaire',
      ar: 'بطاقات أدوار، قائمة توظيف، ومؤشرات أداء أسبوعية',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'align',
    familyId: 'owner-people',
    batch: 'B',
    index: '05',
    verb: { en: 'Align', fr: 'Aligner', ar: 'التوافق' },
    solution: {
      en: 'Partners and family pulling the same way',
      fr: 'Associés et famille tirant dans la même direction',
      ar: 'الشركاء والعائلة يعملون في اتجاه واحد',
    },
    questions: [
      {
        en: 'Do you and your partner agree where the business is going, in writing?',
        fr: 'Êtes-vous d’accord par écrit avec votre associé sur la direction ?',
        ar: 'هل اتفقت مع شريكك كتابياً إلى أين تتجه الشركة؟',
      },
      {
        en: 'Who decides what, and who has the last word?',
        fr: 'Qui décide de quoi, et qui a le dernier mot ?',
        ar: 'من يقرر ماذا، ومن يملك الكلمة الأخيرة؟',
      },
      {
        en: 'How are profits and pay split, and was it ever written down?',
        fr: 'Comment bénéfices et salaires sont-ils partagés — et est-ce écrit ?',
        ar: 'كيف تُقسّم الأرباح والرواتب، وهل ذلك موثق كتابياً؟',
      },
      {
        en: 'What happens if one of you wants out?',
        fr: 'Que se passe-t-il si l’un de vous veut se retirer ?',
        ar: 'ماذا يحدث إذا أراد أحد الشركاء الانسحاب؟',
      },
    ],
    ownerGets: {
      en: 'A partner agreement outline, decision rights, a meeting rhythm',
      fr: 'Un cadre d’accord associé, droits de décision, rythme de réunion',
      ar: 'إطار اتفاق شراكة، صلاحيات القرار، ووتيرة اجتماعات واضحة',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'hand-down',
    familyId: 'owner-people',
    batch: 'B',
    index: '06',
    verb: { en: 'Hand down', fr: 'Transmettre', ar: 'الاستمرارية' },
    solution: {
      en: 'A plan for who runs it next',
      fr: 'Un plan clair pour préparer la relève',
      ar: 'خطة واضحة لمن يقود الشركة بعدك',
    },
    questions: [
      {
        en: 'Who runs this business in five years?',
        fr: 'Qui dirigera cette entreprise dans cinq ans ?',
        ar: 'من سيقود هذه الشركة بعد خمس سنوات؟',
      },
      {
        en: 'What does the next person need to know that only you know?',
        fr: 'Que doit savoir le suivant que vous seul savez aujourd’hui ?',
        ar: 'ما الذي يجب أن يعرفه الخلف ولا تعرفه إلا أنت الآن؟',
      },
      {
        en: 'Have you told your family and your team the plan?',
        fr: 'Avez-vous partagé ce plan avec votre famille et votre équipe ?',
        ar: 'هل شاركت هذه الخطة مع عائلتك وفريقك؟',
      },
      {
        en: "What happens if you can't work for six months?",
        fr: 'Que se passe-t-il si vous ne pouvez pas travailler pendant six mois ?',
        ar: 'ماذا يحدث إذا توقفت عن العمل لستة أشهر؟',
      },
    ],
    ownerGets: {
      en: 'A succession plan, a knowledge-transfer list, an absence plan',
      fr: 'Un plan de relève, une liste de transfert, un plan d’absence',
      ar: 'خطة تعاقب قيادي، قائمة نقل المعرفة، وخطة غياب طارئ',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'decide',
    familyId: 'owner-people',
    batch: 'B',
    index: '07',
    verb: { en: 'Decide', fr: 'Décider', ar: 'اتخاذ القرار' },
    solution: {
      en: 'Decisions by numbers, not by mood',
      fr: 'Des décisions fondées sur les chiffres, pas sur l’humeur',
      ar: 'قرارات مبنية على الأرقام، لا على المزاج',
    },
    questions: [
      {
        en: 'How do you decide on a big spend: numbers or feeling?',
        fr: 'Décidez-vous d’une grosse dépense sur chiffres ou au ressenti ?',
        ar: 'كيف تقرر مصروفاً كبيراً: بالأرقام أم بالإحساس؟',
      },
      {
        en: 'How many decisions last week could someone else have made?',
        fr: 'Combien de décisions cette semaine auraient pu être prises par un autre ?',
        ar: 'كم قراراً الأسبوع الماضي كان بإمكان غيرك اتخاذه؟',
      },
      {
        en: "When did you last stop a project that wasn't working?",
        fr: 'Quand avez-vous arrêté un projet qui ne fonctionnait plus ?',
        ar: 'متى أوقفت آخر مرة مشروعاً لا يعطي نتيجة؟',
      },
      {
        en: "What do you do when you're stressed and must choose?",
        fr: 'Comment tranchez-vous quand vous êtes sous pression ?',
        ar: 'كيف تختار عندما تكون تحت ضغط كبير؟',
      },
    ],
    ownerGets: {
      en: 'A decision rule, spending limits, a weekly decision meeting',
      fr: 'Une règle de décision, des seuils d’achat, un point hebdomadaire',
      ar: 'قاعدة قرار، سقوف إنفاق، واجتماع قرارات أسبوعي',
    },
    suggestedPackage: 'retainer',
  },
  {
    id: 'rest',
    familyId: 'owner-people',
    batch: 'B',
    index: '08',
    verb: { en: 'Rest', fr: 'Souffler', ar: 'استعادة وقتك' },
    solution: {
      en: 'An owner who can step away',
      fr: 'Un dirigeant capable de décrocher sans tout bloquer',
      ar: 'صاحب عمل يستطيع الابتعاد قليلاً دون توقف الشركة',
    },
    questions: [
      {
        en: 'When did you last take a full day off?',
        fr: 'Quand avez-vous pris une vraie journée complète de repos ?',
        ar: 'متى أخذت آخر يوم راحة كامل؟',
      },
      {
        en: 'How many hours do you work in a normal week?',
        fr: 'Combien d’heures travaillez-vous lors d’une semaine normale ?',
        ar: 'كم ساعة تعمل في الأسبوع العادي؟',
      },
      {
        en: "What happens to the business when you're ill?",
        fr: 'Que devient l’activité quand vous tombez malade ?',
        ar: 'ماذا يحدث للعمل عندما تمرض؟',
      },
      {
        en: 'What would you change if you had to work half the time?',
        fr: 'Que changeriez-vous si vous deviez travailler deux fois moins ?',
        ar: 'ما الذي ستغيره لو اضطررت للعمل بنصف الوقت؟',
      },
    ],
    ownerGets: {
      en: 'A time plan, protected hours, a backup person',
      fr: 'Un agenda maîtrisé, des créneaux protégés, un relais clair',
      ar: 'خطة وقت، ساعات محمية، وشخص بديل واضح',
    },
    suggestedPackage: 'restructure',
  },

  // ── SYSTEMS & GROWTH (4 Batch A + 6 Batch B = 10 verbs, 44 questions) ───────
  {
    id: 'connect',
    familyId: 'systems-growth',
    batch: 'A',
    index: '01',
    verb: { en: 'Connect', fr: 'Relier', ar: 'الربط' },
    solution: {
      en: 'One system, one set of numbers',
      fr: 'Un seul système, un seul jeu de chiffres',
      ar: 'نظام واحد ومرجع واحد للأرقام',
    },
    questions: [
      {
        en: 'Which of your three tools has the real number?',
        fr: 'Lequel de vos trois outils détient le vrai chiffre ?',
        ar: 'أي أداة من أدواتك الثلاث تحتوي على الرقم الحقيقي؟',
      },
      {
        en: 'How many times do you type the same data twice?',
        fr: 'Combien de fois ressaisissez-vous la même donnée ?',
        ar: 'كم مرة تعيد إدخال نفس البيانات مرتين؟',
      },
      {
        en: 'When someone is absent, can anyone else find the information?',
        fr: 'Si quelqu’un s’absente, un autre retrouve-t-il l’information ?',
        ar: 'إذا غاب موظف، هل يجد غيره المعلومة بسهولة؟',
      },
      {
        en: 'Do you review your numbers every week?',
        fr: 'Passez-vous vos chiffres en revue chaque semaine ?',
        ar: 'هل تراجع أرقامك كل أسبوع؟',
      },
      {
        en: 'Do you learn about problems today or a month later?',
        fr: 'Découvrez-vous les problèmes aujourd’hui ou un mois plus tard ?',
        ar: 'هل تكتشف المشاكل اليوم أم بعد شهر؟',
      },
    ],
    ownerGets: {
      en: 'One system, a weekly review, a morning view',
      fr: 'Un outil unique, une revue hebdomadaire, une vue dès le matin',
      ar: 'نظام موحّد، مراجعة أسبوعية، ونظرة صباحية سريعة',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'anticipate',
    familyId: 'systems-growth',
    batch: 'A',
    index: '02',
    verb: { en: 'Anticipate', fr: 'Anticiper', ar: 'الاستباق' },
    solution: {
      en: 'See the slow months before they arrive',
      fr: 'Voir les mois creux arriver avant qu’ils ne frappent',
      ar: 'رؤية الأشهر الهادئة قبل وصولها',
    },
    questions: [
      {
        en: 'What happens when your slow months arrive?',
        fr: 'Que se passe-t-il quand vos mois creux arrivent ?',
        ar: 'ماذا يحدث عندما تأتي الأشهر البطيئة؟',
      },
      {
        en: 'Do you track signs that sales will drop?',
        fr: 'Suivez-vous des signaux annonçant une baisse des ventes ?',
        ar: 'هل تتابع مؤشرات تنبهك قبل انخفاض المبيعات؟',
      },
      {
        en: 'What would you do if a bigger competitor opened next door?',
        fr: 'Que feriez-vous si un concurrent plus gros ouvrait à côté ?',
        ar: 'ماذا ستفعل لو فتح منافس أكبر بجوارك؟',
      },
      {
        en: 'What is your plan if a key customer leaves?',
        fr: 'Quel est votre plan si un client majeur part ?',
        ar: 'ما خطتك إذا غادر زبون رئيسي؟',
      },
      {
        en: 'Do one or two customers make up most of your sales?',
        fr: 'Un ou deux clients pèsent-ils l’essentiel de votre chiffre ?',
        ar: 'هل يمثّل زبون أو اثنان أغلب مبيعاتك؟',
      },
    ],
    ownerGets: {
      en: 'A seasonal plan, early-warning signs, a customer-concentration check',
      fr: 'Un plan saisonnier, signaux d’alerte, vérification de dépendance client',
      ar: 'خطة موسمية، مؤشرات إنذار مبكر، وفحص تركز الزبائن',
    },
    suggestedPackage: 'retainer',
  },
  {
    id: 'grow',
    familyId: 'systems-growth',
    batch: 'A',
    index: '03',
    verb: { en: 'Grow', fr: 'Développer', ar: 'التوسّع' },
    solution: {
      en: "Grow what makes money and stop what doesn't",
      fr: 'Développer ce qui rapporte et couper ce qui coûte',
      ar: 'تنمية ما يربح وإيقاف ما يستنزفك',
    },
    questions: [
      {
        en: 'Which of your offers actually makes money?',
        fr: 'Laquelle de vos offres génère vraiment du bénéfice ?',
        ar: 'أي من عروضك يحقق ربحاً حقيقياً فعلاً؟',
      },
      {
        en: 'You opened a second branch: which one is winning?',
        fr: 'Vous avez ouvert une deuxième agence : laquelle gagne vraiment ?',
        ar: 'فتحت فرعاً ثانياً: أي فرع يربح أكثر حقاً؟',
      },
      {
        en: 'Is growth asking for more stock, people, and cash than you can handle?',
        fr: 'La croissance exige-t-elle plus de stock, d’équipe et de cash que prévu ?',
        ar: 'هل يطلب النمو مخزوناً وفريقاً وسيولة أكبر من قدرتك؟',
      },
      {
        en: 'What is your written plan for the next two years?',
        fr: 'Quel est votre plan écrit pour les deux prochaines années ?',
        ar: 'ما هي خطتك المكتوبة للعامين القادمين؟',
      },
      {
        en: 'If you could keep only three things, which would they be?',
        fr: 'Si vous ne gardiez que trois activités, lesquelles choisiriez-vous ?',
        ar: 'لو اضطررت للاحتفاظ بثلاثة أشياء فقط، ماذا ستختار؟',
      },
    ],
    ownerGets: {
      en: 'A focus decision, a branch template, a two-year plan',
      fr: 'Un cap net, un modèle de duplication d’agence, un plan à 2 ans',
      ar: 'قرار تركيز، نموذج موحد للفروع، وخطة لعامين',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'protect',
    familyId: 'systems-growth',
    batch: 'A',
    index: '04',
    verb: { en: 'Protect', fr: 'Protéger', ar: 'الحماية' },
    solution: {
      en: "Keep what you've built safe",
      fr: 'Mettre à l’abri ce que vous avez bâti',
      ar: 'حماية كل ما بنيته من الضياع أو النزاع',
    },
    questions: [
      {
        en: 'If your phone were lost today, what would you lose?',
        fr: 'Si vous perdiez votre téléphone aujourd’hui, que perdriez-vous ?',
        ar: 'لو ضاع هاتفك اليوم، ما الذي ستخسره؟',
      },
      {
        en: 'Who has access to your accounts and numbers?',
        fr: 'Qui a accès à vos comptes et vos chiffres ?',
        ar: 'من يملك صلاحية الدخول إلى حساباتك وأرقامك؟',
      },
      {
        en: 'Are your documents in order if someone asks today?',
        fr: 'Vos documents sont-ils prêts si on vous les demande aujourd’hui ?',
        ar: 'هل وثائقك مرتبة وجاهزة لو طُلبت منك اليوم؟',
      },
      {
        en: 'What happens to your records if your computer fails?',
        fr: 'Qu’advient-il de vos données si votre ordinateur tombe en panne ?',
        ar: 'ماذا يحدث لسجلاتك لو تعطّل حاسوبك فجأة؟',
      },
      {
        en: 'What happens when a customer or employee disputes something?',
        fr: 'Comment gérez-vous un litige client ou employé ?',
        ar: 'ماذا يحدث عند خلاف مع زبون أو موظف؟',
      },
    ],
    ownerGets: {
      en: 'A backup plan, an access list, a document folder, written agreements',
      fr: 'Sauvegardes, registre d’accès, dossier classé, accords écrits',
      ar: 'خطة نسخ احتياطي، قائمة صلاحيات، ملف وثائق، واتفاقات مكتوبة',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'fill',
    familyId: 'systems-growth',
    batch: 'B',
    index: '05',
    verb: { en: 'Fill', fr: 'Remplir', ar: 'رفع الإشغال' },
    solution: {
      en: 'Sell the hours and seats you already pay for',
      fr: 'Vendre les créneaux et places que vous payez déjà',
      ar: 'استثمار الساعات والمقاعد التي تدفع تكلفتها أصلاً',
    },
    sectorNote: {
      en: 'Clinics, salons, gyms & venues',
      fr: 'Cliniques, salons, salles & lieux',
      ar: 'العيادات، الصالونات، القاعات والفضاءات',
    },
    questions: [
      {
        en: 'How many hours, chairs, tables, or machines sat empty last week?',
        fr: 'Combien d’heures, chaises, tables ou machines sont restées vides ?',
        ar: 'كم ساعة أو كرسياً أو طاولة أو آلة بقيت فارغة الأسبوع الماضي؟',
      },
      {
        en: 'Which slots are always full and which always empty?',
        fr: 'Quels créneaux sont toujours pleins et lesquels toujours vides ?',
        ar: 'أي أوقات تكون ممتلئة دائماً وأيها فارغة دائماً؟',
      },
      {
        en: 'How many appointments or orders were no-shows?',
        fr: 'Combien de rendez-vous ou réservations n’ont pas été honorés ?',
        ar: 'كم موعداً أو حجزاً لم يحضر صاحبه؟',
      },
      {
        en: 'Do you price peak and slow times differently?',
        fr: 'Pratiquez-vous des tarifs différents entre heures pleines et creuses ?',
        ar: 'هل تسعّر أوقات الذروة والهدوء بشكل مختلف؟',
      },
    ],
    ownerGets: {
      en: 'A capacity map, a no-show rule, an off-peak offer',
      fr: 'Carte des capacités, règle anti-lapin, offre heures creuses',
      ar: 'خريطة الطاقة الاستيعابية، قاعدة منع الغياب، وعرض للأوقات الهادئة',
    },
    suggestedPackage: 'social-starter',
  },
  {
    id: 'deliver',
    familyId: 'systems-growth',
    batch: 'B',
    index: '06',
    verb: { en: 'Deliver', fr: 'Livrer', ar: 'جودة التسليم' },
    solution: {
      en: 'Work done right the first time',
      fr: 'Un travail bien fait dès la première fois',
      ar: 'عمل يُنجز بالشكل الصحيح من أول مرة',
    },
    questions: [
      {
        en: 'How many jobs did you do twice last month?',
        fr: 'Combien de tâches avez-vous dû refaire le mois dernier ?',
        ar: 'كم عملاً اضطررت لإعادته مرتين الشهر الماضي؟',
      },
      {
        en: 'How often do you miss the promised time?',
        fr: 'À quelle fréquence ratez-vous le délai promis ?',
        ar: 'كم مرة تتأخر عن الموعد المتفق عليه؟',
      },
      {
        en: 'Who checks the work before the customer sees it?',
        fr: 'Qui contrôle le travail avant que le client ne le voie ?',
        ar: 'من يراجع العمل قبل أن يراه الزبون؟',
      },
      {
        en: 'What do customers say right after delivery?',
        fr: 'Que disent vos clients juste après la livraison ?',
        ar: 'ماذا يقول الزبائن فور استلام العمل؟',
      },
    ],
    ownerGets: {
      en: 'A quality checklist, a rework log, a promised-time rule',
      fr: 'Checklist qualité, suivi des reprises, règle de délai garanti',
      ar: 'قائمة جودة، سجل للأعمال المعادة، وقاعدة للمواعيد',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'maintain',
    familyId: 'systems-growth',
    batch: 'B',
    index: '07',
    verb: { en: 'Maintain', fr: 'Entretenir', ar: 'الصيانة' },
    solution: {
      en: "Machines and premises that don't fail without warning",
      fr: 'Machines et locaux qui ne lâchent pas sans prévenir',
      ar: 'آلات ومقرات لا تتعطل دون إنذار',
    },
    sectorNote: {
      en: 'Industry, garages & fleets',
      fr: 'Industrie, ateliers & flottes',
      ar: 'الصناعة، الورشات والأسطول',
    },
    questions: [
      {
        en: 'How many hours did a machine or vehicle stand still last month?',
        fr: 'Combien d’heures une machine ou un véhicule est resté à l’arrêt ?',
        ar: 'كم ساعة توقفت آلة أو مركبة عن العمل الشهر الماضي؟',
      },
      {
        en: 'Is maintenance scheduled, or do you wait for a breakdown?',
        fr: 'La maintenance est-elle planifiée ou subie après la panne ?',
        ar: 'هل الصيانة مجدولة أم تنتظر حدوث العطل؟',
      },
      {
        en: 'Do you know repair cost per machine?',
        fr: 'Connaissez-vous le coût de réparation par machine ?',
        ar: 'هل تعرف تكلفة إصلاح كل آلة؟',
      },
      {
        en: 'Who owns the spare-parts list?',
        fr: 'Qui gère l’inventaire des pièces de rechange ?',
        ar: 'من المسؤول عن قائمة قطع الغيار؟',
      },
    ],
    ownerGets: {
      en: 'A maintenance calendar, a downtime log, a spare-parts list',
      fr: 'Calendrier préventif, journal des arrêts, stock pièces critiques',
      ar: 'جدول صيانة، سجل الأعطال، وقائمة قطع الغيار',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'formalise',
    familyId: 'systems-growth',
    batch: 'B',
    index: '08',
    verb: { en: 'Formalise', fr: 'Formaliser', ar: 'التنظيم القانوني' },
    solution: {
      en: 'Papers ready when anyone asks (with your accountant)',
      fr: 'Des dossiers prêts à tout moment (avec votre comptable)',
      ar: 'ملفاتك جاهزة دائماً عند أي طلب (مع محاسبك)',
    },
    questions: [
      {
        en: 'Do you issue an invoice for every sale?',
        fr: 'Émettez-vous une facture pour chaque vente ?',
        ar: 'هل تصدر فاتورة لكل عملية بيع؟',
      },
      {
        en: 'Are contracts written and signed by both sides?',
        fr: 'Les contrats sont-ils écrits et signés des deux côtés ?',
        ar: 'هل العقود مكتوبة وموقعة من الطرفين؟',
      },
      {
        en: 'Could your accountant produce your accounts today?',
        fr: 'Votre comptable pourrait-il sortir votre bilan dès aujourd’hui ?',
        ar: 'هل يستطيع محاسبك إخراج حساباتك اليوم؟',
      },
      {
        en: 'Which obligations are you unsure about?',
        fr: 'Sur quelles obligations avez-vous encore un doute ?',
        ar: 'ما هي الالتزامات التي لا تزال غير متأكد منها؟',
      },
    ],
    ownerGets: {
      en: 'An invoice habit, contract templates, an accountant checklist',
      fr: 'Routine facturation, modèles de contrats, dossier comptable',
      ar: 'روتين فواتير، نماذج عقود، وقائمة جاهزية للمحاسب',
    },
    suggestedPackage: 'diagnostic',
  },
  {
    id: 'coordinate',
    familyId: 'systems-growth',
    batch: 'B',
    index: '09',
    verb: { en: 'Coordinate', fr: 'Coordonner', ar: 'التنسيق' },
    solution: {
      en: "Instructions that don't get lost in chats",
      fr: 'Des consignes qui ne se perdent plus dans les groupes WhatsApp',
      ar: 'تعليمات لا تضيع وسط رسائل المجموعات',
    },
    questions: [
      {
        en: 'How many orders got lost in a WhatsApp group this month?',
        fr: 'Combien de commandes se sont perdues sur WhatsApp ce mois-ci ?',
        ar: 'كم طلباً ضاع داخل مجموعة واتساب هذا الشهر؟',
      },
      {
        en: 'Where do instructions live: in messages or in a system?',
        fr: 'Où vivent vos consignes : dans les messages ou dans un système ?',
        ar: 'أين تُحفظ التعليمات: في الرسائل أم داخل نظام؟',
      },
      {
        en: 'Do all branches get the same information at the same time?',
        fr: 'Toutes les agences reçoivent-elles la même info au même moment ?',
        ar: 'هل تصل نفس المعلومة لكل الفروع في نفس الوقت؟',
      },
      {
        en: 'How long do decisions wait for your reply?',
        fr: 'Combien de temps les équipes attendent-elles votre réponse ?',
        ar: 'كم تنتظر القرارات قبل أن يصل ردّك؟',
      },
    ],
    ownerGets: {
      en: 'One channel per job, a daily briefing, instruction templates',
      fr: 'Un canal par dossier, un briefing court, des consignes types',
      ar: 'قناة واحدة لكل مهمة، اجتماع يومي قصير، ونماذج تعليمات',
    },
    suggestedPackage: 'restructure',
  },
  {
    id: 'locate',
    familyId: 'systems-growth',
    batch: 'B',
    index: '10',
    verb: { en: 'Locate', fr: 'Implanter', ar: 'الموقع والمساحة' },
    solution: {
      en: 'Rent and space that fit the work',
      fr: 'Un loyer et un local adaptés au travail réel',
      ar: 'إيجار ومساحة تناسب طبيعة العمل',
    },
    sectorNote: {
      en: 'Retail, showrooms & hospitality',
      fr: 'Magasins, showrooms & accueil',
      ar: 'المحلات، المعارض والاستقبال',
    },
    questions: [
      {
        en: 'Does your rent fit what the space earns?',
        fr: 'Votre loyer correspond-il à ce que l’espace rapporte vraiment ?',
        ar: 'هل يتناسب إيجارك مع ما تحققه المساحة فعلاً؟',
      },
      {
        en: 'How many customers find you because of your location?',
        fr: 'Combien de clients entrent grâce à votre emplacement ?',
        ar: 'كم زبوناً يجدك بسبب موقعك؟',
      },
      {
        en: 'Is your space arranged for the work or just full?',
        fr: 'Votre espace est-il pensé pour le flux ou juste rempli ?',
        ar: 'هل مساحتك منظمة لتسهيل العمل أم فقط مكدّسة؟',
      },
      {
        en: 'Could a smaller or second site earn more?',
        fr: 'Un local plus compact ou un second point rapporterait-il plus ?',
        ar: 'هل قد يحقق موقع أصغر أو فرع ثانٍ ربحاً أكبر؟',
      },
    ],
    ownerGets: {
      en: 'A rent-to-sales check, a layout review, a site decision',
      fr: 'Ratio loyer/ventes, revue d’agencement, décision d’emplacement',
      ar: 'نسبة الإيجار للمبيعات، مراجعة الترتيب، وقرار الموقع',
    },
    suggestedPackage: 'diagnostic',
  },
];
