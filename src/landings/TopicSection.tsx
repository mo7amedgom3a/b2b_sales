import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cx'
import { GlassText } from '../motion/GlassText'
import { Reveal } from '../motion/Reveal'

type TopicSectionProps = {
  id: string
  /** Small label above the title (e.g. the step's role). */
  kicker?: string
  kickerIcon?: LucideIcon
  title: string
  lead?: string
  /** Text column content under the lead (lists, chips, notes). */
  children?: ReactNode
  /** Visual column (a live mock, a scene, a card). Without it the text runs full width. */
  figure?: ReactNode
  /** Put the visual on the other side (alternate down the page). */
  flip?: boolean
  /** Cream band background, to separate groups without lines. */
  band?: boolean
  /** Stack text above a full-width figure instead of side by side. */
  stacked?: boolean
}

/**
 * One expanded "tab" on a topic page: a heading, its explanation and the live
 * visual that used to sit behind the tab.
 */
export function TopicSection({
  id,
  kicker,
  kickerIcon: KickerIcon,
  title,
  lead,
  children,
  figure,
  flip,
  band,
  stacked,
}: TopicSectionProps) {
  return (
    <section id={id} className={cn('section tp-section', band && 'section--band')} aria-labelledby={`${id}-title`}>
      <div
        className={cn('ma-container tp-split', !figure && 'tp-split--text', flip && 'tp-split--flip', stacked && 'tp-split--stacked')}
      >
        <Reveal className="tp-split__text">
          {kicker ? (
            <p className="tp-kicker">
              {KickerIcon ? <KickerIcon aria-hidden="true" /> : <span className="eyebrow__dot" aria-hidden="true" />}
              {kicker}
            </p>
          ) : null}
          <h2 className="tp-title" id={`${id}-title`}>
            <GlassText>{title}</GlassText>
          </h2>
          {lead ? <p className="tp-lead">{lead}</p> : null}
          {children}
        </Reveal>
        {figure ? (
          <Reveal className="tp-split__figure" delay={0.08}>
            {figure}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/** A centred group heading that opens a run of sections (e.g. «8 فروق»). */
export function TopicGroupHead({ id, kicker, title, lead }: { id: string; kicker?: string; title: string; lead?: string }) {
  return (
    <header className="ma-container tp-group" id={id}>
      <Reveal>
        {kicker ? (
          <p className="tp-kicker tp-kicker--center">
            <span className="eyebrow__dot" aria-hidden="true" />
            {kicker}
          </p>
        ) : null}
        <h2 className="tp-group__title">
          <GlassText>{title}</GlassText>
        </h2>
        {lead ? <p className="tp-group__lead">{lead}</p> : null}
      </Reveal>
    </header>
  )
}
