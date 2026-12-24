import { parseAttribution } from '../../src/lib/booking.ts'
import type { LeadEnv } from './leads.ts'

/** A quiz answer sheet is small; anything bigger is not from our page. */
export const MAX_ASSESSMENT_BODY = 40_000

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const RESPONDENT = /^[0-9a-f]{32}$/

export type AssessmentReply = { status: number; body: unknown }

/** String values only, bounded: the backend validates them against the published questions. */
function strings(raw: unknown, maxKeys: number, maxValue: number): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(raw).slice(0, maxKeys)) {
    if (typeof value === 'string' && key.length <= 60) out[key] = value.trim().slice(0, maxValue)
  }
  return out
}

/**
 * The write path behind `POST /api/assessments/{slug}/progress|submit` (Pages Function and
 * Vite dev middleware). Adds the intake key and the visitor's IP, which the backend uses for
 * its per-visitor limit, and passes its answer (result or field errors) back unchanged.
 * There is no Bitrix fallback: only the backend can score, so a failure is shown to the
 * visitor, whose answers stay in the browser for another try.
 */
export async function forwardAssessment(
  env: LeadEnv,
  slug: string,
  action: string,
  raw: unknown,
  ip: string | null,
): Promise<AssessmentReply> {
  if (!SLUG.test(slug) || slug.length > 100 || (action !== 'progress' && action !== 'submit')) {
    return { status: 404, body: { error: 'not_found' } }
  }
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  if (typeof record.respondent !== 'string' || !RESPONDENT.test(record.respondent)) {
    return { status: 400, body: { error: 'bad_request' } }
  }
  if (!(env.BACKEND_URL && env.CRM_INTAKE_KEY)) return { status: 503, body: { error: 'not_configured' } }

  const base = env.BACKEND_URL.trim()
    .replace(/\/+$/, '')
    .replace(/\/docs$/i, '')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Intake-Key': env.CRM_INTAKE_KEY,
  }
  if (ip) headers['X-Visitor-IP'] = ip.slice(0, 64)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(`${base}/api/v1/crm/assessments/${slug}/${action}`, {
      method: action === 'progress' ? 'PUT' : 'POST',
      headers,
      body: JSON.stringify({
        respondent: record.respondent,
        version_id: typeof record.version_id === 'string' ? record.version_id.slice(0, 64) : undefined,
        answers: strings(record.answers, 100, 60),
        attribution: parseAttribution(record.attribution),
        ...(action === 'submit' ? { contact: strings(record.contact, 20, 400) } : {}),
      }),
      signal: controller.signal,
    })
    const body = (await response.json().catch(() => null)) as unknown
    if (response.ok && body) return { status: 200, body }
    // The visitor can act on these three; a refused key or a crash is our problem (502).
    if ([404, 422, 429].includes(response.status)) return { status: response.status, body: body ?? {} }
    console.error(`Assessment ${action} failed: BACKEND_HTTP_${response.status}`)
    return { status: 502, body: { error: 'unavailable' } }
  } catch (error) {
    console.error(`Assessment ${action} failed:`, error)
    return { status: 502, body: { error: 'unavailable' } }
  } finally {
    clearTimeout(timeout)
  }
}
