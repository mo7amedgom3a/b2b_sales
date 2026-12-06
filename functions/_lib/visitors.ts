import { EMAIL_PATTERN, parseAttribution, parseBehavior } from '../../src/lib/booking.ts'
import type { Attribution } from '../../src/lib/booking.ts'
import type { LeadEnv } from './leads.ts'

export type VisitorPayload = {
  email: string
  source: 'hero'
  attribution?: Attribution
  lastTouch?: Attribution
  behavior?: string[]
}

export type VisitorResult =
  | { ok: true; via: 'backend' | 'skipped' }
  | { ok: false; error: 'bad_request' }

/** Validates the hero «known visitor» body; throws on anything the page would not send. */
export function parseVisitorPayload(raw: unknown): VisitorPayload {
  if (!raw || typeof raw !== 'object') throw new Error('INVALID_VISITOR')
  const record = raw as Record<string, unknown>
  const email = typeof record.email === 'string' ? record.email.trim() : ''
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) throw new Error('INVALID_VISITOR')
  return {
    email,
    source: 'hero',
    attribution: parseAttribution(record.attribution),
    lastTouch: parseAttribution(record.lastTouch),
    behavior: parseBehavior(record.behavior),
  }
}

/**
 * The write path behind `POST /api/visitors` (Pages Function and Vite dev middleware):
 * a visitor left a work email in the hero but has not booked yet. Forwarded to the
 * backend (`/api/v1/crm/visitors`) as best effort: there is no Bitrix fallback, and a
 * missing or failing backend still counts as accepted so the page never reacts to it.
 */
export async function submitVisitor(env: LeadEnv, raw: unknown): Promise<VisitorResult> {
  let payload: VisitorPayload
  try {
    payload = parseVisitorPayload(raw)
  } catch {
    return { ok: false, error: 'bad_request' }
  }
  if (!(env.BACKEND_URL && env.CRM_INTAKE_KEY)) return { ok: true, via: 'skipped' }

  const base = env.BACKEND_URL.trim()
    .replace(/\/+$/, '')
    .replace(/\/docs$/i, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(`${base}/api/v1/crm/visitors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Intake-Key': env.CRM_INTAKE_KEY,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`BACKEND_HTTP_${response.status}`)
    return { ok: true, via: 'backend' }
  } catch (error) {
    console.error('CRM backend visitor intake failed (ignored):', error)
    return { ok: true, via: 'skipped' }
  } finally {
    clearTimeout(timeout)
  }
}
