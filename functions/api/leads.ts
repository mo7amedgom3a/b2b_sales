import { createBitrixLead } from '../_lib/bitrix.ts'

type Env = { BITRIX24_WEBHOOK_URL?: string }
type Context = { request: Request; env: Env }

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })
}

/** Blocks cross-site posts; direct server calls (no Origin) are allowed. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin')
  if (!origin) return true
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

/**
 * POST /api/leads — the only public write path.
 *
 * The Bitrix24 webhook is read from the Pages environment and never reaches
 * the browser. The payload is validated against `src/lib/booking.ts`; the
 * hidden `hp` field silently discards bot submissions.
 */
export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403)

  const webhook = env.BITRIX24_WEBHOOK_URL
  if (!webhook) {
    console.error('BITRIX24_WEBHOOK_URL is not configured for this Pages project')
    return json({ error: 'not_configured' }, 503)
  }

  const length = Number(request.headers.get('Content-Length') ?? 0)
  if (Number.isFinite(length) && length > 20_000) {
    return json({ error: 'payload_too_large' }, 413)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }

  try {
    const lead = await createBitrixLead(webhook, body)
    return json({ ok: true, ...(lead.id ? { id: lead.id } : {}) })
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_BOOKING') {
      return json({ error: 'bad_request' }, 400)
    }
    console.error('Bitrix24 lead creation failed:', error)
    return json({ error: 'crm_unavailable' }, 502)
  }
}
