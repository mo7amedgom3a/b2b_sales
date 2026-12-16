import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Check,
  CloudOff,
  Download,
  Eye,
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
import { MasterySocial } from '../social'
import { exportUrl, submitNeeds, syncDraft } from './api'
import { Field } from './fields'
import { answerText, isVisible, missingRequired, progressPct, stepIssues, validateAnswers, visibleSteps } from './logic'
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

/** Refresh colleagues' answers this often while the page is open and nothing is waiting to save. */
const REFRESH_MS = 30_000

const isBlank = (v: unknown) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)

/** The server's shared copy is the only copy (several people at the company fill one form). */
function initialAnswers(page: CompanyPage): { answers: Answers; step: string | null; prefill: Answers } {
  const server = page.needs?.response
  const base: Answers = { ...(server?.answers ?? {}) }
  const prefill: Answers = {}
  if (server?.status === 'submitted') return { answers: base, step: server.current_step ?? null, prefill }
  if (!base.company && page.company) prefill.company = page.company
  if (!base.name && page.contact_name) prefill.name = page.contact_name
  return { answers: { ...base, ...prefill }, step: server?.current_step ?? null, prefill }
}

/** Changes made in this browser that the server has not confirmed yet. */
type Pending = { patch: Answers; cleared: Set<string> }
const emptyPending = (): Pending => ({ patch: {}, cleared: new Set() })
const hasPending = (p: Pending) => Object.keys(p.patch).length > 0 || p.cleared.size > 0

/** Server answers with this browser's unsaved changes on top. */
function overlay(server: Answers, p: Pending): Answers {
  const out = { ...server, ...p.patch }
  for (const id of p.cleared) delete out[id]
  return out
}

export default function NeedsPage({ page, preview, previewStep }: { page: CompanyPage; preview: boolean; previewStep: string | null }) {
  const needs = page.needs!
  const doc = needs.form
  const copy = needs.copy
  const reduce = useReducedMotion()
  const start = useMemo(() => initialAnswers(page), [page.hash]) // eslint-disable-line react-hooks/exhaustive-deps
  const [answers, setAnswers] = useState<Answers>(start.answers)
  // The link always opens on the landing, sent or not: the thank-you screen only follows a submit.
  const [stage, setStage] = useState<Stage>({ kind: 'intro' })
  const [direction, setDirection] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [stepError, setStepError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const [revision, setRevision] = useState(needs.response.revision)
  // A sent form stays open: colleagues can keep adding answers and send an update.
  const [formStatus, setFormStatus] = useState<'draft' | 'submitted'>(needs.response.status === 'submitted' ? 'submitted' : 'draft')
  // Prefilled company / contact name count as changes so the first save stores them.
  const pending = useRef<Pending>({ patch: { ...start.prefill }, cleared: new Set() })
  const answersRef = useRef<Answers>(start.answers)
  const inFlight = useRef<Promise<unknown> | null>(null)
  const topRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    answersRef.current = answers
  }, [answers])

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

  /**
   * Sends this browser's changes (or nothing: a read) and takes the shared copy back. Changes made
   * while the request was out stay on top; a failed save puts its changes back in the queue.
   */
  const sync = useCallback(
    async (step: string | null): Promise<Answers | null> => {
      if (preview) return null
      if (inFlight.current) await inFlight.current.catch(() => undefined)
      const sent = pending.current
      pending.current = emptyPending()
      const writing = hasPending(sent) || step !== null
      if (writing) setSaveState('saving')
      const run = (async (): Promise<Answers | null> => {
        const result = await syncDraft(page.hash, sent.patch, [...sent.cleared], step)
        if (result.ok) {
          const merged = overlay(result.answers, pending.current)
          answersRef.current = merged
          setRevision(result.revision)
          setFormStatus(result.formStatus)
          setAnswers(merged)
          if (writing) setSaveState('saved')
          return merged
        }
        // put the unsent changes back under anything newer
        const newer = pending.current
        const merged: Pending = { patch: { ...sent.patch }, cleared: new Set(sent.cleared) }
        for (const id of newer.cleared) {
          delete merged.patch[id]
          merged.cleared.add(id)
        }
        for (const [id, value] of Object.entries(newer.patch)) {
          merged.patch[id] = value
          merged.cleared.delete(id)
        }
        pending.current = merged
        if (result.reason === 'locked') {
          pending.current = emptyPending()
          setStage({ kind: 'done' })
        } else if (writing) setSaveState(result.reason === 'offline' ? 'offline' : 'error')
        return null
      })()
      inFlight.current = run
      const merged = await run
      inFlight.current = null
      return merged
    },
    [page.hash, preview],
  )

  // autosave 1 s after the last change; retry every 5 s while a save keeps failing
  useEffect(() => {
    if (!hasPending(pending.current) || stage.kind === 'done') return
    const delay = saveState === 'offline' || saveState === 'error' ? 5000 : 1000
    const timer = window.setTimeout(() => void sync(stepId), delay)
    return () => window.clearTimeout(timer)
  }, [answers, sync, stepId, stage.kind, saveState])

  // colleagues' answers: refresh while the page is open, and when the tab comes back into view
  useEffect(() => {
    if (preview || stage.kind === 'done') return
    const refresh = () => {
      if (document.visibilityState === 'visible' && !hasPending(pending.current) && !inFlight.current) void sync(null)
    }
    const timer = window.setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [preview, stage.kind, sync])

  /** Save now if anything changed (downloads and submit must include the latest edits). */
  const flush = (): Promise<unknown> => (hasPending(pending.current) ? sync(stepId) : (inFlight.current ?? Promise.resolve()))

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasPending(pending.current) && !preview) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [preview])

  const set = useCallback((id: string, value: unknown) => {
    const p = pending.current
    if (isBlank(value)) {
      delete p.patch[id]
      p.cleared.add(id)
    } else {
      p.patch[id] = value
      p.cleared.delete(id)
    }
    setStepError(null)
    setAnswers((prev) => {
      const next = { ...prev }
      if (isBlank(value)) delete next[id]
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
    setStepError(null)
    setStage(next)
    scrollTop()
    if (next.kind !== 'intro') void sync(next.kind === 'step' ? (steps[next.index]?.id ?? '') : next.kind)
    else if (hasPending(pending.current)) void sync(null)
  }

  const next = () => {
    if (stage.kind !== 'step' || !current) return
    const issues = stepIssues(doc, current, answers)
    if (Object.keys(issues).length) {
      setErrors(issues)
      const missing = Object.values(issues).some((m) => m === 'هذا الحقل مطلوب')
      setStepError(
        missing
          ? 'يرجى إكمال الحقول المطلوبة (المعلّمة بـ *) قبل الانتقال إلى الخطوة التالية.'
          : 'بعض الإجابات تحتاج مراجعة. راجعوا الحقول المعلّمة باللون الأحمر.',
      )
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
    // take everyone's latest answers first (a colleague may have filled part of the form)
    const synced = await sync(hasPending(pending.current) ? stepId : null)
    const latest = synced ?? answersRef.current
    const { cleaned, issues } = validateAnswers(doc, latest, true)
    if (issues.length) {
      // stay on the review: the list of missing required answers is at its top
      setSubmitError(`لم يُرسل النموذج بعد: ${issues.length} من الحقول المطلوبة فارغة أو تحتاج مراجعة. تجدونها في أعلى الصفحة.`)
      window.requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('.nd-missing')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }),
      )
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    if (inFlight.current) await inFlight.current.catch(() => undefined)
    const result = hp ? { ok: true as const } : await submitNeeds(page.hash, cleaned, 'review')
    setSubmitting(false)
    if (result.ok || result.reason === 'locked') {
      pending.current = emptyPending()
      setFormStatus('submitted')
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
    setSubmitError(result.reason === 'offline' ? 'لا يوجد اتصال بالإنترنت. حاولوا مرة أخرى بعد عودة الاتصال.' : 'تعذّر الإرسال الآن. حاولوا بعد لحظات.')
  }

  /** Open the step holding a required answer and mark that step's missing fields. */
  const fix = (qid: string) => {
    const index = steps.findIndex((s) => s.questions.some((q) => q.id === qid))
    if (index < 0) return
    go({ kind: 'step', index }, -1)
    setErrors(stepIssues(doc, steps[index], answersRef.current))
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-q="${qid}"]`)
      el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      el?.querySelector<HTMLElement>('input, textarea, button')?.focus({ preventScroll: true })
    }, reduce ? 0 : 450)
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
          submitted={formStatus === 'submitted'}
          resume={Boolean(revision || Object.keys(answers).length > 2) && pct > 0}
          downloads={revision > 0 ? <Downloads hash={page.hash} preview={preview} before={flush} /> : null}
          onStart={() => go({ kind: 'step', index: pct > 0 ? resumeIndex : 0 }, 1)}
        />
      ) : null}

      {stage.kind === 'step' || stage.kind === 'review' ? (
        <section className="nd-shell">
          <ProgressBar
            pct={pct}
            saveState={preview ? 'idle' : saveState}
            preview={preview}
            downloads={
              <>
                {stage.kind === 'step' ? (
                  <button type="button" className="nd-downloads__btn nd-preview-btn" onClick={() => go({ kind: 'review' }, 1)}>
                    <Eye size={16} aria-hidden="true" /> معاينة الإجابات
                  </button>
                ) : null}
                <Downloads hash={page.hash} preview={preview} before={flush} compact />
              </>
            }
          />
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
                    <Review steps={steps} answers={answers} onEdit={(index) => go({ kind: 'step', index }, -1)} onFix={fix} downloads={<Downloads hash={page.hash} preview={preview} before={flush} />} />
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {formStatus === 'submitted' ? (
                <p className="nd-info" role="status">
                  <BadgeCheck size={16} aria-hidden="true" /> تم إرسال هذا النموذج من قبل. ما تضيفونه الآن يُحفظ لدينا، ثم أعيدوا الإرسال من صفحة المراجعة ليصل التحديث إلى فريقنا.
                </p>
              ) : null}
              {stepError && stage.kind === 'step' ? (
                <p className="nd-alert" role="alert">
                  {stepError}
                </p>
              ) : null}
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
                      {submitting ? 'جارٍ الإرسال…' : formStatus === 'submitted' ? 'إرسال التحديث' : 'إرسال النموذج'} <Check size={18} aria-hidden="true" />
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

      {stage.kind === 'done' ? <Done page={page} answers={answers} onReview={() => go({ kind: 'review' }, 1)} onHome={() => go({ kind: 'intro' }, -1)} /> : null}
    </div>
  )
}

// ------------------------------------------------------------------ intro

function Intro({ page, steps, pct, submitted, resume, onStart, downloads }: { page: CompanyPage; steps: Step[]; pct: number; submitted: boolean; resume: boolean; onStart: () => void; downloads: ReactNode }) {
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
                  {submitted ? 'فتح النموذج وتعديل الإجابات' : resume ? `أكملوا من حيث توقفتم (${pct}٪)` : 'ابدأوا الآن'} <ArrowLeft size={18} aria-hidden="true" />
                </motion.button>
                <span className="nd-hero__meta">
                  <Clock3 size={16} aria-hidden="true" /> {copy.estimated_minutes} دقيقة · {steps.length} خطوات قصيرة
                </span>
              </div>
              {submitted ? (
                <p className="nd-hero__sent" role="status">
                  <BadgeCheck size={18} aria-hidden="true" /> وصلتنا إجاباتكم، شكراً لكم. يبقى النموذج مفتوحاً لكم ولزملائكم لإضافة إجابات وإرسال تحديث.
                </p>
              ) : null}
              {downloads ? <div className="nd-hero__downloads">{downloads}</div> : null}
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
          {page.rep?.name ? <RepCard rep={page.rep} avatar={false} showEmail message={`مرحباً ${page.rep.name}، لدي سؤال حول نموذج تحليل الاحتياج لـ${page.company}.`} /> : null}
        </div>
      </section>

      <section className="cp-section cp-section--cream nd-guide">
        <div className="cp-wrap">
          <p className="cp-kicker nd-kicker">قبل أن تبدأوا</p>
          <h2 className="cp-h2">إرشادات التعبئة</h2>
          <div className="nd-guide__grid">
            <ul className="nd-guide__list">
              <li>
                <Clock3 size={18} aria-hidden="true" />
                <span>
                  <strong>الوقت المتوقع:</strong> من {copy.estimated_minutes} دقيقة. الحقول المعلّمة بـ <span className="nd-q__req">*</span> إلزامية، والمعلّمة «اختياري» يمكن تخطيها.
                </span>
              </li>
              <li>
                <Save size={18} aria-hidden="true" />
                <span>
                  <strong>الحفظ تلقائي ومشترك:</strong> تُحفظ الإجابات لدينا مع كل تعديل، ويمكن لأكثر من موظف التعبئة من الرابط نفسه على أي جهاز، وتظهر إجابات الجميع في النموذج نفسه.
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
        </div>
      </section>
    </>
  )
}

// ------------------------------------------------------------------ chrome

function ProgressBar({ pct, saveState, preview, downloads }: { pct: number; saveState: SaveState; preview: boolean; downloads: ReactNode }) {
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
              <CloudOff size={14} aria-hidden="true" /> غير متصل، سنعيد الحفظ تلقائياً
            </>
          ) : null}
          {!preview && saveState === 'error' ? (
            <>
              <RotateCcw size={14} aria-hidden="true" /> سنعيد المحاولة
            </>
          ) : null}
        </span>
        {downloads}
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

function Review({
  steps,
  answers,
  onEdit,
  onFix,
  downloads,
}: {
  steps: Step[]
  answers: Answers
  onEdit: (index: number) => void
  onFix: (qid: string) => void
  downloads: ReactNode
}) {
  // required answers still empty, in form order (the backend refuses the submit without them)
  const missing = steps.flatMap((step) =>
    missingRequired(step.questions, answers).map((issue) => {
      const q = step.questions.find((x) => x.id === issue.path.split('/')[2])!
      return { q, step }
    }),
  )
  return (
    <div className="nd-step">
      <header className="nd-step__head">
        <span className="nd-step__section" aria-hidden="true">
          <BadgeCheck size={30} />
        </span>
        <div>
          <p className="nd-step__count">الخطوة الأخيرة</p>
          <h2 className="nd-step__title">راجعوا إجاباتكم قبل الإرسال</h2>
          <p className="nd-step__sub">يمكنكم تعديل أي قسم بالضغط على «تعديل». وبعد الإرسال يبقى النموذج متاحاً لكم ولزملائكم لإضافة إجابات وإرسال تحديث.</p>
        </div>
      </header>
      {missing.length ? (
        <div className="nd-missing" role="alert">
          <p className="nd-missing__title">
            حقول مطلوبة لم تُعبّأ بعد ({missing.length}): أكملوها قبل الإرسال
          </p>
          <ul>
            {missing.map(({ q, step }) => (
              <li key={q.id}>
                <span>
                  {q.code ? <span className="nd-missing__code">{q.code}</span> : null}
                  {q.label}
                  <small> · {step.title}</small>
                </span>
                <button type="button" className="cp-link" onClick={() => onFix(q.id)}>
                  إكمال
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="nd-ready" role="status">
          <Check size={16} aria-hidden="true" /> كل الحقول المطلوبة مكتملة، ويمكنكم الإرسال.
        </p>
      )}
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

function Done({ page, answers, onReview, onHome }: { page: CompanyPage; answers: Answers; onReview: () => void; onHome: () => void }) {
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
        <div className="nd-done__actions">
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onReview}>
            <Eye size={17} aria-hidden="true" /> معاينة الإجابات أو إضافة المزيد
          </button>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onHome}>
            <ArrowRight size={17} aria-hidden="true" /> العودة إلى صفحة النموذج
          </button>
        </div>
        <MasterySocial />
        {page.rep?.name ? <RepCard rep={page.rep} avatar={false} showEmail message={`مرحباً ${page.rep.name}، أرسلنا نموذج تحليل الاحتياج لـ${page.company}.`} /> : null}
      </div>
    </section>
  )
}

/** «نسخة من إجاباتكم»: PDF / Excel from the last saved answers. ``before`` flushes a pending save first. */
function Downloads({ hash, preview, before, compact = false }: { hash: string; preview: boolean; before?: () => Promise<unknown>; compact?: boolean }) {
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
    <div className={compact ? 'nd-downloads nd-downloads--compact' : 'nd-downloads'} role="group" aria-label="تحميل نسخة من الإجابات">
      {compact ? null : (
        <span className="nd-downloads__label">
          <Download size={16} aria-hidden="true" /> نسخة من إجاباتكم
        </span>
      )}
      <button type="button" className="nd-downloads__btn" onClick={() => void download('pdf')} disabled={preview || busy !== null} title={preview ? 'غير متاح في المعاينة' : undefined}>
        <FileText size={16} aria-hidden="true" /> {busy === 'pdf' ? 'جارٍ التجهيز…' : compact ? 'PDF' : 'تحميل PDF'}
      </button>
      <button type="button" className="nd-downloads__btn" onClick={() => void download('xlsx')} disabled={preview || busy !== null} title={preview ? 'غير متاح في المعاينة' : undefined}>
        <FileSpreadsheet size={16} aria-hidden="true" /> {busy === 'xlsx' ? 'جارٍ التجهيز…' : compact ? 'Excel' : 'تحميل Excel'}
      </button>
    </div>
  )
}
