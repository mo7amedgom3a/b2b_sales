import { MAX_ASSESSMENT_BODY, forwardAssessment } from '../../../_lib/assessments.ts'
import type { LeadEnv } from '../../../_lib/leads.ts'

type Context = { request: Request; env: LeadEnv; params: { slug: string; action: string } }

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin')
  if (!origin) return true
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

/** POST /api/assessments/{slug}/progress (autosave) and /submit (contact details → result). */
export const onRequestPost = async ({ request, env, params }: Context): Promise<Response> => {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403)
  const text = await request.text()
  if (text.length > MAX_ASSESSMENT_BODY) return json({ error: 'payload_too_large' }, 413)
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const reply = await forwardAssessment(env, params.slug, params.action, body, request.headers.get('CF-Connecting-IP'))
  return json(reply.body, reply.status)
}
