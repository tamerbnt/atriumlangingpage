import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import { Check, GripVertical, Plus, X } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ScrollFloat, ScrollMaskHeading } from './PlatformScrollMotion';
import type { Language, LocalizedText } from '../types';

type MemberId = 'amine' | 'karim' | 'nadia' | 'sofiane';
type TaskTabId = 'active' | 'unassigned' | 'done';
type TaskTone = 'ok' | 'warn' | 'bad';

interface TeamMember {
  id: MemberId;
  initials: string;
  name: string;
  role: LocalizedText;
}

interface TaskItem {
  id: string;
  title: LocalizedText;
  assigneeId: MemberId | null;
  done: number;
  total: number;
  tone: TaskTone;
  statusLabel: LocalizedText;
  due: LocalizedText;
  trace: LocalizedText;
  completed?: boolean;
  isDemo?: boolean;
}

interface DemoScenario {
  id: string;
  title: LocalizedText;
  targetMember: MemberId;
  total: number;
  due: LocalizedText;
  createdTrace: LocalizedText;
  assignedTrace: LocalizedText;
  replyTrace: LocalizedText;
}

interface GlideFlight {
  key: number;
  title: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'amine',
    initials: 'AB',
    name: 'Amine Benali',
    role: { fr: 'Gérant', ar: 'مدير', en: 'Owner' },
  },
  {
    id: 'karim',
    initials: 'KH',
    name: 'Karim Haddad',
    role: { fr: 'Responsable', ar: 'مشرف', en: 'Manager' },
  },
  {
    id: 'nadia',
    initials: 'NB',
    name: 'Nadia Benaissa',
    role: { fr: 'Accueil', ar: 'الاستقبال', en: 'Reception' },
  },
  {
    id: 'sofiane',
    initials: 'SM',
    name: 'Sofiane Meziane',
    role: { fr: 'Équipe', ar: 'الفريق', en: 'Staff' },
  },
];

const INITIAL_TASKS: TaskItem[] = [
  // Realistic active tasks (matching screenshot DNA, zero truncation)
  {
    id: 't-invoices',
    title: {
      fr: 'Relancer les factures échues (31–60 j)',
      ar: 'متابعة الفواتير المتأخرة (31–60 يوماً)',
      en: 'Follow up overdue invoices (31–60d)',
    },
    assigneeId: 'karim',
    done: 1,
    total: 3,
    tone: 'bad',
    statusLabel: { fr: 'Bloquée', ar: 'متوقفة', en: 'Blocked' },
    due: { fr: '27 déc.', ar: '27 ديسمبر', en: 'Dec 27' },
    trace: {
      fr: 'Karim H. · En attente de l’extrait bancaire',
      ar: 'كريم ح. · بانتظار كشف الحساب البنكي',
      en: 'Karim H. · Waiting on bank statement',
    },
  },
  {
    id: 't-routine',
    title: {
      fr: 'Routine ouverture & fermeture',
      ar: 'روتين الفتح والإغلاق اليومي',
      en: 'Opening & closing checklist',
    },
    assigneeId: 'sofiane',
    done: 3,
    total: 4,
    tone: 'ok',
    statusLabel: { fr: 'En cours', ar: 'جارية', en: 'In progress' },
    due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
    trace: {
      fr: 'Sofiane M. · Caisse contrôlée, accès vérifiés',
      ar: 'سفيان م. · تم فحص الصندوق والصلاحيات',
      en: 'Sofiane M. · Register balanced, access checked',
    },
  },
  {
    id: 't-vip',
    title: {
      fr: 'Confirmer les rendez-vous VIP de demain',
      ar: 'تأكيد مواعيد الغد المهمة',
      en: 'Confirm tomorrow’s VIP bookings',
    },
    assigneeId: 'nadia',
    done: 2,
    total: 3,
    tone: 'ok',
    statusLabel: { fr: 'En cours', ar: 'جارية', en: 'In progress' },
    due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
    trace: {
      fr: 'Nadia B. · 2 clients confirmés par téléphone',
      ar: 'نادية ب. · تأكيد موعدين عبر الهاتف',
      en: 'Nadia B. · 2 clients confirmed by phone',
    },
  },
  {
    id: 't-supplier',
    title: {
      fr: 'Confirmer délai livraison Atlas Supply',
      ar: 'تأكيد موعد تسليم Atlas Supply',
      en: 'Confirm Atlas Supply delivery slot',
    },
    assigneeId: 'amine',
    done: 1,
    total: 2,
    tone: 'warn',
    statusLabel: { fr: 'En revue', ar: 'قيد المراجعة', en: 'In review' },
    due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
    trace: {
      fr: 'Amine B. · Devis reçu, validation attendue',
      ar: 'أمين ب. · تم استلام العرض بانتظار المصادقة',
      en: 'Amine B. · Quote received, sign-off pending',
    },
  },
  // Completed baseline records so team rings show real earned completion percentages
  {
    id: 't-done-1',
    title: {
      fr: 'Clôture caisse agence Hydra',
      ar: 'إغلاق صندوق فرع حيدرة',
      en: 'Hydra branch register close',
    },
    assigneeId: 'amine',
    done: 2,
    total: 2,
    tone: 'ok',
    statusLabel: { fr: 'Terminée', ar: 'مكتملة', en: 'Done' },
    due: { fr: 'Hier', ar: 'أمس', en: 'Yesterday' },
    trace: {
      fr: 'Amine B. · Écart 0 DZD validé',
      ar: 'أمين ب. · فارق 0 دج مؤكد',
      en: 'Amine B. · 0 DZD variance verified',
    },
    completed: true,
  },
  {
    id: 't-done-2',
    title: {
      fr: 'Préparer les badges équipe',
      ar: 'تجهيز بطاقات الفريق',
      en: 'Print team access badges',
    },
    assigneeId: 'nadia',
    done: 2,
    total: 2,
    tone: 'ok',
    statusLabel: { fr: 'Terminée', ar: 'مكتملة', en: 'Done' },
    due: { fr: 'Hier', ar: 'أمس', en: 'Yesterday' },
    trace: {
      fr: 'Nadia B. · 12 badges activés',
      ar: 'نادية ب. · تفعيل 12 بطاقة',
      en: 'Nadia B. · 12 badges activated',
    },
    completed: true,
  },
];

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-transfer',
    title: {
      fr: 'Valider transfert stock HYD → ORN',
      ar: 'اعتماد تحويل المخزون حيدرة ← وهران',
      en: 'Approve stock transfer HYD → ORN',
    },
    targetMember: 'karim',
    total: 3,
    due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
    createdTrace: {
      fr: 'Ajoutée par Direction · à l’instant',
      ar: 'أُضيفت من الإدارة · الآن',
      en: 'Added by Owner · just now',
    },
    assignedTrace: {
      fr: 'Assignée à Karim H. · à l’instant',
      ar: 'أُسندت إلى كريم ح. · الآن',
      en: 'Assigned to Karim H. · just now',
    },
    replyTrace: {
      fr: 'Karim H. · « Bon signé, départ 14 h. »',
      ar: 'كريم ح. · « تم التوقيع، الانطلاق 14:00 »',
      en: 'Karim H. · “Slip signed, leaving at 2 pm.”',
    },
  },
  {
    id: 'demo-leads',
    title: {
      fr: 'Rappeler les 3 prospects prioritaires',
      ar: 'الاتصال بالعملاء الثلاثة ذوي الأولوية',
      en: 'Call 3 priority leads back',
    },
    targetMember: 'nadia',
    total: 3,
    due: { fr: 'Sous 15 min', ar: 'خلال 15 د', en: 'In 15 min' },
    createdTrace: {
      fr: 'Ajoutée par Direction · à l’instant',
      ar: 'أُضيفت من الإدارة · الآن',
      en: 'Added by Owner · just now',
    },
    assignedTrace: {
      fr: 'Assignée à Nadia B. · à l’instant',
      ar: 'أُسندت إلى نادية ب. · الآن',
      en: 'Assigned to Nadia B. · just now',
    },
    replyTrace: {
      fr: 'Nadia B. · « 2 rendez-vous fixés demain. »',
      ar: 'نادية ب. · « تم حجز موعدين للغد »',
      en: 'Nadia B. · “2 bookings confirmed for tomorrow.”',
    },
  },
  {
    id: 'demo-stock',
    title: {
      fr: 'Vérifier écart inventaire dépôt B',
      ar: 'مراجعة فارق الجرد في المخزن ب',
      en: 'Verify Depot B stock count',
    },
    targetMember: 'sofiane',
    total: 3,
    due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
    createdTrace: {
      fr: 'Ajoutée par Direction · à l’instant',
      ar: 'أُضيفت من الإدارة · الآن',
      en: 'Added by Owner · just now',
    },
    assignedTrace: {
      fr: 'Assignée à Sofiane M. · à l’instant',
      ar: 'أُسندت إلى سفيان م. · الآن',
      en: 'Assigned to Sofiane M. · just now',
    },
    replyTrace: {
      fr: 'Sofiane M. · « Stock ajusté, zéro écart. »',
      ar: 'سفيان م. · « تم التعديل دون أي فارق »',
      en: 'Sofiane M. · “Stock reconciled, zero gap.”',
    },
  },
];

const COPY = {
  title: {
    fr: 'Chaque tâche a un responsable. Et une trace.',
    ar: 'لكل مهمة مسؤول واضح. وأثر لا يضيع.',
    en: 'Every task has an owner. And a clear trail.',
  },
  tabs: {
    active: { fr: 'En cours', ar: 'جارية', en: 'Active' },
    unassigned: { fr: 'Non assignées', ar: 'غير مسندة', en: 'Unassigned' },
    done: { fr: 'Terminées', ar: 'مكتملة', en: 'Done' },
  },
  tabsAria: {
    fr: 'Filtres des tâches',
    ar: 'تصنيف المهام',
    en: 'Task views',
  },
  teamAria: {
    fr: 'Équipe et progression',
    ar: 'الفريق ونسبة الإنجاز',
    en: 'Team progress targets',
  },
  quickAddPlaceholder: {
    fr: 'Ajouter une tâche à confier…',
    ar: 'أضف مهمة لتسليمها للفريق…',
    en: 'Add a task to assign…',
  },
  quickAddAria: {
    fr: 'Créer la tâche',
    ar: 'إنشاء المهمة',
    en: 'Create task',
  },
  unassignedLabel: {
    fr: 'À confier',
    ar: 'غير مسندة',
    en: 'Unassigned',
  },
  emptyUnassigned: {
    fr: 'Toutes les tâches ont un responsable.',
    ar: 'جميع المهام مسندة لأعضاء الفريق.',
    en: 'Every task has a clear owner.',
  },
  emptyDone: {
    fr: 'Aucune tâche terminée dans cette vue.',
    ar: 'لا توجد مهام مكتملة هنا.',
    en: 'No completed tasks in this view.',
  },
  emptyMember: {
    fr: 'Aucune tâche en cours pour ce membre.',
    ar: 'لا توجد مهام جارية لهذا العضو.',
    en: 'No active tasks for this member.',
  },
  clearFilter: {
    fr: 'Tout voir',
    ar: 'عرض الكل',
    en: 'Show all',
  },
  assignTo: {
    fr: 'Confier à',
    ar: 'إسناد إلى',
    en: 'Assign to',
  },
};

const TONE_COLOR: Record<TaskTone, string> = {
  ok: '#0D0D0D',
  warn: '#B45309',
  bad: '#B91C1C',
};

const RING_SIZE = 46;
const RING_STROKE = 2.4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function shortName(full: string): string {
  const parts = full.split(' ');
  return parts.length >= 2 ? `${parts[0]} ${parts[1][0]}.` : full;
}

function AvatarProgressRing({
  initials,
  percent,
  active,
  dropTarget,
  prefersReduced,
}: {
  initials: string;
  percent: number;
  active: boolean;
  dropTarget: boolean;
  prefersReduced: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = RING_CIRCUMFERENCE * (1 - clamped / 100);
  const ringColor = clamped >= 80 ? '#15803D' : '#0D0D0D';

  return (
    <span className="relative inline-flex items-center justify-center w-[46px] h-[46px] shrink-0">
      <svg
        width={RING_SIZE}
        height={RING_SIZE}
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(13,13,13,0.10)"
          strokeWidth={RING_STROKE}
        />
        <motion.circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          fill="none"
          stroke={ringColor}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{
            duration: prefersReduced ? 0.01 : 0.6,
            ease: EDITORIAL_EASE,
          }}
        />
      </svg>
      <span
        className={`relative z-10 w-[34px] h-[34px] rounded-full flex items-center justify-center font-display text-[11.5px] font-semibold tracking-[0.02em] transition-colors ${
          dropTarget || active
            ? 'bg-[#0D0D0D] text-[#FFFFFF]'
            : 'bg-[#F5F3EF] text-[#0D0D0D]'
        }`}
      >
        {initials}
      </span>
    </span>
  );
}

function StatusNode({
  task,
  prefersReduced,
}: {
  task: TaskItem;
  prefersReduced: boolean;
}) {
  if (task.completed) {
    return (
      <span className="w-5 h-5 rounded-full bg-[#0D0D0D] text-[#FFFFFF] inline-flex items-center justify-center shrink-0">
        <Check className="w-3 h-3" strokeWidth={2.4} />
      </span>
    );
  }

  if (task.tone === 'bad') {
    return (
      <span
        className="w-5 h-5 rounded-full border-[1.6px] inline-flex items-center justify-center shrink-0"
        style={{ borderColor: TONE_COLOR.bad }}
      >
        <span
          className="w-2 h-[1.6px] rounded-full"
          style={{ backgroundColor: TONE_COLOR.bad }}
        />
      </span>
    );
  }

  if (task.tone === 'warn') {
    return (
      <span
        className="w-5 h-5 rounded-full border-[1.6px] inline-flex items-center justify-center shrink-0"
        style={{ borderColor: TONE_COLOR.warn }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: TONE_COLOR.warn }}
        />
      </span>
    );
  }

  const ratio = task.total > 0 ? task.done / task.total : 0;
  const r = 8.2;
  const c = 2 * Math.PI * r;

  return (
    <span className="relative w-5 h-5 inline-flex items-center justify-center shrink-0">
      <svg width="20" height="20" viewBox="0 0 20 20" className="-rotate-90" aria-hidden="true">
        <circle
          cx="10"
          cy="10"
          r={r}
          fill="none"
          stroke="rgba(13,13,13,0.16)"
          strokeWidth="1.75"
        />
        <motion.circle
          cx="10"
          cy="10"
          r={r}
          fill="none"
          stroke="#0D0D0D"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - ratio) }}
          transition={{ duration: prefersReduced ? 0.01 : 0.42, ease: EDITORIAL_EASE }}
        />
      </svg>
    </span>
  );
}

interface TeamTasksSectionProps {
  lang: Language;
  actions?: ReactNode;
}

export function TeamTasksSection({ lang, actions }: TeamTasksSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [activeTab, setActiveTab] = useState<TaskTabId>('active');
  const [selectedMemberId, setSelectedMemberId] = useState<MemberId | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string>('t-invoices');
  const [pickerTaskId, setPickerTaskId] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [pulseMemberId, setPulseMemberId] = useState<MemberId | null>(null);
  const [dragState, setDragState] = useState<{
    taskId: string;
    title: string;
    startX: number;
    startY: number;
    hoverMemberId: MemberId | null;
  } | null>(null);
  const [glide, setGlide] = useState<GlideFlight | null>(null);

  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [userEngaged, setUserEngaged] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const memberRefs = useRef<Record<MemberId, HTMLButtonElement | null>>({
    amine: null,
    karim: null,
    nadia: null,
    sofiane: null,
  });
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragGhostRef = useRef<HTMLDivElement | null>(null);
  const dragMetaRef = useRef<{
    taskId: string;
    title: string;
    startX: number;
    startY: number;
    active: boolean;
    hoverMemberId: MemberId | null;
  } | null>(null);
  const glideKeyRef = useRef(0);

  // Trigger live choreography strictly on arrival & pause off-screen
  useEffect(() => {
    if (prefersReduced) {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const hit = Boolean(entries[0]?.isIntersecting);
        setIsVisible(hit);
        if (hit) setHasEntered(true);
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [prefersReduced]);

  const stopAutoDemo = useCallback(() => {
    setUserEngaged(true);
    setGlide(null);
  }, []);

  const triggerMemberPulse = useCallback((id: MemberId) => {
    setPulseMemberId(id);
    window.setTimeout(() => {
      setPulseMemberId((curr) => (curr === id ? null : curr));
    }, 520);
  }, []);

  const assignTaskToMember = useCallback(
    (taskId: string, memberId: MemberId) => {
      const member = TEAM_MEMBERS.find((m) => m.id === memberId);
      if (!member) return;
      const short = shortName(member.name);

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task;
          if (task.assigneeId === memberId && !task.completed) return task;
          return {
            ...task,
            assigneeId: memberId,
            completed: false,
            tone: task.tone === 'bad' ? 'bad' : 'ok',
            statusLabel: { fr: 'En cours', ar: 'جارية', en: 'In progress' },
            trace: {
              fr: `Assignée à ${short} · à l’instant`,
              ar: `أُسندت إلى ${short} · الآن`,
              en: `Assigned to ${short} · just now`,
            },
          };
        })
      );
      setExpandedTaskId(taskId);
      setPickerTaskId(null);
      triggerMemberPulse(memberId);
    },
    [triggerMemberPulse]
  );

  const stepTaskProgress = useCallback(
    (taskId: string) => {
      stopAutoDemo();
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task;
          if (task.completed) {
            return {
              ...task,
              completed: false,
              done: Math.max(1, task.total - 1),
              tone: 'ok',
              statusLabel: { fr: 'En cours', ar: 'جارية', en: 'In progress' },
              trace: {
                fr: 'Rouverte · à l’instant',
                ar: 'أُعيد فتحها · الآن',
                en: 'Reopened · just now',
              },
            };
          }
          const nextDone = Math.min(task.total, task.done + 1);
          const isNowDone = nextDone >= task.total;
          const owner = TEAM_MEMBERS.find((m) => m.id === task.assigneeId);
          const ownerLabel = owner ? shortName(owner.name) : '';
          if (owner) triggerMemberPulse(owner.id);

          return {
            ...task,
            done: nextDone,
            completed: isNowDone,
            tone: isNowDone ? 'ok' : task.tone === 'bad' ? 'ok' : task.tone,
            statusLabel: isNowDone
              ? { fr: 'Terminée', ar: 'مكتملة', en: 'Done' }
              : { fr: 'En cours', ar: 'جارية', en: 'In progress' },
            trace: isNowDone
              ? {
                  fr: ownerLabel
                    ? `${ownerLabel} · Terminée et vérifiée`
                    : 'Terminée et vérifiée',
                  ar: ownerLabel
                    ? `${ownerLabel} · مكتملة ومؤكدة`
                    : 'مكتملة ومؤكدة',
                  en: ownerLabel
                    ? `${ownerLabel} · Completed & logged`
                    : 'Completed & logged',
                }
              : {
                  fr: ownerLabel
                    ? `${ownerLabel} · Avancement ${nextDone}/${task.total}`
                    : `Avancement ${nextDone}/${task.total}`,
                  ar: ownerLabel
                    ? `${ownerLabel} · التقدّم ${nextDone}/${task.total}`
                    : `التقدّم ${nextDone}/${task.total}`,
                  en: ownerLabel
                    ? `${ownerLabel} · Step ${nextDone}/${task.total}`
                    : `Step ${nextDone}/${task.total}`,
                },
          };
        })
      );
      setExpandedTaskId(taskId);
    },
    [stopAutoDemo, triggerMemberPulse]
  );

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskText.trim();
    if (!cleaned) return;
    stopAutoDemo();
    const newId = `user-${Date.now()}`;
    const item: TaskItem = {
      id: newId,
      title: { fr: cleaned, ar: cleaned, en: cleaned },
      assigneeId: selectedMemberId,
      done: 0,
      total: 3,
      tone: 'ok',
      statusLabel: selectedMemberId
        ? { fr: 'En cours', ar: 'جارية', en: 'In progress' }
        : { fr: 'À confier', ar: 'غير مسندة', en: 'Unassigned' },
      due: { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' },
      trace: {
        fr: selectedMemberId
          ? `Assignée à ${shortName(
              TEAM_MEMBERS.find((m) => m.id === selectedMemberId)?.name ?? ''
            )} · à l’instant`
          : 'Ajoutée · glissez vers un membre',
        ar: selectedMemberId
          ? `أُسندت إلى ${shortName(
              TEAM_MEMBERS.find((m) => m.id === selectedMemberId)?.name ?? ''
            )} · الآن`
          : 'أُضيفت · اختر عضواً لإسنادها',
        en: selectedMemberId
          ? `Assigned to ${shortName(
              TEAM_MEMBERS.find((m) => m.id === selectedMemberId)?.name ?? ''
            )} · just now`
          : 'Added · assign to a teammate',
      },
    };
    setTasks((prev) => [item, ...prev]);
    setNewTaskText('');
    setExpandedTaskId(newId);
    setActiveTab(selectedMemberId ? 'active' : 'unassigned');
    if (selectedMemberId) triggerMemberPulse(selectedMemberId);
  };

  // Live 4-beat auto-demo loop (yields permanently as soon as user interacts)
  useEffect(() => {
    if (prefersReduced || !hasEntered || !isVisible || userEngaged) return;

    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const scenario = DEMO_SCENARIOS[demoIndex % DEMO_SCENARIOS.length];

    const run = async () => {
      // Remove any previous demo task cleanly so queue stays tight
      setTasks((prev) => [
        {
          id: scenario.id,
          title: scenario.title,
          assigneeId: null,
          done: 0,
          total: scenario.total,
          tone: 'ok',
          statusLabel: { fr: 'À confier', ar: 'غير مسندة', en: 'Unassigned' },
          due: scenario.due,
          trace: scenario.createdTrace,
          isDemo: true,
        },
        ...prev.filter((t) => !t.isDemo),
      ]);
      setActiveTab('active');
      setSelectedMemberId(null);
      setExpandedTaskId(scenario.id);

      // Beat 1: Task arrives with origin trace
      await wait(1450);
      if (cancelled) return;

      // Beat 2: Smooth ghost-chip flight onto the target teammate's SVG ring
      const stageEl = stageRef.current;
      const rowEl = rowRefs.current[scenario.id];
      const targetEl = memberRefs.current[scenario.targetMember];

      if (stageEl && rowEl && targetEl && window.innerWidth >= 1024) {
        const sr = stageEl.getBoundingClientRect();
        const rr = rowEl.getBoundingClientRect();
        const tr = targetEl.getBoundingClientRect();
        glideKeyRef.current += 1;
        setGlide({
          key: glideKeyRef.current,
          title: scenario.title[lang],
          fromX: rr.left - sr.left + 20,
          fromY: rr.top - sr.top + rr.height * 0.35,
          toX: tr.left - sr.left + 24,
          toY: tr.top - sr.top + tr.height * 0.5 - 16,
        });
        await wait(820);
        if (cancelled) return;
        setGlide(null);
      }

      // Land on teammate ring
      setTasks((prev) =>
        prev.map((task) =>
          task.id === scenario.id
            ? {
                ...task,
                assigneeId: scenario.targetMember,
                statusLabel: { fr: 'En cours', ar: 'جارية', en: 'In progress' },
                trace: scenario.assignedTrace,
              }
            : task
        )
      );
      triggerMemberPulse(scenario.targetMember);

      // Beat 3: Step progress forward live (ring & % climb smoothly together)
      for (let step = 1; step <= scenario.total; step += 1) {
        await wait(880);
        if (cancelled) return;
        const doneNow = step === scenario.total;
        setTasks((prev) =>
          prev.map((task) =>
            task.id === scenario.id
              ? {
                  ...task,
                  done: step,
                  completed: doneNow,
                  statusLabel: doneNow
                    ? { fr: 'Terminée', ar: 'مكتملة', en: 'Done' }
                    : { fr: 'En cours', ar: 'جارية', en: 'In progress' },
                  trace: doneNow ? scenario.replyTrace : task.trace,
                }
              : task
          )
        );
        if (doneNow) triggerMemberPulse(scenario.targetMember);
      }

      // Beat 4: Calm reading pause showing the verified note & filled ring, then cycle
      await wait(2900);
      if (cancelled) return;
      setDemoIndex((n) => (n + 1) % DEMO_SCENARIOS.length);
    };

    void run();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      setGlide(null);
    };
  }, [demoIndex, hasEntered, isVisible, lang, prefersReduced, triggerMemberPulse, userEngaged]);

  // Pointer-native drag & drop from task row onto teammate progress ring
  const hitTestMember = useCallback((clientX: number, clientY: number): MemberId | null => {
    const pad = 16;
    for (const m of TEAM_MEMBERS) {
      const el = memberRefs.current[m.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        clientX >= r.left - pad &&
        clientX <= r.right + pad &&
        clientY >= r.top - pad &&
        clientY <= r.bottom + pad
      ) {
        return m.id;
      }
    }
    return null;
  }, []);

  const handleRowPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, task: TaskItem) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest('button, input')) return;
      if (window.innerWidth < 1024) return;

      dragMetaRef.current = {
        taskId: task.id,
        title: task.title[lang],
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        hoverMemberId: null,
      };
    },
    [lang]
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta) return;

      const dist = Math.hypot(e.clientX - meta.startX, e.clientY - meta.startY);
      if (!meta.active && dist > 6) {
        meta.active = true;
        stopAutoDemo();
        setDragState({
          taskId: meta.taskId,
          title: meta.title,
          startX: e.clientX,
          startY: e.clientY,
          hoverMemberId: null,
        });
      }

      if (meta.active) {
        if (dragGhostRef.current) {
          dragGhostRef.current.style.transform = `translate3d(${(e.clientX + 12).toFixed(1)}px, ${(e.clientY - 18).toFixed(1)}px, 0)`;
        }
        const hit = hitTestMember(e.clientX, e.clientY);
        if (hit !== meta.hoverMemberId) {
          meta.hoverMemberId = hit;
          setDragState({
            taskId: meta.taskId,
            title: meta.title,
            startX: e.clientX,
            startY: e.clientY,
            hoverMemberId: hit,
          });
        }
      }
    };

    const onUp = () => {
      const meta = dragMetaRef.current;
      dragMetaRef.current = null;
      if (!meta) return;

      if (meta.active && meta.hoverMemberId) {
        assignTaskToMember(meta.taskId, meta.hoverMemberId);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [assignTaskToMember, hitTestMember, stopAutoDemo]);

  // Close quick-assign picker on Escape or outside click
  useEffect(() => {
    if (!pickerTaskId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerTaskId(null);
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-task-picker]')) {
        setPickerTaskId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [pickerTaskId]);

  // Real live math per team member
  const memberStats = useMemo(() => {
    const map: Record<MemberId, { pct: number; openCount: number; doneSteps: number; totalSteps: number }> = {
      amine: { pct: 0, openCount: 0, doneSteps: 0, totalSteps: 0 },
      karim: { pct: 0, openCount: 0, doneSteps: 0, totalSteps: 0 },
      nadia: { pct: 0, openCount: 0, doneSteps: 0, totalSteps: 0 },
      sofiane: { pct: 0, openCount: 0, doneSteps: 0, totalSteps: 0 },
    };

    for (const task of tasks) {
      if (!task.assigneeId) continue;
      const entry = map[task.assigneeId];
      entry.doneSteps += task.done;
      entry.totalSteps += task.total;
      if (!task.completed) entry.openCount += 1;
    }

    for (const m of TEAM_MEMBERS) {
      const entry = map[m.id];
      entry.pct = entry.totalSteps > 0 ? Math.round((entry.doneSteps / entry.totalSteps) * 100) : 0;
    }
    return map;
  }, [tasks]);

  // Clean counts per underline tab
  const counts = useMemo(() => {
    let active = 0;
    let unassigned = 0;
    let done = 0;
    for (const task of tasks) {
      if (task.completed) done += 1;
      else if (!task.assigneeId) unassigned += 1;
      else active += 1;
    }
    // Keep the live demo task visible inside "active" right as it lands / runs
    const demoActive = tasks.find((t) => t.isDemo && !t.completed && !t.assigneeId);
    if (demoActive && !userEngaged) active += 1;
    return { active, unassigned, done };
  }, [tasks, userEngaged]);

  const visibleTasks = useMemo(() => {
    const base = tasks.filter((task) => {
      if (selectedMemberId && task.assigneeId !== selectedMemberId) return false;
      if (activeTab === 'done') return Boolean(task.completed);
      if (activeTab === 'unassigned') return !task.completed && !task.assigneeId;
      // Active view shows open tasks plus the live demo card smoothly through creation -> completion
      if (task.isDemo && !userEngaged) return true;
      return !task.completed && Boolean(task.assigneeId);
    });
    return base.slice(0, 5);
  }, [activeTab, selectedMemberId, tasks, userEngaged]);

  return (
    <div ref={sectionRef}>
      <div
        ref={stageRef}
        className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
      >
        {/* Left: Home-page display headline + live team progress rings (drop targets & filters) */}
        <div className="lg:col-span-5 flex flex-col">
          <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[1.06] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
            {COPY.title[lang]}
          </ScrollMaskHeading>

          <ScrollFloat yFrom={20} yTo={0}>
            <div
              role="group"
              aria-label={COPY.teamAria[lang]}
              className="mt-10 border-t border-[#0D0D0D]/10 divide-y divide-[#0D0D0D]/8"
            >
              {TEAM_MEMBERS.map((member) => {
                const stats = memberStats[member.id];
                const isSelected = selectedMemberId === member.id;
                const isDropTarget = dragState?.hoverMemberId === member.id;
                const isDragging = Boolean(dragState);
                const isPulsing = pulseMemberId === member.id;

                return (
                  <motion.button
                    key={member.id}
                    ref={(el) => {
                      memberRefs.current[member.id] = el;
                    }}
                    type="button"
                    onClick={() => {
                      stopAutoDemo();
                      setSelectedMemberId((curr) => (curr === member.id ? null : member.id));
                    }}
                    animate={{
                      scale: isPulsing ? [1, 1.028, 1] : 1,
                    }}
                    transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                    className={`w-full py-3.5 px-2.5 -mx-2.5 rounded-[14px] flex items-center justify-between gap-4 text-start cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/24 ${
                      isDropTarget
                        ? 'bg-[#F5F3EF] ring-1 ring-[#0D0D0D]/28'
                        : isSelected
                          ? 'bg-[#F5F3EF]'
                          : isDragging
                            ? 'hover:bg-[#F5F3EF]/80 ring-1 ring-dashed ring-[#0D0D0D]/14'
                            : 'hover:bg-[#0D0D0D]/[0.025]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <AvatarProgressRing
                        initials={member.initials}
                        percent={stats.pct}
                        active={isSelected}
                        dropTarget={isDropTarget}
                        prefersReduced={prefersReduced}
                      />
                      <div className="min-w-0">
                        <div className="font-display text-[15px] font-medium tracking-[-0.018em] text-[#0D0D0D] leading-snug truncate">
                          {member.name}
                        </div>
                        <div className="text-[12px] text-[#0D0D0D]/50 leading-snug">
                          {member.role[lang]}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 shrink-0 tabular-nums font-mono-tabular">
                      <span className="text-[13px] font-medium text-[#0D0D0D]">
                        {stats.pct}%
                      </span>
                      <span className="text-[12px] text-[#0D0D0D]/38 w-4 text-end">
                        {stats.openCount}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {selectedMemberId && (
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#0D0D0D]/56 hover:text-[#0D0D0D] cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>{COPY.clearFilter[lang]}</span>
              </button>
            )}
          </ScrollFloat>

          {actions && (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              {actions}
            </div>
          )}
        </div>

        {/* Right: Borderless task ledger with underline tabs, live drag-and-drop & trace */}
        <ScrollFloat yFrom={26} yTo={0} className="lg:col-span-7 lg:pt-4">
          {/* Underline status tabs */}
          <div className="border-b border-[#0D0D0D]/10">
            <LayoutGroup id="team-task-tabs">
              <div
                role="tablist"
                aria-label={COPY.tabsAria[lang]}
                className="flex items-center gap-7 overflow-x-auto no-scrollbar"
              >
                {(['active', 'unassigned', 'done'] as const).map((tabId) => {
                  const active = activeTab === tabId;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        stopAutoDemo();
                        setActiveTab(tabId);
                        setPickerTaskId(null);
                      }}
                      className={`relative pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-2 focus-visible:outline-none ${
                        active
                          ? 'text-[#0D0D0D]'
                          : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/76'
                      }`}
                    >
                      <span>{COPY.tabs[tabId][lang]}</span>
                      <span className="font-mono-tabular text-[12px] text-[#0D0D0D]/38 tabular-nums">
                        {counts[tabId]}
                      </span>
                      {active && (
                        <motion.span
                          layoutId="team-task-underline"
                          transition={
                            prefersReduced
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 460, damping: 38 }
                          }
                          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#0D0D0D]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Crisp hairline task rows (fixed minimum height prevents vertical shift during live beats) */}
          <div className="min-h-[348px] divide-y divide-[#0D0D0D]/8">
            <AnimatePresence initial={false}>
              {visibleTasks.length === 0 ? (
                <motion.p
                  key="empty-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-sm text-[#0D0D0D]/46"
                >
                  {selectedMemberId
                    ? COPY.emptyMember[lang]
                    : activeTab === 'unassigned'
                      ? COPY.emptyUnassigned[lang]
                      : COPY.emptyDone[lang]}
                </motion.p>
              ) : (
                visibleTasks.map((task) => {
                  const owner = task.assigneeId
                    ? TEAM_MEMBERS.find((m) => m.id === task.assigneeId)
                    : null;
                  const isExpanded = expandedTaskId === task.id;
                  const isBeingDragged = dragState?.taskId === task.id;
                  const showPicker = pickerTaskId === task.id;
                  const progressPct =
                    task.total > 0 ? Math.round((task.done / task.total) * 100) : 0;

                  return (
                    <motion.div
                      key={task.id}
                      layout="position"
                      ref={(el) => {
                        rowRefs.current[task.id] = el;
                      }}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: isBeingDragged ? 0.34 : 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
                      onPointerDown={(e) => handleRowPointerDown(e, task)}
                      onClick={() => {
                        stopAutoDemo();
                        setExpandedTaskId(task.id);
                      }}
                      className="py-4 group lg:cursor-grab active:lg:cursor-grabbing select-none"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <GripVertical
                            aria-hidden="true"
                            className="hidden lg:block w-3.5 h-3.5 mt-[4px] -ms-1 text-[#0D0D0D]/16 group-hover:text-[#0D0D0D]/44 transition-colors shrink-0"
                          />

                          <button
                            type="button"
                            aria-label={task.title[lang]}
                            onClick={(e) => {
                              e.stopPropagation();
                              stepTaskProgress(task.id);
                            }}
                            className="mt-[2px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/28 rounded-full"
                          >
                            <StatusNode task={task} prefersReduced={prefersReduced} />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-[14.5px] sm:text-[15px] font-medium leading-snug tracking-[-0.012em] ${
                                task.completed
                                  ? 'text-[#0D0D0D]/44 line-through'
                                  : 'text-[#0D0D0D]'
                              }`}
                            >
                              {task.title[lang]}
                            </div>

                            {/* Compact inline status · fraction bar · due date */}
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] tabular-nums">
                              <span
                                className="font-medium"
                                style={{
                                  color: task.completed
                                    ? 'rgba(13,13,13,0.42)'
                                    : task.tone === 'ok'
                                      ? 'rgba(13,13,13,0.56)'
                                      : TONE_COLOR[task.tone],
                                }}
                              >
                                {task.statusLabel[lang]}
                              </span>

                              <span
                                aria-hidden="true"
                                className="inline-block w-10 h-[3px] rounded-full bg-[#0D0D0D]/10 overflow-hidden"
                              >
                                <motion.span
                                  initial={false}
                                  animate={{ scaleX: progressPct / 100 }}
                                  transition={{
                                    duration: prefersReduced ? 0.01 : 0.42,
                                    ease: EDITORIAL_EASE,
                                  }}
                                  style={{
                                    transformOrigin:
                                      lang === 'ar' ? 'right center' : 'left center',
                                    backgroundColor:
                                      task.tone === 'bad'
                                        ? TONE_COLOR.bad
                                        : task.tone === 'warn'
                                          ? TONE_COLOR.warn
                                          : '#0D0D0D',
                                  }}
                                  className="block h-full w-full"
                                />
                              </span>

                              <span className="font-mono-tabular text-[#0D0D0D]/48">
                                {task.done}/{task.total}
                              </span>

                              <span
                                style={{
                                  color:
                                    task.tone === 'bad' && !task.completed
                                      ? TONE_COLOR.bad
                                      : 'rgba(13,13,13,0.44)',
                                }}
                              >
                                {task.due[lang]}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Owner quick-assign chip (1-tap fallback for mobile & keyboard) */}
                        <div data-task-picker className="relative shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              stopAutoDemo();
                              setPickerTaskId((curr) =>
                                curr === task.id ? null : task.id
                              );
                            }}
                            aria-label={COPY.assignTo[lang]}
                            aria-expanded={showPicker}
                            className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                              owner
                                ? 'bg-[#F5F3EF] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF]'
                                : 'border border-dashed border-[#0D0D0D]/26 text-[#0D0D0D]/56 hover:border-[#0D0D0D] hover:text-[#0D0D0D]'
                            }`}
                          >
                            {owner ? owner.initials : COPY.unassignedLabel[lang]}
                          </button>

                          <AnimatePresence initial={false}>
                            {showPicker && (
                              <motion.div
                                initial={
                                  prefersReduced
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, scale: 0.96 }
                                }
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={
                                  prefersReduced
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4, scale: 0.96 }
                                }
                                transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute top-[calc(100%+6px)] end-0 z-30 min-w-[172px] rounded-[12px] bg-[#FFFFFF] ring-1 ring-[#0D0D0D]/10 shadow-[0_18px_40px_-14px_rgba(13,13,13,0.18)] p-1.5"
                              >
                                {TEAM_MEMBERS.map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => assignTaskToMember(task.id, m.id)}
                                    className="w-full px-2.5 py-2 rounded-[8px] flex items-center justify-between gap-2 text-start text-[12.5px] font-medium text-[#0D0D0D] hover:bg-[#F5F3EF] cursor-pointer transition-colors"
                                  >
                                    <span>{m.name}</span>
                                    <span className="font-mono-tabular text-[11px] text-[#0D0D0D]/44">
                                      {m.initials}
                                    </span>
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Quiet single-line team trace & reply (only on active task row) */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key={`${task.id}-trace`}
                            initial={
                              prefersReduced ? false : { height: 0, opacity: 0 }
                            }
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={
                              prefersReduced ? undefined : { height: 0, opacity: 0 }
                            }
                            transition={{
                              duration: prefersReduced ? 0.01 : 0.2,
                              ease: EDITORIAL_EASE,
                            }}
                            className="overflow-hidden"
                          >
                            <p className="pt-2.5 ps-[32px] lg:ps-[42px] text-[12.5px] text-[#0D0D0D]/58 leading-snug">
                              {task.trace[lang]}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>

          {/* Minimal borderless quick-create line matching MCP composer calm */}
          <form onSubmit={handleQuickAdd} className="mt-4 pt-3 border-t border-[#0D0D0D]/10">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={newTaskText}
                onFocus={stopAutoDemo}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder={COPY.quickAddPlaceholder[lang]}
                className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0D0D0D] placeholder:text-[#0D0D0D]/36 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                aria-label={COPY.quickAddAria[lang]}
                disabled={!newTaskText.trim()}
                className="w-8 h-8 rounded-[8px] bg-[#0D0D0D] text-[#FFFFFF] inline-flex items-center justify-center shrink-0 cursor-pointer disabled:bg-[#0D0D0D]/10 disabled:text-[#0D0D0D]/36 disabled:cursor-default transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>
        </ScrollFloat>

        {/* Live auto-demo curved ghost chip flying smoothly onto the target teammate's ring */}
        <AnimatePresence>
          {glide && !prefersReduced && (
            <motion.div
              key={glide.key}
              aria-hidden="true"
              initial={{
                x: glide.fromX,
                y: glide.fromY,
                scale: 1,
                opacity: 0.96,
              }}
              animate={{
                x: [glide.fromX, (glide.fromX + glide.toX) * 0.5, glide.toX],
                y: [
                  glide.fromY,
                  Math.min(glide.fromY, glide.toY) - 34,
                  glide.toY,
                ],
                scale: [1, 1.03, 0.78],
                opacity: [0.96, 1, 0],
              }}
              transition={{ duration: 0.78, ease: EDITORIAL_EASE }}
              className="pointer-events-none hidden lg:flex items-center gap-2 absolute top-0 left-0 z-40 rounded-full bg-[#FFFFFF] ring-1 ring-[#0D0D0D]/10 shadow-[0_22px_50px_-14px_rgba(13,13,13,0.22)] px-4 py-2 text-[13px] font-medium text-[#0D0D0D] whitespace-nowrap will-change-transform"
            >
              <span className="w-2 h-2 rounded-full bg-[#0D0D0D]" />
              <span>{glide.title}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pointer-native floating drag chip (zero HTML5 browser drag ghost lag) */}
      {dragState && (
        <div
          ref={dragGhostRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            pointerEvents: 'none',
            transform: `translate3d(${(dragState.startX + 12).toFixed(1)}px, ${(dragState.startY - 18).toFixed(1)}px, 0)`,
          }}
          className="z-50 hidden lg:flex items-center gap-2 rounded-full bg-[#0D0D0D] text-[#FFFFFF] shadow-[0_24px_54px_-16px_rgba(13,13,13,0.34)] px-4 py-2 text-[13px] font-medium whitespace-nowrap will-change-transform"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF]" />
          <span>{dragState.title}</span>
        </div>
      )}
    </div>
  );
}
