import { Check, Clock, Gauge, HeartHandshake, Hammer, RotateCcw, SlidersHorizontal, Users, Wallet, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Mark, MarkerText } from '@/components/kokonutui/marker-text'
import { how } from '../../../content/ar'
import { useInViewAutoplay } from '../../../motion/useInViewAutoplay'
import { TabRail } from '../../../ui/TabRail'
import { scenes } from './registry'

const icons = [Clock, SlidersHorizontal, Hammer, Users, RotateCcw, Gauge, HeartHandshake, Wallet] as const
/** A real click inside a scene holds the step this long before it moves on. */
const HOLD_MS = 9000

const tabs = how.compare.map(([dim], index) => ({ key: dim, label: dim, Icon: icons[index] ?? Clock }))

/**
 * «مع ماستري مقابل التقليدي» as a process: one dimension at a time, the old
 * way struck through, the Mastery way underlined, then a live scene that
 * proves it. Plays only on screen, loops, and replays the current step when
 * scrolled back to. Tile tabs sit above the card (4 × 2 on desktop, a
 * scrolling row on phones); the active tile shows the time left on the step.
 */
export function CompareProcess() {
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.35 })
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [run, setRun] = useState(0)
  const [held, setHeld] = useState(false)
  const holdTimer = useRef(0)

  // Coming back into view replays the scene from its start.
  const wasPaused = useRef(paused)
  useEffect(() => {
    if (wasPaused.current && !paused) setRun((r) => r + 1)
    wasPaused.current = paused
  }, [paused])

  // Advance when the scene has had its time (not while held or off screen).
  const sceneMs = scenes[step].ms
  useEffect(() => {
    if (paused || held || reduce) return
    const id = window.setTimeout(() => {
      setStep((s) => (s + 1) % scenes.length)
      setRun((r) => r + 1)
    }, sceneMs)
    return () => window.clearTimeout(id)
  }, [step, run, paused, held, reduce, sceneMs])

  const goTo = (index: number) => {
    setHeld(false)
    setStep(index)
    setRun((r) => r + 1)
  }

  const hold = useCallback(() => {
    setHeld(true)
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => setHeld(false), HOLD_MS)
  }, [])
  useEffect(() => () => window.clearTimeout(holdTimer.current), [])

  const [label, traditional, mastery] = how.compare[step]
  const StepIcon = icons[step] ?? Clock
  const pad = (n: number) => String(n).padStart(2, '0')
  const { Scene } = scenes[step]
  const runKey = `${step}-${run}`

  return (
    <div className="cmp" ref={ref}>
      <TabRail
        className="cmp-tabs"
        id="cmp"
        label="أبعاد المقارنة"
        controls="cmp-stage"
        items={tabs}
        active={step}
        onSelect={goTo}
        timer={{ ms: sceneMs, runKey, paused: paused || held }}
      />

      <div className="focus-glow cmp-stage-wrap">
        <div className="cmp-stage" id="cmp-stage" role="tabpanel" aria-labelledby={`cmp-tab-${step}`}>
          <div className="tcard-head">
            <h3 className="tcard-head__title">
              <StepIcon className="cmp-stage__icon" aria-hidden="true" />
              {label}
            </h3>
            <span className="tcard-badge" dir="ltr">
              {pad(step + 1)} / {pad(how.compare.length)}
            </span>
          </div>

          <MarkerText className="cmp-claim" key={`claim-${runKey}`} show={!paused} gap={180}>
            <p className="cmp-claim__old">
              <X aria-hidden="true" />
              <span className="cmp-claim__tag">التقليدي</span>
              <Mark type="strike" color="color-mix(in srgb, var(--pink) 62%, transparent)">
                {traditional}
              </Mark>
            </p>
            <p className="cmp-claim__new">
              <Check aria-hidden="true" />
              <span className="cmp-claim__tag cmp-claim__tag--new">ماستري</span>
              <Mark type="underline" color="var(--coral)">
                {mastery}
              </Mark>
            </p>
          </MarkerText>

          <div className="cmp-stage__scene tcard-dots">
            <Scene key={runKey} onHold={hold} />
          </div>
        </div>
      </div>
    </div>
  )
}