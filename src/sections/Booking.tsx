import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Globe,
  Link2,
  Mail,
  Map,
  Package,
  PenLine,
  Phone,
  Route,
  Target,
  TriangleAlert,
  User,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { booking, site } from '../content/ar'
import { OTHER_SECTOR, isPersonalComplete, isPhoneComplete, planRangeText, prepareBooking, toBookingPayload } from '../lib/booking'
import type { BookingField, BookingForm } from '../lib/booking'
import { onBookingEmail, takePendingBookingEmail } from '../lib/bookingIntent'
import { scrollToElement } from '../lib/scroll'
import { fallbackCountries, loadCountries } from '../lib/countries'
import type { Country } from '../lib/countries'
import { cn } from '../lib/cx'
import { toLatinDigits } from '../lib/digits'
import { submitBooking } from '../lib/submitBooking'
import { GlassText } from '../motion/GlassText'
import { Reveal } from '../motion/Reveal'
import { BookingSuccessDialog } from '../ui/BookingSuccessDialog'
import { FormSection } from '../ui/FormSection'
import { PhoneInput } from '../ui/PhoneInput'
import { PlanInput } from '../ui/PlanInput'
import { SectorInput } from '../ui/SectorInput'

type Field = BookingField
type Status = 'idle' | 'loading' | 'success'

const outcomeIcons = [Map, Route, Package] as const

const fieldIcons = {
  company: Building2,
  fullName: User,
  phone: Phone,
  email: Mail,
  employees: Users,
  salesEmployees: Target,
  trainees: Users,
  country: Globe,
  sector: Briefcase,
  sectorOther: PenLine,
  plan: Package,
  website: Link2,
} as const

const initialForm: BookingForm = {
  company: '',
  fullName: '',
  phone: '',
  email: '',
  /** Derived from `trainees` on submit (see `prepareBooking`). */
  employees: '',
  salesEmployees: '',
  /** Dial-code country of the phone; Saudi Arabia until the visitor picks another. */
  country: 'SA',
  sector: '',
  sectorOther: '',
  trainees: '',
  plan: '',
  website: '',
}

const PERSONAL_FIELDS: readonly Field[] = ['fullName', 'email', 'phone']
const COMPANY_FIELDS: readonly Field[] = ['company', 'sector', 'plan', 'trainees']
const COMPANY_FIELDS_OTHER: readonly Field[] = ['company', 'sector', 'sectorOther', 'plan', 'trainees']

export function Booking() {
  const [form, setForm] = useState<BookingForm>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [countries, setCountries] = useState<readonly Country[]>(fallbackCountries)
  const [personalOpen, setPersonalOpen] = useState(true)
  const [companyOpen, setCompanyOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    void loadCountries().then((list) => {
      if (active && list !== fallbackCountries) setCountries(list)
    })
    return () => {
      active = false
    }
  }, [])

  // The hero email capture hands its value over here; the form may mount after
  // the click (deferred chunk), so `bookingIntent` also keeps it until then.
  useEffect(() => {
    const apply = (email: string) => {
      const value = email.trim()
      if (!value) return
      setForm((current) => ({ ...current, email: value }))
      setStatus((current) => (current === 'success' ? 'idle' : current))
      setSuccessOpen(false)
      setSubmitError(null)
      setErrors((current) => {
        if (!('email' in current)) return current
        const copy = { ...current }
        delete copy.email
        return copy
      })
      window.setTimeout(() => {
        if (!cardRef.current) return
        scrollToElement(cardRef.current)
        // Straight into the next thing to type; preventScroll keeps the jump exact.
        document.getElementById('fullName')?.focus({ preventScroll: true })
      }, 80)
    }

    const pending = takePendingBookingEmail()
    if (pending) apply(pending)
    return onBookingEmail((email) => {
      takePendingBookingEmail()
      apply(email)
    })
  }, [])

  const companyFields = form.sector === OTHER_SECTOR ? COMPANY_FIELDS_OTHER : COMPANY_FIELDS
  const personalFilled = PERSONAL_FIELDS.filter((field) => form[field].trim() !== '').length
  const companyFilled = companyFields.filter((field) => form[field].trim() !== '').length
  // Done only when the phone has all its digits for the picked country (e.g. 05xxxxxxxx in Saudi
  // Arabia), so the company step opens right as the number is complete, not on the first digit.
  const dialCode = countries.find((entry) => entry.code === form.country)?.dial ?? ''
  const personalComplete = personalFilled === PERSONAL_FIELDS.length && isPersonalComplete(form, dialCode)
  // The phone is the last personal field: typing its final digit (e.g. the 10th of 05xxxxxxxx)
  // opens the company step, even if the name or email still needs fixing.
  const phoneComplete = isPhoneComplete(form.country, dialCode, form.phone)
  const companyComplete = companyFilled === companyFields.length

  // The company step opens itself once the first step is filled; a manual close
  // is respected because this effect only reacts to the filled/empty change.
  useEffect(() => {
    if (!phoneComplete) return
    // A short beat after the last keystroke, so the step glides open instead of popping mid-typing.
    const timer = window.setTimeout(() => setCompanyOpen(true), 260)
    return () => window.clearTimeout(timer)
  }, [phoneComplete])
  const firstName = form.fullName.trim().split(/\s+/)[0] ?? ''

  // A plan card's CTA («اختر باقة النمو» …) carries data-plan: pick that package in the form.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const id = (event.target as Element | null)?.closest?.('[data-plan]')?.getAttribute('data-plan')
      if (!id) return
      setForm((current) => ({ ...current, plan: id }))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const update = (field: Field, value: string) => {
    // Normalise Arabic-Indic digits as they are typed; everything else is
    // validated on submit so a decimal ("1.5") is rejected instead of silently
    // becoming another number.
    const next = field === 'phone' || field === 'trainees' ? toLatinDigits(value) : value

    setForm((current) => ({ ...current, [field]: next }))
    setSubmitError(null)
    setErrors((current) => {
      const stale = field === 'plan' ? [field, 'trainees' as const] : [field]
      if (!stale.some((key) => key in current)) return current
      const copy = { ...current }
      for (const key of stale) delete copy[key]
      return copy
    })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== 'idle') return

    const country = countries.find((entry) => entry.code === form.country)
    const { complete, errors: nextErrors } = prepareBooking(form, country?.dial ?? '')
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitError(null)
      // Follow the visual order of the steps, not the payload field order.
      const first =
        PERSONAL_FIELDS.find((field) => nextErrors[field]) ??
        companyFields.find((field) => nextErrors[field]) ??
        (Object.keys(nextErrors) as Field[])[0]
      if (first) {
        if (PERSONAL_FIELDS.includes(first)) setPersonalOpen(true)
        else setCompanyOpen(true)
        // Let the collapsible panel finish opening before moving focus into it.
        window.setTimeout(() => document.getElementById(first)?.focus(), 320)
      }
      return
    }

    const honeypot =
      (event.currentTarget.elements.namedItem('ma_hp_ref') as HTMLInputElement | null)?.value ?? ''

    setStatus('loading')
    setSubmitError(null)
    try {
      await submitBooking({ ...toBookingPayload(complete, country?.en), hp: honeypot }, 'booking_form')
      setStatus('success')
      setSuccessOpen(true)
    } catch {
      setStatus('idle')
      setSubmitError(booking.error)
    }
  }

  const reset = (focus: 'submit' | 'first' | null = null) => {
    setForm(initialForm)
    setErrors({})
    setStatus('idle')
    setSubmitError(null)
    setSuccessOpen(false)
    setPersonalOpen(true)
    setCompanyOpen(false)
    if (focus) {
      window.setTimeout(() => {
        document.getElementById(focus === 'first' ? 'fullName' : 'booking-form-submit')?.focus()
      }, 0)
    }
  }

  const closeSuccess = () => reset('submit')
  const bookAnother = () => reset('first')

  return (
    <>
      <section className="section booking" id="booking">
        <div className="ma-container booking__grid">
          <Reveal className="booking__copy">
            <span className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {booking.eyebrow}
            </span>
            <h2 className="booking__title"><GlassText>{booking.title}</GlassText></h2>
            <p className="booking__lead">{booking.lead}</p>
            <ol className="booking__outcomes">
              {booking.outcomes.map((outcome, index) => {
                const OutcomeIcon = outcomeIcons[index] ?? Map
                return (
                  <li className="booking__outcome" key={outcome}>
                    <span className="booking__outcome__num">{index + 1}</span>
                    <OutcomeIcon aria-hidden="true" />
                    <span>{outcome}</span>
                  </li>
                )
              })}
            </ol>
          </Reveal>

          <Reveal delay={0.08}>
            <div
              className="form-card"
              ref={cardRef}
              aria-hidden={successOpen || undefined}
              inert={successOpen}
            >
              <div className="form-card__head">
                <h3 id="booking-form-title">{booking.formTitle}</h3>
                <p><CalendarClock className="icon-clock" aria-hidden="true" /> {booking.formSub}</p>
              </div>

              <p className="form-required" id="booking-required">{booking.requiredNote}</p>

              <form
                className="booking-form"
                onSubmit={submit}
                noValidate
                aria-labelledby="booking-form-title"
                aria-describedby="booking-required"
                toolname="bookDiagnosisSession"
                tooldescription="Request a sales-team consultation session with Mastery Academy for Business. A consultant follows up on WhatsApp within one business day."
              >
                <div className="form-sections">
                  <FormSection
                    id="booking-personal"
                    step="01"
                    title="بياناتك"
                    hint={booking.steps.personalHint}
                    icon={User}
                    open={personalOpen}
                    onToggle={() => setPersonalOpen((value) => !value)}
                    complete={personalComplete}
                    filled={personalFilled}
                    total={PERSONAL_FIELDS.length}
                  >
                    <div className="form-grid">
                      <FieldWrap
                        field="fullName"
                        label={booking.fields.fullName}
                        error={errors.fullName}
                        help={booking.help.fullName}
                        required
                      >
                        <input
                          className="ma-input"
                          id="fullName"
                          name="fullName"
                          autoComplete="name"
                          maxLength={150}
                          required
                          placeholder={booking.placeholders.fullName}
                          value={form.fullName}
                          onChange={(event) => update('fullName', event.target.value)}
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={errors.fullName ? 'fullName-error' : 'fullName-help'}
                        />
                      </FieldWrap>

                      <FieldWrap field="email" label={booking.fields.email} error={errors.email} required>
                        <input
                          className="ma-input"
                          id="email"
                          name="email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          maxLength={254}
                          required
                          placeholder={booking.placeholders.email}
                          value={form.email}
                          onChange={(event) => update('email', event.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                        />
                      </FieldWrap>

                      <div className="span-2">
                        <FieldWrap
                          field="phone"
                          label={booking.fields.phone}
                          error={errors.phone}
                          help={booking.help.phone}
                          required
                        >
                          <PhoneInput
                            id="phone"
                            value={form.phone}
                            country={form.country}
                            countries={countries}
                            invalid={Boolean(errors.phone)}
                            describedBy={errors.phone ? 'phone-error' : 'phone-help'}
                            onChange={(value) => update('phone', value)}
                            onCountryChange={(code) => update('country', code)}
                          />
                        </FieldWrap>
                      </div>
                    </div>
                  </FormSection>

                  <FormSection
                    id="booking-company"
                    step="02"
                    title="بيانات الشركة"
                    hint={booking.steps.companyHint}
                    icon={Building2}
                    open={companyOpen}
                    onToggle={() => setCompanyOpen((value) => !value)}
                    complete={companyComplete}
                    filled={companyFilled}
                    total={companyFields.length}
                  >
                    <div className="form-grid">
                      <div className="span-2">
                        <FieldWrap field="company" label={booking.fields.company} error={errors.company} required>
                          <input
                            className="ma-input"
                            id="company"
                            name="company"
                            autoComplete="organization"
                            maxLength={200}
                            required
                            placeholder={booking.placeholders.company}
                            value={form.company}
                            onChange={(event) => update('company', event.target.value)}
                            aria-invalid={Boolean(errors.company)}
                            aria-describedby={errors.company ? 'company-error' : undefined}
                          />
                        </FieldWrap>
                      </div>

                      <div>
                        <FieldWrap field="sector" label={booking.fields.sector} error={errors.sector} required>
                          <SectorInput
                            id="sector"
                            value={form.sector}
                            invalid={Boolean(errors.sector)}
                            describedBy={errors.sector ? 'sector-error' : undefined}
                            onChange={(value) => update('sector', value)}
                          />
                        </FieldWrap>
                      </div>

                      {form.sector === OTHER_SECTOR ? (
                        <FieldWrap
                          field="sectorOther"
                          label={booking.fields.sectorOther}
                          error={errors.sectorOther}
                          required
                        >
                          <input
                            className="ma-input"
                            id="sectorOther"
                            name="sectorOther"
                            maxLength={100}
                            required
                            placeholder={booking.placeholders.sectorOther}
                            value={form.sectorOther}
                            onChange={(event) => update('sectorOther', event.target.value)}
                            aria-invalid={Boolean(errors.sectorOther)}
                            aria-describedby={errors.sectorOther ? 'sectorOther-error' : undefined}
                          />
                        </FieldWrap>
                      ) : null}

                      {/* Package first; the team size is then typed inside its range. */}
                      <div>
                        <FieldWrap field="plan" label={booking.fields.plan} error={errors.plan} required>
                          <PlanInput
                            id="plan"
                            value={form.plan}
                            invalid={Boolean(errors.plan)}
                            describedBy={errors.plan ? 'plan-error' : undefined}
                            onChange={(value) => update('plan', value)}
                          />
                        </FieldWrap>
                      </div>

                      <div className={form.sector === OTHER_SECTOR ? undefined : 'span-2'}>
                        <FieldWrap field="trainees" label={booking.fields.trainees} error={errors.trainees} required>
                          <input
                            className="ma-input"
                            id="trainees"
                            name="trainees"
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            autoComplete="off"
                            maxLength={6}
                            required
                            disabled={!form.plan}
                            placeholder={form.plan ? planRangeText(form.plan) : booking.placeholders.traineesNoPlan}
                            value={form.trainees}
                            onChange={(event) => update('trainees', event.target.value)}
                            aria-invalid={Boolean(errors.trainees)}
                            aria-describedby={errors.trainees ? 'trainees-error' : undefined}
                          />
                        </FieldWrap>
                      </div>


                      <div className="span-2">
                        <FieldWrap
                          field="website"
                          label={booking.fields.website}
                          error={errors.website}
                          help={booking.help.website}
                          optional
                        >
                          <input
                            className="ma-input"
                            id="website"
                            name="website"
                            type="url"
                            inputMode="url"
                            dir="ltr"
                            autoComplete="url"
                            maxLength={300}
                            placeholder={booking.placeholders.website}
                            value={form.website}
                            onChange={(event) => update('website', event.target.value)}
                            aria-invalid={Boolean(errors.website)}
                            aria-describedby={errors.website ? 'website-error' : 'website-help'}
                          />
                        </FieldWrap>
                      </div>
                    </div>
                  </FormSection>
                </div>

                <div className="hp-field" aria-hidden="true">
                  <label htmlFor="ma_hp_ref">Leave this field empty</label>
                  {/* Honeypot: a name with no autofill meaning ("companyFax" got filled by Chrome autofill and dropped real leads). */}
                  <input id="ma_hp_ref" name="ma_hp_ref" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" />
                </div>

                {submitError ? (
                  <div className="ma-alert ma-alert--danger form-alert" role="alert">
                    <TriangleAlert aria-hidden="true" />
                    <div>
                      <p className="ma-alert__title">لم يتم إرسال الطلب</p>
                      <p className="ma-alert__text">
                        {submitError}{' '}
                        <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">
                          واتساب
                        </a>
                      </p>
                    </div>
                  </div>
                ) : null}

                <button
                  id="booking-form-submit"
                  className={cn(
                    'ma-btn ma-btn--primary ma-btn--block form-submit',
                    status === 'loading' && 'is-loading',
                  )}
                  type="submit"
                  disabled={status !== 'idle'}
                  aria-busy={status === 'loading'}
                >
                  {booking.submit}
                  {status === 'idle' ? <ArrowRight className="btn-arrow" size={18} aria-hidden="true" /> : null}
                </button>
                <p className="form-note">{booking.note}</p>
              </form>
            </div>
          </Reveal>
        </div>
      </section>

      <BookingSuccessDialog
        open={successOpen}
        name={firstName}
        onClose={closeSuccess}
        onBookAnother={bookAnother}
      />
    </>
  )
}

type FieldWrapProps = {
  field: Field
  label: string
  error?: string
  help?: string
  required?: boolean
  optional?: boolean
  children: ReactNode
}

function FieldWrap({ field, label, error, help, required, optional, children }: FieldWrapProps) {
  const Icon = fieldIcons[field]
  return (
    <div className={cn('ma-field', error && 'is-error')}>
      <label className="ma-label ma-field__label" htmlFor={field}>
        <Icon aria-hidden="true" />
        {label}
        {required ? <span className="req" aria-hidden="true"> *</span> : null}
        {optional ? <span className="ma-label__optional" aria-hidden="true">اختياري</span> : null}
      </label>
      {children}
      {error ? (
        <span className="ma-help" id={`${field}-error`} role="alert">
          {error}
        </span>
      ) : help ? (
        <span className="ma-help" id={`${field}-help`}>
          {help}
        </span>
      ) : null}
    </div>
  )
}
