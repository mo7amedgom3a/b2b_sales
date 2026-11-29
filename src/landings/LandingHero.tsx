import { ArrowRight, Clock3 } from 'lucide-react'
import { hero } from '../content/ar'
import { CountUp } from '../motion/CountUp'
import { Button } from '../ui/Button'
import { HeroVisual } from '../sections/hero/HeroVisual'

const results = [
  { value: 20, prefix: '+', suffix: '%', label: 'في المبيعات، فريق الأصول العقارية' },
  { value: 15, prefix: '−', suffix: '%', label: 'في مدة دورة البيع، الفريق نفسه' },
  { value: 10000, prefix: '+', suffix: '', label: 'موظف مبيعات مؤهل مع ماستري' },
] as const

/**
 * The value-proposition hero: the main site's typographic hero, the live team
 * dashboard visual, and the real engagement results rolling up.
 */
export function LandingHero() {
  return (
    <section className="lp-hero" id="top" aria-labelledby="lp-hero-title">
      <div className="ma-container lp-hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="hero__title" id="lp-hero-title">
            <span className="hero__title-main">
              فريقك يخسر صفقات <span className="lp-accent">ليست خاسرة</span>
            </span>
          </h1>
          <div className="hero__ctas">
            <Button href="#booking" variant="primary" size="lg">
              {hero.primary}
              <ArrowRight className="btn-arrow icon-inline" size={20} aria-hidden="true" />
            </Button>
            <Button href="#offer" variant="ghost" size="lg">
              شاهد الحل
            </Button>
          </div>
          <p className="hero__note">
            <Clock3 aria-hidden="true" />
            {hero.note}
          </p>
          <ul className="lp-results" aria-label="نتائج عملاء ماستري">
            {results.map((item) => (
              <li key={item.label}>
                <CountUp
                  className="lp-result__value"
                  value={item.value}
                  prefix={item.prefix}
                  suffix={item.suffix}
                  label={`${item.prefix}${item.value}${item.suffix} ${item.label}`}
                />
                <span className="lp-result__label">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}
