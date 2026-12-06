import type { LeadEnv } from '../_lib/leads.ts'
import { submitVisitor } from '../_lib/visitors.ts'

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

const MAX_BODY = 4_000

/**
 * POST /api/visitors — the hero email of a visitor who has not booked yet.
 *
 * Forwards it to the backend CRM (BACKEND_URL + CRM_INTAKE_KEY) as a known visitor.
 * Best effort: always 202 once the body is valid, whether or not the backend took it.
 */
export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403)

  const length = Number(request.headers.get('Content-Length') ?? 0)
  if (Number.isFinite(length) && length > MAX_BODY) {
    return json({ error: 'payload_too_large' }, 413)
  }

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BODY) return json({ error: 'payload_too_large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'bad_request' }, 400)
  }

  const result = await submitVisitor(env, body)
  if (!result.ok) return json({ error: result.error }, 400)
  return json({ ok: true }, 202)
}
