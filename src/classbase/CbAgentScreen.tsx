import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { demoPeople, heroDemoSteps, heroVisual, reports } from '../content/ar'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/** The question the agent answers; the same illustrative team as the homepage demos. */
const PROMPT = heroDemoSteps[0].prompt

const STEPS = [
  `قراءة نتائج التقييم لـ ${demoPeople.length} موظفين`,
  'مقارنة الجدارات الخمس بمعيار القطاع',
  'تحديد الفجوة الأكبر في الفريق',
  'إسناد مسار تدريبي لمن يحتاجه',
] as const

/** Team average per skill (reports.skills order), from demoPeople. */
const SKILLS = reports.skills.map((label, index) => ({
  label,
  value: Math.round(demoPeople.reduce((sum, person) => sum + person.values[index], 0) / demoPeople.length),
}))
const WEAKEST = SKILLS.reduce((low, skill) => (skill.value < low.value ? skill : low))

/** Timeline, in ms: type the prompt, tick the checklist, draw the result, hold, start over. */
const TYPE_MS = 1600
const STEP_MS = 750
const HOLD_MS = 4200
const RESULT_AT = TYPE_MS + STEPS.length * STEP_MS
const LOOP_MS = RESULT_AT + HOLD_MS

type Frame = { typed: number; step: number; result: boolean }
const FINAL: Frame = { typed: PROMPT.length, step: STEPS.length, result: true }

function frameAt(t: number): Frame {
  if (t < TYPE_MS) return { typed: Math.round((t / TYPE_MS) * PROMPT.length), step: -1, result: false }
  const step = Math.min(STEPS.length, Math.floor((t - TYPE_MS) / STEP_MS))
  return { typed: PROMPT.length, step, result: t >= RESULT_AT }
}

/**
 * The hero's product screen: an app window that runs on its own. The agent types a question,
 * ticks a checklist (spinner on the current item), then draws the team's skill bars under a
 * scanning line and flags the weakest skill. Pauses off-screen; reduced motion shows the end state.
 */
export function CbAgentScreen() {
  const reduce = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const [live, setFrame] = useState<Frame>(() => frameAt(0))
  const frame = reduce ? FINAL : live
  const [loop, setLoop] = useState(0)

  useEffect(() => {
    if (reduce) return
    const root = rootRef.current
    let raf = 0
    let start = 0
    let visible = true
    let elapsed = 0

    const tick = (now: number) => {
      if (!start) start = now - elapsed
      elapsed = now - start
      if (elapsed >= LOOP_MS) {
        start = now
        elapsed = 0
        setLoop((n) => n + 1)
      }
      const next = frameAt(elapsed)
      setFrame((prev) =>
        prev.typed === next.typed && prev.step === next.step && prev.result === next.result ? prev : next,
      )
      raf = requestAnimationFrame(tick)
    }
    const play = () => {
      cancelAnimationFrame(raf)
      start = 0
      raf = requestAnimationFrame(tick)
    }
    const pause = () => cancelAnimationFrame(raf)

    const observer =
      root && 'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible && !document.hidden) play()
            else pause()
          })
        : null
    observer?.observe(root as Element)
    const onVisibility = () => (document.hidden || !visible ? pause() : play())
    document.addEventListener('visibilitychange', onVisibility)
    if (!observer) play()

    return () => {
      pause()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduce])

  const typing = frame.typed < PROMPT.length
  const working = !typing && !frame.result

  return (
    <div className="cb-screen" ref={rootRef} role="img" aria-label={`${heroVisual.caption}: ${PROMPT}`}>
      <div className="cb-screen__bar" aria-hidden="true">
        <span className="cb-screen__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="cb-screen__title">ماستري · وكيل التدريب</span>
        <span className="cb-live">
          <span className="cb-live__dot" />
          مباشر
        </span>
      </div>

      <div className="cb-screen__body" aria-hidden="true">
        {/* The ask */}
        <div className="cb-ask">
          <span className={working ? 'cb-orb is-working' : 'cb-orb'} />
          <p className="cb-ask__text">
            {PROMPT.slice(0, frame.typed)}
            <span className={typing ? 'cb-caret is-typing' : 'cb-caret'} />
          </p>
        </div>

        <div className="cb-screen__grid">
          {/* The checklist */}
          <ol className="cb-checklist">
            {STEPS.map((label, index) => {
              const state = frame.step > index ? 'done' : frame.step === index ? 'busy' : 'todo'
              if (state === 'todo' && !reduce) return null
              return (
                <li className={`cb-check is-${state}`} key={`${loop}-${label}`}>
                  <span className="cb-check__mark">{state === 'busy' ? <span className="cb-spinner" /> : <Tick />}</span>
                  {label}
                </li>
              )
            })}
          </ol>

          {/* The connector: data flows from the checklist into the result (right to left in Arabic) */}
          <span className={frame.step >= 0 ? 'cb-flow is-on' : 'cb-flow'} />

          {/* The result */}
          <div className={frame.result ? 'cb-result is-on' : 'cb-result'} key={`result-${loop}`}>
            <div className="cb-result__head">
              <span className="cb-result__label">متوسط الفريق في كل جدارة</span>
              <span className="cb-mono">n={demoPeople.length}</span>
            </div>
            <ul className="cb-bars">
              {SKILLS.map((skill, index) => (
                <li
                  className={skill === WEAKEST ? 'cb-bar is-weak' : 'cb-bar'}
                  key={skill.label}
                  style={{ '--v': skill.value / 100, '--i': index } as CSSProperties}
                >
                  <span className="cb-bar__label">{skill.label}</span>
                  <span className="cb-bar__track">
                    <span className="cb-bar__fill" />
                  </span>
                  <span className="cb-bar__value cb-mono">{skill.value}%</span>
                </li>
              ))}
            </ul>
            <p className="cb-result__flag">
              <span className="cb-flag">فجوة</span>
              {WEAKEST.label}: أقل جدارة في الفريق، والمسار جاهز للإسناد.
            </p>
            {frame.result && !reduce ? <span className="cb-scan" /> : null}
          </div>
        </div>
      </div>
      <p className="cb-screen__caption">{heroVisual.caption}</p>
    </div>
  )
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  )
}
