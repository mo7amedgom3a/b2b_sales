import type { LeadEnv } from '../_lib/leads.ts'
import { forwardNeeds, MAX_NEEDS_BODY } from '../_lib/needs.ts'

type Context = { request: Request; env: LeadEnv }

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })

/** POST /api/needs {hash, action, answers, …} — autosave / submit of a company's needs-analysis form. */
export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  const origin = request.headers.get('Origin')
  if (origin && new URL(origin).origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403)
  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_NEEDS_BODY) return json({ error: 'payload_too_large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const result = await forwardNeeds(env, body, request.headers.get('CF-Connecting-IP'))
  return json(result.body, result.status)
}
