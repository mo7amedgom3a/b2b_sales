import { Check, Clock, X } from 'lucide-react'
import { Mark, MarkerText } from '@/components/kokonutui/marker-text'
import { how } from '../../../content/ar'
import { compareIcons, scenes } from './registry'

type CompareCardProps = {
  /** Row of `how.compare` (and scene in `registry.ts`). */
  index: number
  /** Changing it restarts the claim markers and the scene from the beginning. */
  runKey: string
  /** Off-screen: the markers wait instead of drawing. */
  paused: boolean
  onHold?: () => void
  /** For the tabbed version: the panel is labelled by its tab. */
  tabpanel?: { id: string; labelledBy: string }
  /** /how prints the two claims as the section's own heading, so the card shows only the scene. */
  hideClaim?: boolean
  /** The «01 / 05» badge when the card shows a subset of rows (home); defaults to the row of all eight. */
  position?: { at: number; of: number }
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * «مع ماستري مقابل التقليدي» for one dimension: the old way struck through, the
 * Mastery way underlined, then the live scene that proves it. Used by the tabbed
 * `CompareProcess` on the home page and once per section on /how.
 */
export function CompareCard({ index, runKey, paused, onHold, tabpanel, hideClaim, position }: CompareCardProps) {
  const [label, traditional, mastery] = how.compare[index]
  const StepIcon = compareIcons[index] ?? Clock
  const { Scene } = scenes[index]

  return (
    <div className="focus-glow cmp-stage-wrap">
      <div
        className="cmp-stage"
        id={tabpanel?.id}
        role={tabpanel ? 'tabpanel' : undefined}
        aria-labelledby={tabpanel?.labelledBy}
      >
        <div className="tcard-head">
          <h3 className="tcard-head__title">
            <StepIcon className="cmp-stage__icon" aria-hidden="true" />
            {label}
          </h3>
          <span className="tcard-badge" dir="ltr">
            {pad(position ? position.at : index + 1)} / {pad(position ? position.of : how.compare.length)}
          </span>
        </div>

        {hideClaim ? null : (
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
        )}

        <div className="cmp-stage__scene tcard-dots">
          <Scene key={runKey} onHold={onHold} />
        </div>
      </div>
    </div>
  )
}
