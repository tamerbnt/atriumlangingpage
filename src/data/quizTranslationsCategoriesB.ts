import type { QuestionLocalePack } from './quizTranslationsUniversal';

// Second 8 categories (48 questions) — FR & AR marked 'needs_review' until reviewed.
export const CATEGORY_TRANSLATIONS_B: Record<string, QuestionLocalePack> = {
  'medical_clinic.C1': {
    prompt: { fr: 'Combien de temps les patients attendent-ils en moyenne ?', ar: 'كم ينتظر المرضى في المتوسط؟' },
    options: [
      { fr: 'Plus d’1 heure', ar: 'أكثر من ساعة' },
      { fr: '30 à 60 minutes', ar: '30 إلى 60 دقيقة' },
      { fr: '15 à 30 minutes', ar: '15 إلى 30 دقيقة' },
      { fr: 'Moins de 15 minutes, mesuré', ar: 'أقل من 15 دقيقة مع قياس' },
    ],
    leak: { fr: 'Temps d’attente trop longs', ar: 'انتظار طويل للمرضى' },
    fix: { fr: 'Mesurer le temps d’attente réel pendant une semaine', ar: 'قياس وقت انتظار المرضى فعلياً لمدة أسبوع' },
  },
  'medical_clinic.C2': {
    prompt: { fr: 'Combien de patients inscrits ne viennent pas au rendez-vous ?', ar: 'كم من المرضى الحاجزين يتخلفون عن الموعد؟' },
    options: [
      { fr: 'Plus d’1 sur 5', ar: 'أكثر من 1 من كل 5' },
      { fr: 'Environ 1 sur 10', ar: 'حوالي 1 من كل 10' },
      { fr: 'Moins d’1 sur 10', ar: 'أقل من 1 من كل 10' },
      { fr: 'Moins d’1 sur 20, avec rappels envoyés', ar: 'أقل من 1 من كل 20 مع إرسال تذكيرات' },
    ],
    leak: { fr: 'Rendez-vous manqués', ar: 'مواعيد طبية ضائعة' },
    fix: { fr: 'Envoyer un rappel la veille de la consultation', ar: 'إرسال تذكير للمريض قبل الموعد بيوم' },
  },
  'medical_clinic.C3': {
    prompt: { fr: 'Comment sont gardés les dossiers patients ?', ar: 'كيف تُحفظ ملفات المرضى؟' },
    options: [
      { fr: 'Dossiers papier, parfois égarés', ar: 'ملفات ورقية تضيع أحياناً' },
      { fr: 'Papier plus quelques fichiers numériques', ar: 'ورقية مع بعض الملفات الرقمية' },
      { fr: 'Surtout numérique, accès non contrôlé', ar: 'رقمية غالباً دون ضبط صلاحيات الوصول' },
      { fr: 'Numérique sécurisé avec accès selon le rôle', ar: 'رقمية آمنة بصلاحيات دخول حسب الدور' },
    ],
    leak: { fr: 'Risque sur les dossiers', ar: 'مخاطر ضياع أو كشف الملفات' },
    fix: { fr: 'Passer les dossiers sur un outil sécurisé par rôle', ar: 'نقل الملفات إلى نظام آمن بصلاحيات محددة' },
  },
  'medical_clinic.C4': {
    prompt: { fr: 'Comment encaissez-vous consultations et remboursements ?', ar: 'كيف تحصّل أتعاب الفحوصات ومستحقات التأمين؟' },
    options: [
      { fr: 'Espèces pas toujours notées', ar: 'نقداً دون تسجيل دائم' },
      { fr: 'Noté sur papier', ar: 'مسجل على الورق' },
      { fr: 'Noté ; dossiers remboursés relancés tard', ar: 'مسجل لكن متابعة التعويضات متأخرة' },
      { fr: 'Chaque acte noté ; créances suivies jusqu’au règlement', ar: 'كل أتعاب مسجلة والمستحقات متابعة حتى الدفع' },
    ],
    leak: { fr: 'Actes ou remboursements perdus', ar: 'رسوم غير مسجلة أو متأخرة' },
    fix: { fr: 'Enregistrer chaque consultation et encaissement', ar: 'تسجيل كل استشارة طبية ومقابلها المالي' },
  },
  'medical_clinic.C5': {
    prompt: { fr: 'Comment gérez-vous médicaments et consommables ?', ar: 'كيف تدير الأدوية والمستلزمات الطبية؟' },
    options: [
      { fr: 'On s’en aperçoit quand il n’y en a plus', ar: 'ننتبه عند نفادها فقط' },
      { fr: 'Comptés de temps en temps', ar: 'تُعدّ من حين لآخر' },
      { fr: 'Liste de stock ; péremptions vues parfois', ar: 'قائمة مخزون مع فحص الصلاحية أحياناً' },
      { fr: 'Stock et péremptions suivis avec alertes de commande', ar: 'تتبع المخزون والصلاحية مع تنبيهات إعادة الطلب' },
    ],
    leak: { fr: 'Ruptures et produits périmés', ar: 'انقطاع المستلزمات أو انتهاء صلاحيتها' },
    fix: { fr: 'Contrôler les dates de péremption chaque mois', ar: 'فحص تواريخ الصلاحية شهرياً' },
  },
  'medical_clinic.C6': {
    prompt: { fr: 'Comment suivez-vous les patients chroniques ou réguliers ?', ar: 'كيف تتابع المرضى الدائمين أو أصحاب الأمراض المزمنة؟' },
    options: [
      { fr: 'Ils reviennent d’eux-mêmes', ar: 'يعودون من تلقاء أنفسهم' },
      { fr: 'On en appelle certains', ar: 'نتصل ببعضهم' },
      { fr: 'Liste de rappel tenue à la main', ar: 'قائمة تذكير يدوية' },
      { fr: 'Calendrier de rappel avec messages automatiques', ar: 'جدول متابعة مع تذكيرات تلقائية للمراجعة' },
    ],
    leak: { fr: 'Suivis médicaux perdus', ar: 'انقطاع متابعة المرضى' },
    fix: { fr: 'Tenir une liste de rappel pour les patients suivis', ar: 'إنشاء قائمة تذكير لمرضى المتابعة الدورية' },
  },

  'auto_garage.C1': {
    prompt: { fr: 'Comment enregistrez-vous un véhicule à son arrivée ?', ar: 'كيف تسجل السيارة عند دخولها الورشة؟' },
    options: [
      { fr: 'À l’oral', ar: 'شفهياً فقط' },
      { fr: 'Nom et matricule sur papier', ar: 'الاسم والترقيم على ورقة' },
      { fr: 'Ordre de réparation, sans photos ni check-list', ar: 'أمر تصليح دون صور أو قائمة فحص' },
      { fr: 'Ordre de réparation signé avec photos', ar: 'أمر تصليح موقع مع صور الحالة' },
    ],
    leak: { fr: 'Litiges à la réception', ar: 'خلافات عند استلام أو تسليم السيارة' },
    fix: { fr: 'Utiliser une fiche d’entrée signée avec photos', ar: 'اعتماد استمارة استلام موقعة مع صور' },
  },
  'auto_garage.C2': {
    prompt: { fr: 'Quand le client valide-t-il les réparations supplémentaires ?', ar: 'متى يوافق الزبون على الأعمال الإضافية؟' },
    options: [
      { fr: 'Une fois que c’est déjà fait', ar: 'بعد إنجازها' },
      { fr: 'Par téléphone, sans trace', ar: 'بالهاتف دون أي توثيق' },
      { fr: 'Par téléphone, noté', ar: 'بالهاتف مع تدوين ملاحظة' },
      { fr: 'Devis écrit validé avant tout travail en plus', ar: 'موافقة مكتوبة على السعر قبل البدء بأي عمل إضافي' },
    ],
    leak: { fr: 'Travaux en plus contestés ou impayés', ar: 'أعمال إضافية غير مدفوعة أو مرفوضة' },
    fix: { fr: 'Ne jamais faire d’extra sans accord écrit', ar: 'عدم بدء أي عمل إضافي دون موافقة مكتوبة' },
  },
  'auto_garage.C3': {
    prompt: { fr: 'Combien de temps les voitures attendent-elles (pièces, accord, place) ?', ar: 'كم تبقى السيارات منتظرة (قطع غيار، موافقة، مكان)؟' },
    options: [
      { fr: 'Beaucoup attendent des jours sans nouvelles', ar: 'كثير منها ينتظر أياماً دون تحديث' },
      { fr: 'Retards fréquents', ar: 'التأخيرات شائعة' },
      { fr: 'On repère les gros blocages', ar: 'نتابع التأخيرات الرئيسية' },
      { fr: 'Chaque véhicule a un statut et un délai annoncé', ar: 'لكل سيارة حالة واضحة وموعد تسليم محدد' },
    ],
    leak: { fr: 'Rotation lente en atelier', ar: 'بطء إنجاز السيارات في الورشة' },
    fix: { fr: 'Donner un statut et une heure promise à chaque voiture', ar: 'تحديد حالة وموعد تسليم لكل سيارة' },
  },
  'auto_garage.C4': {
    prompt: { fr: 'Comment chiffrez-vous pièces et main-d’œuvre ?', ar: 'كيف تسعّر قطع الغيار واليد العاملة؟' },
    options: [
      { fr: 'Selon le client', ar: 'حسب الزبون' },
      { fr: 'Tarifs fixes jamais mis à jour', ar: 'أسعار ثابتة غير محينة' },
      { fr: 'Tarif horaire clair ; marge pièces variable', ar: 'تسعيرة يد عاملة واضحة وهامش القطع متغير' },
      { fr: 'Tarif main-d’œuvre et marge pièces vérifiés par dossier', ar: 'فحص سعر اليد العاملة وهامش القطع في كل عملية' },
    ],
    leak: { fr: 'Pertes de marge sur pièces et temps', ar: 'تسرب الهامش في القطع واليد العاملة' },
    fix: { fr: 'Fixer un taux horaire et une règle de marge pièces', ar: 'تحديد تسعيرة واضحة لليد العاملة وهامش القطع' },
  },
  'auto_garage.C5': {
    prompt: { fr: 'Quel suivi faites-vous après une réparation ?', ar: 'كيف تتابع الزبون بعد انتهاء التصليح؟' },
    options: [
      { fr: 'Aucun', ar: 'لا شيء' },
      { fr: 'Les clients reviennent par hasard', ar: 'يعودون بالصدفة' },
      { fr: 'On appelle parfois pour la vidange suivante', ar: 'نتصل أحياناً بموعد الصيانة القادمة' },
      { fr: 'Rappels entretien selon kilométrage ou date', ar: 'تذكير بالصيانة حسب الكيلومتراج أو التاريخ' },
    ],
    leak: { fr: 'Clients non fidélisés pour l’entretien', ar: 'غياب عودة الزبائن للصيانة الدورية' },
    fix: { fr: 'Envoyer un rappel pour le prochain entretien', ar: 'إرسال تذكير بموعد الصيانة القادمة' },
  },
  'auto_garage.C6': {
    prompt: { fr: 'Comment gérez-vous les retours atelier (réparations refaites) ?', ar: 'كيف تتعامل مع الأعطال العائدة (إعادة التصليح)؟' },
    options: [
      { fr: 'On refait gratuitement sans noter', ar: 'نعيد تصليحها مجاناً دون تسجيل' },
      { fr: 'On en note quelques-uns', ar: 'ندوّن بعضها' },
      { fr: 'Notés, sans analyser la cause', ar: 'مسجلة دون تحليل السبب' },
      { fr: 'Enregistrés avec cause et revus chaque mois', ar: 'مسجلة مع السبب وتُراجع شهرياً' },
    ],
    leak: { fr: 'Réparations à refaire', ar: 'تكرار نفس أعطال التصليح' },
    fix: { fr: 'Noter chaque retour atelier et sa cause', ar: 'تسجيل كل حالة عودة وسببها الحقيقي' },
  },

  'real_estate.C1': {
    prompt: { fr: 'En combien de temps répondez-vous à une demande sur un bien ?', ar: 'ما سرعة ردك على استفسار حول عقار؟' },
    options: [
      { fr: 'Le lendemain ou plus tard', ar: 'في اليوم التالي أو بعده' },
      { fr: 'Le jour même', ar: 'في نفس اليوم' },
      { fr: 'Sous 1 heure', ar: 'خلال ساعة' },
      { fr: 'Sous 15 minutes, tout enregistré', ar: 'خلال 15 دقيقة مع تسجيل كل طلب' },
    ],
    leak: { fr: 'Réponse trop lente aux demandes', ar: 'تأخر الرد على طلبات العقار' },
    fix: { fr: 'Répondre à chaque demande en moins de 15 minutes', ar: 'الرد على كل استفسار خلال 15 دقيقة' },
  },
  'real_estate.C2': {
    prompt: { fr: 'Comment suivez-vous les contacts qui n’achètent ou ne louent pas tout de suite ?', ar: 'كيف تتابع المهتمين الذين لا يشترون أو يستأجرون فوراً؟' },
    options: [
      { fr: 'On laisse tomber', ar: 'نتركهم وننساهم' },
      { fr: 'On appelle une seule fois', ar: 'نتصل مرة واحدة فقط' },
      { fr: 'On appelle quelques fois', ar: 'نتصل بهم بضع مرات' },
      { fr: 'Relance planifiée sur plusieurs mois et suivie', ar: 'خطة متابعة ممتدة لأشهر ومسجلة' },
    ],
    leak: { fr: 'Contacts chauds abandonnés', ar: 'ضياع زبائن مهتمين' },
    fix: { fr: 'Relancer chaque prospect à 3, 7 et 30 jours', ar: 'متابعة كل مهتم بعد 3 و7 و30 يوماً' },
  },
  'real_estate.C3': {
    prompt: { fr: 'Comment gérez-vous vos mandats et annonces de biens ?', ar: 'كيف تدير عقود الوساطة وقائمة العقارات المعروضة؟' },
    options: [
      { fr: 'Discussions et mémoire', ar: 'في المحادثات والذاكرة' },
      { fr: 'Papier ou tableau avec doublons', ar: 'ورق أو جدول مع تكرار وأخطاء' },
      { fr: 'Une liste mise à jour en partie', ar: 'قائمة واحدة محدثة جزئياً' },
      { fr: 'Un outil avec mandats, statuts et dates d’échéance', ar: 'نظام واحد للاتفاقيات وحالة العقار وتاريخ الانتهاء' },
    ],
    leak: { fr: 'Annonces obsolètes ou perdues', ar: 'عقارات قديمة أو ضائعة في المتابعة' },
    fix: { fr: 'Mettre chaque mandat dans une liste avec sa date de fin', ar: 'حفظ كل عقد في قائمة واحدة مع تاريخ انتهائه' },
  },
  'real_estate.C4': {
    prompt: { fr: 'Comment suivez-vous vos commissions et encaissements ?', ar: 'كيف تتابع العمولات والمدفوعات؟' },
    options: [
      { fr: 'De mémoire', ar: 'من الذاكرة' },
      { fr: 'Dans un carnet', ar: 'في دفتر' },
      { fr: 'Tableau mis à jour avec retard', ar: 'جدول يتأخر تحديثه' },
      { fr: 'Chaque affaire notée avec commission et date prévue', ar: 'كل صفقة مسجلة بقيمة العمولة وتاريخ الاستحقاق' },
    ],
    leak: { fr: 'Commissions oubliées ou en retard', ar: 'عمولات غير محصلة أو منسية' },
    fix: { fr: 'Noter chaque transaction et le statut de sa commission', ar: 'تسجيل كل صفقة وحالة تحصيل عمولتها' },
  },
  'real_estate.C5': {
    prompt: { fr: 'Comment faites-vous la publicité de vos biens ?', ar: 'كيف تعلن عن العقارات المعروضة لديك؟' },
    options: [
      { fr: 'Sites gratuits uniquement, sans suivi', ar: 'مواقع مجانية فقط دون قياس' },
      { fr: 'Posts sociaux sans suivi', ar: 'منشورات دون تتبع' },
      { fr: 'Plusieurs canaux ; sources notées parfois', ar: 'عدة قنوات مع تتبع المصدر أحياناً' },
      { fr: 'Belles photos, sources suivies, coût par contact connu', ar: 'صور احترافية وتتبع المصدر وتكلفة كل مهتم' },
    ],
    leak: { fr: 'Publicité immobilière peu rentable', ar: 'تسويق عقاري غير مضبوط النتائج' },
    fix: { fr: 'Noter quel canal amène chaque visite', ar: 'تسجيل القناة التي جلبت كل زبون' },
  },
  'real_estate.C6': {
    prompt: { fr: 'Comment mesurez-vous le passage de demande à visite puis à vente ?', ar: 'كيف تقيس التحول من استفسار إلى معاينة ثم صفقة؟' },
    options: [
      { fr: 'On ne compte pas', ar: 'لا نحسب ذلك' },
      { fr: 'Idée approximative', ar: 'فكرة تقريبية فقط' },
      { fr: 'Compté une fois par mois', ar: 'يُعدّ شهرياً' },
      { fr: 'Demandes, visites, offres et signatures suivies par agent', ar: 'إحصاء الطلبات والزيارات والعروض والصفقات لكل وسيط' },
    ],
    leak: { fr: 'Taux de transformation inconnu', ar: 'نسبة إغلاق الصفقات غير معروفة' },
    fix: { fr: 'Compter demandes, visites et ventes chaque mois', ar: 'عدّ الاستفسارات والمعاينات والصفقات شهرياً' },
  },

  'manufacturing_production.C1': {
    prompt: { fr: 'Comment connaissez-vous le coût réel de chaque produit fabriqué ?', ar: 'كيف تعرف التكلفة الحقيقية لكل منتج تصنّعه؟' },
    options: [
      { fr: 'Prix copié sur la concurrence ou au feeling', ar: 'نقلد سعر المنافس أو نقدّر' },
      { fr: 'Coût des matières seulement', ar: 'تكلفة المواد الأولية فقط' },
      { fr: 'Matières et main-d’œuvre estimées', ar: 'تقدير المواد واليد العاملة فقط' },
      { fr: 'Matières, main-d’œuvre et frais fixes comptés par produit', ar: 'حساب المواد والعمل والمصاريف الثابتة لكل منتج' },
    ],
    leak: { fr: 'Coût de revient inconnu', ar: 'التكلفة الحقيقية للمنتج غير معروفة' },
    fix: { fr: 'Calculer le coût complet de vos 5 produits principaux', ar: 'حساب التكلفة الكاملة لأهم 5 منتجات' },
  },
  'manufacturing_production.C2': {
    prompt: { fr: 'Comment planifiez-vous la fabrication ?', ar: 'كيف تخطط للإنتاج؟' },
    options: [
      { fr: 'Selon les commandes du jour ; urgence permanente', ar: 'حسب ما يصل يومياً وبضغط مستمر' },
      { fr: 'Plan de la semaine sur papier', ar: 'خطة أسبوعية على الورق' },
      { fr: 'Un plan qui change tout le temps', ar: 'خطة تتغير باستمرار' },
      { fr: 'Ordres de fabrication datés et capacité vérifiée', ar: 'أوامر تصنيع بتاريخ واضح مع التحقق من الطاقة' },
    ],
    leak: { fr: 'Production désorganisée', ar: 'فوضى في تخطيط الإنتاج' },
    fix: { fr: 'Émettre un ordre écrit pour chaque série ou commande', ar: 'إصدار أمر تصنيع مكتوب لكل دفعة أو طلبية' },
  },
  'manufacturing_production.C3': {
    prompt: { fr: 'Comment repérez-vous les défauts de fabrication ?', ar: 'كيف تكتشف عيوب التصنيع؟' },
    options: [
      { fr: 'Ce sont les clients qui nous le disent', ar: 'الزبائن يخبروننا بها بعد التسليم' },
      { fr: 'Un dernier coup d’œil par une personne', ar: 'فحص أخير سريع من شخص واحد' },
      { fr: 'Une fiche de contrôle à la fin', ar: 'قائمة فحص في النهاية فقط' },
      { fr: 'Contrôles à chaque étape avec résultats notés', ar: 'فحوصات في كل مرحلة مع تسجيل النتائج' },
    ],
    leak: { fr: 'Défauts livrés aux clients', ar: 'وصول منتجات معيبة للزبون' },
    fix: { fr: 'Ajouter un contrôle à mi-parcours et en fin de fabrication', ar: 'إضافة فحص جودة في منتصف ونهاية التصنيع' },
  },
  'manufacturing_production.C4': {
    prompt: { fr: 'Quelle quantité de matière première est perdue ou gâchée ?', ar: 'ما حجم المواد الأولية المهدرة في الإنتاج؟' },
    options: [
      { fr: 'On ne mesure jamais', ar: 'لا نقيسه أبداً' },
      { fr: 'Beaucoup', ar: 'كثير' },
      { fr: 'Mesuré de temps en temps', ar: 'يُقاس أحياناً' },
      { fr: 'Taux de perte suivi par lot et réduit', ar: 'نسبة الهدر مسجلة لكل دفعة ونعمل على تقليصها' },
    ],
    leak: { fr: 'Pertes de matière première', ar: 'هدر كبير في المواد الأولية' },
    fix: { fr: 'Mesurer les chutes et pertes sur les 5 prochains lots', ar: 'قياس الهدر في الـ 5 طلبيات القادمة' },
  },
  'manufacturing_production.C5': {
    prompt: { fr: 'À quelle fréquence livrez-vous les commandes dans les délais ?', ar: 'كم مرة تُسلم الطلبيات في الموعد المحدد؟' },
    options: [
      { fr: 'Moins de la moitié', ar: 'أقل من النصف' },
      { fr: 'Environ 60 à 70 %', ar: 'حوالي 60% إلى 70%' },
      { fr: 'Environ 80 %', ar: 'حوالي 80%' },
      { fr: 'Plus de 90 %, mesuré', ar: 'أكثر من 90% مع متابعة' },
    ],
    leak: { fr: 'Retards de livraison', ar: 'تأخر في تسليم الطلبيات' },
    fix: { fr: 'Annoncer les délais d’après le planning atelier réel', ar: 'إعطاء مواعيد التسليم حسب جدول الإنتاج الفعلي' },
  },
  'manufacturing_production.C6': {
    prompt: { fr: 'Comment contrôlez-vous vos matières premières et délais fournisseurs ?', ar: 'كيف تراقب المواد الأولية ومواعيد الموردين؟' },
    options: [
      { fr: 'On tombe en rupture par surprise', ar: 'تنفد فجأة دون إنذار' },
      { fr: 'On rachète quand ça baisse', ar: 'نشتري عندما تقل الكمية' },
      { fr: 'Liste de stock avec des écarts', ar: 'قائمة مخزون فيها أخطاء' },
      { fr: 'Seuils de commande et délais fournisseurs suivis', ar: 'حدود إعادة الطلب وآجال الموردين مضبوطة' },
    ],
    leak: { fr: 'Ruptures de matières', ar: 'توقف بسبب نفاد المواد الأولية' },
    fix: { fr: 'Fixer un seuil d’alerte sur vos 10 matières critiques', ar: 'تحديد حد أدنى لأهم 10 مواد أولية' },
  },

  'legal_accounting.C1': {
    prompt: { fr: 'Comment suivez-vous vos délais légaux et audiences ?', ar: 'كيف تتابع المواعيد القانونية والجلسات؟' },
    options: [
      { fr: 'Mémoire et agenda papier', ar: 'الذاكرة ومفكرة ورقية' },
      { fr: 'Rappels sur téléphone', ar: 'تنبيهات في الهاتف الشخصي' },
      { fr: 'Calendrier partagé ; oublis rares mais possibles', ar: 'تقويم مشترك مع احتمالية سهو أحياناً' },
      { fr: 'Calendrier central avec alertes et remplaçant prévu', ar: 'تقويم مركزي بتنبيهات مسبقة وشخص بديل' },
    ],
    leak: { fr: 'Risque de délai manqué', ar: 'خطر تفويت موعد أو جلسة' },
    fix: { fr: 'Mettre chaque échéance dans un calendrier central avec alerte', ar: 'تسجيل كل موعد في تقويم موحد مع تنبيهات' },
  },
  'legal_accounting.C2': {
    prompt: { fr: 'Comment suivez-vous le temps facturable sur vos dossiers ?', ar: 'كيف تتابع الساعات القابلة للفوترة في الملفات؟' },
    options: [
      { fr: 'On ne le suit pas', ar: 'لا نتابعها' },
      { fr: 'Estimé en fin de dossier', ar: 'تُقدر عند إغلاق الملف' },
      { fr: 'Fiches remplies en retard', ar: 'تُسجل متأخرة' },
      { fr: 'Temps noté chaque jour par dossier', ar: 'تُسجل يومياً لكل ملف' },
    ],
    leak: { fr: 'Heures travaillées non facturées', ar: 'ساعات عمل غير مفوترة' },
    fix: { fr: 'Noter le temps passé chaque jour par dossier', ar: 'تسجيل الوقت المستغرق يومياً لكل ملف' },
  },
  'legal_accounting.C3': {
    prompt: { fr: 'En combien de temps vos honoraires sont-ils encaissés ?', ar: 'ما سرعة تحصيل الأتعاب؟' },
    options: [
      { fr: 'Souvent impayés pendant des mois', ar: 'تبقى غير مدفوعة لأشهر' },
      { fr: 'Encaissés seulement à la fin', ar: 'تُحصّل عند نهاية الملف فقط' },
      { fr: 'Une avance pour certains clients', ar: 'تسبيق لبعض الزبائن فقط' },
      { fr: 'Provision au départ ; factures envoyées à échéance', ar: 'تسبيق قبل البدء وفواتير في مواعيدها' },
    ],
    leak: { fr: 'Honoraires payés tard', ar: 'تأخر تحصيل الأتعاب' },
    fix: { fr: 'Prendre une avance avant d’ouvrir le dossier', ar: 'أخذ تسبيق قبل فتح أي ملف' },
  },
  'legal_accounting.C4': {
    prompt: { fr: 'Comment sont classés les dossiers clients ?', ar: 'كيف تُنظم ملفات الزبائن؟' },
    options: [
      { fr: 'Piles de papier', ar: 'أكوام أوراق' },
      { fr: 'Chemises par client, difficiles à retrouver', ar: 'ملفات لكل زبون يصعب إيجادها' },
      { fr: 'Mélange de papier et numérique', ar: 'خليط من الورق والرقمي' },
      { fr: 'Un seul système avec classement type et droits d’accès', ar: 'نظام واحد بهيكلة موحدة وصلاحيات محددة' },
    ],
    leak: { fr: 'Pièces perdues ou temps de recherche', ar: 'ضياع وثائق أو بطء الوصول إليها' },
    fix: { fr: 'Adopter le même plan de classement pour tout dossier', ar: 'توحيد طريقة ترتيب المجلدات لكل ملف' },
  },
  'legal_accounting.C5': {
    prompt: { fr: 'Comment trouvez-vous et gardez-vous vos clients ?', ar: 'كيف تجذب الزبائن وتحافظ عليهم؟' },
    options: [
      { fr: 'Recommandations uniquement', ar: 'التوصيات فقط' },
      { fr: 'Recommandations et quelques annonces', ar: 'توصيات وبعض الإعلانات' },
      { fr: 'Réseau actif mais non suivi', ar: 'شبكة علاقات غير متابعة' },
      { fr: 'Sources suivies et relance régulière des anciens clients', ar: 'تتبع مصادر الإحالة والتواصل الدوري مع الزبائن السابقين' },
    ],
    leak: { fr: 'Clientèle non entretenue', ar: 'عدم متابعة قاعدة الزبائن' },
    fix: { fr: 'Reprendre contact avec vos anciens clients deux fois par an', ar: 'التواصل مع الزبائن السابقين مرتين في السنة' },
  },
  'legal_accounting.C6': {
    prompt: { fr: 'Comment le travail est-il réparti entre associés et collaborateurs ?', ar: 'كيف يتوزع العمل بين الشركاء والمساعدين؟' },
    options: [
      { fr: 'Les associés font tout', ar: 'الشركاء ينجزون كل شيء' },
      { fr: 'Délégué au coup par coup', ar: 'تفويض عشوائي حسب الظرف' },
      { fr: 'Répartition claire mais non relue', ar: 'توزيع واضح دون مراجعة' },
      { fr: 'Répartition écrite avec validation prévue', ar: 'توزيع مكتوب مع إشراف ومراجعة محددة' },
    ],
    leak: { fr: 'Surcharge des associés', ar: 'ضغط عمل زائد على الشركاء' },
    fix: { fr: 'Écrire qui fait quoi sur chaque type de dossier', ar: 'تحديد مهام كل فرد كتابياً حسب نوع الملف' },
  },

  'logistics_delivery.C1': {
    prompt: { fr: 'Combien de livraisons réussissent dès le premier passage ?', ar: 'كم من عمليات التوصيل تنجح من المحاولة الأولى؟' },
    options: [
      { fr: 'Moins de 70 %', ar: 'أقل من 70%' },
      { fr: '70 à 80 %', ar: '70% إلى 80%' },
      { fr: '80 à 90 %', ar: '80% إلى 90%' },
      { fr: 'Plus de 90 %, avec motifs d’échec notés', ar: 'أكثر من 90% مع تسجيل أسباب الفشل' },
    ],
    leak: { fr: 'Livraisons échouées', ar: 'فشل التوصيل من المرة الأولى' },
    fix: { fr: 'Noter la raison de chaque livraison échouée', ar: 'تسجيل سبب كل عملية توصيل فاشلة' },
  },
  'logistics_delivery.C2': {
    prompt: { fr: 'Comment encaissez-vous et vérifiez-vous les paiements à la livraison ?', ar: 'كيف تحصّل وتراجع أموال الدفع عند الاستلام؟' },
    options: [
      { fr: 'Les livreurs gardent l’argent plusieurs jours', ar: 'السائقون يحتفظون بالمال لأيام' },
      { fr: 'Compté une fois par semaine', ar: 'يُعدّ مرة في الأسبوع' },
      { fr: 'Compté chaque jour ; des écarts parfois', ar: 'يُعدّ يومياً مع بعض الفروقات' },
      { fr: 'Caisse de chaque livreur vérifiée chaque soir ; écarts traités', ar: 'مطابقة نقدية لكل سائق كل مساء ومعالجة الفروقات' },
    ],
    leak: { fr: 'Pertes sur paiements à la livraison', ar: 'خسائر في تحصيل مبالغ التوصيل' },
    fix: { fr: 'Faire le point caisse de chaque livreur tous les soirs', ar: 'مطابقة حساب كل سائق نهاية كل يوم' },
  },
  'logistics_delivery.C3': {
    prompt: { fr: 'Comment organisez-vous les tournées et trajets ?', ar: 'كيف تخطط خطوط السير والرحلات؟' },
    options: [
      { fr: 'Les chauffeurs choisissent', ar: 'السائقون يختارون بأنفسهم' },
      { fr: 'Le répartiteur fait de tête', ar: 'المسؤول يوزع من الذاكرة' },
      { fr: 'Liste sur papier ou tableur', ar: 'خطة على الورق أو جدول' },
      { fr: 'Tournées du jour planifiées par zone et charge', ar: 'مسارات يومية مخططة حسب المنطقة والحمولة' },
    ],
    leak: { fr: 'Kilomètres et carburant perdus', ar: 'هدر في المسافات والوقود' },
    fix: { fr: 'Grouper les tournées du jour par zone', ar: 'تنظيم المسارات اليومية حسب المناطق' },
  },
  'logistics_delivery.C4': {
    prompt: { fr: 'Connaissez-vous votre coût par livraison ?', ar: 'هل تعرف تكلفة كل توصيلة؟' },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'Carburant et salaire seulement', ar: 'الوقود والراتب فقط' },
      { fr: 'Estimé par tournée', ar: 'تقدير عام لكل رحلة' },
      { fr: 'Suivi par zone et par chauffeur', ar: 'محسوبة حسب المنطقة وحسب السائق' },
    ],
    leak: { fr: 'Coût de livraison inconnu', ar: 'تكلفة التوصيل غير معروفة' },
    fix: { fr: 'Calculer le coût par colis sur vos 3 zones principales', ar: 'حساب تكلفة التوصيل لأهم 3 مناطق' },
  },
  'logistics_delivery.C5': {
    prompt: { fr: 'Comment informez-vous vos clients de l’avancement du colis ?', ar: 'كيف تزود الزبائن بتحديثات التوصيل؟' },
    options: [
      { fr: 'Ce sont eux qui appellent', ar: 'الزبائن هم من يتصلون بنا' },
      { fr: 'Un message une fois livré', ar: 'رسالة بعد التسليم فقط' },
      { fr: 'Mises à jour de temps en temps', ar: 'إشعارات أحياناً' },
      { fr: 'Messages automatiques et preuve de livraison', ar: 'تحديثات تلقائية مع إثبات التسليم' },
    ],
    leak: { fr: 'Appels incessants des clients', ar: 'كثرة مكالمات الزبائن للاستفسار' },
    fix: { fr: 'Envoyer un message au départ et à la livraison', ar: 'إرسال إشعار عند الاستلام وعند التوصيل' },
  },
  'logistics_delivery.C6': {
    prompt: { fr: 'Comment gérez-vous et évaluez-vous vos livreurs ?', ar: 'كيف تتابع وتقيّم أداء السائقين؟' },
    options: [
      { fr: 'Aucune mesure', ar: 'لا يوجد قياس' },
      { fr: 'Seulement les plaintes', ar: 'حسب الشكاوى فقط' },
      { fr: 'Nombre de colis compté', ar: 'عدّ التسليمات فقط' },
      { fr: 'Fiche de suivi quotidienne par chauffeur', ar: 'بطاقة أداء يومية لكل سائق' },
    ],
    leak: { fr: 'Livreurs sans repères chiffrés', ar: 'أداء السائقين غير متابع بالأرقام' },
    fix: { fr: 'Afficher une fiche quotidienne simple par livreur', ar: 'متابعة جدول أداء يومي لكل سائق' },
  },

  'construction_contractor.C1': {
    prompt: { fr: 'Comment comparez-vous les dépenses réelles au devis du chantier ?', ar: 'كيف تقارن المصاريف الفعلية بعرض السعر المتفق عليه؟' },
    options: [
      { fr: 'On découvre à la fin du chantier', ar: 'نكتشف الفرق في نهاية المشروع فقط' },
      { fr: 'Une vague idée par mois', ar: 'فكرة تقريبية شهرياً' },
      { fr: 'Comparé à certaines étapes', ar: 'مقارنة في مراحل معينة فقط' },
      { fr: 'Chaque semaine, coût réel contre devis poste par poste', ar: 'كل أسبوع مقارنة التكلفة الفعلية بالعرض لكل بند' },
    ],
    leak: { fr: 'Dépassements de coûts sur chantiers', ar: 'تجاوز التكاليف عن الميزانية' },
    fix: { fr: 'Comparer réel contre devis chaque semaine sur le gros chantier', ar: 'مقارنة التكلفة بالعرض أسبوعياً لأكبر ورشة' },
  },
  'construction_contractor.C2': {
    prompt: { fr: 'Comment facturez-vous l’avancement et encaissez-vous ?', ar: 'كيف تفوتر التقدم في الأشغال وتحصّل الدفعات؟' },
    options: [
      { fr: 'Payé seulement à la fin', ar: 'الدفع في النهاية فقط' },
      { fr: 'Avances informelles', ar: 'دفعات عشوائية غير مجدولة' },
      { fr: 'Situations souvent en retard', ar: 'فواتير مراحل تتأخر كثيراً' },
      { fr: 'Facturation d’avancement à date fixe ; relancée sous 7 jours', ar: 'فوترة حسب جدول زمني ثابت ومتابعة خلال أسبوع' },
    ],
    leak: { fr: 'Trésorerie bloquée sur chantiers', ar: 'سيولة مجمدة في الورشات' },
    fix: { fr: 'Facturer l’avancement selon un calendrier fixe', ar: 'إصدار فواتير التقدم وفق جدول محدد' },
  },
  'construction_contractor.C3': {
    prompt: { fr: 'Comment suivez-vous l’avancement sur chantier ?', ar: 'كيف تتابع سير الأشغال في الورشة؟' },
    options: [
      { fr: 'Uniquement lors de mes visites', ar: 'أثناء الزيارات الميدانية فقط' },
      { fr: 'Compte rendu oral chaque semaine', ar: 'تقرير شفهي أسبوعي' },
      { fr: 'Compte rendu écrit chaque semaine', ar: 'تقرير مكتوب أسبوعي' },
      { fr: 'Journal quotidien de chantier et photos liées au planning', ar: 'سجل يومي للورشة مع صور مرتبطة بالبرنامج' },
    ],
    leak: { fr: 'Retards découverts trop tard', ar: 'تأخرات خفية تُكتشف متأخرة' },
    fix: { fr: 'Tenir un journal quotidien de chantier avec photos', ar: 'بدء سجل يومي للورشة مدعوم بالصور' },
  },
  'construction_contractor.C4': {
    prompt: { fr: 'Comment gérez-vous sous-traitants et achats fournisseurs ?', ar: 'كيف تدير المقاولين الفرعيين ومصاريف الموردين؟' },
    options: [
      { fr: 'Accords à l’oral', ar: 'اتفاقات شفهية' },
      { fr: 'Prix écrit, pas contrôlé sur place', ar: 'سعر مكتوب دون رقابة على الكمية' },
      { fr: 'Contrats mesurés à peu près', ar: 'عقود تُقاس بشكل تقريبي' },
      { fr: 'Contrats signés ; paiement uniquement sur quantités mesurées', ar: 'عقود موقعة والدفع فقط مقابل الكميات المنجزة والمقاسة' },
    ],
    leak: { fr: 'Surpaiement des sous-traitants', ar: 'دفع مبالغ زائدة للمقاولين الفرعيين' },
    fix: { fr: 'Ne payer que sur quantités mesurées et validées', ar: 'الدفع فقط بناءً على كميات منجزة ومصادق عليها' },
  },
  'construction_contractor.C5': {
    prompt: { fr: 'Comment gérez-vous réserves, garanties et réception de chantier ?', ar: 'كيف تتعامل مع العيوب والضمانات وتسليم المشروع؟' },
    options: [
      { fr: 'Quand le client se plaint', ar: 'عندما يشتكي الزبون فقط' },
      { fr: 'Une liste quand on y pense', ar: 'قائمة تُكتب أحياناً' },
      { fr: 'Liste de réserves à la remise', ar: 'قائمة ملاحظات عند التسليم' },
      { fr: 'Liste écrite des réserves avec délais de levée', ar: 'قائمة ملاحظات مكتوبة بمواعيد إصلاح محددة' },
    ],
    leak: { fr: 'Litiges et retenues bloquées', ar: 'خلافات التسليم وتأخر استرجاع الضمانات' },
    fix: { fr: 'Tenir une liste de réserves datée à chaque réception', ar: 'اعتماد قائمة تحفظات مكتوبة ومؤرخة عند التسليم' },
  },
  'construction_contractor.C6': {
    prompt: { fr: 'Comment décrochez-vous de nouveaux marchés ou clients ?', ar: 'كيف تحصل على مناقصات أو زبائن جدد؟' },
    options: [
      { fr: 'Bouche-à-oreille', ar: 'عن طريق المعارف فقط' },
      { fr: 'Quelques appels d’offres', ar: 'بعض المناقصات أحياناً' },
      { fr: 'Appels d’offres réguliers ; taux de succès inconnu', ar: 'مناقصات منتظمة دون معرفة نسبة النجاح' },
      { fr: 'Marchés suivis : déposés, gagnés et marge obtenue', ar: 'متابعة كاملة للمناقصات: المقدمة، الفائزة، والهامش' },
    ],
    leak: { fr: 'Chiffrage et appels d’offres non suivis', ar: 'عدم تتبع نتائج المناقصات والعروض' },
    fix: { fr: 'Noter chaque devis ou appel d’offres et son issue', ar: 'تسجيل كل مناقصة أو عرض ونتيجته' },
  },

  'agriculture_farming.C1': {
    prompt: { fr: 'Connaissez-vous le coût et le bénéfice par parcelle ou lot d’animaux ?', ar: 'هل تعرف التكلفة والربح لكل قطعة أرض أو مجموعة مواشي؟' },
    options: [
      { fr: 'Non', ar: 'لا' },
      { fr: 'Seulement pour toute l’exploitation', ar: 'للمزرعة ككل فقط' },
      { fr: 'À peu près par culture ou troupeau', ar: 'تقريباً حسب المحصول أو القطيع' },
      { fr: 'Coût et bénéfice calculés par parcelle ou lot', ar: 'التكلفة والربح محسوبان لكل قطعة أو دفعة' },
    ],
    leak: { fr: 'Rentabilité par parcelle inconnue', ar: 'ربحية كل قطعة أو دفعة غير معروفة' },
    fix: { fr: 'Noter les dépenses par parcelle sur une saison', ar: 'تسجيل المصاريف لكل قطعة أرض لموسم واحد' },
  },
  'agriculture_farming.C2': {
    prompt: { fr: 'Comment notez-vous rendements et récoltes ?', ar: 'كيف تسجل المردود والمحاصيل؟' },
    options: [
      { fr: 'Pas notés', ar: 'غير مسجلة' },
      { fr: 'Dans un cahier', ar: 'في دفتر' },
      { fr: 'Notés à chaque récolte', ar: 'مسجلة لكل موسم حصاد' },
      { fr: 'Rendement par parcelle et saison comparé d’une année à l’autre', ar: 'المردود لكل قطعة وموسم مسجل ومقارن' },
    ],
    leak: { fr: 'Rendements non mesurés', ar: 'إنتاجية المحاصيل غير مقاسة' },
    fix: { fr: 'Peser et noter chaque récolte', ar: 'وزن وتسجيل كل محصول عند الجني' },
  },
  'agriculture_farming.C3': {
    prompt: { fr: 'Comment suivez-vous les intrants (aliments, engrais, eau) ?', ar: 'كيف تتابع المدخلات (الأعلاف، الأسمدة، المياه)؟' },
    options: [
      { fr: 'Achetés au besoin, sans trace', ar: 'تُشترى عند الحاجة دون تسجيل' },
      { fr: 'On garde les reçus', ar: 'نحتفظ بالفواتير فقط' },
      { fr: 'Quantités notées', ar: 'الكميات مدوّنة' },
      { fr: 'Notés par parcelle ou lot ; gaspillage contrôlé', ar: 'مسجلة لكل قطعة أو مجموعة مع مراقبة الهدر' },
    ],
    leak: { fr: 'Gaspillage d’intrants', ar: 'هدر في الأعلاف أو الأسمدة' },
    fix: { fr: 'Noter les intrants consommés par parcelle ou lot', ar: 'تسجيل استهلاك المدخلات لكل قطعة أو دفعة' },
  },
  'agriculture_farming.C4': {
    prompt: { fr: 'Comment suivez-vous la santé et les pertes du cheptel ?', ar: 'كيف تراقب صحة المواشي والخسائر؟' },
    options: [
      { fr: 'On s’en rend compte aux pertes', ar: 'ننتبه عند نفوق الحيوانات' },
      { fr: 'On compte les pertes', ar: 'نعدّ الخسائر فقط' },
      { fr: 'Contrôles réguliers notés', ar: 'فحوصات منتظمة مسجلة' },
      { fr: 'Registre sanitaire avec suivi du taux de perte', ar: 'سجل صحي منتظم مع متابعة نسبة النفوق' },
    ],
    leak: { fr: 'Pertes animales évitables', ar: 'خسائر في القطيع' },
    fix: { fr: 'Tenir un registre sanitaire et des pertes', ar: 'فتح سجل صحي وسجل خسائر للقطيع' },
  },
  'agriculture_farming.C5': {
    prompt: { fr: 'Comment choisissez-vous quand et à qui vendre ?', ar: 'كيف تقرر متى ولمن تبيع إنتاجك؟' },
    options: [
      { fr: 'Au premier qui passe', ar: 'لأول مشتري يأتي' },
      { fr: 'À un acheteur habituel', ar: 'لمشترٍ معتاد دائماً' },
      { fr: 'On compare parfois les prix', ar: 'نقارن الأسعار أحياناً' },
      { fr: 'Ventes planifiées avec comparaison de prix et contrats', ar: 'بيع مخطط مع معرفة الأسعار وعقود مسبقة' },
    ],
    leak: { fr: 'Ventes à prix trop bas', ar: 'البيع بأسعار منخفضة دون مقارنة' },
    fix: { fr: 'Comparer 3 acheteurs avant la prochaine vente', ar: 'مقارنة 3 مشترين قبل عملية البيع القادمة' },
  },
  'agriculture_farming.C6': {
    prompt: { fr: 'Comment préparez-vous trésorerie et main-d’œuvre pour les saisons ?', ar: 'كيف تخطط للسيولة واليد العاملة للمواسم القادمة؟' },
    options: [
      { fr: 'Au jour le jour', ar: 'يوماً بيوم' },
      { fr: 'Une vague idée', ar: 'فكرة تقريبية' },
      { fr: 'Plan de saison non écrit', ar: 'خطة موسمية غير مكتوبة' },
      { fr: 'Plan écrit mois par mois pour argent et équipe', ar: 'خطة مكتوبة شهراً بشهر للسيولة والعمال' },
    ],
    leak: { fr: 'Trous de trésorerie entre saisons', ar: 'نقص موسمي في السيولة' },
    fix: { fr: 'Écrire un plan trésorerie et main-d’œuvre mois par mois', ar: 'كتابة خطة شهرية للسيولة واليد العاملة' },
  },
};
