import { FormEvent, KeyboardEvent, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Language, PageRoute } from '../types';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import { ScopePrefillPayload } from '../components/ScopeCheck';

interface StructureIndexPageProps {
  lang: Language;
  onNavigate?: (
    route: PageRoute,
    sourceLabel?: string,
    sectionId?: string,
    prefill?: ScopePrefillPayload
  ) => void;
}

interface RedactedSegment {
  w: string;
  accent?: boolean;
}

interface IssueEntry {
  code: string;
  tabLabel: string;
  columnIndex: number;
  tag: string;
  title: string;
  summary: string;
  openingLine: string;
  redactedRows: RedactedSegment[][];
  redactedWords: number;
  stampNote: string;
  originTag: string;
}

interface IndexCopy {
  archiveSeries: string;
  title: string;
  subtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  subscribeBtn: string;
  submittingBtn: string;
  subscribedBtn: string;
  successNew: string;
  successAlready: string;
  errorInvalid: string;
  errorRateLimit: string;
  errorGeneric: string;
  drawerLabel: string;
  memoOrg: string;
  memoDraftStamp: string;
  memoWordCount: (n: number) => string;
  memoPrevLabel: string;
  memoNextLabel: string;
  memoJumpLabel: string;
  entries: IssueEntry[];
}

const COPY: Record<Language, IndexCopy> = {
  en: {
    archiveSeries: 'ARCHIVE · IDX—01',
    title: 'Structure Index',
    subtitle:
      'A field compendium of systems, written rules, and self-running teams — proving you don’t have to wing it.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@yourbusiness.com',
    subscribeBtn: 'Subscribe',
    submittingBtn: 'Sending...',
    subscribedBtn: 'Subscribed',
    successNew: 'You’re logged. Issue IDX—01 lands unredacted as soon as it closes — zero spam.',
    successAlready: 'Already logged in the archive. IDX—01 is on its way.',
    errorInvalid: 'Enter a valid email address to receive IDX—01.',
    errorRateLimit: 'Too many attempts right now. Give it a few minutes and try again.',
    errorGeneric: 'Could not save your spot right now. Please try again shortly.',
    drawerLabel: 'Structure Index',
    memoOrg: 'ATRIUM — FIELD ARCHIVE',
    memoDraftStamp: 'SEALED COPY',
    memoWordCount: (n) => `${n} words sealed`,
    memoPrevLabel: 'Previous record',
    memoNextLabel: 'Next record',
    memoJumpLabel: 'Back to signup',
    entries: [
      {
        code: 'IDX—01.A',
        tabLabel: '01.A',
        columnIndex: 0,
        tag: 'Delegation',
        title: 'Why “just ask me” quietly breaks a team',
        summary: 'How one habit turns every capable hire into a permanent bottleneck.',
        openingLine:
          'When every exception routes through the owner, the business does not have a team problem — it has a missing written rule.',
        redactedRows: [
          [{ w: 'w-[26%]' }, { w: 'w-[18%]', accent: true }, { w: 'w-[36%]' }, { w: 'w-[12%]' }],
          [{ w: 'w-[44%]' }, { w: 'w-[22%]' }, { w: 'w-[24%]' }],
          [{ w: 'w-[19%]' }, { w: 'w-[36%]' }, { w: 'w-[28%]' }],
        ],
        redactedWords: 184,
        stampNote: 'Observed across 12+ operating teams',
        originTag: 'FIELD NOTE · FLOOR',
      },
      {
        code: 'IDX—02.B',
        tabLabel: '02.B',
        columnIndex: 1,
        tag: 'Handover',
        title: 'The 1-page shift handover',
        summary: 'Replacing scattered WhatsApp voice notes with one calm closing sheet.',
        openingLine:
          'If opening the next morning takes three phone calls to understand yesterday, the handover belongs on one page before the lights go off.',
        redactedRows: [
          [{ w: 'w-[32%]' }, { w: 'w-[24%]' }, { w: 'w-[32%]' }],
          [{ w: 'w-[20%]' }, { w: 'w-[34%]', accent: true }, { w: 'w-[18%]' }, { w: 'w-[16%]' }],
          [{ w: 'w-[48%]' }, { w: 'w-[30%]' }],
        ],
        redactedWords: 210,
        stampNote: 'Includes printable closing sheet layout',
        originTag: 'TEMPLATE · CLOSING',
      },
      {
        code: 'IDX—03.C',
        tabLabel: '03.C',
        columnIndex: 2,
        tag: 'Rules',
        title: 'Rules people actually read (and keep)',
        summary: 'Why 40-page binders collect dust while short decision cards run the floor.',
        openingLine:
          'A procedure nobody opens during a busy rush is not a procedure. Good rules fit in one glance and name the exact trigger.',
        redactedRows: [
          [{ w: 'w-[24%]' }, { w: 'w-[30%]' }, { w: 'w-[26%]', accent: true }, { w: 'w-[12%]' }],
          [{ w: 'w-[36%]' }, { w: 'w-[24%]' }, { w: 'w-[28%]' }],
          [{ w: 'w-[28%]' }, { w: 'w-[42%]' }],
        ],
        redactedWords: 162,
        stampNote: 'Before / after rewrite of a live policy',
        originTag: 'CASE · POLICY',
      },
      {
        code: 'IDX—04.D',
        tabLabel: '04.D',
        columnIndex: 3,
        tag: 'Autonomy',
        title: 'Closing a branch in 12 minutes without calling the owner',
        summary: 'The three numbers, two checks, and one clear threshold that end evening chaos.',
        openingLine:
          'Closing should feel boring. When staff know exactly what counts as settled and what flags an exception, the phone stays quiet after eight.',
        redactedRows: [
          [{ w: 'w-[30%]' }, { w: 'w-[21%]' }, { w: 'w-[35%]' }],
          [{ w: 'w-[18%]' }, { w: 'w-[44%]' }, { w: 'w-[22%]', accent: true }],
          [{ w: 'w-[34%]' }, { w: 'w-[26%]' }, { w: 'w-[22%]' }],
        ],
        redactedWords: 238,
        stampNote: 'Checklist built for multi-site operations',
        originTag: 'PROTOCOL · MULTI-SITE',
      },
    ],
  },
  fr: {
    archiveSeries: 'ARCHIVE · IDX—01',
    title: 'L’Index Structure',
    subtitle:
      'Un cahier de terrain sur les systèmes, les règles écrites et les équipes autonomes — pour prouver qu’on n’est pas obligé d’improviser.',
    emailLabel: 'Adresse email',
    emailPlaceholder: 'vous@entreprise.dz',
    subscribeBtn: 'S’abonner',
    submittingBtn: 'Envoi...',
    subscribedBtn: 'Inscrit',
    successNew: 'C’est consigné. Le dossier IDX—01 arrive en version intégrale dès sa clôture.',
    successAlready: 'Déjà consigné dans l’archive. IDX—01 est en route.',
    errorInvalid: 'Entrez une adresse email valide pour recevoir IDX—01.',
    errorRateLimit: 'Trop de tentatives pour l’instant. Réessayez dans quelques minutes.',
    errorGeneric: 'Impossible d’enregistrer votre inscription pour le moment. Réessayez.',
    drawerLabel: 'L’Index Structure',
    memoOrg: 'ATRIUM — ARCHIVE TERRAIN',
    memoDraftStamp: 'COPIE SCELLÉE',
    memoWordCount: (n) => `${n} mots scellés`,
    memoPrevLabel: 'Fiche précédente',
    memoNextLabel: 'Fiche suivante',
    memoJumpLabel: 'Revenir à l’inscription',
    entries: [
      {
        code: 'IDX—01.A',
        tabLabel: '01.A',
        columnIndex: 0,
        tag: 'Délégation',
        title: 'Pourquoi « demande-moi » casse silencieusement une équipe',
        summary: 'Comment une habitude transforme chaque collaborateur compétent en goulot.',
        openingLine:
          'Quand chaque exception remonte au gérant, l’entreprise n’a pas un problème d’équipe — il lui manque une règle écrite.',
        redactedRows: [
          [{ w: 'w-[26%]' }, { w: 'w-[18%]', accent: true }, { w: 'w-[36%]' }, { w: 'w-[12%]' }],
          [{ w: 'w-[44%]' }, { w: 'w-[22%]' }, { w: 'w-[24%]' }],
          [{ w: 'w-[19%]' }, { w: 'w-[36%]' }, { w: 'w-[28%]' }],
        ],
        redactedWords: 184,
        stampNote: 'Constaté sur le terrain dans plus de 12 équipes',
        originTag: 'NOTE · TERRAIN',
      },
      {
        code: 'IDX—02.B',
        tabLabel: '02.B',
        columnIndex: 1,
        tag: 'Passation',
        title: 'La passation de service en une page',
        summary: 'Remplacer les vocaux WhatsApp dispersés par une feuille de clôture nette.',
        openingLine:
          'S’il faut trois appels le matin pour comprendre la veille, la passation doit tenir sur une seule page avant la fermeture.',
        redactedRows: [
          [{ w: 'w-[32%]' }, { w: 'w-[24%]' }, { w: 'w-[32%]' }],
          [{ w: 'w-[20%]' }, { w: 'w-[34%]', accent: true }, { w: 'w-[18%]' }, { w: 'w-[16%]' }],
          [{ w: 'w-[48%]' }, { w: 'w-[30%]' }],
        ],
        redactedWords: 210,
        stampNote: 'Format imprimable inclus dans le dossier complet',
        originTag: 'MODÈLE · CLÔTURE',
      },
      {
        code: 'IDX—03.C',
        tabLabel: '03.C',
        columnIndex: 2,
        tag: 'Règles',
        title: 'Des règles que l’équipe lit vraiment (et applique)',
        summary: 'Pourquoi les classeurs de 40 pages dorment alors que les fiches courtes pilotent.',
        openingLine:
          'Une procédure que personne n’ouvre en plein rush n’est pas une procédure. Une bonne règle se lit d’un coup d’œil.',
        redactedRows: [
          [{ w: 'w-[24%]' }, { w: 'w-[30%]' }, { w: 'w-[26%]', accent: true }, { w: 'w-[12%]' }],
          [{ w: 'w-[36%]' }, { w: 'w-[24%]' }, { w: 'w-[28%]' }],
          [{ w: 'w-[28%]' }, { w: 'w-[42%]' }],
        ],
        redactedWords: 162,
        stampNote: 'Avant / après d’une consigne réelle réécrite',
        originTag: 'CAS · CONSIGNE',
      },
      {
        code: 'IDX—04.D',
        tabLabel: '04.D',
        columnIndex: 3,
        tag: 'Autonomie',
        title: 'Fermer une agence en 12 minutes sans appeler le gérant',
        summary: 'Trois chiffres, deux vérifications et un seuil clair qui stoppent le chaos du soir.',
        openingLine:
          'La fermeture doit être banale. Quand chacun sait ce qui est validé et ce qui déclenche une alerte, le téléphone reste silencieux le soir.',
        redactedRows: [
          [{ w: 'w-[30%]' }, { w: 'w-[21%]' }, { w: 'w-[35%]' }],
          [{ w: 'w-[18%]' }, { w: 'w-[44%]' }, { w: 'w-[22%]', accent: true }],
          [{ w: 'w-[34%]' }, { w: 'w-[26%]' }, { w: 'w-[22%]' }],
        ],
        redactedWords: 238,
        stampNote: 'Grille pensée pour les structures multi-sites',
        originTag: 'PROTOCOLE · MULTI-SITES',
      },
    ],
  },
  ar: {
    archiveSeries: 'الأرشيف · IDX—01',
    title: 'فهرس الهيكلة',
    subtitle:
      'مرجع ميداني للأنظمة والقواعد المكتوبة والفرق المستقلة — ليثبت أن العمل لا يحتاج إلى ارتجال.',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@company.dz',
    subscribeBtn: 'اشترك',
    submittingBtn: 'جارٍ التسجيل...',
    subscribedBtn: 'تم الاشتراك',
    successNew: 'تم تسجيلك. يصلك ملف IDX—01 كاملاً غير محجوب فور إغلاق الأرشيف.',
    successAlready: 'أنت مسجّل بالفعل في الأرشيف. ملف IDX—01 في طريقه إليك.',
    errorInvalid: 'أدخل بريداً إلكترونياً صحيحاً لاستلام IDX—01.',
    errorRateLimit: 'محاولات كثيرة حالياً. انتظر بضع دقائق وحاول مجدداً.',
    errorGeneric: 'تعذر حفظ اشتراكك حالياً. حاول مرة أخرى بعد قليل.',
    drawerLabel: 'فهرس الهيكلة',
    memoOrg: 'أتريوم — الأرشيف الميداني',
    memoDraftStamp: 'نسخة مختومة',
    memoWordCount: (n) => `${n} كلمة مختومة`,
    memoPrevLabel: 'الملف السابق',
    memoNextLabel: 'الملف التالي',
    memoJumpLabel: 'العودة إلى الاشتراك',
    entries: [
      {
        code: 'IDX—01.A',
        tabLabel: '01.A',
        columnIndex: 0,
        tag: 'التفويض',
        title: 'لماذا يكسر أسلوب «اسألني فقط» الفريق بصمت',
        summary: 'كيف تحوّل عادة واحدة كل موظف كفء إلى نقطة توقف دائمة.',
        openingLine:
          'عندما تمرّ كل حالة استثنائية عبر المالك، فالمشكلة ليست في الفريق — بل في غياب قاعدة مكتوبة وواضحة.',
        redactedRows: [
          [{ w: 'w-[26%]' }, { w: 'w-[18%]', accent: true }, { w: 'w-[36%]' }, { w: 'w-[12%]' }],
          [{ w: 'w-[44%]' }, { w: 'w-[22%]' }, { w: 'w-[24%]' }],
          [{ w: 'w-[19%]' }, { w: 'w-[36%]' }, { w: 'w-[28%]' }],
        ],
        redactedWords: 184,
        stampNote: 'نمط ميداني مرصود في أكثر من 12 فريقاً',
        originTag: 'ملاحظة · ميدان',
      },
      {
        code: 'IDX—02.B',
        tabLabel: '02.B',
        columnIndex: 1,
        tag: 'التسليم',
        title: 'تسليم المناوبة في صفحة واحدة',
        summary: 'استبدال الرسائل الصوتية المبعثرة بورقة إغلاق هادئة وواضحة.',
        openingLine:
          'إذا كان بداية اليوم التالي تحتاج إلى ثلاث مكالمات لفهم ما جرى أمس، فإن التسليم يجب أن يكتب في صفحة واحدة قبل الإغلاق.',
        redactedRows: [
          [{ w: 'w-[32%]' }, { w: 'w-[24%]' }, { w: 'w-[32%]' }],
          [{ w: 'w-[20%]' }, { w: 'w-[34%]', accent: true }, { w: 'w-[18%]' }, { w: 'w-[16%]' }],
          [{ w: 'w-[48%]' }, { w: 'w-[30%]' }],
        ],
        redactedWords: 210,
        stampNote: 'نموذج جاهز للطباعة داخل الملف الكامل',
        originTag: 'نموذج · إغلاق',
      },
      {
        code: 'IDX—03.C',
        tabLabel: '03.C',
        columnIndex: 2,
        tag: 'القواعد',
        title: 'قواعد يقرؤها الفريق فعلاً ويلتزم بها',
        summary: 'لماذا تتراكم الملفات الطويلة بينما تقود بطاقات القرار القصيرة العمل.',
        openingLine:
          'أي إجراء لا يفتحه أحد وقت الذروة ليس إجراءً حقيقياً. القاعدة الجيدة تُفهم من نظرة واحدة.',
        redactedRows: [
          [{ w: 'w-[24%]' }, { w: 'w-[30%]' }, { w: 'w-[26%]', accent: true }, { w: 'w-[12%]' }],
          [{ w: 'w-[36%]' }, { w: 'w-[24%]' }, { w: 'w-[28%]' }],
          [{ w: 'w-[28%]' }, { w: 'w-[42%]' }],
        ],
        redactedWords: 162,
        stampNote: 'مقارنة عملية قبل وبعد إعادة صياغة قاعدة حقيقية',
        originTag: 'حالة · قاعدة',
      },
      {
        code: 'IDX—04.D',
        tabLabel: '04.D',
        columnIndex: 3,
        tag: 'الاستقلالية',
        title: 'إغلاق فرع في 12 دقيقة دون الاتصال بالمالك',
        summary: 'ثلاثة أرقام، فحصان، وعتبة قرار واحدة تنهي فوضى المساء.',
        openingLine:
          'ينبغي أن يكون الإغلاق روتيناً هادئاً. حين يعرف الفريق ما يُعدّ محسوماً وما يستدعي التنبيه، يبقى الهاتف صامتاً ليلاً.',
        redactedRows: [
          [{ w: 'w-[30%]' }, { w: 'w-[21%]' }, { w: 'w-[35%]' }],
          [{ w: 'w-[18%]' }, { w: 'w-[44%]' }, { w: 'w-[22%]', accent: true }],
          [{ w: 'w-[34%]' }, { w: 'w-[26%]' }, { w: 'w-[22%]' }],
        ],
        redactedWords: 238,
        stampNote: 'قائمة فحص مصممة للمنشآت متعددة الفروع',
        originTag: 'بروتوكول · فروع',
      },
    ],
  },
};

type FormStatus = 'idle' | 'submitting' | 'success' | 'duplicate' | 'error';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Original Atrium editorial background drawing:
 * loose, tilted index ticks pull along gentle guide arcs into four labeled
 * catalog columns (A, B, C, D). The active archive folder lights up its
 * matching column & terracotta index tab in sync with the drawer below.
 */
function EditorialIndexGridBackground({
  containerRef,
  activeColumn,
  isRtl,
  pointerX,
  pointerY,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  activeColumn: number;
  isRtl: boolean;
  pointerX: ReturnType<typeof useSpring>;
  pointerY: ReturnType<typeof useSpring>;
}) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const scrollShiftY = useTransform(scrollYProgress, [0, 1], [0, 20]);
  const accentX = useTransform(pointerX, (v) => (isRtl ? -v * 10 : v * 10));
  const accentY = useTransform(pointerY, (v) => v * 7);

  const scatteredTicks = [
    { x: 54, y: 66, w: 68, h: 14, rot: -11, opacity: 0.16 },
    { x: 148, y: 42, w: 46, h: 9, rot: 7, opacity: 0.13 },
    { x: 96, y: 124, w: 92, h: 12, rot: 14, opacity: 0.14 },
    { x: 34, y: 186, w: 58, h: 18, rot: -8, opacity: 0.12 },
    { x: 182, y: 162, w: 74, h: 10, rot: -16, opacity: 0.13 },
    { x: 78, y: 256, w: 84, h: 16, rot: 9, opacity: 0.12 },
    { x: 242, y: 92, w: 54, h: 11, rot: -5, opacity: 0.11 },
    { x: 298, y: 224, w: 62, h: 14, rot: 12, opacity: 0.1 },
    { x: 128, y: 344, w: 70, h: 12, rot: -13, opacity: 0.12 },
    { x: 46, y: 412, w: 88, h: 16, rot: 6, opacity: 0.13 },
    { x: 220, y: 392, w: 64, h: 10, rot: 18, opacity: 0.1 },
    { x: 144, y: 486, w: 96, h: 14, rot: -7, opacity: 0.12 },
    { x: 332, y: 132, w: 50, h: 10, rot: -9, opacity: 0.09 },
    { x: 368, y: 320, w: 58, h: 12, rot: 5, opacity: 0.09 },
    { x: 396, y: 446, w: 72, h: 10, rot: -4, opacity: 0.09 },
  ];

  const midTicks = [
    { x: 478, y: 90, w: 82, h: 12, rot: -2.2 },
    { x: 520, y: 150, w: 66, h: 12, rot: 1.4 },
    { x: 464, y: 214, w: 92, h: 12, rot: -0.9 },
    { x: 504, y: 278, w: 74, h: 12, rot: 1.8 },
    { x: 484, y: 342, w: 86, h: 12, rot: -1.4 },
    { x: 518, y: 406, w: 70, h: 12, rot: 0.9 },
    { x: 472, y: 470, w: 88, h: 12, rot: -1.7 },
  ];

  const columns = [
    { x: 648, w: 122, label: '01.A' },
    { x: 794, w: 122, label: '02.B' },
    { x: 940, w: 122, label: '03.C' },
    { x: 1086, w: 112, label: '04.D' },
  ];
  const rows = [74, 128, 182, 236, 290, 344, 398, 452, 506];

  // Key anchor rows tied to each archive column
  const columnAnchorRows: Record<number, number[]> = {
    0: [2, 6],
    1: [1, 4],
    2: [2, 5],
    3: [3, 7],
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px] sm:rounded-[30px]"
    >
      <motion.div
        style={prefersReduced ? undefined : { y: scrollShiftY }}
        className="h-full w-full"
      >
        <svg
          viewBox="0 0 1240 580"
          preserveAspectRatio="xMaxYMid slice"
          className={`h-full w-full ${isRtl ? '-scale-x-100' : ''}`}
        >
          {/* Active column subtle paper highlight band */}
          {columns[activeColumn] && (
            <rect
              x={columns[activeColumn].x - 10}
              y="32"
              width={columns[activeColumn].w + 20}
              height="520"
              rx="10"
              fill="#B8471E"
              fillOpacity="0.045"
              className="transition-all duration-500 ease-out"
            />
          )}

          {/* Subtle horizontal ruled ledger guides */}
          <g stroke="#0D0D0D" strokeWidth="1" strokeOpacity="0.06">
            {rows.map((y) => (
              <line key={`guide-${y}`} x1="430" y1={y + 8} x2="1220" y2={y + 8} strokeDasharray="3 7" />
            ))}
          </g>

          {/* Gentle flow arcs pulling stray notes into aligned tracks */}
          <g fill="none" stroke="#0D0D0D" strokeWidth="1" strokeOpacity="0.11">
            <path d="M 358 137 C 460 137, 515 137, 636 137" />
            <path d="M 398 326 C 488 326, 540 299, 636 299" />
            <path d="M 432 451 C 510 451, 560 461, 636 461" />
          </g>

          {/* Scattered tilted index marks (improvisation side) */}
          <g fill="none" stroke="#0D0D0D" strokeWidth="1">
            {scatteredTicks.map((item, idx) => (
              <rect
                key={`sc-${idx}`}
                x={item.x}
                y={item.y}
                width={item.w}
                height={item.h}
                rx="2.5"
                strokeOpacity={item.opacity}
                transform={`rotate(${item.rot} ${item.x + item.w / 2} ${item.y + item.h / 2})`}
              />
            ))}
            <rect
              x="206"
              y="292"
              width="64"
              height="16"
              rx="3"
              stroke="#B8471E"
              strokeOpacity="0.45"
              transform="rotate(-12 238 300)"
            />
            <circle cx="88" cy="316" r="2.2" fill="#0D0D0D" fillOpacity="0.18" stroke="none" />
            <circle cx="268" cy="186" r="2.2" fill="#0D0D0D" fillOpacity="0.16" stroke="none" />
            <circle cx="312" cy="404" r="2.2" fill="#B8471E" fillOpacity="0.42" stroke="none" />
          </g>

          {/* Transitional ticks settling into alignment */}
          <g fill="none" stroke="#0D0D0D" strokeWidth="1" strokeOpacity="0.15">
            {midTicks.map((item, idx) => (
              <rect
                key={`mid-${idx}`}
                x={item.x}
                y={item.y}
                width={item.w}
                height={item.h}
                rx="2.5"
                transform={`rotate(${item.rot} ${item.x + item.w / 2} ${item.y + item.h / 2})`}
              />
            ))}
          </g>

          {/* Column catalog header ticks & labels */}
          {columns.map((col, ci) => {
            const isColActive = ci === activeColumn;
            return (
              <g key={`hdr-${col.label}`}>
                <line
                  x1={col.x}
                  y1="44"
                  x2={col.x + col.w}
                  y2="44"
                  stroke={isColActive ? '#B8471E' : '#0D0D0D'}
                  strokeWidth={isColActive ? '2' : '1'}
                  strokeOpacity={isColActive ? '0.8' : '0.18'}
                  className="transition-all duration-300"
                />
                <text
                  x={col.x + col.w / 2}
                  y="36"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, ui-monospace, monospace"
                  letterSpacing="0.1em"
                  fill={isColActive ? '#B8471E' : '#0D0D0D'}
                  fillOpacity={isColActive ? '0.95' : '0.38'}
                  transform={isRtl ? `scale(-1, 1) translate(${-(col.x * 2 + col.w)}, 0)` : undefined}
                  className="transition-all duration-300"
                >
                  {col.label}
                </text>
              </g>
            );
          })}

          {/* Crisp vertical ledger spines */}
          <g stroke="#0D0D0D" strokeWidth="1" strokeOpacity="0.12">
            {columns.map((col, ci) => (
              <line key={`spine-${ci}`} x1={col.x - 12} y1="62" x2={col.x - 12} y2="534" />
            ))}
          </g>

          {/* Ledger slots & living terracotta anchor tabs */}
          <g>
            {columns.map((col, ci) => {
              const isColActive = ci === activeColumn;
              const anchorRows = columnAnchorRows[ci] ?? [];
              return rows.map((y, ri) => {
                const key = `${ci}-${ri}`;
                const isAnchor = anchorRows.includes(ri);
                const isPrimaryActive = isColActive && isAnchor;
                const barWidth =
                  ri % 3 === 0 ? col.w * 0.72 : ri % 3 === 1 ? col.w * 0.9 : col.w * 0.56;

                if (isAnchor) {
                  return (
                    <motion.g
                      key={key}
                      style={prefersReduced ? undefined : { x: accentX, y: accentY }}
                    >
                      <rect
                        x={col.x}
                        y={y - 2}
                        width={col.w}
                        height="22"
                        rx="4"
                        fill={isPrimaryActive ? '#B8471E' : '#0D0D0D'}
                        fillOpacity={isPrimaryActive ? 0.96 : 0.1}
                        className="transition-all duration-500 ease-out"
                      />
                      <rect
                        x={col.x + 10}
                        y={y + 6.5}
                        width={isPrimaryActive ? 24 : 18}
                        height="5"
                        rx="1.5"
                        fill={isPrimaryActive ? '#FFFFFF' : '#0D0D0D'}
                        fillOpacity={isPrimaryActive ? 0.9 : 0.24}
                        className="transition-all duration-500"
                      />
                      <circle
                        cx={col.x + col.w - 11}
                        cy={y + 9}
                        r={isPrimaryActive ? '2.5' : '2'}
                        fill={isPrimaryActive ? '#FFFFFF' : '#B8471E'}
                        fillOpacity={isPrimaryActive ? 0.9 : 0.5}
                        className="transition-all duration-500"
                      />
                    </motion.g>
                  );
                }

                return (
                  <g key={key}>
                    <rect
                      x={col.x}
                      y={y - 2}
                      width={col.w}
                      height="22"
                      rx="3.5"
                      fill="none"
                      stroke={isColActive ? '#B8471E' : '#0D0D0D'}
                      strokeWidth="1"
                      strokeOpacity={isColActive ? 0.26 : ci >= 2 ? 0.2 : 0.15}
                      className="transition-all duration-500"
                    />
                    <line
                      x1={col.x + 10}
                      y1={y + 9}
                      x2={col.x + 10 + barWidth * 0.62}
                      y2={y + 9}
                      stroke="#0D0D0D"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeOpacity={isColActive ? 0.26 : 0.13}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx={col.x + col.w - 9}
                      cy={y + 9}
                      r="1.4"
                      fill={isColActive ? '#B8471E' : '#0D0D0D'}
                      fillOpacity={isColActive ? 0.45 : 0.2}
                    />
                  </g>
                );
              });
            })}
          </g>

          {/* Bottom coordinate ruler ticks */}
          <g stroke="#0D0D0D" strokeWidth="1" strokeOpacity="0.18">
            {Array.from({ length: 13 }).map((_, i) => {
              const tx = 648 + i * 46;
              const tall = i % 3 === 0;
              return <line key={`btick-${i}`} x1={tx} y1={tall ? 544 : 548} x2={tx} y2="556" />;
            })}
          </g>
        </svg>
      </motion.div>

      {/* Soft paper scrim behind start-side copy so headline & input stay effortless to read */}
      <div
        className={`absolute inset-0 ${
          isRtl
            ? 'bg-gradient-to-l from-[#F6F4EF]/95 via-[#F6F4EF]/78 to-[#F6F4EF]/8'
            : 'bg-gradient-to-r from-[#F6F4EF]/95 via-[#F6F4EF]/78 to-[#F6F4EF]/8'
        }`}
      />
      <div className="sm:hidden absolute inset-0 bg-[#F6F4EF]/68" />
    </div>
  );
}

export function StructureIndexPage({ lang }: StructureIndexPageProps) {
  const copy = COPY[lang];
  const isRtl = lang === 'ar';
  const prefersReduced = useReducedMotion();

  const coverRef = useRef<HTMLElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [selectedCode, setSelectedCode] = useState<string>(copy.entries[0].code);
  const [peekActive, setPeekActive] = useState(false);

  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [feedback, setFeedback] = useState('');

  // Subtle glass-table cursor parallax on the cover card
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, { stiffness: 120, damping: 24 });
  const smoothPointerY = useSpring(rawPointerY, { stiffness: 120, damping: 24 });

  const activeEntry = useMemo(() => {
    return copy.entries.find((e) => e.code === selectedCode) ?? copy.entries[0];
  }, [copy.entries, selectedCode]);

  const activeGlobalIndex = useMemo(() => {
    const idx = copy.entries.findIndex((e) => e.code === activeEntry.code);
    return idx >= 0 ? idx : 0;
  }, [copy.entries, activeEntry.code]);

  const handleCoverPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawPointerX.set(nx);
    rawPointerY.set(ny);
  };

  const handleCoverPointerLeave = () => {
    rawPointerX.set(0);
    rawPointerY.set(0);
  };

  const stepRecord = (delta: -1 | 1) => {
    const list = copy.entries;
    const nextIdx = (activeGlobalIndex + delta + list.length) % list.length;
    setSelectedCode(list[nextIdx].code);
  };

  const handleDrawerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || (e.key === 'ArrowRight' && !isRtl) || (e.key === 'ArrowLeft' && isRtl)) {
      e.preventDefault();
      stepRecord(1);
    } else if (e.key === 'ArrowUp' || (e.key === 'ArrowLeft' && !isRtl) || (e.key === 'ArrowRight' && isRtl)) {
      e.preventDefault();
      stepRecord(-1);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'submitting') return;

    const cleaned = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleaned) || cleaned.length > 160) {
      setStatus('error');
      setFeedback(copy.errorInvalid);
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/index-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          language: lang,
          website: honeypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        alreadySubscribed?: boolean;
        error?: string;
      };

      if (response.status === 429 || data.error === 'RATE_LIMITED') {
        setStatus('error');
        setFeedback(copy.errorRateLimit);
        return;
      }

      if (!response.ok || !data.ok) {
        setStatus('error');
        setFeedback(data.error === 'INVALID_EMAIL' ? copy.errorInvalid : copy.errorGeneric);
        return;
      }

      if (data.alreadySubscribed) {
        setStatus('duplicate');
        setFeedback(copy.successAlready);
      } else {
        setStatus('success');
        setFeedback(copy.successNew);
      }
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback(copy.errorGeneric);
    }
  };

  const focusSignup = () => {
    emailInputRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center',
    });
    window.setTimeout(
      () => {
        emailInputRef.current?.focus();
      },
      prefersReduced ? 0 : 420
    );
  };

  const isConfirmed = status === 'success' || status === 'duplicate';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#FFFFFF] text-[#0D0D0D] pt-24 sm:pt-28 pb-20 sm:pb-28 px-4 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1280px] flex flex-col gap-16 sm:gap-24">
        {/* 1. Calm Field Monograph Cover — live catalog code + interactive scattered-to-aligned index drawing */}
        <motion.section
          ref={coverRef}
          onPointerMove={handleCoverPointerMove}
          onPointerLeave={handleCoverPointerLeave}
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          aria-labelledby="structure-index-title"
          className="relative overflow-hidden rounded-[22px] sm:rounded-[30px] bg-[#F6F4EF] px-6 sm:px-12 lg:px-16 pt-8 sm:pt-12 pb-10 sm:pb-16"
        >
          <EditorialIndexGridBackground
            containerRef={coverRef}
            activeColumn={activeEntry.columnIndex}
            isRtl={isRtl}
            pointerX={smoothPointerX}
            pointerY={smoothPointerY}
          />

          <div className="relative z-10">
            {/* Live Archive Call-Number Coordinates */}
            <div
              className={`flex items-center mb-10 sm:mb-14 text-[11px] sm:text-xs font-medium ${
                isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.14em]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 text-[#0D0D0D]/62">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#B8471E]" aria-hidden="true" />
                <span>{copy.archiveSeries}</span>
                <span aria-hidden="true" className="text-[#0D0D0D]/28">
                  /
                </span>
                <span className="text-[#B8471E] tabular-nums">{activeEntry.tabLabel}</span>
              </span>
            </div>

            {/* Monumental calm display title */}
            <h1
              id="structure-index-title"
              className={`font-display font-bold text-[#0D0D0D] max-w-[14ch] pb-3 ${
                isRtl
                  ? 'text-[clamp(2.9rem,8vw,6.2rem)] leading-[1.2] tracking-normal'
                  : 'text-[clamp(3rem,7.6vw,6.4rem)] leading-[1.05] tracking-[-0.04em]'
              }`}
            >
              {copy.title}
            </h1>

            {/* Refined editorial promise */}
            <p
              className={`mt-4 sm:mt-6 max-w-[44ch] text-[#0D0D0D]/76 font-normal ${
                isRtl
                  ? 'text-[17px] sm:text-[21px] leading-[1.7]'
                  : 'text-[17px] sm:text-[21px] leading-[1.52]'
              }`}
            >
              {copy.subtitle}
            </p>

            {/* Single-CTA capsule signup docked right on the cover */}
            <form onSubmit={handleSubmit} noValidate className="mt-9 sm:mt-12 max-w-[560px]">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="index-website">Website</label>
                <input
                  id="index-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-2 sm:p-1.5 rounded-[22px] sm:rounded-full sm:bg-[#FFFFFF]">
                <label htmlFor="index-email-input" className="sr-only">
                  {copy.emailLabel}
                </label>
                <input
                  ref={emailInputRef}
                  id="index-email-input"
                  type="email"
                  name="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  disabled={status === 'submitting'}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') {
                      setStatus('idle');
                      setFeedback('');
                    }
                  }}
                  placeholder={copy.emailPlaceholder}
                  className="flex-1 min-w-0 rounded-full bg-[#FFFFFF] sm:bg-transparent text-[#0D0D0D] placeholder:text-[#0D0D0D]/38 px-5 sm:px-6 py-3.5 sm:py-3 text-[15px] sm:text-[16px] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[#B8471E] sm:focus-visible:ring-inset disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#B8471E] hover:bg-[#9D3B17] active:scale-[0.99] text-[#FFFFFF] px-7 sm:px-8 py-3.5 sm:py-3 text-[14px] sm:text-[15px] font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B8471E] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{copy.submittingBtn}</span>
                    </>
                  ) : isConfirmed ? (
                    <>
                      <Check className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
                      <span>{copy.subscribedBtn}</span>
                    </>
                  ) : (
                    <span>{copy.subscribeBtn}</span>
                  )}
                </button>
              </div>

              {feedback && (
                <div aria-live="polite" className="mt-3 px-1">
                  <p
                    className={`text-[13px] sm:text-[14px] font-medium ${
                      status === 'error' ? 'text-[#B8471E]' : 'text-[#0D0D0D]/78'
                    }`}
                  >
                    {feedback}
                  </p>
                </div>
              )}
            </form>
          </div>
        </motion.section>

        {/* 2. Physical tabbed folder stack with keyboard flip support */}
        <section aria-label={copy.drawerLabel}>
          <div
            role="tablist"
            aria-label={copy.drawerLabel}
            onKeyDown={handleDrawerKeyDown}
            className="flex flex-col gap-3"
          >
            <AnimatePresence mode="popLayout">
              {copy.entries.map((entry) => {
                const isSelected = entry.code === activeEntry.code;
                return (
                  <motion.button
                    layout
                    key={entry.code}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls="index-draft-memo"
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      x: isSelected && !prefersReduced ? (isRtl ? -8 : 8) : 0,
                    }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    onClick={() => setSelectedCode(entry.code)}
                    className={`group relative w-full text-start rounded-[20px] px-5 sm:px-8 pt-6 pb-5 sm:py-6 transition-colors duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8471E] ${
                      isSelected
                        ? 'bg-[#F6F4EF] shadow-[0_12px_32px_-20px_rgba(13,13,13,0.18)]'
                        : 'bg-[#FFFFFF] hover:bg-[#F6F4EF]/65'
                    }`}
                  >
                    {/* Physical catalog index code tab */}
                    <span
                      className={`shrink-0 sm:w-28 inline-flex items-center gap-2 text-[12px] font-medium tabular-nums ${
                        isRtl ? 'tracking-normal' : 'font-mono tracking-[0.06em]'
                      } ${
                        isSelected
                          ? 'text-[#B8471E]'
                          : 'text-[#0D0D0D]/42 group-hover:text-[#0D0D0D]/75'
                      }`}
                    >
                      <span
                        className={`inline-block h-2 w-2 rounded-[2px] transition-colors ${
                          isSelected
                            ? 'bg-[#B8471E]'
                            : 'bg-[#0D0D0D]/16 group-hover:bg-[#B8471E]/50'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{entry.code}</span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-display font-bold text-[#0D0D0D] pb-0.5 ${
                          isRtl
                            ? 'text-[19px] sm:text-[23px] leading-[1.35] tracking-normal'
                            : 'text-[19px] sm:text-[24px] leading-[1.18] tracking-[-0.02em]'
                        }`}
                      >
                        {entry.title}
                      </div>
                      <p className="mt-1 text-[14px] sm:text-[15px] text-[#0D0D0D]/58 leading-relaxed max-w-[60ch]">
                        {entry.summary}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 self-start sm:self-center text-[11px] font-medium px-3 py-1 rounded-full transition-colors ${
                        isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.08em]'
                      } ${
                        isSelected
                          ? 'bg-[#0D0D0D] text-[#FFFFFF]'
                          : 'bg-[#F6F4EF] text-[#0D0D0D]/52 group-hover:bg-[#FFFFFF]'
                      }`}
                    >
                      {entry.tag}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </section>

        {/* 3. Interactive Sealed Archive Reader — folder switcher + tactile redaction peek */}
        <section
          id="index-draft-memo"
          role="tabpanel"
          aria-live="polite"
          className="relative rounded-[22px] sm:rounded-[30px] bg-[#0D0D0D] text-[#FFFFFF] px-6 sm:px-12 lg:px-16 py-9 sm:py-14 overflow-hidden"
        >
          {/* Memo top catalog bar with archive prev/next flippers */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-12">
            <div
              className={`flex flex-wrap items-center gap-3 text-[11px] sm:text-xs font-medium ${
                isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.14em]'
              }`}
            >
              <span className="text-white/52">{copy.memoOrg}</span>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <span className="text-[#E58A68] tabular-nums">{activeEntry.code}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`hidden sm:inline-block text-[11px] font-medium text-white/45 me-2 ${
                  isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.1em]'
                }`}
              >
                {copy.memoDraftStamp}
              </span>
              <button
                type="button"
                aria-label={copy.memoPrevLabel}
                onClick={() => stepRecord(-1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.16] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8471E]"
              >
                <PrevIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={copy.memoNextLabel}
                onClick={() => stepRecord(1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.16] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8471E]"
              >
                <NextIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${lang}-${activeEntry.code}`}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="max-w-[780px]"
            >
              <p
                className={`text-[11px] font-medium text-white/40 mb-3 ${
                  isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.14em]'
                }`}
              >
                {activeEntry.originTag}
              </p>

              <h3
                className={`font-display font-bold text-[#FFFFFF] pb-2 ${
                  isRtl
                    ? 'text-[clamp(1.6rem,3.6vw,2.6rem)] leading-[1.35] tracking-normal'
                    : 'text-[clamp(1.65rem,3.5vw,2.75rem)] leading-[1.12] tracking-[-0.028em]'
                }`}
              >
                {activeEntry.title}
              </h3>

              <p
                className={`mt-5 sm:mt-6 text-white/90 font-normal ${
                  isRtl
                    ? 'text-[17px] sm:text-[20px] leading-[1.75]'
                    : 'text-[17px] sm:text-[20px] leading-[1.58]'
                }`}
              >
                {activeEntry.openingLine}
              </p>

              {/* Interactive sealed body block — hovering reveals sealed word count sheen */}
              <div
                onPointerEnter={() => setPeekActive(true)}
                onPointerLeave={() => setPeekActive(false)}
                className="relative mt-8 sm:mt-10 flex flex-col gap-3.5 rounded-[14px] py-2 select-none"
                aria-hidden="true"
              >
                {activeEntry.redactedRows.map((row, rowIdx) => (
                  <div key={rowIdx} className="flex flex-wrap items-center gap-2.5">
                    {row.map((seg, barIdx) => (
                      <motion.span
                        key={barIdx}
                        animate={
                          prefersReduced
                            ? undefined
                            : {
                                opacity: peekActive ? (seg.accent ? 0.95 : 0.48) : 1,
                                scaleX: peekActive ? 0.985 : 1,
                              }
                        }
                        transition={{
                          duration: 0.28,
                          delay: peekActive ? (rowIdx * 0.04 + barIdx * 0.02) : 0,
                          ease: EDITORIAL_EASE,
                        }}
                        className={`block h-3.5 sm:h-4 rounded-[4px] origin-left rtl:origin-right ${seg.w} ${
                          seg.accent ? 'bg-[#B8471E]/75' : 'bg-white/[0.12]'
                        }`}
                      />
                    ))}
                  </div>
                ))}

                {/* Floating catalog count label waking up on hover */}
                <span
                  className={`mt-2 inline-flex self-start items-center gap-2 text-[11px] font-medium transition-opacity duration-200 ${
                    isRtl ? 'tracking-normal' : 'font-mono uppercase tracking-[0.1em]'
                  } ${peekActive ? 'opacity-100 text-[#E58A68]' : 'opacity-45 text-white/55'}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B8471E]" />
                  <span className="tabular-nums">{copy.memoWordCount(activeEntry.redactedWords)}</span>
                </span>
              </div>

              <p
                className={`mt-5 text-[12px] text-white/44 ${
                  isRtl ? 'tracking-normal' : 'font-mono tracking-[0.04em]'
                }`}
              >
                {activeEntry.stampNote}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Bottom stepped archive rail + quiet link back to single signup */}
          <div className="mt-12 sm:mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-2" aria-label={copy.drawerLabel}>
              {copy.entries.map((entry) => {
                const isActive = entry.code === activeEntry.code;
                return (
                  <button
                    key={entry.code}
                    type="button"
                    aria-label={entry.code}
                    onClick={() => setSelectedCode(entry.code)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8471E] ${
                      isActive ? 'w-10 bg-[#B8471E]' : 'w-4 bg-white/22 hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={focusSignup}
              className="self-start sm:self-auto text-[13px] font-medium text-[#FFFFFF] underline underline-offset-4 decoration-white/35 hover:decoration-[#B8471E] transition-colors cursor-pointer"
            >
              {copy.memoJumpLabel}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
