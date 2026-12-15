import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Check,
  CloudOff,
  Download,
  FileSpreadsheet,
  FileText,
  Clock3,
  Library,
  Lock,
  MonitorSmartphone,
  PenLine,
  RotateCcw,
  Save,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { CompanyPage } from '../api'
import { RepCard, TypeIn } from '../parts'
import { dropLocal, exportUrl, keepLocal, readLocal, saveDraft, submitNeeds } from './api'
import { Field } from './fields'
import { answerText, isVisible, progressPct, stepIssues, validateAnswers, visibleSteps } from './logic'
import type { Answers, Step } from './logic'
import './needs.css'

type Stage = { kind: 'intro' } | { kind: 'step'; index: number } | { kind: 'review' } | { kind: 'done' }
type SaveState = 'idle' | 'saving' | 'saved' | 'offline' | 'error'

const ease = [0.22, 1, 0.36, 1] as const

const PILLARS = [
  { no: '01', title: 'منصة التعلم (LMS)', text: 'الأداة التقنية لإدارة التدريب: التكامل، الذكاء الاصطناعي، التقارير، والشهادات.', Icon: MonitorSmartphone },
  { no: '02', title: 'المحتوى التدريبي', text: 'ما الذي يتعلمه موظفوكم، وبأي لغة وشكل ومدة، ومدى ارتباطه ببيئة عملكم.', Icon: Library },
  { no: '03', title: 'مركز التقييم', text: 'قياس الجدارات والأنماط السلوكية لتوجيه التدريب نحو الفجوات الفعلية.', Icon: BarChart3 },
]

function initialAnswers(page: CompanyPage): { answers: Answers; step: string | null } {
  const server = page.needs?.response
  const base: Answers = { ...(server?.answers ?? {}) }
  if (!base.company && page.company) base.company = page.company
  if (!base.name && page.contact_name) base.name = page.contact_name
  // A newer local copy (offline edits) wins over the server draft until it is saved.
  const local = server?.status !== 'submitted' ? readLocal(page.hash) : null
  if (local && (!server?.revision || Object.keys(local.answers).length >= Object.keys(base).length)) {
    return { answers: { ...base, ...local.answers }, step: local.step || server?.current_step || null }
  }
  return { answers: base, step: server?.current_step ?? null }
}

export default function NeedsPage({ page, preview, previewStep }: { page: CompanyPage; preview: boolean; previewStep: string | null }) {
  const needs = page.needs!
  const doc = needs.form
  const copy = needs.copy
  const reduce = useReducedMotion()
  const start = useMemo(() => initialAnswers(page), [page.hash]) // eslint-disable-line react-hooks/exhaustive-deps
  const [answers, setAnswers] = useState<Answers>(start.answers)
  const [stage, setStage] = useState<Stage>(needs.response.status === 'submitted' ? { kind: 'done' } : { kind: 'intro' })
  const [direction, setDirection] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const revision = useRef(needs.response.revision)
  const dirty = useRef(false)
  const inFlight = useRef<Promise<unknown> | null>(null)
  const topRef = useRef<HTMLDivElement>(null)

  const steps = useMemo(() => visibleSteps(doc, answers), [doc, answers])
  const pct = useMemo(() => progressPct(doc, answers), [doc, answers])
  const current: Step | null = stage.kind === 'step' ? (steps[Math.min(stage.index, steps.length - 1)] ?? null) : null
  const stepId = stage.kind === 'step' ? (current?.id ?? '') : stage.kind
  const resumeIndex = Math.max(0, steps.findIndex((s) => s.id === start.step))

  // The editor can jump straight to a step to preview it.
  useEffect(() => {
    if (!previewStep) return
    if (previewStep === 'intro' || previewStep === 'review' || previewStep === 'done') setStage({ kind: previewStep })
    else {
      const i = steps.findIndex((s) => s.id === previewStep)
      if (i >= 0) setStage({ kind: 'step', index: i })
    }
  }, [previewStep]) // eslint-disable-line react-hooks/exhaustive-deps

  // ------------------------------------------------------------ autosave

  const save = useCallback(
    async (snapshot: Answers, step: string): Promise<void> => {
      if (preview) return
      keepLocal(page.hash, snapshot, step)
      if (inFlight.current) await inFlight.current.catch(() => undefined)
      setSaveState('saving')
      const run = (async () => {
        let result = await saveDraft(page.hash, snapshot, step, revision.current)
        if (!result.ok && result.reason === 'conflict') {
          // Another tab of the same company saved first: the latest edit (this one) wins.
          revision.current = result.current
          result = await saveDraft(page.hash, snapshot, step, revision.current)
        }
        if (result.ok) {
          revision.current = result.revision
          dirty.current = false
          setSaveState('saved')
        } else if (result.reason === 'locked') {
          dropLocal(page.hash)
          setStage({ kind: 'done' })
        } else setSaveState(result.reason === 'offline' ? 'offline' : 'error')
      })()
      inFlight.current = run
      await run
      inFlight.current = null
    },
    [page.hash, preview],
  )

  useEffect(() => {
    if (!dirty.current || stage.kind === 'done') return
    const timer = window.setTimeout(() => void save(answers, stepId), 1000)
    return () => window.clearTimeout(timer)
  }, [answers, save, stepId, stage.kind])

  /** Save now if anything changed (downloads must include the latest edits). */
  const flush = (): Promise<unknown> => (dirty.current ? save(answers, stepId) : (inFlight.current ?? Promise.resolve()))

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current && !preview) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [preview])

  const set = useCallback((id: string, value: unknown) => {
    dirty.current = true
    setAnswers((prev) => {
      const next = { ...prev }
      if (value === null || value === undefined || value === '') delete next[id]
      else next[id] = value
      return next
    })
    setErrors((prev) => {
      if (!prev[id]) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  // ------------------------------------------------------------ navigation

  const scrollTop = () => {
    window.requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }))
  }

  const go = (next: Stage, dir: number) => {
    setDirection(dir)
    setErrors({})
    setStage(next)
    scrollTop()
    const nextId = next.kind === 'step' ? (steps[next.index]?.id ?? '') : next.kind
    if (dirty.current || next.kind !== 'intro') void save(answers, nextId)
  }

  const next = () => {
    if (stage.kind !== 'step' || !current) return
    const issues = stepIssues(doc, current, answers)
    if (Object.keys(issues).length) {
      setErrors(issues)
      window.requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>(`[data-q="${Object.keys(issues)[0]}"]`)
        first?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
        first?.querySelector<HTMLElement>('input, textarea, button')?.focus({ preventScroll: true })
      })
      return
    }
    if (stage.index + 1 < steps.length) go({ kind: 'step', index: stage.index + 1 }, 1)
    else go({ kind: 'review' }, 1)
  }

  const back = () => {
    if (stage.kind === 'step') go(stage.index === 0 ? { kind: 'intro' } : { kind: 'step', index: stage.index - 1 }, -1)
    else if (stage.kind === 'review') go({ kind: 'step', index: steps.length - 1 }, -1)
  }

  const submit = async () => {
    if (preview) {
      setSubmitError('هذه معاينة من لوحة التحكم: الإرسال متوقف.')
      return
    }
    const { cleaned, issues } = validateAnswers(doc, answers, true)
    if (issues.length) {
      const qid = issues[0].path.split('/')[2]
      const index = steps.findIndex((s) => s.questions.some((q) => q.id === qid))
      setSubmitError('بعض الإجابات المطلوبة ناقصة. نقلناكم إليها.')
      if (index >= 0) {
        go({ kind: 'step', index }, -1)
        setErrors(Object.fromEntries(issues.map((i) => [i.path.split('/')[2], i.message])))
      }
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    if (inFlight.current) await inFlight.current.catch(() => undefined)
    const result = hp ? { ok: true as const } : await submitNeeds(page.hash, cleaned, 'review')
    setSubmitting(false)
    if (result.ok || result.reason === 'locked') {
      dirty.current = false
      dropLocal(page.hash)
      setStage({ kind: 'done' })
      scrollTop()
      return
    }
    if (result.reason === 'invalid') {
      setSubmitError('بعض الإجابات تحتاج مراجعة. راجعوا الحقول المعلّمة.')
      const qid = result.issues[0]?.path.split('/')[2]
      const index = steps.findIndex((s) => s.questions.some((q) => q.id === qid))
      if (index >= 0) {
        go({ kind: 'step', index }, -1)
        setErrors(Object.fromEntries(result.issues.map((i) => [i.path.split('/')[2], i.message])))
      }
      return
    }
    setSubmitError(result.reason === 'offline' ? 'لا يوجد اتصال بالإنترنت. إجاباتكم محفوظة على هذا الجهاز، حاولوا مرة أخرى.' : 'تعذّر الإرسال الآن. حاولوا بعد لحظات.')
  }

  // ------------------------------------------------------------ render

  const variants = {
    enter: (dir: number) => ({ opacity: 0, x: reduce ? 0 : dir * -48 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: reduce ? 0 : dir * 48 }),
  }

  return (
    <div className="nd" ref={topRef}>
      {stage.kind === 'intro' ? (
        <Intro
          page={page}
          steps={steps}
          pct={pct}
          resume={Boolean(needs.response.revision || Object.keys(answers).length > 2) && pct > 0}
          onStart={() => go({ kind: 'step', index: pct > 0 ? resumeIndex : 0 }, 1)}
        />
      ) : null}

      {stage.kind === 'step' || stage.kind === 'review' ? (
        <section className="nd-shell">
          <ProgressBar pct={pct} saveState={preview ? 'idle' : saveState} preview={preview} />
          <div className="cp-wrap nd-layout">
            <Rail steps={steps} answers={answers} stage={stage} onJump={(index) => go({ kind: 'step', index }, index < (stage.kind === 'step' ? stage.index : steps.length) ? -1 : 1)} onReview={() => go({ kind: 'review' }, 1)} />
            <div className="nd-main">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={stepId}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduce ? 0 : 0.38, ease }}
                >
                  {stage.kind === 'step' && current ? (
                    <StepView step={current} index={stage.index} total={steps.length} answers={answers} errors={errors} set={set} />
                  ) : null}
                  {stage.kind === 'review' ? (
                    <Review steps={steps} answers={answers} onEdit={(index) => go({ kind: 'step', index }, -1)} downloads={<Downloads hash={page.hash} preview={preview} before={flush} />} />
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {submitError ? (
                <p className="nd-alert" role="alert">
                  {submitError}
                </p>
              ) : null}

              <div className="nd-nav">
                <button type="button" className="cp-btn cp-btn--ghost-dark" onClick={back}>
                  <ArrowRight size={18} aria-hidden="true" /> السابق
                </button>
                {stage.kind === 'step' ? (
                  <button type="button" className="cp-btn cp-btn--ink cp-btn--lg" onClick={next}>
                    {stage.index + 1 < steps.length ? 'التالي' : 'مراجعة الإجابات'} <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                ) : (
                  <>
                    <input
                      className="nd-hp"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      name="website"
                      value={hp}
                      onChange={(e) => setHp(e.target.value)}
                    />
                    <button type="button" className="cp-btn cp-btn--coral cp-btn--lg" onClick={() => void submit()} disabled={submitting}>
                      {submitting ? 'جارٍ الإرسال…' : 'إرسال النموذج'} <Check size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              <p className="nd-privacy">
                <Lock size={14} aria-hidden="true" /> {copy.privacy}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {stage.kind === 'done' ? <Done page={page} answers={answers} downloads={<Downloads hash={page.hash} preview={preview} />} /> : null}
    </div>
  )
}

// ------------------------------------------------------------------ intro

function Intro({ page, steps, pct, resume, onStart }: { page: CompanyPage; steps: Step[]; pct: number; resume: boolean; onStart: () => void }) {
  const copy = page.needs!.copy
  const reduce = useReducedMotion()
  const sections = useMemo(() => {
    const seen = new Map<string, string>()
    for (const step of page.needs!.form.steps) if (!seen.has(step.section)) seen.set(step.section, step.section_title ?? step.title)
    return [...seen.entries()]
  }, [page.needs])
  return (
    <>
      <section className="cp-hero nd-hero">
        <div className="cp-hero__glow nd-hero__glow" aria-hidden="true" />
        <div className="cp-wrap">
          <div className="nd-hero__grid">
            <div>
              <span className="cp-eyebrow nd-eyebrow">مُعدّ لـ: {page.company}</span>
              <h1 className="cp-hero__title">
                <TypeIn className="cp-hero__company nd-hero__title" text={copy.hero_title} />
              </h1>
              <p className="nd-hero__sub">{copy.hero_subtitle}</p>
              <p className="cp-hero__lead">{copy.intro}</p>
              <div className="nd-hero__actions">
                <motion.button
                  type="button"
                  className="cp-btn cp-btn--coral cp-btn--lg"
                  onClick={onStart}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                >
                  {resume ? `أكملوا من حيث توقفتم (${pct}٪)` : 'ابدأوا الآن'} <ArrowLeft size={18} aria-hidden="true" />
                </motion.button>
                <span className="nd-hero__meta">
                  <Clock3 size={16} aria-hidden="true" /> {copy.estimated_minutes} دقيقة · {steps.length} خطوات قصيرة
                </span>
              </div>
            </div>
            <motion.div
              className="nd-pillars"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12, delayChildren: 0.4 } } }}
            >
              {PILLARS.map(({ no, title, text, Icon }) => (
                <motion.div
                  key={no}
                  className="nd-pillar"
                  variants={{ hidden: { opacity: 0, y: reduce ? 0 : 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
                >
                  <span className="nd-pillar__no">{no}</span>
                  <Icon size={22} aria-hidden="true" />
                  <strong>{title}</strong>
                  <span>{text}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
          {page.rep?.name ? <RepCard rep={page.rep} message={`مرحباً ${page.rep.name}، لدي سؤال حول نموذج تحليل الاحتياج لـ${page.company}.`} /> : null}
        </div>
      </section>

      <section className="cp-section cp-section--cream nd-guide">
        <div className="cp-wrap nd-guide__grid">
          <div>
            <p className="cp-kicker nd-kicker">قبل أن تبدأوا</p>
            <h2 className="cp-h2">إرشادات التعبئة</h2>
            <ul className="nd-guide__list">
              <li>
                <Clock3 size={18} aria-hidden="true" />
                <span>
                  <strong>الوقت المتوقع:</strong> من {copy.estimated_minutes} دقيقة. الأسئلة المعلّمة «اختياري» يمكن تخطيها.
                </span>
              </li>
              <li>
                <Save size={18} aria-hidden="true" />
                <span>
                  <strong>الحفظ تلقائي:</strong> إجاباتكم تُحفظ مع كل خطوة، ويمكنكم العودة لاحقاً من الرابط نفسه على أي جهاز.
                </span>
              </li>
              <li>
                <PenLine size={18} aria-hidden="true" />
                <span>
                  <strong>عند عدم توفر المعلومة:</strong> أجيبوا بتقدير تقريبي أو اتركوا الحقل فارغاً، وسنستكمله معكم في جلسة المناقشة.
                </span>
              </li>
              <li>
                <Lock size={18} aria-hidden="true" />
                <span>
                  <strong>السرية:</strong> {copy.privacy}
                </span>
              </li>
            </ul>
          </div>
          <ol className="nd-toc" aria-label="محتويات النموذج">
            {sections.map(([no, title], i) => (
              <motion.li
                key={no}
                initial={{ opacity: 0, x: reduce ? 0 : -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5, ease }}
              >
                <span className="nd-toc__no">{no}</span>
                <span>{title}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

// ------------------------------------------------------------------ chrome

function ProgressBar({ pct, saveState, preview }: { pct: number; saveState: SaveState; preview: boolean }) {
  return (
    <div className="nd-progress">
      <div className="cp-wrap nd-progress__inner">
        <div className="nd-progress__track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="نسبة الإكمال">
          <motion.div className="nd-progress__fill" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease }} />
        </div>
        <span className="nd-progress__pct">{pct}٪</span>
        <span className={`nd-save nd-save--${saveState}`} aria-live="polite">
          {preview ? 'معاينة' : null}
          {!preview && saveState === 'saving' ? 'جارٍ الحفظ…' : null}
          {!preview && saveState === 'saved' ? (
            <>
              <Check size={14} aria-hidden="true" /> تم الحفظ
            </>
          ) : null}
          {!preview && saveState === 'offline' ? (
            <>
              <CloudOff size={14} aria-hidden="true" /> محفوظ على هذا الجهاز
            </>
          ) : null}
          {!preview && saveState === 'error' ? (
            <>
              <RotateCcw size={14} aria-hidden="true" /> سنعيد المحاولة
            </>
          ) : null}
        </span>
      </div>
    </div>
  )
}

function Rail({
  steps,
  answers,
  stage,
  onJump,
  onReview,
}: {
  steps: Step[]
  answers: Answers
  stage: Stage
  onJump: (index: number) => void
  onReview: () => void
}) {
  const reduce = useReducedMotion()
  const active = stage.kind === 'step' ? stage.index : steps.length
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    // phones: the rail is a horizontal strip; keep the current step in view
    const ol = list.current
    if (!ol || ol.scrollWidth <= ol.clientWidth) return
    const li = ol.querySelector<HTMLElement>('li.is-active')
    if (!li) return
    ol.scrollTo({ left: li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])
  return (
    <nav className="nd-rail" aria-label="خطوات النموذج">
      <ol ref={list}>
        {steps.map((step, i) => {
          const visible = step.questions.filter((q) => q.type !== 'info' && isVisible(q, answers))
          const done = visible.length > 0 && visible.every((q) => answerText(q, answers) !== null)
          const started = visible.some((q) => answerText(q, answers) !== null)
          const showSection = i === 0 || steps[i - 1].section !== step.section
          return (
            <li key={step.id} className={i === active ? 'is-active' : done ? 'is-done' : started ? 'is-started' : ''}>
              {showSection ? <span className="nd-rail__section">{step.section} · {step.section_title ?? step.title}</span> : null}
              <button type="button" onClick={() => onJump(i)} aria-current={i === active ? 'step' : undefined}>
                {i === active ? <motion.span layoutId={reduce ? undefined : 'nd-rail-pill'} className="nd-rail__pill" /> : null}
                <span className="nd-rail__dot" aria-hidden="true">
                  {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className="nd-rail__title">{step.title}</span>
              </button>
            </li>
          )
        })}
        <li className={stage.kind === 'review' ? 'is-active' : ''}>
          <button type="button" onClick={onReview} aria-current={stage.kind === 'review' ? 'step' : undefined}>
            {stage.kind === 'review' ? <motion.span layoutId={reduce ? undefined : 'nd-rail-pill'} className="nd-rail__pill" /> : null}
            <span className="nd-rail__dot" aria-hidden="true">
              <BadgeCheck size={13} />
            </span>
            <span className="nd-rail__title">المراجعة والإرسال</span>
          </button>
        </li>
      </ol>
    </nav>
  )
}

function StepView({
  step,
  index,
  total,
  answers,
  errors,
  set,
}: {
  step: Step
  index: number
  total: number
  answers: Answers
  errors: Record<string, string>
  set: (id: string, value: unknown) => void
}) {
  const reduce = useReducedMotion()
  const shown = step.questions.filter((q) => isVisible(q, answers))
  return (
    <div className="nd-step">
      <header className="nd-step__head">
        <span className="nd-step__section" aria-hidden="true">
          {step.section}
        </span>
        <div>
          <p className="nd-step__count">
            {step.section_title ?? ''} · الخطوة {index + 1} من {total}
          </p>
          <h2 className="nd-step__title">{step.title}</h2>
          {step.subtitle ? <p className="nd-step__sub">{step.subtitle}</p> : null}
        </div>
      </header>
      <div className="nd-step__body">
        <AnimatePresence initial={false}>
          {shown.map((q, i) => (
            <motion.div
              key={q.id}
              layout={reduce ? false : 'position'}
              initial={{ opacity: 0, y: reduce ? 0 : 14 }}
              animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : Math.min(i, 6) * 0.05, duration: 0.45, ease } }}
              exit={{ opacity: 0, height: 0, transition: { duration: 0.25 } }}
              className={q.columns === 2 && ['text', 'email', 'phone', 'date'].includes(q.type) ? 'nd-cell nd-cell--half' : 'nd-cell'}
            >
              <Field q={q} answers={answers} error={errors[q.id]} set={set} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Review({ steps, answers, onEdit, downloads }: { steps: Step[]; answers: Answers; onEdit: (index: number) => void; downloads: ReactNode }) {
  return (
    <div className="nd-step">
      <header className="nd-step__head">
        <span className="nd-step__section" aria-hidden="true">
          <BadgeCheck size={30} />
        </span>
        <div>
          <p className="nd-step__count">الخطوة الأخيرة</p>
          <h2 className="nd-step__title">راجعوا إجاباتكم قبل الإرسال</h2>
          <p className="nd-step__sub">يمكنكم تعديل أي قسم بالضغط على «تعديل». لن تتمكنوا من التعديل بعد الإرسال إلا بالتواصل معنا.</p>
        </div>
      </header>
      {downloads}
      <div className="nd-review">
        {steps.map((step, i) => {
          const items = step.questions
            .filter((q) => q.type !== 'info' && isVisible(q, answers))
            .map((q) => ({ q, text: answerText(q, answers) }))
          const missing = items.filter((it) => it.q.required && it.text === null).length
          return (
            <div key={step.id} className={missing ? 'nd-review__card is-missing' : 'nd-review__card'}>
              <div className="nd-review__head">
                <span className="nd-review__no">{step.section}</span>
                <strong>{step.title}</strong>
                {missing ? <span className="cp-chip cp-chip--coral">{missing} مطلوب</span> : null}
                <button type="button" className="cp-link" onClick={() => onEdit(i)}>
                  تعديل
                </button>
              </div>
              <dl>
                {items.map(({ q, text }) => (
                  <div key={q.id} className={text === null ? 'is-empty' : ''}>
                    <dt>
                      {q.code ? `${q.code} ` : ''}
                      {q.label}
                    </dt>
                    <dd>{text ?? (q.required ? 'مطلوب' : '—')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Done({ page, answers, downloads }: { page: CompanyPage; answers: Answers; downloads: ReactNode }) {
  const copy = page.needs!.copy
  const reduce = useReducedMotion()
  const session = typeof answers.q5_5 === 'string' ? answers.q5_5 : null
  return (
    <section className="cp-hero nd-done">
      <div className="cp-hero__glow nd-hero__glow" aria-hidden="true" />
      <div className="cp-wrap nd-done__inner">
        <motion.svg width="96" height="96" viewBox="0 0 96 96" className="nd-done__check" aria-hidden="true">
          <motion.circle
            cx="48"
            cy="48"
            r="44"
            fill="none"
            strokeWidth="6"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease }}
          />
          <motion.path
            d="M28 50 L42 63 L69 35"
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : 0.7, ease }}
          />
        </motion.svg>
        <motion.h1 className="nd-done__title" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          {copy.thanks_title}
        </motion.h1>
        <motion.p className="cp-hero__lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
          {copy.thanks}
        </motion.p>
        {session ? (
          <p className="nd-done__session">
            <Clock3 size={16} aria-hidden="true" /> الوقت الذي اقترحتموه لجلسة المناقشة: <strong>{session}</strong>
          </p>
        ) : null}
        {downloads}
        {page.rep?.name ? <RepCard rep={page.rep} message={`مرحباً ${page.rep.name}، أرسلنا نموذج تحليل الاحتياج لـ${page.company}.`} /> : null}
      </div>
    </section>
  )
}

/** «نسخة من إجاباتكم»: PDF / Excel from the last saved answers. ``before`` flushes a pending save first. */
function Downloads({ hash, preview, before }: { hash: string; preview: boolean; before?: () => Promise<unknown> }) {
  const [busy, setBusy] = useState<'pdf' | 'xlsx' | null>(null)
  const download = async (format: 'pdf' | 'xlsx') => {
    if (preview || busy) return
    setBusy(format)
    try {
      await before?.()
    } catch {
      /* the server still has the last save */
    }
    window.location.assign(exportUrl(hash, format))
    window.setTimeout(() => setBusy(null), 1500)
  }
  return (
    <div className="nd-downloads" role="group" aria-label="تحميل نسخة من الإجابات">
      <span className="nd-downloads__label">
        <Download size={16} aria-hidden="true" /> نسخة من إجاباتكم
      </span>
      <button type="button" className="nd-downloads__btn" onClick={() => void download('pdf')} disabled={preview || busy !== null} title={preview ? 'غير متاح في المعاينة' : undefined}>
        <FileText size={16} aria-hidden="true" /> {busy === 'pdf' ? 'جارٍ التجهيز…' : 'تحميل PDF'}
      </button>
      <button type="button" className="nd-downloads__btn" onClick={() => void download('xlsx')} disabled={preview || busy !== null} title={preview ? 'غير متاح في المعاينة' : undefined}>
        <FileSpreadsheet size={16} aria-hidden="true" /> {busy === 'xlsx' ? 'جارٍ التجهيز…' : 'تحميل Excel'}
      </button>
    </div>
  )
}
