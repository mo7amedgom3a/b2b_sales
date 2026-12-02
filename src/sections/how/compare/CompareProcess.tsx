import { Check, Clock, X } from 'lucide-react'
import { how } from '../../../content/ar'
import { useInViewAutoplay } from '../../../motion/useInViewAutoplay'
import { useLoop } from '../../../motion/useLoop'
import { compareMinis } from '../../minis/registry'
import { compareIcons } from './registry'

/**
 * One dimension as a grid tile: the old way struck through, the Mastery way, and
 * a small looping demonstration of it (the full scenes are on /how).
 */
function CompareTile({ index }: { index: number }) {
  const { ref, paused } = useInViewAutoplay<HTMLElement>({ threshold: 0.25 })
  const { Mini, ms } = compareMinis[index]
  const run = useLoop(paused, ms)
  const [label, traditional, mastery] = how.compare[index]
  const Icon = compareIcons[index] ?? Clock

  return (
    <article className="cmp-tile" ref={ref} role="listitem">
      <h4 className="cmp-tile__title">
        <span className="cmp-tile__icon">
          <Icon aria-hidden="true" />
        </span>
        {label}
      </h4>
      <p className="cmp-tile__old">
        <X aria-hidden="true" />
        <s>{traditional}</s>
      </p>
      <p className="cmp-tile__new">
        <Check aria-hidden="true" />
        {mastery}
      </p>
      <div className="cmp-tile__demo tcard-dots" aria-hidden="true">
        {run >= 0 ? <Mini key={run} /> : null}
      </div>
    </article>
  )
}

/**
 * Rows of `how.compare` shown on home (client, 2026-12-02: المراجعة, المتابعة and
 * التكلفة dropped here; all eight stay on /how).
 */
const HOME_ROWS = [0, 1, 2, 3, 5] as const

/** «مع ماستري مقابل التقليدي» on home: five dimensions as a grid of tiles. */
export function CompareProcess() {
  return (
    <div className="cmp-grid" role="list" aria-label="أبعاد المقارنة">
      {HOME_ROWS.map((index) => (
        <CompareTile index={index} key={how.compare[index][0]} />
      ))}
    </div>
  )
}
