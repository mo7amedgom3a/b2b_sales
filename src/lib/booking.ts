import { normalizePhone, toLatinDigits } from './digits.ts'

/** Visible booking fields, in form order. */
export type BookingField =
  | 'company'
  | 'fullName'
  | 'phone'
  | 'email'
  | 'employees'
  | 'salesEmployees'
  | 'country'
  | 'website'

export type BookingForm = Record<BookingField, string>

/** Normalised payload sent to `/api/leads` and mapped to a Bitrix24 lead. */
export type BookingPayload = {
  company: string
  fullName: string
  phone: string
  email: string
  /** One of `EMPLOYEE_RANGES[].value`. */
  employees: string
  /** Whole number, 0 or more. */
  salesEmployees: number
  /** ISO 3166-1 alpha-2. */
  country: string
  /** English country name, used for `ADDRESS_COUNTRY`. */
  countryName: string
  website?: string
  /** Which landing form sent it (CRM source label). */
  source?: BookingSource
  /** First-touch UTM / click ids / referrer (see `attribution.ts`). */
  attribution?: Attribution
  /** Honeypot: must stay empty. */
  hp?: string
}

export type BookingSource = 'booking_form' | 'direct_form'

/** First-touch campaign attribution, captured in the browser by `attribution.ts`. */
export type Attribution = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  gclid?: string
  fbclid?: string
  referrer?: string
  landing_path?: string
}

const SOURCE_LABELS: Record<BookingSource, string> = {
  booking_form: 'B2B Sales Academy — booking form',
  direct_form: 'B2B Sales Academy — direct landing',
}

const ATTRIBUTION_LIMITS: Record<keyof Attribution, number> = {
  utm_source: 200,
  utm_medium: 200,
  utm_campaign: 200,
  utm_content: 200,
  utm_term: 200,
  gclid: 300,
  fbclid: 300,
  referrer: 1000,
  landing_path: 500,
}

function parseAttribution(raw: unknown): Attribution | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const record = raw as Record<string, unknown>
  const out: Attribution = {}
  for (const [key, max] of Object.entries(ATTRIBUTION_LIMITS) as [keyof Attribution, number][]) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) out[key] = value.trim().slice(0, max)
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/**
 * Employee bands. The Bitrix lead enum `UF_CRM_1762884821` has no 1–10 band,
 * so that one only fills the free-text `UF_CRM_1763654826992`.
 */
export const EMPLOYEE_RANGES = [
  { value: '1-10', label: '1 – 10', enumId: null, min: 1, max: 10 },
  { value: '11-30', label: '11 – 30', enumId: '294', min: 11, max: 30 },
  { value: '31-50', label: '31 – 50', enumId: '296', min: 31, max: 50 },
  { value: '51-100', label: '51 – 100', enumId: '298', min: 51, max: 100 },
  { value: '101-500', label: '101 – 500', enumId: '304', min: 101, max: 500 },
  { value: '500+', label: 'أكثر من 500', enumId: '1239', min: 501, max: Number.POSITIVE_INFINITY },
] as const

export type EmployeeRange = (typeof EMPLOYEE_RANGES)[number]

/** Bitrix lead enum IDs for the three countries the CRM filters on. */
const CRM_COUNTRY_ENUM: Record<string, string> = {
  SA: '322',
  BH: '324',
  QA: '326',
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const WEBSITE_PATTERN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#][^\s]*)?$/i

export function normalizePhoneNumber(input: string): string {
  const normalized = normalizePhone(input)
  return normalized.startsWith('00') ? `+${normalized.slice(2)}` : normalized
}

/** Returns an absolute `https://` URL, or `''` when the value is not a valid web address. */
export function normalizeWebsite(input: string): string {
  const raw = input.trim()
  if (!raw || !WEBSITE_PATTERN.test(raw)) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    if (!url.hostname.includes('.')) return ''
    return url.toString()
  } catch {
    return ''
  }
}

/**
 * Bitrix wants `NAME` + `LAST_NAME`. A single full-name field is ambiguous for
 * Arabic compound first names (`عبد الله`, `أبو بكر`, `نور الدين`), so those keep
 * two tokens as the first name; everything else splits after the first token.
 */
export function splitFullName(input: string): { first: string; last: string } {
  const parts = input.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { first: '', last: '' }
  if (parts.length === 1) return { first: parts[0], last: '' }

  const head = parts[0].replace(/[أإآ]/g, 'ا')
  const compound = ['عبد', 'ابو', 'ابن', 'ام', 'نور'].includes(head)
  if (compound) {
    if (parts.length === 2) return { first: parts.join(' '), last: '' }
    return { first: parts.slice(0, 2).join(' '), last: parts.slice(2).join(' ') }
  }
  return { first: parts[0], last: parts.slice(1).join(' ') }
}

export function employeesRange(value: string): EmployeeRange | undefined {
  return EMPLOYEE_RANGES.find((range) => range.value === value)
}

/** Client + server validation. Keys match the form field ids. */
export function validateBooking(form: BookingForm): Partial<Record<BookingField, string>> {
  const errors: Partial<Record<BookingField, string>> = {}
  const company = form.company.trim()
  const fullName = form.fullName.trim()

  if (!company) errors.company = 'اكتب اسم الشركة.'
  else if (company.length < 2) errors.company = 'اسم الشركة قصير جداً.'
  else if (company.length > 200) errors.company = 'اسم الشركة طويل جداً.'

  if (!fullName) errors.fullName = 'اكتب الاسم الكامل للمسؤول.'
  else if (fullName.split(/\s+/).filter(Boolean).length < 2) {
    errors.fullName = 'اكتب الاسم الأول واسم العائلة، مع مسافة بينهما.'
  } else if (fullName.length > 150) errors.fullName = 'الاسم طويل جداً.'

  const phone = normalizePhoneNumber(form.phone)
  if (!phone) errors.phone = 'أدخل رقم الهاتف.'
  else if (!/^\+?\d{8,15}$/.test(phone)) {
    errors.phone = 'أدخل رقماً صحيحاً مع رمز الدولة، مثل ‎+966501234567.'
  } else if (!phone.startsWith('+') && phone.startsWith('0')) {
    errors.phone = 'أضف رمز الدولة بدلاً من الصفر، مثل ‎+966501234567.'
  }

  const email = form.email.trim()
  if (!email) errors.email = 'أدخل البريد الإلكتروني للعمل.'
  else if (email.length > 254) errors.email = 'البريد الإلكتروني طويل جداً.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'أدخل بريداً صحيحاً، مثل name@company.com.'

  const range = employeesRange(form.employees)
  if (!form.employees) errors.employees = 'اختر عدد الموظفين.'
  else if (!range) errors.employees = 'اختر عدداً من القائمة.'

  const sales = toLatinDigits(form.salesEmployees).trim()
  if (!sales) errors.salesEmployees = 'أدخل عدد موظفي المبيعات.'
  else if (!/^\d+$/.test(sales)) errors.salesEmployees = 'أدخل عدداً صحيحاً (0 أو أكثر).'
  else {
    const value = Number(sales)
    if (value > 100000) errors.salesEmployees = 'العدد كبير جداً.'
    else if (range && value > range.max) {
      errors.salesEmployees = 'يجب ألا يتجاوز عدد موظفي المبيعات إجمالي عدد الموظفين.'
    }
  }

  if (!form.country.trim()) errors.country = 'اختر الدولة.'
  else if (!/^[A-Z]{2}$/.test(form.country.trim())) errors.country = 'اختر دولة من القائمة.'

  if (form.website.trim()) {
    if (form.website.trim().length > 300) errors.website = 'الرابط طويل جداً.'
    else if (!normalizeWebsite(form.website)) errors.website = 'أدخل رابطاً صحيحاً، مثل company.com.'
  }

  return errors
}

export function toBookingPayload(form: BookingForm, countryName?: string): BookingPayload {
  return {
    company: form.company.trim().replace(/\s+/g, ' '),
    fullName: form.fullName.trim().replace(/\s+/g, ' '),
    phone: normalizePhoneNumber(form.phone),
    email: form.email.trim(),
    employees: form.employees,
    salesEmployees: Number(toLatinDigits(form.salesEmployees).trim()),
    country: form.country.trim().toUpperCase(),
    countryName: (countryName?.trim() || form.country.trim()).slice(0, 120),
    website: normalizeWebsite(form.website) || undefined,
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** Server-side counterpart of `toBookingPayload`: rejects anything the form would not send. */
export function parseBookingPayload(raw: unknown): BookingPayload {
  if (!raw || typeof raw !== 'object') throw new Error('INVALID_BOOKING')
  const record = raw as Record<string, unknown>
  const form: BookingForm = {
    company: asString(record.company),
    fullName: asString(record.fullName),
    phone: asString(record.phone),
    email: asString(record.email),
    employees: asString(record.employees),
    salesEmployees:
      typeof record.salesEmployees === 'number'
        ? String(record.salesEmployees)
        : asString(record.salesEmployees),
    country: asString(record.country),
    website: asString(record.website),
  }

  const errors = validateBooking(form)
  if (Object.keys(errors).length > 0) throw new Error('INVALID_BOOKING')

  const payload = toBookingPayload(form, asString(record.countryName))
  if (payload.countryName.length < 2) throw new Error('INVALID_BOOKING')
  const source: BookingSource = record.source === 'direct_form' ? 'direct_form' : 'booking_form'
  return {
    ...payload,
    source,
    attribution: parseAttribution(record.attribution),
    hp: asString(record.hp).slice(0, 200),
  }
}

/**
 * The Bitrix24 `crm.lead.add` fields.
 *
 * Mapping (verified against `crm.lead.fields` on crm.emasteryacademy.com):
 * - COMPANY_TITLE / TITLE ← company name
 * - NAME + LAST_NAME       ← full name (see `splitFullName`)
 * - PHONE / EMAIL / WEB    ← multifields
 * - UF_CRM_1762884821      ← Employees enum (when the band exists)
 * - UF_CRM_1763654826992   ← No_of_employees free text (exact band)
 * - UF_CRM_1762887230142   ← Country enum (SA/BH/QA only)
 * - ADDRESS_COUNTRY[_CODE] ← every country
 * - COMMENTS               ← sales-team size (no dedicated lead field exists)
 */
export function buildLeadFields(
  payload: BookingPayload,
  options: { fallback?: boolean } = {},
): Record<string, unknown> {
  const { first, last } = splitFullName(payload.fullName)
  const range = employeesRange(payload.employees)

  const fields: Record<string, unknown> = {
    TITLE: payload.company,
    NAME: first,
    COMPANY_TITLE: payload.company,
    PHONE: [{ VALUE: payload.phone, VALUE_TYPE: 'WORK' }],
    EMAIL: [{ VALUE: payload.email, VALUE_TYPE: 'WORK' }],
    SOURCE_ID: 'WEB',
    // The backend adopts fallback leads by this "B2B Sales Academy" prefix + "(fallback)".
    SOURCE_DESCRIPTION: `${SOURCE_LABELS[payload.source ?? 'booking_form']}${options.fallback ? ' (fallback)' : ''}`,
    ADDRESS_COUNTRY: payload.countryName,
    ADDRESS_COUNTRY_CODE: payload.country,
    UF_CRM_1763654826992: range?.label ?? '',
    COMMENTS: `عدد موظفي المبيعات في الشركة: ${payload.salesEmployees}`,
  }

  if (last) fields.LAST_NAME = last
  if (range?.enumId) fields.UF_CRM_1762884821 = range.enumId
  const crmCountry = CRM_COUNTRY_ENUM[payload.country]
  if (crmCountry) fields.UF_CRM_1762887230142 = crmCountry
  if (payload.website) fields.WEB = [{ VALUE: payload.website, VALUE_TYPE: 'OTHER' }]
  const utm = payload.attribution
  if (utm?.utm_source) fields.UTM_SOURCE = utm.utm_source
  if (utm?.utm_medium) fields.UTM_MEDIUM = utm.utm_medium
  if (utm?.utm_campaign) fields.UTM_CAMPAIGN = utm.utm_campaign
  if (utm?.utm_content) fields.UTM_CONTENT = utm.utm_content
  if (utm?.utm_term) fields.UTM_TERM = utm.utm_term

  return fields
}
