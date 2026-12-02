import { parseBookingPayload } from '../../src/lib/booking.ts'
import type { BookingPayload } from '../../src/lib/booking.ts'
import { createBitrixLead } from './bitrix.ts'

export type LeadEnv = {
  /** Backend origin, e.g. https://api.v3.emasteryacademy.com */
  BACKEND_URL?: string
  /** Shared secret sent as X-Intake-Key. */
  CRM_INTAKE_KEY?: string
  /** Fallback only: direct Bitrix24 inbound webhook. */
  BITRIX24_WEBHOOK_URL?: string
  /** Next fallback when the webhook refuses (e.g. FEATURE_NOT_AVAILABLE_ON_CURRENT_PLAN):
   *  the support team's Bitrix24 app proxy, https://…/b24app/rest/<token>/ (same REST dialect). */
  BITRIX24_FALLBACK_WEBHOOK_URL?: string
}

/** The endpoint refused before doing anything: the same lead can safely go to the next one.
 *  A timeout or 5xx is NOT failed over: the lead may already exist. */
function refused(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /BITRIX_HTTP_(401|403|404)|FEATURE_NOT_AVAILABLE|INVALID_CREDENTIALS|NO_AUTH_FOUND|expired_token|invalid_token|insufficient_scope|ACCESS_DENIED/.test(
    message,
  )
}

export type LeadResult =
  | { ok: true; via: 'backend' | 'bitrix_fallback' | 'skipped'; leadId?: string; bitrixId?: number }
  | { ok: false; error: 'bad_request' | 'not_configured' | 'crm_unavailable' }

/** A filled honeypot is a bot only when it is not a copy of the visitor's own answers
 *  (autofill fills hidden fields with the profile's name, phone, company or email). */
function looksLikeBot(payload: BookingPayload): boolean {
  const norm = (value: unknown) => String(value ?? '').toLowerCase().replace(/[\s+\-().]/g, '')
  const hp = norm(payload.hp)
  if (!hp) return false
  const own = [payload.company, payload.fullName, payload.phone, payload.email, payload.website]
    .map(norm)
    .filter((value) => value.length >= 3)
  return !own.some((value) => value === hp || value.includes(hp) || hp.includes(value))
}

const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9-]{8,100}$/

async function sendToBackend(env: LeadEnv, payload: BookingPayload, idempotencyKey: string | null) {
  // Accept either the API origin or the copied docs URL (…/docs); the intake
  // endpoint itself is always under /api/v1/crm/leads.
  const base = (env.BACKEND_URL ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/docs$/i, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Intake-Key': env.CRM_INTAKE_KEY ?? '',
    }
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
    const { hp: _hp, ...body } = payload
    const response = await fetch(`${base}/api/v1/crm/leads`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`BACKEND_HTTP_${response.status}`)
    const data = (await response.json().catch(() => null)) as { lead_id?: string } | null
    return data?.lead_id ?? undefined
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * The single write path behind `POST /api/leads` (Pages Function and Vite dev middleware).
 *
 * 1. Validate exactly like the form (`parseBookingPayload`); the honeypot drops bots silently.
 * 2. Hand the lead to the backend, which stores it and runs the durable CRM journey.
 * 3. If the backend is not configured, down or rejects it, create the Bitrix lead directly
 *    (tagged "(fallback)") so no lead is ever lost; the backend adopts it later. The webhook
 *    first, then BITRIX24_FALLBACK_WEBHOOK_URL (the Bitrix24 app proxy) when the webhook refuses.
 */
export async function submitLead(env: LeadEnv, raw: unknown, idempotencyKey: string | null): Promise<LeadResult> {
  let payload: BookingPayload
  try {
    payload = parseBookingPayload(raw)
  } catch {
    return { ok: false, error: 'bad_request' }
  }
  if (payload.hp) {
    if (looksLikeBot(payload)) {
      console.warn('Lead dropped by the honeypot:', JSON.stringify({ hp: payload.hp.slice(0, 80), email: payload.email }))
      return { ok: true, via: 'skipped' }
    }
    // Browser autofill copied the visitor's own data into the hidden field: a real lead.
    payload = { ...payload, hp: '' }
  }

  const key = idempotencyKey && IDEMPOTENCY_PATTERN.test(idempotencyKey) ? idempotencyKey : null
  const backendConfigured = Boolean(env.BACKEND_URL && env.CRM_INTAKE_KEY)

  if (backendConfigured) {
    try {
      const leadId = await sendToBackend(env, payload, key)
      return { ok: true, via: 'backend', leadId }
    } catch (error) {
      console.error('CRM backend intake failed, falling back to Bitrix24:', error)
    }
  }

  const webhooks = [env.BITRIX24_WEBHOOK_URL, env.BITRIX24_FALLBACK_WEBHOOK_URL].filter(
    (url, index, all): url is string => Boolean(url) && all.indexOf(url) === index,
  )
  if (webhooks.length === 0) {
    return { ok: false, error: backendConfigured ? 'crm_unavailable' : 'not_configured' }
  }
  for (const [index, webhook] of webhooks.entries()) {
    try {
      const lead = await createBitrixLead(webhook, payload, { fallback: backendConfigured })
      return { ok: true, via: 'bitrix_fallback', bitrixId: lead.id }
    } catch (error) {
      const last = index === webhooks.length - 1
      console.error(`Bitrix24 lead creation failed (endpoint ${index + 1}/${webhooks.length}):`, error)
      if (last || !refused(error)) return { ok: false, error: 'crm_unavailable' }
    }
  }
  return { ok: false, error: 'crm_unavailable' }
}
