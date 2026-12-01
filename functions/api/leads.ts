import { submitLead } from '../_lib/leads.ts'
import type { LeadEnv } from '../_lib/leads.ts'

type Context = { request: Request; env: LeadEnv }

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
 * Forwards the booking to the backend CRM intake (BACKEND_URL + CRM_INTAKE_KEY),
 * falling back to a direct Bitrix24 lead (BITRIX24_WEBHOOK_URL) when the backend
 * is unavailable. Secrets live in the Pages environment and never reach the browser.
 */
export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403)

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

  const result = await submitLead(env, body, request.headers.get('Idempotency-Key'))
  if (result.ok) return json({ ok: true })
  const status = result.error === 'bad_request' ? 400 : result.error === 'not_configured' ? 503 : 502
  return json({ error: result.error }, status)
}
