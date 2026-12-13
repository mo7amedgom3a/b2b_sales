import { Clock } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { how } from '../../../content/ar'
import { useInViewAutoplay } from '../../../motion/useInViewAutoplay'
import { useScrollSteps } from '../../../motion/useScrollSteps'
import { TabRail } from '../../../ui/TabRail'
import { CompareCard } from './CompareCard'
import { compareIcons, scenes } from './registry'

/** A real click inside a scene holds the step this long before it moves on. */
const HOLD_MS = 9000

/**
 * Rows of `how.compare` shown on home (client, 2026-12-02: المراجعة, المتابعة and
 * التكلفة dropped here; the rest stay on /how). Row 2 (التطبيق العملي) is hidden
 * everywhere for now, see HIDDEN_COMPARE_ROWS.
 */
const HOME_ROWS = [0, 1, 3, 5] as const

const tabs = HOME_ROWS.map((row) => ({ key: how.compare[row][0], label: how.compare[row][0], Icon: compareIcons[row] ?? Clock }))

/**
 * «مع ماستري مقابل التقليدي» as a process: one dimension at a time, the old
 * way struck through, the Mastery way underlined, then a live scene that
 * proves it. Plays only on screen, loops, and replays the current step when
 * scrolled back to. Tile tabs sit above the card (a scrolling row on phones);
 * the active tile shows the time left on the step.
 */
export function CompareProcess() {
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.35 })
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [run, setRun] = useState(0)
  const [held, setHeld] = useState(false)
  const holdTimer = useRef(0)
  // Plain auto-advancing tabs on every screen: no pinned scroll-through (2026-12-13).
  const scroll = useScrollSteps({
    count: HOME_ROWS.length,
    scrollDriven: false,
    pinRef: ref,
    onStep: useCallback((index: number) => {
      setHeld(false)
      setStep(index)
      setRun((r) => r + 1)
    }, []),
  })

  // Coming back into view replays the scene from its start.
  const wasPaused = useRef(paused)
  useEffect(() => {
    if (wasPaused.current && !paused) setRun((r) => r + 1)
    wasPaused.current = paused
  }, [paused])

  const row = HOME_ROWS[step]
  const sceneMs = scenes[row].ms

  // Advance when the scene has had its time (not while held or off screen).
  useEffect(() => {
    if (paused || held || reduce || scroll.enabled) return
    const id = window.setTimeout(() => {
      setStep((s) => (s + 1) % HOME_ROWS.length)
      setRun((r) => r + 1)
    }, sceneMs)
    return () => window.clearTimeout(id)
  }, [step, run, paused, held, reduce, sceneMs, scroll.enabled])

  const goTo = (index: number) => {
    // In scroll mode a click scrolls to the tab's stretch, and the tab follows on arrival.
    if (scroll.goTo(index)) return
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

  const runKey = `${step}-${run}`

  return (
    <div ref={scroll.trackRef} style={scroll.trackStyle}>
    <div
      className="cmp"
      ref={ref}
      style={scroll.pinStyle}
    >
      <TabRail
        className="cmp-tabs"
        id="cmp"
        label="أبعاد المقارنة"
        controls="cmp-stage"
        items={tabs}
        active={step}
        onSelect={goTo}
        timer={scroll.enabled ? { scroll: true, paused } : { ms: sceneMs, runKey, paused: paused || held }}
      />

      <CompareCard
        index={row}
        runKey={runKey}
        paused={paused}
        onHold={hold}
        position={{ at: step + 1, of: HOME_ROWS.length }}
        tabpanel={{ id: 'cmp-stage', labelledBy: `cmp-tab-${step}` }}
      />
    </div>
    </div>
  )
}
