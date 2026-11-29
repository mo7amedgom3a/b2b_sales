import { ArrowLeft, Check, Clock3 } from 'lucide-react'
import { hero } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { DirectBookingForm } from './DirectBookingForm'

const facts = ['تشخيص في 30 دقيقة', 'تدريب 15 دقيقة يومياً', 'كوتش محاكاة 24/7'] as const

/**
 * Direct-conversion hero: the short claim, three facts, and the live booking
 * card above the fold. The card posts to the same endpoint as the full form.
 */
export function DirectHero() {
  return (
    <section className="lp-direct-hero" id="top" aria-labelledby="direct-hero-title">
      <div className="ma-container lp-direct-hero__inner">
        <div className="lp-direct-hero__copy">
          <Reveal>
            <p className="hero__eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              جلسة تشخيص مجانية
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="lp-h1" id="direct-hero-title">
              درّب فريقك على <span className="lp-accent">الصفقة القادمة</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lp-lead">
              جلسة تشخيص مجانية تخرج بخطة تدريب واضحة لفريقك: فجواته الحقيقية، والمسار المناسب له، ومؤشرات
              تقيس الأثر.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <ul className="lp-facts">
              {facts.map((fact) => (
                <li key={fact}>
                  <Check aria-hidden="true" />
                  {fact}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="lp-note">
              <Clock3 aria-hidden="true" />
              {hero.note}
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="lp-direct-hero__switch">
              تفضّل تتصفّح أولاً؟{' '}
              <a href="/minimal">
                شاهد الصفحة الكاملة
                <ArrowLeft size={14} aria-hidden="true" />
              </a>
            </p>
          </Reveal>
        </div>

        <Reveal className="lp-direct-hero__form" delay={0.08}>
          <DirectBookingForm />
        </Reveal>
      </div>
    </section>
  )
}
