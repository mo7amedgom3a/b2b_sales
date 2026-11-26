import type { BookingPayload } from './booking'

/**
 * Posts the booking to the same-origin Pages Function `/api/leads`, which maps
 * it to a Bitrix24 lead. `BITRIX24_WEBHOOK_URL` stays server-side; in local
 * development the Vite middleware in `vite.config.ts` runs the same handler.
 */
export async function submitBooking(payload: BookingPayload): Promise<{ ok: true; id?: number }> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 20000)

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`BOOKING_FAILED_${response.status}`)

    const data = (await response.json()) as { ok?: boolean; id?: number }
    if (!data?.ok) throw new Error('BOOKING_FAILED')
    return { ok: true, id: data.id }
  } finally {
    window.clearTimeout(timeout)
  }
}
