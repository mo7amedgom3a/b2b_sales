import {
  ArrowRight,
  Building2,
  CalendarClock,
  Clock3,
  Globe,
  Link2,
  Mail,
  Map,
  Package,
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
import { EMPLOYEE_RANGES, toBookingPayload, validateBooking } from '../lib/booking'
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
import { CountrySelect } from '../ui/CountrySelect'
import { FormSection } from '../ui/FormSection'
import { Todo } from '../ui/Todo'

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
  country: Globe,
  website: Link2,
} as const

const initialForm: BookingForm = {
  company: '',
  fullName: '',
  phone: '',
  email: '',
  employees: '',
  salesEmployees: '',
  country: '',
  website: '',
}

const PERSONAL_FIELDS: readonly Field[] = ['fullName', 'email']
const COMPANY_FIELDS: readonly Field[] = ['company', 'phone', 'employees', 'salesEmployees', 'country']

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
        if (cardRef.current) scrollToElement(cardRef.current)
      }, 80)
    }

    const pending = takePendingBookingEmail()
    if (pending) apply(pending)
    return onBookingEmail((email) => {
      takePendingBookingEmail()
      apply(email)
    })
  }, [])

  const contactReady = form.fullName.trim().length > 0 && form.email.trim().length > 0

  // The company step opens itself once the first step is filled; a manual close
  // is respected because this effect only reacts to the filled/empty change.
  useEffect(() => {
    if (contactReady) setCompanyOpen(true)
  }, [contactReady])

  const personalFilled = PERSONAL_FIELDS.filter((field) => form[field].trim() !== '').length
  const companyFilled = COMPANY_FIELDS.filter((field) => form[field].trim() !== '').length
  const personalComplete = personalFilled === PERSONAL_FIELDS.length
  const companyComplete = companyFilled === COMPANY_FIELDS.length
  const firstName = form.fullName.trim().split(/\s+/)[0] ?? ''

  const update = (field: Field, value: string) => {
    // Normalise Arabic-Indic digits as they are typed; everything else is
    // validated on submit so a decimal ("1.5") is rejected instead of silently
    // becoming another number.
    const next = field === 'phone' || field === 'salesEmployees' ? toLatinDigits(value) : value

    setForm((current) => ({ ...current, [field]: next }))
    setSubmitError(null)
    setErrors((current) => {
      const hasFieldError = field in current
      const hasDependentError = field === 'employees' && 'salesEmployees' in current
      if (!hasFieldError && !hasDependentError) return current
      const copy = { ...current }
      delete copy[field]
      if (field === 'employees') delete copy.salesEmployees
      return copy
    })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== 'idle') return

    const nextErrors = validateBooking(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitError(null)
      // Follow the visual order of the steps, not the payload field order.
      const first =
        PERSONAL_FIELDS.find((field) => nextErrors[field]) ??
        COMPANY_FIELDS.find((field) => nextErrors[field]) ??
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
    const country = countries.find((entry) => entry.code === form.country)

    setStatus('loading')
    setSubmitError(null)
    try {
      await submitBooking({ ...toBookingPayload(form, country?.en), hp: honeypot }, 'booking_form')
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
            <p className="booking__note">
              <Clock3 aria-hidden="true" />
              {booking.note} <Todo>24 ساعة عمل تحتاج تأكيداً</Todo>
            </p>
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
                tooldescription="Request a free 30-minute sales-team diagnosis session with Mastery Academy for Business. A consultant follows up on WhatsApp within one business day."
              >
                <div className="form-sections">
                  <FormSection
                    id="booking-personal"
                    step="01"
                    title="بياناتك"
                    hint="الاسم والبريد الإلكتروني"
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
                    </div>
                  </FormSection>

                  <FormSection
                    id="booking-company"
                    step="02"
                    title="بيانات الشركة"
                    hint="الشركة، الهاتف، حجم الفريق"
                    icon={Building2}
                    open={companyOpen}
                    onToggle={() => setCompanyOpen((value) => !value)}
                    complete={companyComplete}
                    filled={companyFilled}
                    total={COMPANY_FIELDS.length}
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

                      <FieldWrap
                        field="phone"
                        label={booking.fields.phone}
                        error={errors.phone}
                        help={booking.help.phone}
                        required
                      >
                        <input
                          className="ma-input"
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          dir="ltr"
                          autoComplete="tel"
                          maxLength={32}
                          required
                          placeholder={booking.placeholders.phone}
                          value={form.phone}
                          onChange={(event) => update('phone', event.target.value)}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'phone-error' : 'phone-help'}
                        />
                      </FieldWrap>

                      <FieldWrap field="employees" label={booking.fields.employees} error={errors.employees} required>
                        <select
                          className="ma-select"
                          id="employees"
                          name="employees"
                          required
                          value={form.employees}
                          onChange={(event) => update('employees', event.target.value)}
                          aria-invalid={Boolean(errors.employees)}
                          aria-describedby={errors.employees ? 'employees-error' : undefined}
                        >
                          <option value="">{booking.placeholders.employees}</option>
                          {EMPLOYEE_RANGES.map((range) => (
                            <option value={range.value} key={range.value}>
                              {range.label}
                            </option>
                          ))}
                        </select>
                      </FieldWrap>

                      <FieldWrap
                        field="salesEmployees"
                        label={booking.fields.salesEmployees}
                        error={errors.salesEmployees}
                        required
                      >
                        <input
                          className="ma-input"
                          id="salesEmployees"
                          name="salesEmployees"
                          type="number"
                          inputMode="numeric"
                          required
                          min={0}
                          max={100000}
                          step={1}
                          dir="ltr"
                          placeholder={booking.placeholders.salesEmployees}
                          value={form.salesEmployees}
                          onChange={(event) => update('salesEmployees', event.target.value)}
                          aria-invalid={Boolean(errors.salesEmployees)}
                          aria-describedby={errors.salesEmployees ? 'salesEmployees-error' : undefined}
                        />
                      </FieldWrap>

                      <FieldWrap field="country" label={booking.fields.country} error={errors.country} required>
                        <CountrySelect
                          id="country"
                          value={form.country}
                          countries={countries}
                          placeholder={booking.placeholders.country}
                          invalid={Boolean(errors.country)}
                          describedBy={errors.country ? 'country-error' : undefined}
                          required
                          onChange={(country) => update('country', country.code)}
                        />
                      </FieldWrap>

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
