import { buildLeadFields } from '../../src/lib/booking.ts'
import type { BookingPayload } from '../../src/lib/booking.ts'

type BitrixResponse = {
  result?: number | string
  error?: string
  error_description?: string
}

/** Responsible person in Bitrix: Hossam Anwar. Same as the backend's CRM_ASSIGNEE_USER_IDS. */
const LEAD_OWNER_ID = 16

export type CreatedLead = {
  /** Bitrix lead id. */
  id: number
}

/**
 * Creates a Bitrix24 lead directly through an incoming webhook.
 *
 * This is the fallback path: normally the backend owns intake (see `leads.ts`).
 * A fallback lead is tagged "(fallback)" so the backend adopts it into the CRM
 * journey when its outbound webhook reports the new lead.
 */
export async function createBitrixLead(
  webhook: string,
  payload: BookingPayload,
  options: { fallback?: boolean } = {},
): Promise<CreatedLead> {
  const fields = { ...buildLeadFields(payload, options), ASSIGNED_BY_ID: LEAD_OWNER_ID }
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
