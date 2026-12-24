import { normalizePhone, toLatinDigits } from './digits.ts'

/**
 * Booking fields. `country` is no longer a visible field: it is the country of the
 * phone's dial code (picked next to the number), which still fills ADDRESS_COUNTRY.
 * The team size is no longer typed: the package list carries it (10–49, 50–99, 100+),
 * and `prepareBooking` derives `employees` (band) and `salesEmployees` (the package's
 * lower bound) from it, so the payload the server and CRM read keeps its shape.
 * `website` stays in the payload for older pages; the forms no longer ask it.
 */
export type BookingField =
  | 'company'
  | 'fullName'
  | 'phone'
  | 'email'
  | 'employees'
  | 'salesEmployees'
  | 'country'
  | 'sector'
  | 'sectorOther'
  | 'plan'
  | 'website'
  | 'jobTitle'
  | 'challenge'
  | 'decisionPartner'
  | 'startTimeline'
  | 'inviteEmail'

export type BookingForm = Record<BookingField, string>

/** The value of the «أخرى» sector option; the visitor then types the sector. */
export const OTHER_SECTOR = 'other'

/** Sector options for the booking forms (label is what reaches the CRM). */
export const SECTORS = [
  { value: 'real-estate', label: 'العقار' },
  { value: 'insurance', label: 'التأمين' },
  { value: 'finance', label: 'البنوك والتمويل' },
  { value: 'retail', label: 'التجزئة والتجارة' },
  { value: 'health', label: 'الصحة والأدوية' },
  { value: 'automotive', label: 'السيارات' },
  { value: 'telecom-tech', label: 'الاتصالات والتقنية' },
  { value: 'hospitality', label: 'الضيافة والمطاعم' },
  { value: 'industry', label: 'الصناعة والمقاولات' },
  { value: 'education', label: 'التعليم والتدريب' },
  { value: OTHER_SECTOR, label: 'قطاع آخر' },
] as const

/**
 * «عدد موظفي المبيعات وخدمة العملاء» bands for the booking forms (label is what reaches
 * the CRM). Since 2026-12-08 the form asks the team size only, no package names, and
 * offers «أقل من 10». Values keep the old package ids so the data-plan CTAs on /pricing
 * still pre-select a band; the backend segments by `salesEmployees` when the label is new.
 */
export const PLANS = [
  { value: 'under10', label: 'أقل من 10 موظفين', min: 1, max: 9 },
  { value: 'start', label: '10 – 49 موظفاً', min: 10, max: 49 },
  { value: 'growth', label: '50 – 99 موظفاً', min: 50, max: 99 },
  { value: 'lead', label: '100 موظف فأكثر', min: 100, max: 100000 },
] as const

type Option = { readonly value: string; readonly label: string }

/** «المسمى الوظيفي» of the person booking (label is what reaches the CRM). */
export const JOB_TITLES = [
  { value: 'general-manager', label: 'مدير عام' },
  { value: 'sales-manager', label: 'مدير مبيعات' },
  { value: 'hr', label: 'موارد بشرية' },
  { value: 'decision-maker', label: 'أنا صاحب القرار' },
] as const satisfies readonly Option[]

/** «من سيشاركك قرار التدريب في الجلسة؟» (optional). */
export const DECISION_PARTNERS = [
  { value: 'general-manager', label: 'المدير العام' },
  { value: 'sales-manager', label: 'مدير المبيعات' },
  { value: 'hr-manager', label: 'مدير الموارد البشرية' },
  { value: 'decision-maker', label: 'أنا صاحب القرار' },
] as const satisfies readonly Option[]

/** «متى تخطط لبدء التدريب؟» */
export const START_TIMELINES = [
  { value: 'month', label: 'خلال شهر' },
  { value: '3-months', label: 'خلال 3 أشهر' },
  { value: 'exploring', label: 'أستكشف فقط' },
] as const satisfies readonly Option[]

const optionLabel = (options: readonly Option[], value: string) =>
  options.find((item) => item.value === value)?.label ?? ''
/** The payload carries labels; map one back to its option value (unknown text stays as is, and fails validation). */
const optionValue = (options: readonly Option[], label: string) =>
  options.find((item) => item.label === label.trim())?.value ?? label.trim()

export function planById(value: string) {
  return PLANS.find((item) => item.value === value)
}

/** National number length (digits after the dial code, no leading 0) for the common countries. */
const NATIONAL_LENGTH: Record<string, number> = {
  SA: 9, AE: 9, KW: 8, QA: 8, BH: 8, OM: 8, EG: 10, JO: 9, IQ: 10, LB: 8, SY: 9, PS: 9,
  YE: 9, SD: 9, LY: 9, TN: 8, DZ: 9, MA: 9, MR: 8, TR: 10, PK: 10, IN: 10, US: 10, CA: 10, GB: 10,
}

/**
 * True once the typed number has all its digits for the picked country (e.g. Saudi
 * «05xxxxxxxx» or «5xxxxxxxx»), so the form can move on to the company step.
 * Countries not in the table need at least 8 digits.
 */
export function isPhoneComplete(country: string, dial: string, local: string): boolean {
  const full = composePhone(dial, local).replace(/^\+/, '')
  if (!full) return false
  const national = dial && full.startsWith(dial) ? full.slice(dial.length) : full
  return national.length >= (NATIONAL_LENGTH[country] ?? 8)
}

/** The personal step is done: two-part name, a valid email and a complete phone number. */
export function isPersonalComplete(form: Pick<BookingForm, 'fullName' | 'email' | 'phone' | 'country'>, dial: string): boolean {
  return (
    form.fullName.trim().split(/\s+/).filter(Boolean).length >= 2 &&
    EMAIL_PATTERN.test(form.email.trim()) &&
    isPhoneComplete(form.country, dial, form.phone)
  )
}

export function planLabel(value: string): string {
  return planById(value)?.label ?? ''
}

/** The sector as the CRM should read it: the option label, or the typed sector for «أخرى». */
export function sectorLabel(form: Pick<BookingForm, 'sector' | 'sectorOther'>): string {
  if (form.sector === OTHER_SECTOR) return form.sectorOther.trim().replace(/\s+/g, ' ')
  return SECTORS.find((item) => item.value === form.sector)?.label ?? ''
}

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
  /** Business sector (option label, or the visitor's own text for «أخرى»). */
  sector?: string
  /** Package the visitor wants (option label). */
  plan?: string
  website?: string
  /** «المسمى الوظيفي» (option label). */
  jobTitle?: string
  /** «ما أبرز تحدٍ تريد حله في فريقك؟» */
  challenge?: string
  /** Who joins the training decision in the session (option label). */
  decisionPartner?: string
  /** When the visitor plans to start (option label). */
  startTimeline?: string
  /** A decision maker the visitor invites to the session. */
  inviteEmail?: string
  /** Which landing form sent it (CRM source label). */
  source?: BookingSource
  /** First-touch UTM / click ids / referrer, kept 90 days (see `attribution.ts`). */
  attribution?: Attribution
  /** Last-touch campaign visit of the session (see `attribution.ts`). */
  lastTouch?: Attribution
  /** Behaviour flags collected on the page (see `markBehavior` in `tracking.ts`). */
  behavior?: string[]
  /** The visitor's assessment result: its score reaches the consultant with the booking. */
  assessmentToken?: string
  /** Honeypot: must stay empty. */
  hp?: string
}

export type BookingSource = 'booking_form' | 'direct_form'

/** Campaign attribution (first or last touch), captured in the browser by `attribution.ts`. */
export type Attribution = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  utm_id?: string
  gclid?: string
  gbraid?: string
  wbraid?: string
  fbclid?: string
  msclkid?: string
  ttclid?: string
  li_fat_id?: string
  /** Snapchat click id (`ScCid`). */
  sccid?: string
  referrer?: string
  landing_path?: string
  /** ISO timestamp of the visit. */
  captured_at?: string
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
  utm_id: 200,
  gclid: 300,
  gbraid: 300,
  wbraid: 300,
  fbclid: 300,
  msclkid: 300,
  ttclid: 300,
  li_fat_id: 300,
  sccid: 300,
  referrer: 1000,
  landing_path: 500,
  captured_at: 40,
}

export function parseAttribution(raw: unknown): Attribution | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const record = raw as Record<string, unknown>
  const out: Attribution = {}
  for (const [key, max] of Object.entries(ATTRIBUTION_LIMITS) as [keyof Attribution, number][]) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) out[key] = value.trim().slice(0, max)
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/** A behaviour flag code, e.g. `pricing_click_growth`. */
export const BEHAVIOR_PATTERN = /^[a-z0-9_]{2,40}$/
export const BEHAVIOR_MAX = 30

/** The private key of an assessment result link. */
export const ASSESSMENT_TOKEN = /^[0-9a-f]{32}$/

/** Valid, deduplicated behaviour codes (at most `BEHAVIOR_MAX`), or undefined when none. */
export function parseBehavior(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const out: string[] = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const code = item.trim()
    if (!BEHAVIOR_PATTERN.test(code) || out.includes(code)) continue
    out.push(code)
    if (out.length >= BEHAVIOR_MAX) break
  }
  return out.length > 0 ? out : undefined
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

/** True when the typed number already carries its own country code (`+…` or `00…`). */
export function isInternationalPhone(input: string): boolean {
  const normalized = normalizePhone(input)
  return normalized.startsWith('+') || normalized.startsWith('00')
}

/**
 * The full international number from the picked dial code and the typed number.
 * A number typed with its own `+`/`00` prefix wins; a national number loses its
 * leading zeros (`0501234567` → `+966501234567`). Empty stays empty.
 */
export function composePhone(dial: string, local: string): string {
  const normalized = normalizePhoneNumber(local)
  if (!normalized || normalized.startsWith('+')) return normalized
  const national = normalized.replace(/^0+/, '')
  if (!national) return ''
  return dial ? `+${dial}${national}` : national
}

/**
 * The country whose dial code starts a full international number (longest code wins).
 * `preferred` keeps the visitor's current pick when it shares the code (e.g. +1, +44).
 */
export function detectDialCountry<T extends { code: string; dial: string }>(
  phone: string,
  countries: readonly T[],
  preferred?: string,
): T | undefined {
  const digits = normalizePhoneNumber(phone).replace(/^\+/, '')
  if (!digits) return undefined
  let best: T | undefined
  for (const country of countries) {
    if (!country.dial || !digits.startsWith(country.dial)) continue
    const longer = !best || country.dial.length > best.dial.length
    const sameButPreferred = best && country.dial.length === best.dial.length && country.code === preferred
    if (longer || sameButPreferred) best = country
  }
  return best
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

/** The employee band a head count falls into. */
export function employeesBandFor(count: number): EmployeeRange | undefined {
  return EMPLOYEE_RANGES.find((range) => count >= range.min && count <= range.max)
}

/**
 * The form as the visitor filled it → the payload-shaped form (full phone number,
 * employee band and count derived from the package) and every error, keyed by the
 * visible field. `goals: false` for forms without the «ما تريد أن تحققه» step (/direct).
 */
export function prepareBooking(
  form: BookingForm,
  dial: string,
  { goals = true }: { goals?: boolean } = {},
): {
  complete: BookingForm
  errors: Partial<Record<BookingField, string>>
} {
  const plan = planById(form.plan)
  const complete: BookingForm = {
    ...form,
    phone: composePhone(dial, form.phone),
    // The company band (Bitrix «عدد الموظفين») from the sales-team floor: a company with
    // 10+ sales staff has more than 10 employees, so 10 → «11 – 30», 50 → «51 – 100»,
    // 100 → «101 – 500» (min itself would land one band low on every boundary).
    employees: plan ? (employeesBandFor(plan.min + 1)?.value ?? '') : '',
    salesEmployees: plan ? String(plan.min) : '',
  }
  const errors = validateBooking(complete, { goalsRequired: goals })
  // Derived from the package: an error there is the package's.
  delete errors.employees
  delete errors.salesEmployees
  return { complete, errors }
}

/**
 * Client + server validation. Keys match the form field ids. `form.phone` is the full
 * international number (see `composePhone`). The server passes `sectorRequired: false`
 * for payloads from pages built before the sector field existed.
 */
export function validateBooking(
  form: BookingForm,
  {
    sectorRequired = true,
    planRequired = true,
    jobTitleRequired = true,
    goalsRequired = true,
  }: { sectorRequired?: boolean; planRequired?: boolean; jobTitleRequired?: boolean; goalsRequired?: boolean } = {},
): Partial<Record<BookingField, string>> {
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
  if (!phone) errors.phone = 'أدخل رقم الجوال.'
  else if (!/^\+?\d{8,15}$/.test(phone)) {
    errors.phone = 'أدخل رقم جوال صحيحاً، مثل 501234567.'
  } else if (!phone.startsWith('+') && phone.startsWith('0')) {
    errors.phone = 'اختر رمز الدولة ثم أدخل الرقم، مثل 501234567.'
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

  // The country comes from the phone's dial-code picker, so its error belongs to the phone.
  if (!/^[A-Z]{2}$/.test(form.country.trim()) && !errors.phone) errors.phone = 'اختر رمز الدولة من القائمة.'

  const plan = form.plan.trim()
  if (plan || planRequired) {
    if (!plan) errors.plan = 'اختر عدد موظفي المبيعات وخدمة العملاء.'
    else if (!planById(plan)) errors.plan = 'اختر عدداً من القائمة.'
    else if (/^\d+$/.test(sales)) {
      // The team size must sit inside the package's range (the server checks it too).
      const picked = planById(plan)
      const value = Number(sales)
      if (picked && (value < picked.min || value > picked.max)) errors.salesEmployees = 'العدد خارج النطاق المختار.'
    }
  }

  const sector = form.sector.trim()
  if (sector || sectorRequired) {
    if (!sector) errors.sector = 'اختر قطاع الشركة.'
    else if (!SECTORS.some((item) => item.value === sector)) errors.sector = 'اختر قطاعاً من القائمة.'
    else if (sector === OTHER_SECTOR) {
      const other = form.sectorOther.trim()
      if (!other) errors.sectorOther = 'اكتب قطاع شركتك.'
      else if (other.length < 2) errors.sectorOther = 'اسم القطاع قصير جداً.'
      else if (other.length > 100) errors.sectorOther = 'اسم القطاع طويل جداً.'
    }
  }

  if (form.website.trim()) {
    if (form.website.trim().length > 300) errors.website = 'الرابط طويل جداً.'
    else if (!normalizeWebsite(form.website)) errors.website = 'أدخل رابطاً صحيحاً، مثل company.com.'
  }

  const jobTitle = form.jobTitle.trim()
  if (jobTitle || jobTitleRequired) {
    if (!jobTitle) errors.jobTitle = 'اختر مسماك الوظيفي.'
    else if (!optionLabel(JOB_TITLES, jobTitle)) errors.jobTitle = 'اختر مسمى من القائمة.'
  }

  const challenge = form.challenge.trim()
  if (challenge || goalsRequired) {
    if (!challenge) errors.challenge = 'اكتب أبرز تحدٍ تريد حله في فريقك.'
    else if (challenge.length < 3) errors.challenge = 'اكتب التحدي بكلمات أكثر قليلاً.'
    else if (challenge.length > 300) errors.challenge = 'اختصر التحدي في 300 حرف.'
  }

  const partner = form.decisionPartner.trim()
  if (partner && !optionLabel(DECISION_PARTNERS, partner)) errors.decisionPartner = 'اختر من القائمة.'

  const timeline = form.startTimeline.trim()
  if (timeline || goalsRequired) {
    if (!timeline) errors.startTimeline = 'اختر متى تخطط لبدء التدريب.'
    else if (!optionLabel(START_TIMELINES, timeline)) errors.startTimeline = 'اختر من القائمة.'
  }

  const invite = form.inviteEmail.trim()
  if (invite) {
    if (invite.length > 254) errors.inviteEmail = 'البريد الإلكتروني طويل جداً.'
    else if (!EMAIL_PATTERN.test(invite)) errors.inviteEmail = 'أدخل بريداً صحيحاً، مثل name@company.com.'
    else if (invite.toLowerCase() === email.toLowerCase()) errors.inviteEmail = 'أدخل بريد شخص آخر غير بريدك.'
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
    sector: sectorLabel(form) || undefined,
    plan: planLabel(form.plan) || undefined,
    website: normalizeWebsite(form.website) || undefined,
    jobTitle: optionLabel(JOB_TITLES, form.jobTitle) || undefined,
    challenge: form.challenge.trim().replace(/\s+/g, ' ') || undefined,
    decisionPartner: optionLabel(DECISION_PARTNERS, form.decisionPartner) || undefined,
    startTimeline: optionLabel(START_TIMELINES, form.startTimeline) || undefined,
    inviteEmail: form.inviteEmail.trim() || undefined,
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** The payload carries the sector label; map it back to the form's option (or «أخرى» + text). */
function sectorFormFields(label: string): Pick<BookingForm, 'sector' | 'sectorOther'> {
  const value = label.trim()
  if (!value) return { sector: '', sectorOther: '' }
  const option = SECTORS.find((item) => item.value !== OTHER_SECTOR && item.label === value)
  return option ? { sector: option.value, sectorOther: '' } : { sector: OTHER_SECTOR, sectorOther: value }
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
    ...sectorFormFields(asString(record.sector)),
    plan: PLANS.find((item) => item.label === asString(record.plan).trim())?.value ?? asString(record.plan),
    website: asString(record.website),
    jobTitle: asString(record.jobTitle) ? optionValue(JOB_TITLES, asString(record.jobTitle)) : '',
    challenge: asString(record.challenge),
    decisionPartner: asString(record.decisionPartner) ? optionValue(DECISION_PARTNERS, asString(record.decisionPartner)) : '',
    startTimeline: asString(record.startTimeline) ? optionValue(START_TIMELINES, asString(record.startTimeline)) : '',
    inviteEmail: asString(record.inviteEmail),
  }

  // Pages built before a field existed don't send it (and /direct has no goals step); accept those leads.
  const errors = validateBooking(form, {
    sectorRequired: 'sector' in record,
    planRequired: 'plan' in record,
    jobTitleRequired: false,
    goalsRequired: false,
  })
  if (Object.keys(errors).length > 0) throw new Error('INVALID_BOOKING')

  const payload = toBookingPayload(form, asString(record.countryName))
  if (payload.countryName.length < 2) throw new Error('INVALID_BOOKING')
  const source: BookingSource = record.source === 'direct_form' ? 'direct_form' : 'booking_form'
  return {
    ...payload,
    source,
    attribution: parseAttribution(record.attribution),
    lastTouch: parseAttribution(record.lastTouch),
    behavior: parseBehavior(record.behavior),
    assessmentToken: ASSESSMENT_TOKEN.test(asString(record.assessmentToken)) ? asString(record.assessmentToken) : undefined,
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
 * - COMMENTS               ← package + sector + job title + goals step (no dedicated lead fields exist)
 *                            + a short "Source:" line from the first touch
 */
/** "Source: google / cpc / spring" from the first touch, or '' when it carries no UTM tags. */
function sourceLine(utm: Attribution | undefined): string {
  const parts = [utm?.utm_source, utm?.utm_medium, utm?.utm_campaign].map((part) => part ?? '-')
  return parts.some((part) => part !== '-') ? `Source: ${parts.join(' / ')}` : ''
}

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
    COMMENTS: [
      payload.plan ? `عدد موظفي المبيعات / خدمة العملاء المطلوب تدريبهم: ${payload.plan}` : `عدد موظفي المبيعات / خدمة العملاء المطلوب تدريبهم: ${payload.salesEmployees}`,
      payload.sector ? `القطاع: ${payload.sector}` : '',
      payload.jobTitle ? `المسمى الوظيفي: ${payload.jobTitle}` : '',
      payload.challenge ? `أبرز تحدٍ يريد حله: ${payload.challenge}` : '',
      payload.decisionPartner ? `يشاركه قرار التدريب: ${payload.decisionPartner}` : '',
      payload.startTimeline ? `موعد بدء التدريب: ${payload.startTimeline}` : '',
      payload.inviteEmail ? `دعوة متخذ قرار: ${payload.inviteEmail}` : '',
      sourceLine(payload.attribution),
    ]
      .filter(Boolean)
      .join('\n'),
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
