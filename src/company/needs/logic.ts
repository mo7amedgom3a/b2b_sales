/**
 * The needs-analysis form rules, mirrored from the backend (b2b_backend
 * app/modules/sales/domain/needs_form.py) and pinned by the shared vectors in
 * needs.vectors.json (npm run test:needs). The backend stays the judge: this copy lets the
 * wizard check a step before moving on, without a round trip.
 */

export type Option = { value: string; label: string }
export type Row = { id: string; label: string; hint?: string; group?: string; star?: boolean }
export type ShowIf = { q: string; in: string[] }
export type QuestionType =
  | 'text'
  | 'email'
  | 'phone'
  | 'date'
  | 'textarea'
  | 'single'
  | 'multi'
  | 'count_table'
  | 'importance_matrix'
  | 'scale'
  | 'rank'
  | 'info'

export type Question = {
  id: string
  type: QuestionType
  code?: string
  label: string
  hint?: string
  required?: boolean
  optional?: boolean
  hidden?: boolean
  show_if?: ShowIf
  options?: Option[]
  other?: boolean
  columns?: number
  rows?: Row[]
  max_essential?: number
  pick?: number
  min_label?: string
  max_label?: string
  placeholder?: string
  body?: string
  table?: { head: string[]; rows: string[][] }
  note?: string
}

export type Step = {
  id: string
  section: string
  section_title?: string
  title: string
  subtitle?: string
  /** Hidden by the admin: the server drops these; the editor's live preview filters them. */
  hidden?: boolean
  questions: Question[]
}
export type FormDoc = { schema_version: number; title?: string; steps: Step[] }
export type Answers = Record<string, unknown>
export type Issue = { path: string; message: string }

export const OTHER = 'other'
export const IMPORTANCE = ['essential', 'desired', 'no'] as const
export const IMPORTANCE_LABELS: Record<string, string> = { essential: 'أساسي', desired: 'مرغوب', no: 'غير مطلوب' }

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const MAX_TEXT = 2000
const MAX_SHORT = 300
const MAX_COUNT = 1_000_000

export function questions(doc: FormDoc): Question[] {
  return doc.steps.flatMap((s) => s.questions ?? [])
}

export function questionMap(doc: FormDoc): Record<string, Question> {
  return Object.fromEntries(questions(doc).map((q) => [q.id, q]))
}

export function isVisible(q: Question, answers: Answers): boolean {
  if (q.hidden) return false
  if (!q.show_if) return true
  const value = answers[q.show_if.q]
  const wanted = new Set(q.show_if.in ?? [])
  if (Array.isArray(value)) return value.some((v) => wanted.has(String(v)))
  return typeof value === 'string' && wanted.has(value)
}

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function isAnswered(q: Question, answers: Answers): boolean {
  const value = answers[q.id]
  if (value === undefined || value === null) return false
  switch (q.type) {
    case 'text':
    case 'email':
    case 'phone':
    case 'date':
    case 'textarea':
    case 'single':
      return String(value).trim().length > 0
    case 'multi':
      return Array.isArray(value) && value.length > 0
    case 'count_table':
    case 'importance_matrix':
    case 'rank':
      return typeof value === 'object' && !Array.isArray(value) && Object.values(value as object).some((v) => v !== null && v !== '')
    case 'scale':
      return isInt(value)
    default:
      return false
  }
}

export type StepProgress = { id: string; answered: number; total: number }

export function stepProgress(doc: FormDoc, answers: Answers): StepProgress[] {
  return doc.steps.map((step) => {
    const visible = step.questions.filter((q) => q.type !== 'info' && isVisible(q, answers))
    return { id: step.id, answered: visible.filter((q) => isAnswered(q, answers)).length, total: visible.length }
  })
}

/** Python's round(): half to even. */
function roundHalfEven(x: number): number {
  const floor = Math.floor(x)
  const diff = x - floor
  if (Math.abs(diff - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1
  return Math.round(x)
}

export function progressPct(doc: FormDoc, answers: Answers): number {
  const rows = stepProgress(doc, answers)
  const total = rows.reduce((n, r) => n + r.total, 0)
  return total ? roundHalfEven((100 * rows.reduce((n, r) => n + r.answered, 0)) / total) : 0
}

const cleanText = (v: unknown, limit: number): string | null => {
  if (v === undefined || v === null) return null
  const text = String(v).trim()
  return text ? text.slice(0, limit) : null
}

const isEmpty = (v: unknown) =>
  v === undefined ||
  v === null ||
  v === '' ||
  (Array.isArray(v) && v.length === 0) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.keys(v as object).length === 0)

/** Keeps well-formed answers to questions in the form; reports the rest (same rules as the API). */
export function cleanAnswers(doc: FormDoc, answers: Answers): { cleaned: Answers; issues: Issue[] } {
  const issues: Issue[] = []
  const out: Answers = {}
  for (const q of questions(doc)) {
    if (q.type === 'info' || !(q.id in answers)) continue
    const value = answers[q.id]
    const path = `/answers/${q.id}`
    if (isEmpty(value)) continue
    const allowed = new Set([...(q.options ?? []).map((o) => o.value), ...(q.other ? [OTHER] : [])])
    const rowIds = new Set((q.rows ?? []).map((r) => r.id))
    switch (q.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'date': {
        const text = cleanText(value, MAX_SHORT)
        if (text === null) break
        if (q.type === 'email' && !EMAIL_RE.test(text)) issues.push({ path, message: 'البريد الإلكتروني غير صالح' })
        if (q.type === 'phone' && (text.match(/\d/g)?.length ?? 0) < 7) issues.push({ path, message: 'رقم الجوال غير صالح' })
        out[q.id] = text
        break
      }
      case 'textarea': {
        const text = cleanText(value, MAX_TEXT)
        if (text !== null) out[q.id] = text
        break
      }
      case 'single':
        if (typeof value !== 'string' || !allowed.has(value)) {
          issues.push({ path, message: 'اختيار غير موجود' })
          continue
        }
        out[q.id] = value
        break
      case 'multi': {
        const list = typeof value === 'string' ? [value] : value // answered while it was single choice
        if (!Array.isArray(list) || list.some((v) => typeof v !== 'string' || !allowed.has(v))) {
          issues.push({ path, message: 'اختيار غير موجود' })
          continue
        }
        out[q.id] = [...new Set(list as string[])]
        break
      }
      case 'count_table': {
        if (typeof value !== 'object' || Array.isArray(value)) {
          issues.push({ path, message: 'صيغة غير صالحة' })
          continue
        }
        const cleaned: Record<string, number> = {}
        for (const [rid, count] of Object.entries(value as Record<string, unknown>)) {
          if (!rowIds.has(rid) || count === null || count === '') continue
          const text = String(count).replaceAll(',', '').trim()
          if (!/^[+-]?\d+$/.test(text)) {
            issues.push({ path: `${path}/${rid}`, message: 'أدخل رقماً' })
            continue
          }
          const number = Number.parseInt(text, 10)
          if (number < 0 || number > MAX_COUNT) {
            issues.push({ path: `${path}/${rid}`, message: 'رقم خارج النطاق' })
            continue
          }
          cleaned[rid] = number
        }
        if (Object.keys(cleaned).length) out[q.id] = cleaned
        break
      }
      case 'importance_matrix': {
        const entries = typeof value === 'object' && !Array.isArray(value) ? Object.entries(value as Record<string, unknown>) : null
        if (!entries || entries.some(([k, v]) => !rowIds.has(k) || !IMPORTANCE.includes(v as never))) {
          issues.push({ path, message: 'صيغة غير صالحة' })
          continue
        }
        const cap = q.max_essential
        if (cap && entries.filter(([, v]) => v === 'essential').length > cap) {
          issues.push({ path, message: `اختر «أساسي» لـ${cap} مزايا كحد أقصى` })
        }
        out[q.id] = { ...(value as object) }
        break
      }
      case 'scale':
        if (!isInt(value) || value < 1 || value > 5) {
          issues.push({ path, message: 'اختر رقماً من 1 إلى 5' })
          continue
        }
        out[q.id] = value
        break
      case 'rank': {
        const pick = q.pick ?? 3
        const entries = typeof value === 'object' && !Array.isArray(value) ? Object.entries(value as Record<string, unknown>) : null
        if (!entries || entries.some(([k, v]) => !rowIds.has(k) || !isInt(v) || v < 1 || v > pick)) {
          issues.push({ path, message: 'صيغة غير صالحة' })
          continue
        }
        if (new Set(entries.map(([, v]) => v)).size !== entries.length) {
          issues.push({ path, message: 'كل رقم ترتيب يُستخدم مرة واحدة' })
        }
        out[q.id] = { ...(value as object) }
        break
      }
    }
    const otherKey = `${q.id}_other`
    if ((q.type === 'single' || q.type === 'multi') && q.other && otherKey in answers) {
      const text = cleanText(answers[otherKey], MAX_SHORT)
      if (text) out[otherKey] = text
    }
  }
  return { cleaned: out, issues }
}

export function missingRequired(qs: Question[], answers: Answers): Issue[] {
  return qs
    .filter((q) => q.required && q.type !== 'info' && isVisible(q, answers) && !isAnswered(q, answers))
    .map((q) => ({ path: `/answers/${q.id}`, message: 'هذا الحقل مطلوب' }))
}

export function validateAnswers(doc: FormDoc, answers: Answers, final: boolean): { cleaned: Answers; issues: Issue[] } {
  const { cleaned, issues } = cleanAnswers(doc, answers)
  if (final) issues.push(...missingRequired(questions(doc), cleaned))
  return { cleaned, issues }
}

/** Errors that block leaving one step: shape problems + required answers of that step only. */
export function stepIssues(doc: FormDoc, step: Step, answers: Answers): Record<string, string> {
  const ids = new Set(step.questions.map((q) => q.id))
  const { cleaned, issues } = cleanAnswers(doc, answers)
  const out: Record<string, string> = {}
  for (const issue of [...issues, ...missingRequired(step.questions, cleaned)]) {
    const qid = issue.path.split('/')[2]
    if (ids.has(qid) && !out[qid]) out[qid] = issue.message
  }
  return out
}

/** Steps the respondent will actually see (at least one visible question). */
export function visibleSteps(doc: FormDoc, answers: Answers): Step[] {
  return doc.steps.filter((s) => s.questions.some((q) => isVisible(q, answers)))
}

function labelOf(q: Question, value: string, answers: Answers): string {
  if (value === OTHER) {
    const other = answers[`${q.id}_other`]
    return other ? `أخرى: ${String(other)}` : 'أخرى'
  }
  return q.options?.find((o) => o.value === value)?.label ?? value
}

/** One answer as readable text for the review step (null: not answered). */
export function answerText(q: Question, answers: Answers): string | null {
  if (!isAnswered(q, answers)) return null
  const value = answers[q.id]
  const rows = Object.fromEntries((q.rows ?? []).map((r) => [r.id, r.label]))
  switch (q.type) {
    case 'single':
      return labelOf(q, String(value), answers)
    case 'multi':
      return (value as string[]).map((v) => labelOf(q, v, answers)).join('، ')
    case 'count_table':
      return Object.entries(value as Record<string, number>)
        .map(([k, v]) => `${rows[k] ?? k}: ${Number(v).toLocaleString('en-US')}`)
        .join('؛ ')
    case 'importance_matrix': {
      const parts = (['essential', 'desired'] as const)
        .map((level) => {
          const names = Object.entries(value as Record<string, string>)
            .filter(([, v]) => v === level)
            .map(([k]) => rows[k] ?? k)
          return names.length ? `${IMPORTANCE_LABELS[level]}: ${names.join('، ')}` : null
        })
        .filter(Boolean)
      return parts.join(' | ') || 'غير مطلوب للكل'
    }
    case 'rank':
      return Object.entries(value as Record<string, number>)
        .sort((a, b) => a[1] - b[1])
        .map(([k, n]) => `${n}) ${rows[k] ?? k}`)
        .join('، ')
    case 'scale':
      return `${String(value)} / 5`
    default:
      return String(value)
  }
}
