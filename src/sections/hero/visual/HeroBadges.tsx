import { Award } from 'lucide-react'
import type { CSSProperties } from 'react'
import { heroVisual, trainers } from '../../../content/ar'

const { badges } = heroVisual
/** The experts badge: the named trainers' photos, in the order listed. */
const EXPERTS = badges.experts.names.flatMap((name) => {
  const person = trainers.people.find((item) => item.name === name)
  return person?.photo ? [{ name, photo: person.photo }] : []
})

/**
 * Four dark-glass evidence badges around the dashboard. Each enters on its own
 * spring-like curve and delay, then floats on its own period (outer element =
 * entrance, inner = float, so the two transforms never fight).
 */
export function HeroBadges() {
  return (
    <>
      <div className="hvb hvb--learners" aria-hidden="true">
        <div className="hvb__float">
          <span className="hvb__avatars">
            {EXPERTS.map((expert) => (
              <img key={expert.name} src={expert.photo} alt="" width="34" height="34" loading="lazy" decoding="async" />
            ))}
          </span>
          <span className="hvb__copy">
            <b>{badges.experts.value}</b>
            <span>{badges.experts.label}</span>
          </span>
        </div>
      </div>

      <div className="hvb hvb--close" aria-hidden="true">
        <div className="hvb__float">
          <span className="hvb__label">{badges.close.label}</span>
          <span className="hvb__figure">
            <svg viewBox="0 0 80 30" aria-hidden="true">
              <path d="M2 26 L16 20 L28 23 L42 12 L54 15 L66 6 L78 3" />
            </svg>
            <b dir="ltr">{badges.close.value}</b>
          </span>
          <span className="hvb__note">{badges.close.note}</span>
        </div>
      </div>

      <div className="hvb hvb--skills" aria-hidden="true">
        <div className="hvb__float">
          <span className="hvb__title">{badges.skills.label}</span>
          <ul>
            {badges.skills.items.map((item, index) => (
              <li key={item.label} style={{ '--i': index, '--v': `${item.value}%` } as CSSProperties}>
                <span className="hvb__row">
                  <span>{item.label}</span>
                  <b dir="ltr">{item.value}%</b>
                </span>
                <span className="hvb__track">
                  <i />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hvb hvb--cert" aria-hidden="true">
        <div className="hvb__float">
          <span className="hvb__cert-icon">
            <Award aria-hidden="true" />
          </span>
          <span>{badges.cert}</span>
        </div>
      </div>
    </>
  )
}
