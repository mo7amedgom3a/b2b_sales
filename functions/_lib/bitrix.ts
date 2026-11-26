import { buildLeadFields, parseBookingPayload } from '../../src/lib/booking.ts'

type BitrixResponse = {
  result?: number | string
  error?: string
  error_description?: string
}

export type CreatedLead = {
  /** Bitrix lead id, or 0 when the honeypot skipped the CRM call. */
  id: number
  skipped?: boolean
}

/**
 * Creates a Bitrix24 lead through an incoming webhook.
 *
 * The webhook is an environment secret; this module only runs on the server
 * (Pages Function / Vite dev middleware).
 */
export async function createBitrixLead(webhook: string, raw: unknown): Promise<CreatedLead> {
  const payload = parseBookingPayload(raw)
  if (payload.hp) return { id: 0, skipped: true }

  const fields = buildLeadFields(payload)
  const url = `${webhook.replace(/\/+$/, '')}/crm.lead.add.json`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ fields }),
      signal: controller.signal,
    })

    const data = (await response.json().catch(() => null)) as BitrixResponse | null
    if (!response.ok) throw new Error(`BITRIX_HTTP_${response.status}`)
    if (!data) throw new Error('BITRIX_EMPTY_RESPONSE')
    if (data.error) throw new Error(`BITRIX_${data.error}`)
    if (data.result == null) throw new Error('BITRIX_NO_RESULT')

    const id = Number(data.result)
    if (!Number.isFinite(id) || id <= 0) throw new Error('BITRIX_NO_RESULT')
    return { id }
  } finally {
    clearTimeout(timeout)
  }
}
