import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { booking } from '../../content/ar'
import { EMAIL_PATTERN } from '../../lib/booking'
import { requestBookingWithEmail } from '../../lib/bookingIntent'
import { identifyKnownVisitor } from '../../lib/knownVisitor'
import { track } from '../../lib/tracking'

/**
 * The hero's primary action: capture the work email, then hand it to the booking
 * form below (`#booking`) prefilled and focused. The form is a deferred chunk, so
 * the handoff goes through `requestBookingWithEmail` rather than a direct prop.
 */
export function HeroEmailCta() {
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
    <form className="hero__email" onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="hero-email">
        {booking.fields.email}
      </label>
      <input
        className="ma-input hero__email-input"
        id="hero-email"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        inputMode="email"
        placeholder={booking.placeholders.email}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          if (error) setError(null)
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'hero-email-error' : undefined}
      />
      <button className="ma-btn ma-btn--primary hero__email-btn" type="submit">
        احجز
        <ArrowRight className="btn-arrow icon-inline" size={20} aria-hidden="true" />
      </button>
      {error ? (
        <p className="hero__email-error" id="hero-email-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
