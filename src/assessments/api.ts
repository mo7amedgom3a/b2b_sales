import { readAttribution } from '../lib/attribution'

export type AssessmentCard = { slug: string; title: string; summary: string; minutes: number; questions: number }

export type ContactField = {
  id: string
  label: string
  required: boolean
  options?: { id: string; label: string }[]
}

export type Assessment = {
  slug: string
  version_id: string
  title: string
  summary: string
  minutes: number
  intro: { title: string; subtitle: string; benefits: string[]; button: string; trust: string }
  contact: { title: string; button: string; privacy: string; fields: ContactField[] }
  axes: { id: string; label: string }[]
  questions: { id: string; label: string; axis_label: string | null; options: { id: string; label: string }[] }[]
}

export type AssessmentResult = {
  title: string
  score: number
  level: { id: string; name: string; title: string; body: string; steps: string[]; solution: string; solution_url: string }
  axes: { id: string; label: string; percent: number; band: 'strong' | 'medium' | 'weak'; band_label: string }[]
  priorities: string[]
  cta: {
    title: string
    body: string
    book_label: string
    book_url: string
    whatsapp_label: string
    whatsapp_number: string
    whatsapp_text: string
  }
}

export type AnswerSheet = { respondent: string; version_id: string; answers: Record<string, string> }
export type FieldIssue = { path: string; message: string }

/** `not_found` = never published, taken down, or a wrong link. */
export class AssessmentError extends Error {
  readonly code: 'not_found' | 'invalid' | 'too_many' | 'unavailable'
  readonly issues: FieldIssue[]

  constructor(code: AssessmentError['code'], issues: FieldIssue[] = []) {
    super(code)
    this.code = code
    this.issues = issues
  }
}

async function request<T>(url: string, init: RequestInit = {}, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  let response: Response
  try {
    response = await fetch(url, { ...init, headers: { Accept: 'application/json', ...init.headers }, signal: controller.signal })
    if (response.ok) return (await response.json()) as T
  } catch {
    throw new AssessmentError('unavailable')
  } finally {
    window.clearTimeout(timer)
  }
  if (response.status === 404) throw new AssessmentError('not_found')
  if (response.status === 429) throw new AssessmentError('too_many')
  if (response.status === 422) {
    const data = (await response.json().catch(() => null)) as { detail?: { errors?: FieldIssue[] } } | null
    throw new AssessmentError('invalid', Array.isArray(data?.detail?.errors) ? data.detail.errors : [])
  }
  throw new AssessmentError('unavailable')
}

const READ = '/api/v1/crm/assessments'

export const fetchAssessments = () => request<{ items: AssessmentCard[] }>(READ).then((data) => data.items)
export const fetchAssessment = (slug: string) => request<Assessment>(`${READ}/${encodeURIComponent(slug)}`)
export const fetchResult = (token: string) =>
  request<{ slug: string; result: AssessmentResult }>(`${READ}/results/${encodeURIComponent(token)}`)

function post<T>(slug: string, action: 'progress' | 'submit', body: object, keepalive = false): Promise<T> {
  return request<T>(
    `/api/assessments/${encodeURIComponent(slug)}/${action}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, attribution: readAttribution() }),
      keepalive,
    },
    20000,
  )
}

export const submitAssessment = (slug: string, sheet: AnswerSheet, contact: Record<string, string>) =>
  post<{ token: string; result: AssessmentResult }>(slug, 'submit', { ...sheet, contact })

/**
 * Saves the answers as they are given, so the dashboard shows where people stop. One request at a
 * time and only the latest sheet is queued: an older one can never overwrite a newer one.
 * Best effort: the final submit sends every answer again.
 */
export function createAutosave(slug: string): (sheet: AnswerSheet) => void {
  let queued: AnswerSheet | null = null
  let busy = false
  const run = async () => {
    busy = true
    while (queued) {
      const sheet = queued
      queued = null
      await post(slug, 'progress', sheet, true).catch(() => undefined)
    }
    busy = false
  }
  return (sheet) => {
    queued = sheet
    if (!busy) void run()
  }
}
