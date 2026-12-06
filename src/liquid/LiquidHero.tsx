import { useState } from 'react'
import type { FormEvent } from 'react'
import { booking } from '../content/ar'
import { EMAIL_PATTERN } from '../lib/booking'
import { requestBookingWithEmail } from '../lib/bookingIntent'
import { identifyKnownVisitor } from '../lib/knownVisitor'
import { track } from '../lib/tracking'
import { HeroVisual } from '../sections/hero/HeroVisual'

/**
 * Full-screen centered hero, after the rebrand key visual: a quiet eyebrow, a two-line
 * headline and one capsule — the email field with the «احجز الآن» glass button inside it —
 * over the coral light ribbons, then the homepage's hero figures in liquid glass.
 * The email does what the homepage's HeroEmailCta does: it prefills the booking form
 * below and identifies the known visitor.
 */
export function LiquidHero() {
  return (
    <section className="lq-hero" id="top">
      <div className="ma-container lq-hero__copy">
        <p className="lq-hero__eyebrow em-reveal">تدريب يحرك مؤشرات الاداء</p>

        <h1 className="lq-hero__title em-reveal">
          <span>أكاديمية المبيعات وخدمة العملاء</span> <span>الاولى عربياً</span>
        </h1>

        <LiquidEmailCta />
      </div>

      {/* The homepage hero's figures — rings + mark, the live dashboard, the team and the
          floating badges — with all of their own entrance, float and dashboard animations. */}
      <div className="ma-container lq-hero__figures">
        <HeroVisual />
      </div>
    </section>
  )
}

function LiquidEmailCta() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = email.trim()
    if (!value) {
      setError('أدخل البريد الإلكتروني للعمل.')
      return
    }
    if (!EMAIL_PATTERN.test(value)) {
      setError('أدخل بريداً صحيحاً، مثل name@company.com.')
      return
    }
    setError(null)
    requestBookingWithEmail(value)
    track('hero_email_submit')
    identifyKnownVisitor(value, 'hero')
  }

  return (
    <form className="lq-capsule em-reveal" onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="lq-hero-email">
        {booking.fields.email}
      </label>
      <input
        className="lq-capsule__input"
        id="lq-hero-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="اكتب ايميلك هنا"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          if (error) setError(null)
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'lq-hero-email-error' : undefined}
      />
      <button className="lq-capsule__btn" type="submit">
        احجز الآن
      </button>
      {error ? (
        <p className="lq-capsule__error" id="lq-hero-email-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
