import {
  ArrowRight,
  Building2,
  Globe,
  Mail,
  Phone,
  Target,
  TriangleAlert,
  User,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { booking, site } from '../content/ar'
import { EMPLOYEE_RANGES, toBookingPayload, validateBooking } from '../lib/booking'
import type { BookingField, BookingForm } from '../lib/booking'
import { fallbackCountries, loadCountries } from '../lib/countries'
import type { Country } from '../lib/countries'
import { cn } from '../lib/cx'
import { toLatinDigits } from '../lib/digits'
import { submitBooking } from '../lib/submitBooking'
import { CountrySelect } from '../ui/CountrySelect'
import { BookingSuccessDialog } from '../ui/BookingSuccessDialog'
import { FormSection } from '../ui/FormSection'

type Status = 'idle' | 'loading' | 'success'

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

const PERSONAL_FIELDS: readonly BookingField[] = ['fullName', 'email']
const COMPANY_FIELDS: readonly BookingField[] = ['company', 'phone', 'employees', 'salesEmployees', 'country']

const fieldIcons = {
  company: Building2,
  fullName: User,
  phone: Phone,
  email: Mail,
  employees: Users,
  salesEmployees: Target,
  country: Globe,
} as const

/**
 * The short lead card used above the fold on /direct. Same validation, same
 * `/api/leads` endpoint and same success rules as the full booking section.
 *
 * The card is split into two collapsible steps so it never reads as one long
 * form: name + email first, then company details (which open automatically as
 * soon as the first step is filled, or on demand from the section header).
 */
export function DirectBookingForm() {
  const [form, setForm] = useState<BookingForm>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<BookingField, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [countries, setCountries] = useState<readonly Country[]>(fallbackCountries)
  const [personalOpen, setPersonalOpen] = useState(true)
  const [companyOpen, setCompanyOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)

  useEffect(() => {
    let active = true
    void loadCountries().then((list) => {
      if (active && list !== fallbackCountries) setCountries(list)
    })
    return () => {
      active = false
    }
  }, [])

  const contactReady = form.fullName.trim().length > 0 && form.email.trim().length > 0

  // The second step opens itself once the first step is filled. A manual close
  // is respected because this effect only reacts to the filled/empty change.
  useEffect(() => {
    if (contactReady) setCompanyOpen(true)
  }, [contactReady])

  const personalFilled = PERSONAL_FIELDS.filter((field) => form[field].trim() !== '').length
  const companyFilled = COMPANY_FIELDS.filter((field) => form[field].trim() !== '').length
  const personalComplete = personalFilled === PERSONAL_FIELDS.length
  const companyComplete = companyFilled === COMPANY_FIELDS.length

  const update = (field: BookingField, value: string) => {
    const next = field === 'phone' || field === 'salesEmployees' ? toLatinDigits(value) : value
    setForm((current) => ({ ...current, [field]: next }))
    setSubmitError(null)
    setErrors((current) => {
      if (!(field in current)) return current
      const copy = { ...current }
      delete copy[field]
      return copy
    })
  }

  const resetForm = (focus: 'submit' | 'first' | null = null) => {
    setForm(initialForm)
    setErrors({})
    setStatus('idle')
    setSubmitError(null)
    setSuccessOpen(false)
    setPersonalOpen(true)
    setCompanyOpen(false)
    if (focus) {
      window.setTimeout(() => {
        document.getElementById(focus === 'first' ? 'fullName' : 'direct-form-submit')?.focus()
      }, 0)
    }
  }

  const closeSuccess = () => resetForm('submit')
  const bookAnother = () => resetForm('first')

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
        (Object.keys(nextErrors) as BookingField[])[0]
      if (first) {
        if (PERSONAL_FIELDS.includes(first)) setPersonalOpen(true)
        if (COMPANY_FIELDS.includes(first)) setCompanyOpen(true)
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
      await submitBooking({ ...toBookingPayload(form, country?.en), hp: honeypot }, 'direct_form')
      setStatus('success')
      setSuccessOpen(true)
    } catch {
      setStatus('idle')
      setSubmitError('تعذّر إرسال الطلب الآن. حاول مرة أخرى، أو راسلنا على واتساب وسنكمل الحجز معك.')
    }
  }

  const firstName = form.fullName.trim().split(/\s+/)[0] ?? ''

  return (
    <>
      <div
        className="form-card lp-form-card"
        id="booking"
        aria-hidden={successOpen || undefined}
        inert={successOpen}
      >
        <div className="form-card__head">
          <h2 id="direct-form-title">احجز جلستك</h2>
          <p>جلسة مجانية مع مستشار متخصص في قطاعك.</p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          aria-labelledby="direct-form-title"
          toolname="bookDiagnosisSession"
          tooldescription="Request a free 30-minute sales-team diagnosis session with Mastery Academy for Business. A consultant follows up on WhatsApp within one business day."
        >
          <div className="form-sections">
            <FormSection
              id="personal"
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
                <Field field="fullName" label={booking.fields.fullName} error={errors.fullName} required>
                  <input
                    className="ma-input"
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    maxLength={150}
                    required
                    placeholder={booking.placeholders.fullName}
                    value={form.fullName}
                    onChange={(event) => update('fullName', event.target.value)}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                </Field>

                <Field field="email" label={booking.fields.email} error={errors.email} required>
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
                </Field>
              </div>
            </FormSection>

            <FormSection
              id="company"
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
                <Field field="company" label={booking.fields.company} error={errors.company} required>
                  <input
                    className="ma-input"
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    maxLength={200}
                    required
                    placeholder={booking.placeholders.company}
                    value={form.company}
                    onChange={(event) => update('company', event.target.value)}
                    aria-invalid={Boolean(errors.company)}
                    aria-describedby={errors.company ? 'company-error' : undefined}
                  />
                </Field>

                <Field field="phone" label={booking.fields.phone} error={errors.phone} required>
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
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                  />
                </Field>

                <Field field="employees" label={booking.fields.employees} error={errors.employees} required>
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
                </Field>

                <Field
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
                </Field>

                <div className="span-2">
                  <Field field="country" label={booking.fields.country} error={errors.country} required>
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
                  </Field>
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
            id="direct-form-submit"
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

      <BookingSuccessDialog
        open={successOpen}
        name={firstName}
        onClose={closeSuccess}
        onBookAnother={bookAnother}
      />
    </>
  )
}

type FieldProps = {
  field: BookingField
  label: string
  error?: string
  required?: boolean
  children: ReactNode
}

function Field({ field, label, error, required, children }: FieldProps) {
  const Icon = fieldIcons[field as keyof typeof fieldIcons]
  return (
    <div className={cn('ma-field', error && 'is-error')}>
      <label className="ma-label ma-field__label" htmlFor={field}>
        {Icon ? <Icon aria-hidden="true" /> : null}
        {label}
        {required ? <span className="req" aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {error ? (
        <span className="ma-help" id={`${field}-error`} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
