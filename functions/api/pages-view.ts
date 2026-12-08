import type { LeadEnv } from '../_lib/leads.ts'
import { forwardPageView } from '../_lib/pagesView.ts'

type Context = { request: Request; env: LeadEnv }

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })

const MAX_BODY = 200

/** POST /api/pages-view {hash} — a customer opened their offer / onboarding page. Always 202 when valid. */
export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  const origin = request.headers.get('Origin')
  if (origin && new URL(origin).origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403)
  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BODY) return json({ error: 'payload_too_large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const result = await forwardPageView(env, body)
  return result.ok ? json({ ok: true }, 202) : json({ error: 'bad_request' }, 400)
}
