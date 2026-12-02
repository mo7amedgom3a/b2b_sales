import {
  ArrowRight,
  Briefcase,
  Building2,
  Mail,
  Package,
  PenLine,
  Phone,
  Target,
  TriangleAlert,
  User,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { booking, site } from '../content/ar'
import { OTHER_SECTOR, isPersonalComplete, isPhoneComplete, planRangeText, prepareBooking, toBookingPayload } from '../lib/booking'
import type { BookingField, BookingForm } from '../lib/booking'
import { fallbackCountries, loadCountries } from '../lib/countries'
import type { Country } from '../lib/countries'
import { cn } from '../lib/cx'
import { toLatinDigits } from '../lib/digits'
import { submitBooking } from '../lib/submitBooking'
import { BookingSuccessDialog } from '../ui/BookingSuccessDialog'
import { FormSection } from '../ui/FormSection'
import { PhoneInput } from '../ui/PhoneInput'
import { PlanInput } from '../ui/PlanInput'
import { SectorInput } from '../ui/SectorInput'

type Status = 'idle' | 'loading' | 'success'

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

const PERSONAL_FIELDS: readonly BookingField[] = ['fullName', 'email', 'phone']
const COMPANY_FIELDS: readonly BookingField[] = ['company', 'sector', 'plan', 'trainees']
const COMPANY_FIELDS_OTHER: readonly BookingField[] = ['company', 'sector', 'sectorOther', 'plan', 'trainees']

const fieldIcons = {
  company: Building2,
  fullName: User,
  phone: Phone,
  email: Mail,
  employees: Users,
  salesEmployees: Target,
  trainees: Users,
  sector: Briefcase,
  sectorOther: PenLine,
  plan: Package,
} as const

/**
 * The short lead card used above the fold on /direct. Same validation, same
 * `/api/leads` endpoint and same success rules as the full booking section.
 *
 * The card is split into two collapsible steps so it never reads as one long
 * form: name, email and mobile first, then company details (which open automatically as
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

  // The second step opens itself once the first step is filled. A manual close
  // is respected because this effect only reacts to the filled/empty change.
  useEffect(() => {
    if (!phoneComplete) return
    // A short beat after the last keystroke, so the step glides open instead of popping mid-typing.
    const timer = window.setTimeout(() => setCompanyOpen(true), 260)
    return () => window.clearTimeout(timer)
  }, [phoneComplete])

  const update = (field: BookingField, value: string) => {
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

    const country = countries.find((entry) => entry.code === form.country)
    const { complete, errors: nextErrors } = prepareBooking(form, country?.dial ?? '')
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitError(null)
      // Follow the visual order of the steps, not the payload field order.
      const first =
        PERSONAL_FIELDS.find((field) => nextErrors[field]) ??
        companyFields.find((field) => nextErrors[field]) ??
        (Object.keys(nextErrors) as BookingField[])[0]
      if (first) {
        if (PERSONAL_FIELDS.includes(first)) setPersonalOpen(true)
        if (companyFields.includes(first)) setCompanyOpen(true)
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
      await submitBooking({ ...toBookingPayload(complete, country?.en), hp: honeypot }, 'direct_form')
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
          <p>{booking.formSubDirect}</p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          aria-labelledby="direct-form-title"
          toolname="bookDiagnosisSession"
          tooldescription="Request a sales-team consultation session with Mastery Academy for Business. A consultant follows up on WhatsApp within one business day."
        >
          <div className="form-sections">
            <FormSection
              id="personal"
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

                <div className="span-2">
                  <Field field="phone" label={booking.fields.phone} error={errors.phone} help={booking.help.phone} required>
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
                  </Field>
                </div>
              </div>
            </FormSection>

            <FormSection
              id="company"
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

                <Field field="sector" label={booking.fields.sector} error={errors.sector} required>
                  <SectorInput
                    id="sector"
                    value={form.sector}
                    invalid={Boolean(errors.sector)}
                    describedBy={errors.sector ? 'sector-error' : undefined}
                    onChange={(value) => update('sector', value)}
                  />
                </Field>

                {form.sector === OTHER_SECTOR ? (
                  <div className="span-2">
                    <Field field="sectorOther" label={booking.fields.sectorOther} error={errors.sectorOther} required>
                      <input
                        className="ma-input"
                        id="sectorOther"
                        name="sectorOther"
                        type="text"
                        maxLength={100}
                        required
                        placeholder={booking.placeholders.sectorOther}
                        value={form.sectorOther}
                        onChange={(event) => update('sectorOther', event.target.value)}
                        aria-invalid={Boolean(errors.sectorOther)}
                        aria-describedby={errors.sectorOther ? 'sectorOther-error' : undefined}
                      />
                    </Field>
                  </div>
                ) : null}

                <div className="span-2">
                  <Field field="plan" label={booking.fields.plan} error={errors.plan} required>
                    <PlanInput
                      id="plan"
                      value={form.plan}
                      invalid={Boolean(errors.plan)}
                      describedBy={errors.plan ? 'plan-error' : undefined}
                      onChange={(value) => update('plan', value)}
                    />
                  </Field>
                </div>

                <div className={'span-2'}>
                  <Field field="trainees" label={booking.fields.trainees} error={errors.trainees} required>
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
  help?: string
  required?: boolean
  children: ReactNode
}

function Field({ field, label, error, help, required, children }: FieldProps) {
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
      ) : help ? (
        <span className="ma-help" id={`${field}-help`}>
          {help}
        </span>
      ) : null}
    </div>
  )
}
