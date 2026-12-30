import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import { ArrowUp, ChevronDown } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ScrollFloat, ScrollMaskHeading } from './PlatformScrollMotion';
import type { Language, LocalizedText } from '../types';

interface McpScenarioRow {
  label: LocalizedText;
  value: LocalizedText;
  mono?: boolean;
}

interface McpScenario {
  id: 'invoice' | 'order' | 'ledger';
  tab: LocalizedText;
  prompt: LocalizedText;
  toolName: string;
  toolSummary: LocalizedText;
  payload: Record<string, string | number>;
  reply: LocalizedText;
  rows: McpScenarioRow[];
}

const MCP_SCENARIOS: McpScenario[] = [
  {
    id: 'invoice',
    tab: { fr: 'Facture', ar: 'فاتورة', en: 'Invoice' },
    prompt: {
      fr: 'Crée une facture pour Amira Benali — abonnement trimestriel, 24 000 DZD, payée par CIB.',
      ar: 'أنشئ فاتورة لأميرة بن علي — اشتراك فصلي بقيمة 24 000 دج، مدفوع عبر CIB.',
      en: 'Create an invoice for Amira Benali — quarterly plan, 24,000 DZD, paid via CIB.',
    },
    toolName: 'atrium.invoices.create',
    toolSummary: {
      fr: 'FA-2026-0418 · 24 000 DZD',
      ar: 'FA-2026-0418 · 24 000 دج',
      en: 'FA-2026-0418 · 24,000 DZD',
    },
    payload: {
      client: 'Amira Benali',
      item: 'Abonnement trimestriel',
      amount_dzd: 24000,
      method: 'CIB',
      status: 'paid',
      invoice: 'FA-2026-0418',
    },
    reply: {
      fr: 'La facture FA-2026-0418 est créée, marquée comme payée et enregistrée dans votre journal DZD.',
      ar: 'تم إنشاء الفاتورة FA-2026-0418 وتسجيلها كمدفوعة في سجل المبيعات بالدينار الجزائري.',
      en: 'Invoice FA-2026-0418 has been created, marked as paid, and recorded in your DZD ledger.',
    },
    rows: [
      {
        label: { fr: 'Numéro', ar: 'الرقم', en: 'Number' },
        value: { fr: 'FA-2026-0418', ar: 'FA-2026-0418', en: 'FA-2026-0418' },
        mono: true,
      },
      {
        label: { fr: 'Montant', ar: 'المبلغ', en: 'Amount' },
        value: { fr: '24 000 DZD', ar: '24 000 دج', en: '24,000 DZD' },
        mono: true,
      },
      {
        label: { fr: 'Règlement', ar: 'طريقة الدفع', en: 'Settlement' },
        value: {
          fr: 'Payée · CIB · Hydra',
          ar: 'مدفوعة · CIB · حيدرة',
          en: 'Paid · CIB · Hydra',
        },
      },
    ],
  },
  {
    id: 'order',
    tab: { fr: 'Commande web', ar: 'طلب الموقع', en: 'Website order' },
    prompt: {
      fr: 'Accepte la commande #482 venue du site web et réserve le stock au dépôt Hydra.',
      ar: 'اقبل الطلب #482 القادم من الموقع الإلكتروني واحجز المخزون في مستودع حيدرة.',
      en: 'Accept order #482 from the website and reserve stock at the Hydra depot.',
    },
    toolName: 'atrium.orders.accept',
    toolSummary: {
      fr: '#482 · Stock réservé · Hydra',
      ar: '#482 · تم حجز المخزون · حيدرة',
      en: '#482 · Stock reserved · Hydra',
    },
    payload: {
      order_id: 'WEB-482',
      action: 'accept',
      warehouse: 'hydra-main',
      items_reserved: 3,
      total_dzd: 18500,
    },
    reply: {
      fr: 'La commande #482 est acceptée. Trois articles sont réservés à Hydra et le bon de préparation est prêt.',
      ar: 'تم قبول الطلب #482 وحجز ثلاث قطع في مستودع حيدرة، وأصبح سند التحضير جاهزاً.',
      en: 'Order #482 is accepted. Three items are reserved at Hydra and the packing slip is ready.',
    },
    rows: [
      {
        label: { fr: 'Commande', ar: 'الطلب', en: 'Order' },
        value: { fr: 'WEB-482 · 3 art.', ar: 'WEB-482 · 3 قطع', en: 'WEB-482 · 3 items' },
        mono: true,
      },
      {
        label: { fr: 'Total', ar: 'المجموع', en: 'Total' },
        value: { fr: '18 500 DZD', ar: '18 500 دج', en: '18,500 DZD' },
        mono: true,
      },
      {
        label: { fr: 'Statut', ar: 'الحالة', en: 'Status' },
        value: {
          fr: 'Confirmée · Dépôt Hydra',
          ar: 'مؤكدة · مستودع حيدرة',
          en: 'Confirmed · Hydra depot',
        },
      },
    ],
  },
  {
    id: 'ledger',
    tab: { fr: 'Synthèse jour', ar: 'ملخص اليوم', en: 'Daily ledger' },
    prompt: {
      fr: 'Donne-moi le total encaissé aujourd’hui sur mes trois agences.',
      ar: 'أعطني إجمالي المداخيل اليوم عبر فروعي الثلاثة.',
      en: 'Give me today’s total collected across my three branches.',
    },
    toolName: 'atrium.ledger.summary',
    toolSummary: {
      fr: '3 agences · 196 500 DZD',
      ar: '3 فروع · 196 500 دج',
      en: '3 branches · 196,500 DZD',
    },
    payload: {
      range: 'today',
      currency: 'DZD',
      branches: 3,
      total_dzd: 196500,
    },
    reply: {
      fr: 'Aujourd’hui, vos trois agences totalisent 196 500 DZD encaissés, dont 68 % en espèces et 32 % par CIB.',
      ar: 'بلغ إجمالي مداخيل الفروع الثلاثة اليوم 196 500 دج، منها 68% نقداً و32% عبر بطاقة CIB.',
      en: 'Today your three branches collected 196,500 DZD total — 68% in cash and 32% via CIB.',
    },
    rows: [
      {
        label: { fr: 'Hydra', ar: 'حيدرة', en: 'Hydra' },
        value: { fr: '94 000 DZD', ar: '94 000 دج', en: '94,000 DZD' },
        mono: true,
      },
      {
        label: { fr: 'Cheraga', ar: 'الشراقة', en: 'Cheraga' },
        value: { fr: '61 500 DZD', ar: '61 500 دج', en: '61,500 DZD' },
        mono: true,
      },
      {
        label: { fr: 'Bab Ezzouar', ar: 'باب الزوار', en: 'Bab Ezzouar' },
        value: { fr: '41 000 DZD', ar: '41 000 دج', en: '41,000 DZD' },
        mono: true,
      },
    ],
  },
];

const COPY = {
  title: {
    fr: 'Pilotez Atrium depuis votre agent IA.',
    ar: 'أدِر أتريوم من داخل وكيلك الذكي.',
    en: 'Run Atrium from your AI agent.',
  },
  running: {
    fr: 'Exécution…',
    ar: 'جاري التنفيذ…',
    en: 'Running…',
  },
  placeholder: {
    fr: 'Demandez à Claude d’agir sur Atrium…',
    ar: 'اطلب من كلود تنفيذ عملية في أتريوم…',
    en: 'Ask Claude to act in Atrium…',
  },
  nextPrompt: {
    fr: 'Exemple suivant',
    ar: 'المثال التالي',
    en: 'Next example',
  },
  tabsLabel: {
    fr: 'Scénarios MCP',
    ar: 'سيناريوهات MCP',
    en: 'MCP scenarios',
  },
};

type Phase = 'idle' | 'typing' | 'sending' | 'calling' | 'reply' | 'done';

interface McpAgentSectionProps {
  lang: Language;
  isRtl: boolean;
  actions?: ReactNode;
}

export function McpAgentSection({ lang, isRtl, actions }: McpAgentSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<McpScenario['id']>('invoice');
  const [runSeed, setRunSeed] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>(prefersReduced ? 'done' : 'idle');
  const [draftText, setDraftText] = useState('');
  const [streamedReply, setStreamedReply] = useState('');
  const [sendPressed, setSendPressed] = useState(false);
  const [showPayload, setShowPayload] = useState(false);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  const scenarioIndex = useMemo(
    () => Math.max(0, MCP_SCENARIOS.findIndex((s) => s.id === activeId)),
    [activeId]
  );
  const scenario = MCP_SCENARIOS[scenarioIndex];
  const promptFull = scenario.prompt[lang];
  const replyFull = scenario.reply[lang];

  // Observe visibility to start live texting on arrival & pause auto-cycle off-screen
  useEffect(() => {
    if (prefersReduced) {
      setHasEntered(true);
      setIsVisible(true);
      setPhase('done');
      setDraftText('');
      setStreamedReply(replyFull);
      return;
    }

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const intersecting = Boolean(entry?.isIntersecting);
        setIsVisible(intersecting);
        if (intersecting) setHasEntered(true);
      },
      { threshold: 0.25 }
    );

    io.observe(node);
    return () => io.disconnect();
  }, [prefersReduced, replyFull]);

  // Full live-texting + Claude streaming response choreography
  useEffect(() => {
    if (!hasEntered) return;

    if (prefersReduced) {
      setPhase('done');
      setDraftText('');
      setStreamedReply(replyFull);
      setSendPressed(false);
      return;
    }

    let cancelled = false;
    const timeouts: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timeouts.push(id);
      });

    const runSequence = async () => {
      setPhase('typing');
      setDraftText('');
      setStreamedReply('');
      setSendPressed(false);
      setShowPayload(false);

      // 1. Live typing inside the bottom composer bar
      //    (word-by-word for Arabic so cursive shaping never flickers; char-by-char for FR/EN)
      if (lang === 'ar') {
        const words = promptFull.split(/\s+/).filter(Boolean);
        let acc = '';
        for (let i = 0; i < words.length; i += 1) {
          if (cancelled) return;
          acc = i === 0 ? words[i] : `${acc} ${words[i]}`;
          setDraftText(acc);
          await wait(78);
        }
      } else {
        for (let i = 1; i <= promptFull.length; i += 1) {
          if (cancelled) return;
          setDraftText(promptFull.slice(0, i));
          const ch = promptFull[i - 1];
          const delay = ch === '—' || ch === '.' ? 85 : ch === ',' ? 55 : 18 + ((i * 7) % 14);
          await wait(delay);
        }
      }

      if (cancelled) return;
      // 2. Brief human pause before pressing send
      await wait(240);
      if (cancelled) return;
      setSendPressed(true);
      setPhase('sending');
      await wait(180);
      if (cancelled) return;
      setSendPressed(false);
      setDraftText('');

      // 3. Quiet MCP tool call beat
      setPhase('calling');
      await wait(780);
      if (cancelled) return;

      // 4. Claude streams its answer smoothly (word-by-word with punctuation cadence)
      setPhase('reply');
      const replyWords = replyFull.split(/\s+/).filter(Boolean);
      let out = '';
      for (let i = 0; i < replyWords.length; i += 1) {
        if (cancelled) return;
        const word = replyWords[i];
        out = i === 0 ? word : `${out} ${word}`;
        setStreamedReply(out);
        const endsSentence = /[.?!؟]$/.test(word);
        const endsClause = /[,،;:]/.test(word);
        await wait(endsSentence ? 160 : endsClause ? 85 : 36);
      }

      if (cancelled) return;
      setPhase('done');
    };

    void runSequence();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [activeId, lang, runSeed, hasEntered, prefersReduced, promptFull, replyFull]);

  // Smooth automatic cycling between scenarios when visible and payload drawer is closed
  useEffect(() => {
    if (prefersReduced || !isVisible || phase !== 'done' || showPayload) return;

    const timer = window.setTimeout(() => {
      const next = MCP_SCENARIOS[(scenarioIndex + 1) % MCP_SCENARIOS.length];
      setActiveId(next.id);
    }, 3600);

    return () => window.clearTimeout(timer);
  }, [prefersReduced, isVisible, phase, showPayload, scenarioIndex]);

  const handleSelectScenario = useCallback(
    (id: McpScenario['id']) => {
      setHasEntered(true);
      setShowPayload(false);
      if (id === activeId) {
        setRunSeed((n) => n + 1);
        return;
      }
      setActiveId(id);
    },
    [activeId]
  );

  const handleSendAction = useCallback(() => {
    setHasEntered(true);
    setShowPayload(false);
    if (phase === 'done') {
      const next = MCP_SCENARIOS[(scenarioIndex + 1) % MCP_SCENARIOS.length];
      setActiveId(next.id);
    } else {
      setRunSeed((n) => n + 1);
    }
  }, [phase, scenarioIndex]);

  const userSent = phase === 'calling' || phase === 'reply' || phase === 'done';
  const showToolLine = phase === 'calling' || phase === 'reply' || phase === 'done';
  const toolSettled = phase === 'reply' || phase === 'done';
  const showReply = phase === 'reply' || phase === 'done';
  const showSummary = phase === 'done';
  const isComposerActive = phase === 'typing' && draftText.length > 0;

  return (
    <div
      ref={sectionRef}
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
    >
      {/* Left editorial column */}
      <div className="lg:col-span-5 flex flex-col justify-center">
        <ScrollMaskHeading className="font-display font-medium text-[clamp(2.25rem,4.6vw,4.4rem)] leading-[1.06] rtl:leading-[1.18] tracking-[-0.044em] text-[#0D0D0D] text-balance">
          {COPY.title[lang]}
        </ScrollMaskHeading>
        {actions && (
          <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            {actions}
          </div>
        )}
      </div>

      {/* Right borderless live-texting Claude-style flow directly on page background */}
      <ScrollFloat yFrom={24} yTo={0} className="lg:col-span-7">
      <div className="flex flex-col">
        {/* Underline scenario tab bar */}
        <div className="border-b border-[#0D0D0D]/10">
          <LayoutGroup id="mcp-scenario-tabs">
            <div
              role="tablist"
              aria-label={COPY.tabsLabel[lang]}
              className="flex items-center gap-7 overflow-x-auto no-scrollbar"
            >
              {MCP_SCENARIOS.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectScenario(item.id)}
                    className={`relative pb-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/30 rounded-sm ${
                      active
                        ? 'text-[#0D0D0D]'
                        : 'text-[#0D0D0D]/42 hover:text-[#0D0D0D]/78'
                    }`}
                  >
                    {item.tab[lang]}
                    {active && (
                      <motion.span
                        layoutId="mcp-scenario-underline"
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

        {/* Conversation thread area (fixed minimum height to prevent layout jump) */}
        <div className="pt-7 pb-6 min-h-[296px] flex flex-col justify-start gap-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {userSent && (
              <motion.div
                key={`user-${scenario.id}-${lang}-${runSeed}`}
                initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
                className="flex justify-end"
              >
                <p className="max-w-[88%] sm:max-w-[78%] rounded-[14px] bg-[#F5F3EF] px-4 py-3 text-[14.5px] leading-[1.55] text-[#0D0D0D]">
                  {promptFull}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

            {/* Claude MCP action trace + streamed reply */}
            <AnimatePresence initial={false}>
              {showToolLine && (
                <motion.div
                  key={`assistant-${scenario.id}-${lang}-${runSeed}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                  className="flex flex-col gap-4"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowPayload((open) => !open)}
                      aria-expanded={showPayload}
                      className="inline-flex items-center gap-2 text-xs text-[#0D0D0D]/52 hover:text-[#0D0D0D] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/30 rounded-sm"
                    >
                      <span dir="ltr" className="font-mono-tabular">
                        {scenario.toolName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {toolSettled ? scenario.toolSummary[lang] : COPY.running[lang]}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          showPayload ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {showPayload && (
                        <motion.div
                          key="payload"
                          initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                          transition={{ duration: prefersReduced ? 0.01 : 0.16, ease: EDITORIAL_EASE }}
                          className="mt-2.5 pt-2.5 border-t border-[#0D0D0D]/8"
                        >
                          <pre
                            dir="ltr"
                            className="font-mono-tabular text-[11.5px] leading-[1.6] text-[#0D0D0D]/66 overflow-x-auto text-left"
                          >
                            {JSON.stringify(scenario.payload, null, 2)}
                          </pre>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Typing dots while calling MCP tool */}
                  {phase === 'calling' && !prefersReduced && (
                    <div className="flex items-center gap-1.5 py-2" aria-hidden="true">
                      {[0, 1, 2].map((idx) => (
                        <motion.span
                          key={idx}
                          animate={{ opacity: [0.22, 0.82, 0.22] }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            delay: idx * 0.16,
                            ease: 'easeInOut',
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-[#0D0D0D]"
                        />
                      ))}
                    </div>
                  )}

                  {/* Streamed Claude text response (directly on warm paper, zero box) */}
                  {showReply && (
                    <div className="max-w-[60ch]">
                      <p className="text-[15px] sm:text-[15.5px] leading-[1.65] text-[#0D0D0D]/88">
                        {prefersReduced ? replyFull : streamedReply}
                        {phase === 'reply' && !prefersReduced && (
                          <motion.span
                            aria-hidden="true"
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ duration: 0.72, repeat: Infinity, ease: 'linear' }}
                            className="inline-block w-[1.5px] h-[0.95em] align-[-0.12em] ms-0.5 bg-[#0D0D0D]/70"
                          />
                        )}
                      </p>

                      {/* Hairline result ledger fades up smoothly once reply completes */}
                      <motion.dl
                        initial={false}
                        animate={
                          showSummary
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: 6 }
                        }
                        transition={{ duration: prefersReduced ? 0.01 : 0.26, ease: EDITORIAL_EASE }}
                        className="mt-5 border-t border-[#0D0D0D]/10 divide-y divide-[#0D0D0D]/8"
                      >
                        {scenario.rows.map((row) => (
                          <div
                            key={row.label.en}
                            className="py-2.5 flex items-baseline justify-between gap-4 text-[13px]"
                          >
                            <dt className="text-[#0D0D0D]/52">{row.label[lang]}</dt>
                            <dd
                              dir={row.mono ? 'ltr' : isRtl ? 'rtl' : 'ltr'}
                              className={`text-[#0D0D0D] font-medium tabular-nums ${
                                row.mono ? 'font-mono-tabular' : ''
                              }`}
                            >
                              {row.value[lang]}
                            </dd>
                          </div>
                        ))}
                      </motion.dl>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        {/* Live-typing Claude-style composer bar */}
        <div className="pt-2">
          <div className="rounded-[12px] bg-[#FFFFFF] border border-[#0D0D0D]/14 px-4 py-3 flex items-end justify-between gap-3 min-h-[52px]">
            <p
              className={`text-[14px] leading-[1.48] flex-1 min-w-0 break-words ${
                draftText ? 'text-[#0D0D0D]' : 'text-[#0D0D0D]/36'
              }`}
            >
              {draftText ? (
                <>
                  <span>{draftText}</span>
                  {!prefersReduced && phase === 'typing' && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.68, repeat: Infinity, ease: 'linear' }}
                      className="inline-block w-[1.5px] h-[0.95em] align-[-0.14em] ms-[1px] bg-[#0D0D0D]"
                    />
                  )}
                </>
              ) : (
                COPY.placeholder[lang]
              )}
            </p>

            <motion.button
              type="button"
              onClick={handleSendAction}
              animate={{ scale: sendPressed ? 0.88 : 1 }}
              transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
              aria-label={COPY.nextPrompt[lang]}
              className={`w-8 h-8 rounded-[8px] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/30 ${
                isComposerActive || phase === 'sending' || phase === 'done'
                  ? 'bg-[#0D0D0D] text-[#FFFFFF]'
                  : 'bg-[#0D0D0D]/10 text-[#0D0D0D]/42 hover:bg-[#0D0D0D] hover:text-[#FFFFFF]'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
      </ScrollFloat>
    </div>
  );
}
