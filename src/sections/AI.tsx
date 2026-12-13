import NumberFlow from '@number-flow/react'
import {
  BarChart3,
  BookOpenCheck,
  Bot,
  Check,
  GraduationCap,
  ListChecks,
  Network,
  Play,
  Quote,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wand2,
  type LucideIcon,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ai, demoPeople, visibleAiTabs } from '../content/ar'
import { formatNumber } from '../lib/format'
import { cn } from '../lib/cx'
import { useDemoSequence } from '../motion/useDemoSequence'
import { useInViewAutoplay } from '../motion/useInViewAutoplay'
import { TypewriterChars } from '../motion/TypewriterText'
import { Avatar } from '../ui/Avatar'
import { LearnMore } from '../ui/LearnMore'
import { markBehavior, track } from '../lib/tracking'
import { SecHead } from '../ui/SecHead'
import { TabRail } from '../ui/TabRail'

const EASE = [0.22, 1, 0.36, 1] as const
const face = (n: number) => `/assets/avatars/a${String(n).padStart(2, '0')}.webp`

type TabId = (typeof ai.tabs)[number]['id']
export type ModelId = (typeof ai.models)[number]['id']
type Sequence = ReturnType<typeof useDemoSequence>
export type MockProps = { paused: boolean; onCycle: () => void; onProgress: (value: number) => void }

/* ───────────── shared: the agent rhythm (type → tasks → answer) ───────────── */

function useMock(prompts: readonly string[], { paused, onCycle, onProgress }: MockProps, showMs: number) {
  const demo = useDemoSequence(prompts, { paused, onCycle, showMs, typeMs: 26, jitterMs: [12, 26], workingMs: 420, clearMs: 160 })
  useEffect(() => onProgress(demo.progress), [demo.progress, onProgress])
  return demo
}

function Prompt({ demo, placeholder, lead }: { demo: Sequence; placeholder: string; lead?: ReactNode }) {
  return (
    <div className="aix-prompt">
      {lead ?? <Sparkles className="aix-prompt__icon" aria-hidden="true" />}
      <span className="aix-prompt__text">
        {demo.text ? (
          <TypewriterChars text={demo.text} ghosts={demo.ghosts} caret={demo.phase === 'typing'} phase={demo.typePhase} />
        ) : (
          <span className="aix-prompt__placeholder">{placeholder}</span>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {demo.resultVisible ? demo.prompt : ''}
      </span>
    </div>
  )
}

/** The answer area: the prompt types, a short pause, then the result appears. */
function Stage({ demo, children }: { demo: Sequence; children: ReactNode }) {
  return <div className="aix-result tcard-dots">{demo.phase === 'showing' ? children : null}</div>
}

const pop = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.36, ease: EASE, delay },
})

/** Counts up from 0 once mounted (NumberFlow rolls the digits). */
function useCountUp(value: number, delay = 150) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (reduce) return
    const id = window.setTimeout(() => setShown(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay, reduce])
  return reduce ? value : shown
}

/* ───────────── 01 · simulation ───────────── */

const simChat = [
  { who: 'them', text: 'السعر أعلى من الميزانية… لماذا أدفع أكثر؟' },
  { who: 'me', text: 'أتفهم ذلك. كم يكلّفكم كل شهر تأخير في حل المشكلة؟' },
  { who: 'coach', text: 'ممتاز: وضّحت العائد قبل أي خصم.' },
] as const
const simSkills = [
  { label: 'وضوح القيمة', value: 88 },
  { label: 'الإنصات', value: 79 },
  { label: 'الإغلاق', value: 64 },
]

function ScoreRing({ value }: { value: number }) {
  const shown = useCountUp(value)
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="aix-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="aix-ring__track" cx="60" cy="60" r={r} />
        <motion.circle
          className="aix-ring__bar"
          cx="60"
          cy="60"
          r={r}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - shown / 100) }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      </svg>
      <b dir="ltr">
        <NumberFlow value={shown} locales="en-US" />
      </b>
      <span>من 100</span>
    </div>
  )
}

/** Exported for /ai, which shows each demo in its own section. */
export function SimMock(props: MockProps) {
  const demo = useMock(['درّب أحمد على اعتراض السعر، وقيّم ردوده فوراً'], props, 4200)
  return (
    <>
      <Prompt demo={demo} placeholder="اطلب محاكاة…" />
      <Stage demo={demo}>
        <div className="aix-split">
          <div className="aix-chat">
            {simChat.map((line, i) => (
              <motion.div className={`aix-bubble aix-bubble--${line.who}`} key={line.text} {...pop(0.15 + i * 0.45)}>
                {line.who === 'them' ? <img className="aix-face" src={face(6)} alt="" width={30} height={30} /> : null}
                {line.who === 'coach' ? (
                  <span className="aix-face aix-face--coach">
                    <Bot aria-hidden="true" />
                  </span>
                ) : null}
                <p>{line.text}</p>
              </motion.div>
            ))}
          </div>
          <motion.div className="aix-score" {...pop(0.5)}>
            <ScoreRing value={82} />
            <ul className="aix-skills">
              {simSkills.map((skill, i) => (
                <li key={skill.label}>
                  <span>{skill.label}</span>
                  <span className="aix-bar">
                    <motion.i
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: skill.value / 100 }}
                      transition={{ duration: 0.9, ease: EASE, delay: 0.7 + i * 0.12 }}
                    />
                  </span>
                  <b dir="ltr">{skill.value}</b>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </Stage>
    </>
  )
}

/* ───────────── 02 · lesson coach ───────────── */


export function LessonMock(props: MockProps) {
  const demo = useMock(['اشرح اعتراض السعر بمثال من خدمة العملاء'], props, 4000)
  return (
    <>
      <Prompt demo={demo} placeholder="اسأل عن الدرس…" />
      <Stage demo={demo}>
        <div className="aix-split">
          <motion.div className="aix-lesson" {...pop(0.1)}>
            <div className="aix-lesson__thumb">
              <span>
                <Play aria-hidden="true" />
              </span>
            </div>
            <b>الدرس 03 · إدارة الاعتراضات</b>
            <span className="aix-bar aix-bar--wide">
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 0.42 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }} />
            </span>
            <small dir="ltr">04:12 / 09:30</small>
          </motion.div>
          <div className="aix-chat">
            <motion.div className="aix-bubble aix-bubble--coach" {...pop(0.35)}>
              <span className="aix-face aix-face--coach">
                <GraduationCap aria-hidden="true" />
              </span>
              <p>عميل يقول «الباقة غالية»؟ اسأله أولاً عن المشكلة التي يريد حلها، ثم اربط السعر بالنتيجة.</p>
            </motion.div>
            <motion.div className="aix-quiz" {...pop(1.1)}>
              <span className="aix-quiz__q">
                <ListChecks aria-hidden="true" /> اختبر فهمك
              </span>
              <p>ما أول خطوة عند اعتراض السعر؟</p>
              {['أعرض خصماً فورياً', 'أسأل عن تكلفة المشكلة'].map((option, i) => (
                <motion.span
                  className={cn('aix-quiz__opt', i === 1 && 'is-right')}
                  key={option}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.4 + i * 0.15 }}
                >
                  {i === 1 ? (
                    <motion.span
                      className="aix-quiz__tick"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 2.4, type: 'spring', stiffness: 420, damping: 18 }}
                    >
                      <Check aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <span className="aix-quiz__dot" />
                  )}
                  {option}
                </motion.span>
              ))}
            </motion.div>
          </div>
        </div>
      </Stage>
    </>
  )
}

/* ───────────── 03 · run the academy from Claude / ChatGPT / Gemini ───────────── */

const mcpPrompts = [
  'من أكثر 5 موظفي مبيعات نشاطاً هذا الشهر؟',
  'ما هي أكثر المجموعات نشاطاً؟',
  'نواجه تحدياً في التفاوض، ابنِ سيناريو محاكاة للمجموعة',
] as const
/**
 * Any assistant can run any request (n × n): the assistant asking question i is
 * rotated by the round, so over three rounds each of Claude, ChatGPT and Gemini
 * asks each question — no single model reads as "the one for employees".
 */
const modelAt = (step: number, round: number) => ai.models[(step + round) % ai.models.length]?.id ?? 'claude'

const mcpTop = [...demoPeople].sort((a, b) => b.hours - a.hours).slice(0, 5)
const groupRows = [
  { name: 'المبيعات · الرياض', value: 92 },
  { name: 'خدمة العملاء · جدة', value: 86 },
  { name: 'الموارد البشرية · القاهرة', value: 74 },
  { name: 'المبيعات · الدمام', value: 63 },
]
const scenarioSteps = ['افتح بسؤال عن وضع العقد الحالي', 'اعرض تكلفة التأخير قبل السعر', 'اختم بخيارين وخطوة تالية']

export function ModelLogo({ id, size = 22 }: { id: ModelId; size?: number }) {
  const model = ai.models.find((m) => m.id === id) ?? ai.models[0]
  return <img className="aix-logo" src={model.logo} alt="" width={size} height={size} />
}

type Link = { d: string; x1: number; x2: number; y1: number; y2: number }

/** A smooth S-curve between two anchors (horizontal tangents at both ends). */
function curve(x1: number, y1: number, x2: number, y2: number): Link {
  const mx = (x1 + x2) / 2
  return { d: `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, x1, y1, x2, y2 }
}

const hubData: { label: string; Icon: LucideIcon }[] = [
  { label: 'الموظفون', Icon: UsersRound },
  { label: 'المجموعات', Icon: BarChart3 },
  { label: 'المحاكاة', Icon: Bot },
]

/**
 * Assistants on one side, Mastery in the middle, your academy's data on the
 * other. Every line is measured from the real node edges, so it always meets
 * them. All lines flow together (every model reaches every data node); the lit
 * assistant and data node mark the question now playing: clicking an assistant asks the current question through it,
 * clicking a data node plays that question.
 */
function ConnectHub({
  activeModel,
  activeData,
  onPickModel,
  onPickData,
}: {
  activeModel: number
  activeData: number
  onPickModel: (index: number) => void
  onPickData: (index: number) => void
}) {
  const hubRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)
  const modelRefs = useRef<(HTMLSpanElement | null)[]>([])
  const dataRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [links, setLinks] = useState<{ inbound: Link[]; outbound: Link[]; w: number; h: number }>({ inbound: [], outbound: [], w: 0, h: 0 })
  const gradId = useId().replace(/:/g, '')

  useLayoutEffect(() => {
    const hub = hubRef.current
    const core = coreRef.current
    if (!hub || !core) return
    const measure = () => {
      const o = hub.getBoundingClientRect()
      const c = core.getBoundingClientRect()
      const cy = c.top + c.height / 2 - o.top
      // Three ports on each side of the core, so the lines don't all pile onto one point.
      const port = (i: number) => cy + (i - 1) * Math.min(14, c.height / 5)
      const ltr = getComputedStyle(hub).direction === 'ltr'
      const inbound = modelRefs.current.map((el, i) => {
        const r = el?.getBoundingClientRect()
        if (!r) return curve(0, 0, 0, 0)
        const from = (ltr ? r.right : r.left) - o.left
        const to = (ltr ? c.left : c.right) - o.left
        return curve(from, r.top + r.height / 2 - o.top, to, port(i))
      })
      const outbound = dataRefs.current.map((el, i) => {
        const r = el?.querySelector('.aix-hub__data-icon')?.getBoundingClientRect()
        if (!r) return curve(0, 0, 0, 0)
        const from = (ltr ? c.right : c.left) - o.left
        const to = (ltr ? r.left : r.right) - o.left
        return curve(from, port(i), to, r.top + r.height / 2 - o.top)
      })
      setLinks({ inbound, outbound, w: o.width, h: o.height })
    }
    measure()
    // Re-measure whenever a node column changes size (web font swap, resize) and once the stage has settled.
    const observer = new ResizeObserver(measure)
    observer.observe(hub)
    hub.querySelectorAll('.aix-hub__models, .aix-hub__data, .aix-hub__core').forEach((el) => observer.observe(el))
    void document.fonts?.ready.then(measure)
    const settle = window.setTimeout(measure, 450)
    return () => {
      observer.disconnect()
      window.clearTimeout(settle)
    }
  }, [])

  const renderLink = (link: Link, key: string, on: boolean) => (
    <g key={key} className={cn('aix-hub__link', on && 'is-active')}>
      <linearGradient id={`${gradId}-${key}`} gradientUnits="userSpaceOnUse" x1={link.x1} y1={link.y1} x2={link.x2} y2={link.y2}>
        <stop offset="0" stopColor="var(--coral)" />
        <stop offset="1" stopColor="var(--yellow)" />
      </linearGradient>
      <path className="aix-hub__base" d={link.d} />
      {on ? (
        <>
          <path className="aix-hub__flow" d={link.d} stroke={`url(#${gradId}-${key})`} />
          <circle className="aix-hub__comet" r="3.5">
            <animateMotion dur="1.6s" repeatCount="indefinite" path={link.d} />
          </circle>
        </>
      ) : null}
      <circle className="aix-hub__port" cx={link.x1} cy={link.y1} r="3" />
      <circle className="aix-hub__port" cx={link.x2} cy={link.y2} r="3" />
    </g>
  )

  return (
    <div className="aix-hub" ref={hubRef}>
      {links.w > 0 ? (
        <svg className="aix-hub__svg" width={links.w} height={links.h} viewBox={`0 0 ${links.w} ${links.h}`} aria-hidden="true">
          {/* Every assistant reaches every data node through Mastery: all lines flow at once. */}
          {links.inbound.map((link, i) => renderLink(link, `in${i}`, true))}
          {links.outbound.map((link, i) => renderLink(link, `out${i}`, true))}
        </svg>
      ) : null}

      <div className="aix-hub__models" role="group" aria-label="المساعدات">
        {ai.models.map((model, i) => (
          <button
            type="button"
            className={cn('aix-hub__model', i === activeModel && 'is-active')}
            key={model.id}
            aria-pressed={i === activeModel}
            aria-label={model.name}
            onClick={() => onPickModel(i)}
          >
            {/* Name on the outer side, logo on the inner side where its line starts. */}
            <span className="aix-hub__name">{model.name}</span>
            <span
              className="aix-hub__chip"
              ref={(el) => {
                modelRefs.current[i] = el
              }}
            >
              <ModelLogo id={model.id} />
            </span>
          </button>
        ))}
      </div>

      <div className="aix-hub__core" ref={coreRef}>
        <img src="/assets/logos/ma-logo-coral-ink.svg" alt="" className="aix-hub__core-logo aix-hub__core-logo--light" />
        <img src="/assets/logos/ma-logo-white.svg" alt="" className="aix-hub__core-logo aix-hub__core-logo--dark" />
        <span>MCP</span>
      </div>

      <div className="aix-hub__data" role="group" aria-label="بيانات أكاديميتك">
        {hubData.map(({ label, Icon }, i) => (
          <button
            type="button"
            className={cn('aix-hub__datum', i === activeData && 'is-active')}
            key={label}
            aria-pressed={i === activeData}
            aria-label={label}
            onClick={() => onPickData(i)}
            ref={(el) => {
              dataRefs.current[i] = el
            }}
          >
            <span className="aix-hub__data-icon">
              <Icon aria-hidden="true" />
            </span>
            <span className="aix-hub__data-label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function McpMock(props: MockProps & { onModel: (id: ModelId) => void }) {
  const [round, setRound] = useState(0)
  const { onCycle } = props
  // Each finished round shifts which assistant asks which question.
  const demo = useMock(mcpPrompts, { ...props, onCycle: () => { setRound((r) => r + 1); onCycle() } }, 4600)
  const index = demo.step
  const model = modelAt(index, round)
  const modelIndex = Math.max(0, ai.models.findIndex((m) => m.id === model))
  const { onModel } = props
  useEffect(() => onModel(model), [model, onModel])
  const name = ai.models.find((m) => m.id === model)?.name ?? 'Claude'

  return (
    <>
      <ConnectHub
        activeModel={modelIndex}
        activeData={index}
        onPickModel={(i) => {
          // Ask the current question through the picked assistant.
          setRound((i - index + ai.models.length) % ai.models.length)
          demo.goTo(index)
        }}
        onPickData={(i) => demo.goTo(i)}
      />
      <Prompt demo={demo} placeholder={`اسأل ${name}…`} lead={<ModelLogo id={model} size={20} />} />
      <Stage demo={demo}>
        {index === 0 ? (
          <ul className="aix-people">
            {mcpTop.map((person, i) => (
              <motion.li key={person.id} {...pop(0.08 * i)}>
                <span className="aix-people__rank" dir="ltr">
                  {i + 1}
                </span>
                <Avatar initial={person.initial} tone={person.tone} size={30} />
                <b>{person.name}</b>
                <span className="aix-bar">
                  <motion.i
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: person.completion / 100 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.08 }}
                  />
                </span>
                <small dir="ltr">{formatNumber(person.hours)} س</small>
              </motion.li>
            ))}
          </ul>
        ) : null}

        {index === 1 ? (
          <div className="aix-groups">
            {groupRows.map((row, i) => (
              <motion.div className="aix-groups__col" key={row.name} {...pop(0.08 * i)}>
                <span className="aix-groups__track">
                  <motion.i
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: row.value / 100 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.1 }}
                  />
                </span>
                <b dir="ltr">{row.value}%</b>
                <small>{row.name}</small>
              </motion.div>
            ))}
          </div>
        ) : null}

        {index === 2 ? (
          <div className="aix-scenario">
            <motion.b {...pop(0)}>
              <Wand2 aria-hidden="true" /> محاكاة: تفاوض تجديد العقد
            </motion.b>
            <ol>
              {scenarioSteps.map((step, i) => (
                <motion.li key={step} {...pop(0.25 + i * 0.2)}>
                  <span dir="ltr">{i + 1}</span>
                  {step}
                </motion.li>
              ))}
            </ol>
            <motion.span className="aix-scenario__ready" {...pop(1)}>
              <Check aria-hidden="true" /> جاهز للإسناد للمجموعة
            </motion.span>
          </div>
        ) : null}
      </Stage>
    </>
  )
}

/* ───────────── section ───────────── */

const tabIcons: Record<TabId, LucideIcon> = { sim: Bot, lesson: BookOpenCheck, mcp: Network }

type Tab = (typeof ai.tabs)[number]

/**
 * «الذكاء الاصطناعي»: the three capabilities as a stacked scroll. Each card (its header,
 * one line, chips and live demo) sticks under the header and the next one slides over it,
 * pushing it back a step (see useStackScroll). Each demo plays only while its card is on screen.
 */
export function AI({ sectionIndex = '07' }: { sectionIndex?: string } = {}) {
  return (
    <section className="section ai aix" id="ai">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={ai.title} lead={ai.lead} icon={Bot} />

        <AiTabs />

        <p className="ai__extra">
          <Quote size={14} aria-hidden="true" className="ai__extra-icon" />
          {ai.extra}
        </p>

        <LearnMore page="ai" />
      </div>
    </section>
  )
}

const railItems = visibleAiTabs.map((tab) => ({ key: tab.id, label: tab.label, Icon: tabIcons[tab.id] }))

/**
 * The AI demos as tabs (2026-12-13: «كوتش الدرس» and «أدر أكاديميتك»). Each tab
 * plays its demo once, its bar under the tab filling with the demo, then hands
 * over to the next; a tap jumps straight to a tab. Plays only while on screen.
 */
function AiTabs() {
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.3 })
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const [model, setModel] = useState<ModelId>('claude')
  const tab = visibleAiTabs[active] ?? visibleAiTabs[0]

  const onCycle = useCallback(() => {
    setProgress(0)
    setActive((index) => (index + 1) % visibleAiTabs.length)
  }, [])
  const onProgress = useCallback((value: number) => setProgress(value), [])
  const onModel = useCallback((id: ModelId) => setModel(id), [])
  const select = (index: number) => {
    track('ai_tab_click', { tab: visibleAiTabs[index]?.id ?? '' })
    markBehavior('visited_ai')
    setProgress(0)
    setActive(index)
  }

  return (
    <div className="aix-tabs" ref={ref}>
      {visibleAiTabs.length > 1 ? (
        <TabRail
          className="aix-tabs__rail"
          id="aix"
          label="أدوات الذكاء الاصطناعي"
          controls="aix-panel"
          items={railItems}
          active={active}
          onSelect={select}
          timer={{ progress, paused }}
        />
      ) : null}
      <AiTabPanel
        key={tab.id}
        tab={tab}
        model={model}
        mockProps={{ paused, onCycle, onProgress }}
        onModel={onModel}
        labelledBy={`aix-tab-${active}`}
      />
    </div>
  )
}

function AiTabPanel({
  tab,
  model,
  mockProps,
  onModel,
  labelledBy,
}: {
  tab: Tab
  model: ModelId
  mockProps: MockProps
  onModel: (id: ModelId) => void
  labelledBy: string
}) {
  return (
    <article className="aix-stage aix-tabs__panel" id="aix-panel" role="tabpanel" aria-labelledby={labelledBy}>
      <div className="tcard-head">
        <div className="tcard-head__main">
          <h3 className="tcard-head__title" id={`aix-card-${tab.id}`}>
            {tab.title}
            {tab.id === 'mcp' ? (
              <span className="aix-models">
                {ai.models.map((m) => (
                  <span className={cn('aix-models__item', m.id === model && 'is-active')} key={m.id}>
                    <ModelLogo id={m.id} size={20} />
                    {m.name}
                  </span>
                ))}
              </span>
            ) : null}
          </h3>
          <p className="tcard-head__sub">{tab.short}</p>
        </div>
        <ul className="aix-chips aix-chips--badges">
          {tab.chips.map((chip) => (
            <li key={chip}>
              {tab.id === 'mcp' && chip === 'صلاحيات الشركة' ? <ShieldCheck aria-hidden="true" /> : <Check aria-hidden="true" />}
              {chip}
            </li>
          ))}
        </ul>
      </div>

      {tab.id === 'sim' ? <SimMock {...mockProps} /> : null}
      {tab.id === 'lesson' ? <LessonMock {...mockProps} /> : null}
      {tab.id === 'mcp' ? <McpMock {...mockProps} onModel={onModel} /> : null}
      <span className="aix-stage__note">مثال توضيحي</span>
    </article>
  )
}

/**
 * «أدر أكاديميتك من خلال» — the MCP tab extracted as a standalone section for
 * the campaign routes. Same head, model pills and stage as the tab, without the
 * rail and the other two demos. Claude, ChatGPT and Gemini take turns on every
 * request (n × n), so no single assistant owns one kind of result.
 */
export function ManageAcademy() {
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.3 })
  const [model, setModel] = useState<ModelId>('claude')
  const [onProgress] = useState(() => (_value: number) => {})
  const onCycle = useCallback(() => {}, [])
  const onModel = useCallback((id: ModelId) => setModel(id), [])
  const mcp = ai.tabs.find((tab) => tab.id === 'mcp') ?? ai.tabs[2]

  return (
    <section className="section ai aix" id="ai" aria-labelledby="manage-academy-title">
      <div className="ma-container" ref={ref}>
        <div className="aix-head">
          <h3 id="manage-academy-title">
            {mcp.title}
            <span className="aix-models">
              {ai.models.map((entry) => (
                <span className={cn('aix-models__item', entry.id === model && 'is-active')} key={entry.id}>
                  <ModelLogo id={entry.id} size={20} />
                  {entry.name}
                </span>
              ))}
            </span>
          </h3>
          <p>{mcp.short}</p>
          <ul className="aix-chips">
            {mcp.chips.map((chip) => (
              <li key={chip}>
                {chip === 'صلاحيات الشركة' ? <ShieldCheck aria-hidden="true" /> : <Check aria-hidden="true" />}
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <div className="aix-stage-wrap focus-glow">
          <div className="aix-stage" aria-live="polite">
            <McpMock paused={paused} onCycle={onCycle} onProgress={onProgress} onModel={onModel} />
            <span className="aix-stage__note">مثال توضيحي</span>
          </div>
        </div>

        <p className="ai__extra">
          <Quote size={14} aria-hidden="true" className="ai__extra-icon" />
          {ai.extra}
        </p>
      </div>
    </section>
  )
}
