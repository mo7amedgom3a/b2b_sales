import { ArrowDown, ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { hero } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { Button } from '../ui/Button'

export type TopicStat = { value: string; label: string }

type TopicHeroProps = {
  eyebrow: string
  title: string
  /** Second part of the title, in coral. */
  mark?: string
  lead: string
  /** Up to three headline figures (copy already on the site, no new claims). */
  stats?: readonly TopicStat[]
  /** First section on the page, for the «تصفّح التفاصيل» button. */
  firstSection: string
  /** Optional product visual under the copy. */
  children?: ReactNode
}

/**
 * The hero of a topic page: the main site's typographic hero (lp-hero), a booking
 * CTA, a jump into the details, and a row of headline figures.
 */
export function TopicHero({ eyebrow, title, mark, lead, stats, firstSection, children }: TopicHeroProps) {
  return (
    <section className="lp-hero tp-hero" id="top" aria-labelledby="tp-hero-title">
      <div className="ma-container lp-hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="hero__title" id="tp-hero-title">
            <span className="hero__title-main">
              {title} {mark ? <span className="lp-accent">{mark}</span> : null}
            </span>
          </h1>
          <p className="tp-hero__lead">{lead}</p>
          <div className="hero__ctas">
            <Button href="#booking" variant="primary" size="lg">
              {hero.primary}
              <ArrowRight className="btn-arrow icon-inline" size={20} aria-hidden="true" />
            </Button>
            <Button href={`#${firstSection}`} variant="ghost" size="lg">
              تصفّح التفاصيل
              <ArrowDown className="icon-inline" size={18} aria-hidden="true" />
            </Button>
          </div>
          {stats?.length ? (
            <ul className="lp-results" aria-label="أرقام سريعة">
              {stats.map((stat) => (
                <li key={stat.label}>
                  <span className="lp-result__value" dir="ltr">
                    {stat.value}
                  </span>
                  <span className="lp-result__label">{stat.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {children ? <Reveal className="tp-hero__visual">{children}</Reveal> : null}
      </div>
    </section>
  )
}
