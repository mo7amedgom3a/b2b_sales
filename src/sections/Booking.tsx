import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Globe,
  Goal,
  IdCard,
  Link2,
  Mail,
  MailPlus,
  Map,
  Package,
  PenLine,
  Phone,
  Route,
  Target,
  TriangleAlert,
  User,
  Users,
  UsersRound,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { booking } from '../content/ar'
import {
  DECISION_PARTNERS,
  JOB_TITLES,
  OTHER_SECTOR,
  START_TIMELINES,
  isPersonalComplete,
  isPhoneComplete,
  prepareBooking,
  toBookingPayload,
} from '../lib/booking'
import type { BookingField, BookingForm } from '../lib/booking'
import { onBookingEmail, takePendingBookingEmail } from '../lib/bookingIntent'
import { scrollToElement } from '../lib/scroll'
import { fallbackCountries, loadCountries } from '../lib/countries'
import type { Country } from '../lib/countries'
import { cn } from '../lib/cx'
import { toLatinDigits } from '../lib/digits'
import { submitBooking } from '../lib/submitBooking'
import { track } from '../lib/tracking'
import { GlassText } from '../motion/GlassText'
import { Reveal } from '../motion/Reveal'
import { BookingSuccessDialog } from '../ui/BookingSuccessDialog'
import { ChoiceInput } from '../ui/ChoiceInput'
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
  country: Globe,
  sector: Briefcase,
  sectorOther: PenLine,
  plan: Package,
  website: Link2,
  jobTitle: IdCard,
  challenge: Goal,
  decisionPartner: UsersRound,
  startTimeline: CalendarClock,
  inviteEmail: MailPlus,
} as const

const initialForm: BookingForm = {
  company: '',
  fullName: '',
  phone: '',
  email: '',
  /** Derived from the package on submit (see `prepareBooking`). */
  employees: '',
  salesEmployees: '',
  /** Dial-code country of the phone; Saudi Arabia until the visitor picks another. */
  country: 'SA',
  sector: '',
  sectorOther: '',
  plan: '',
  website: '',
  jobTitle: '',
  challenge: '',
  decisionPartner: '',
  startTimeline: '',
  inviteEmail: '',
}

const PERSONAL_FIELDS: readonly Field[] = ['fullName', 'jobTitle', 'email', 'phone']
const COMPANY_FIELDS: readonly Field[] = ['company', 'sector', 'plan']
const COMPANY_FIELDS_OTHER: readonly Field[] = ['company', 'sector', 'sectorOther', 'plan']
/** Required fields of step 03 (the decision partner and the invite are optional). */
const GOAL_FIELDS: readonly Field[] = ['challenge', 'startTimeline']
const GOAL_STEP_FIELDS: readonly Field[] = ['challenge', 'decisionPartner', 'startTimeline', 'inviteEmail']

export function Booking() {
  const [form, setForm] = useState<BookingForm>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [countries, setCountries] = useState<readonly Country[]>(fallbackCountries)
  const [personalOpen, setPersonalOpen] = useState(true)
  const [companyOpen, setCompanyOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  // Funnel events fire once per form fill (reset after a successful booking).
  const trackedRef = useRef({ started: false, steps: new Set<number>() })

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
  const goalsFilled = GOAL_FIELDS.filter((field) => form[field].trim() !== '').length
  const goalsComplete = goalsFilled === GOAL_FIELDS.length

  // The company step opens itself once the first step is filled; a manual close
  // is respected because this effect only reacts to the filled/empty change.
  useEffect(() => {
    if (!phoneComplete) return
    // A short beat after the last keystroke, so the step glides open instead of popping mid-typing.
    const timer = window.setTimeout(() => setCompanyOpen(true), 260)
    return () => window.clearTimeout(timer)
  }, [phoneComplete])
  // Picking the package is the last company choice: step 03 glides open after it.
  useEffect(() => {
    if (!companyComplete) return
    const timer = window.setTimeout(() => setGoalsOpen(true), 260)
    return () => window.clearTimeout(timer)
  }, [companyComplete])
  const firstName = form.fullName.trim().split(/\s+/)[0] ?? ''

  useEffect(() => {
    const done = [personalComplete, companyComplete, goalsComplete]
    done.forEach((complete, index) => {
      const step = index + 1
      if (!complete || trackedRef.current.steps.has(step)) return
      trackedRef.current.steps.add(step)
      track('form_step_complete', { step, form: 'booking_form' })
    })
  }, [personalComplete, companyComplete, goalsComplete])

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
    const next = field === 'phone' ? toLatinDigits(value) : value
    if (!trackedRef.current.started) {
      trackedRef.current.started = true
      track('form_start', { form: 'booking_form' })
    }

    setForm((current) => ({ ...current, [field]: next }))
    setSubmitError(null)
    setErrors((current) => {
      if (!(field in current)) return current
      const copy = { ...current }
      delete copy[field]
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
        GOAL_STEP_FIELDS.find((field) => nextErrors[field]) ??
        (Object.keys(nextErrors) as Field[])[0]
      const errorStep = first && PERSONAL_FIELDS.includes(first) ? 1 : first && GOAL_STEP_FIELDS.includes(first) ? 3 : 2
      track('form_error', { step: errorStep, fields: Object.keys(nextErrors).join(','), form: 'booking_form' })
      if (first) {
        if (PERSONAL_FIELDS.includes(first)) setPersonalOpen(true)
        else if (GOAL_STEP_FIELDS.includes(first)) setGoalsOpen(true)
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
    trackedRef.current = { started: false, steps: new Set<number>() }
    setForm(initialForm)
    setErrors({})
    setStatus('idle')
    setSubmitError(null)
    setSuccessOpen(false)
    setPersonalOpen(true)
    setCompanyOpen(false)
    setGoalsOpen(false)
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
                tooldescription="Request a sales-team consultation session with Mastery Academy for Business. A consultant follows up within one business day."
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

                      <FieldWrap field="jobTitle" label={booking.fields.jobTitle} error={errors.jobTitle} required>
                        <ChoiceInput
                          id="jobTitle"
                          required
                          value={form.jobTitle}
                          options={JOB_TITLES}
                          placeholder={booking.placeholders.jobTitle}
                          invalid={Boolean(errors.jobTitle)}
                          describedBy={errors.jobTitle ? 'jobTitle-error' : undefined}
                          onChange={(value) => update('jobTitle', value)}
                        />
                      </FieldWrap>

                      <div className="span-2">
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

                      <div className="span-2">
                        <FieldWrap
                          field="phone"
                          label={booking.fields.phone}
                          error={errors.phone}
                          required
                        >
                          <PhoneInput
                            id="phone"
                            value={form.phone}
                            country={form.country}
                            countries={countries}
                            invalid={Boolean(errors.phone)}
                            describedBy={errors.phone ? 'phone-error' : undefined}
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

                      <div className={form.sector === OTHER_SECTOR ? undefined : 'span-2'}>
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

                      {/* One list: the package and the team size it covers (10–49, 50–99, 100+). */}
                      <div className="span-2">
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
                    </div>
                  </FormSection>

                  <FormSection
                    id="booking-goals"
                    step="03"
                    title={booking.steps.goalsTitle}
                    hint={booking.steps.goalsHint}
                    icon={Goal}
                    open={goalsOpen}
                    onToggle={() => setGoalsOpen((value) => !value)}
                    complete={goalsComplete}
                    filled={goalsFilled}
                    total={GOAL_FIELDS.length}
                  >
                    <div className="form-grid">
                      <div className="span-2">
                        <FieldWrap field="challenge" label={booking.fields.challenge} error={errors.challenge} required>
                          <input
                            className="ma-input"
                            id="challenge"
                            name="challenge"
                            autoComplete="off"
                            maxLength={300}
                            required
                            placeholder={booking.placeholders.challenge}
                            value={form.challenge}
                            onChange={(event) => update('challenge', event.target.value)}
                            aria-invalid={Boolean(errors.challenge)}
                            aria-describedby={errors.challenge ? 'challenge-error' : undefined}
                          />
                        </FieldWrap>
                      </div>

                      <div className="span-2">
                      <FieldWrap
                        field="decisionPartner"
                        label={booking.fields.decisionPartner}
                        error={errors.decisionPartner}
                        optional
                      >
                        <ChoiceInput
                          id="decisionPartner"
                          value={form.decisionPartner}
                          options={DECISION_PARTNERS}
                          placeholder={booking.placeholders.decisionPartner}
                          invalid={Boolean(errors.decisionPartner)}
                          describedBy={errors.decisionPartner ? 'decisionPartner-error' : undefined}
                          onChange={(value) => update('decisionPartner', value)}
                        />
                      </FieldWrap>
                      </div>

                      <div className="span-2">
                      <FieldWrap field="startTimeline" label={booking.fields.startTimeline} error={errors.startTimeline} required>
                        <ChoiceInput
                          id="startTimeline"
                          required
                          value={form.startTimeline}
                          options={START_TIMELINES}
                          placeholder={booking.placeholders.startTimeline}
                          invalid={Boolean(errors.startTimeline)}
                          describedBy={errors.startTimeline ? 'startTimeline-error' : undefined}
                          onChange={(value) => update('startTimeline', value)}
                        />
                      </FieldWrap>
                      </div>

                      <div className="span-2">
                        <FieldWrap
                          field="inviteEmail"
                          label={booking.fields.inviteEmail}
                          error={errors.inviteEmail}
                          help={booking.help.inviteEmail}
                          optional
                        >
                          <input
                            className="ma-input"
                            id="inviteEmail"
                            name="inviteEmail"
                            type="email"
                            dir="ltr"
                            autoComplete="off"
                            maxLength={254}
                            placeholder={booking.placeholders.inviteEmail}
                            value={form.inviteEmail}
                            onChange={(event) => update('inviteEmail', event.target.value)}
                            aria-invalid={Boolean(errors.inviteEmail)}
                            aria-describedby={errors.inviteEmail ? 'inviteEmail-error' : 'inviteEmail-help'}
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
                        {submitError}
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
                <p className="form-decision-note">
                  <UsersRound aria-hidden="true" />
                  {booking.decisionNote}
                </p>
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
