import { offer } from '../../content/ar'
import { pillarIcons } from '../offer/pillarIcons'

/**
 * «ما الذي تقدّمه ماستري» folded into the How section: the five pillars as one
 * compact strip (icon · name · headline number), ahead of the step-by-step orbit.
 */
export function HowPillars() {
  return (
    <ol className="how-pillars" aria-label={offer.title}>
      {offer.pillars.map((pillar, index) => {
        const Icon = pillarIcons[pillar.key]
        return (
          <li className="how-pillars__item" key={pillar.key} data-fx="rise">
            <span className="how-pillars__icon" aria-hidden="true">
              <Icon />
            </span>
            <span className="how-pillars__text">
              <span className="how-pillars__name">
                <span className="how-pillars__step">{String(index + 1).padStart(2, '0')}</span>
                {pillar.title}
              </span>
              <span className="how-pillars__metric">
                <strong>{pillar.metric}</strong> {pillar.metricLabel}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
