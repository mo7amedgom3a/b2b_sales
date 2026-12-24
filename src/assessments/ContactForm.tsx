import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { EMAIL_PATTERN, composePhone, isPhoneComplete } from '../lib/booking'
import { fallbackCountries, loadCountries } from '../lib/countries'
import type { Country } from '../lib/countries'
import { cn } from '../lib/cx'
import { toLatinDigits } from '../lib/digits'
import { track } from '../lib/tracking'
import { Button } from '../ui/Button'
import { ChoiceInput } from '../ui/ChoiceInput'
import { PhoneInput } from '../ui/PhoneInput'
import { AssessmentError } from './api'
import type { Assessment, ContactField } from './api'

const AUTOCOMPLETE: Record<string, string> = {
  full_name: 'name',
  company: 'organization',
  job_title: 'organization-title',
  email: 'email',
}

const FAILURE: Record<AssessmentError['code'], string> = {
  too_many: 'محاولات كثيرة خلال وقت قصير. انتظر دقيقة ثم أعد المحاولة.',
  not_found: 'لم يعد هذا التقييم متاحًا.',
  invalid: 'راجع البيانات المظلّلة ثم أعد المحاولة.',
  unavailable: 'تعذّر حساب النتيجة الآن. إجاباتك محفوظة، أعد المحاولة بعد قليل.',
}

type ContactFormProps = {
  assessment: Assessment
  onBack: () => void
  /** Rejects with `AssessmentError`. */
  onSubmit: (contact: Record<string, string>) => Promise<void>
  /** The server refused an answer: go back to its question. */
  onAnswerIssue: (questionId: string) => void
}

export function ContactForm({ assessment, onBack, onSubmit, onAnswerIssue }: ContactFormProps) {
  const { contact } = assessment
  const [values, setValues] = useState<Record<string, string>>({})
  const [country, setCountry] = useState('SA')
  const [countries, setCountries] = useState<readonly Country[]>(fallbackCountries)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let active = true
    void loadCountries().then((list) => active && setCountries(list))
    return () => {
      active = false
    }
  }, [])

  const dial = countries.find((entry) => entry.code === country)?.dial ?? ''
  const update = (id: string, value: string) => {
    setValues((current) => ({ ...current, [id]: id === 'phone' ? toLatinDigits(value) : value }))
    setErrors(({ [id]: _cleared, ...rest }) => rest)
    setFailure('')
  }

  const problem = (field: ContactField): string => {
    const value = (values[field.id] ?? '').trim()
    if (!value) return field.required ? 'هذا الحقل مطلوب.' : ''
    if (field.id === 'email' && !EMAIL_PATTERN.test(value)) return 'أدخل بريدًا صحيحًا، مثل name@company.com.'
    if (field.id === 'phone' && !isPhoneComplete(country, dial, value)) return 'أدخل رقم جوال صحيحًا، مثل 501234567.'
    return ''
  }

  const fail = (next: Record<string, string>, message = '') => {
    setErrors(next)
    setFailure(message)
    const first = contact.fields.find((field) => next[field.id])
    if (first) window.setTimeout(() => document.getElementById(inputId(first.id))?.focus(), 0)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    const found = Object.fromEntries(contact.fields.map((field) => [field.id, problem(field)]).filter(([, text]) => text))
    if (Object.keys(found).length) {
      track('form_error', { form: 'assessment', fields: Object.keys(found).join(',') })
      fail(found)
      return
    }
    setSending(true)
    setFailure('')
    try {
      await onSubmit({ ...values, ...(values.phone ? { phone: composePhone(dial, values.phone) } : {}) })
    } catch (error) {
      setSending(false)
      const code = error instanceof AssessmentError ? error.code : 'unavailable'
      const issues = error instanceof AssessmentError ? error.issues : []
      const answer = issues.find((issue) => issue.path.startsWith('/answers/'))
      if (answer) {
        onAnswerIssue(answer.path.split('/')[2])
        return
      }
      const fields = issues.filter((issue) => issue.path.startsWith('/contact/')).map((issue) => [issue.path.split('/')[2], issue.message])
      fail(Object.fromEntries(fields), FAILURE[code])
    }
  }

  const control = (field: ContactField): ReactNode => {
    const id = inputId(field.id)
    const value = values[field.id] ?? ''
    const invalid = Boolean(errors[field.id])
    const describedBy = invalid ? `${id}-error` : undefined
    if (field.options?.length) {
      return (
        <ChoiceInput
          id={id}
          value={value}
          options={field.options.map((option) => ({ value: option.id, label: option.label }))}
          placeholder="اختر"
          required={field.required}
          invalid={invalid}
          describedBy={describedBy}
          onChange={(next) => update(field.id, next)}
        />
      )
    }
    if (field.id === 'phone') {
      return (
        <PhoneInput
          id={id}
          value={value}
          country={country}
          countries={countries}
          invalid={invalid}
          describedBy={describedBy}
          onChange={(next) => update(field.id, next)}
          onCountryChange={setCountry}
        />
      )
    }
    const email = field.id === 'email'
    return (
      <input
        className="ma-input"
        id={id}
        name={field.id}
        type={email ? 'email' : 'text'}
        dir={email ? 'ltr' : undefined}
        autoComplete={AUTOCOMPLETE[field.id]}
        maxLength={email ? 254 : 200}
        required={field.required}
        value={value}
        onChange={(event) => update(field.id, event.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
    )
  }

  return (
    <div className="ma-container as-narrow">
      <form className="form-card as-contact" onSubmit={submit} noValidate aria-labelledby="as-title">
        <h1 id="as-title" tabIndex={-1}>
          {contact.title}
        </h1>
        <div className="as-fields">
          {contact.fields.map((field) => (
            <div className={cn('ma-field', errors[field.id] && 'is-error')} key={field.id}>
              <label className="ma-label" htmlFor={inputId(field.id)}>
                {field.label}
                {field.required ? (
                  <span className="req" aria-hidden="true">
                    {' '}
                    *
                  </span>
                ) : null}
              </label>
              {control(field)}
              {errors[field.id] ? (
                <span className="ma-help" id={`${inputId(field.id)}-error`} role="alert">
                  {errors[field.id]}
                </span>
              ) : null}
            </div>
          ))}
        </div>
        {failure ? (
          <p className="as-failure" role="alert">
            {failure}
          </p>
        ) : null}
        <Button type="submit" size="lg" block disabled={sending}>
          {sending ? 'جارٍ حساب نتيجتك…' : contact.button}
        </Button>
        <p className="as-note">{contact.privacy}</p>
      </form>
      <Button variant="ghost" onClick={onBack} disabled={sending}>
        العودة إلى الأسئلة
      </Button>
    </div>
  )
}

const inputId = (field: string) => `as-${field}`
