import { readResultToken } from '../assessments/storage'
import { readAttribution, readLastTouch } from './attribution'
import type { BookingPayload, BookingSource } from './booking'
import { identifyVisitor, readBehavior, track, trackLead } from './tracking'

function newIdempotencyKey(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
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
      body: JSON.stringify({
        ...payload,
        source,
        attribution: readAttribution(),
        lastTouch: readLastTouch(),
        behavior: readBehavior(),
        assessmentToken: readResultToken(),
      }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`BOOKING_FAILED_${response.status}`)

    const data = (await response.json()) as { ok?: boolean }
    if (!data?.ok) throw new Error('BOOKING_FAILED')
    identifyVisitor(payload.email)
    trackLead(source)
    track('lead_submit', { source })
    return { ok: true }
  } finally {
    window.clearTimeout(timeout)
  }
}
