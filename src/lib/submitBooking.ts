import { readAttribution } from './attribution'
import type { BookingPayload, BookingSource } from './booking'
import { trackLead } from './tracking'

function newIdempotencyKey(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
  }
}

/**
 * Ties this browser's ActiveCampaign site-tracking history to the contact the backend
 * creates for the booking (index.html loads `vgo` when VITE_AC_ACCOUNT_ID is set).
 * Tracking never affects the booking result.
 */
function identifyVisitor(email: string): void {
  try {
    if (typeof window.vgo !== 'function' || !email) return
    window.vgo('setEmail', email.trim())
    window.vgo('process')
  } catch {
    /* tracking is best effort */
  }
}

/**
 * Posts the booking to the same-origin `/api/leads` (Pages Function, or the Vite
 * middleware locally). The server hands it to the backend CRM journey and falls back
 * to a direct Bitrix24 lead. One idempotency key per form submission: a network retry
 * of the same submission never creates a second lead.
 */
export async function submitBooking(
  payload: BookingPayload,
  source: BookingSource,
  idempotencyKey: string = newIdempotencyKey(),
): Promise<{ ok: true }> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 20000)

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...payload, source, attribution: readAttribution() }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`BOOKING_FAILED_${response.status}`)

    const data = (await response.json()) as { ok?: boolean }
    if (!data?.ok) throw new Error('BOOKING_FAILED')
    identifyVisitor(payload.email)
    trackLead(source)
    return { ok: true }
  } finally {
    window.clearTimeout(timeout)
  }
}
