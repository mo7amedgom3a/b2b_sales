import type { LeadEnv } from './leads.ts'

const HASH_RE = /^[A-Za-z0-9]{12}$/
export const MAX_NEEDS_BODY = 64 * 1024

export type NeedsForward = { status: number; body: unknown }

/**
 * The write path behind `POST /api/needs` (Pages Function and Vite dev middleware): a company's
 * needs-analysis answers. `{hash, action: "draft" | "submit", answers, current_step, base_revision}`
 * (or, for drafts, `{merge: true, patch, cleared, current_step}`)
 * goes to the backend's PUT /api/v1/crm/pages/{hash}/needs/draft or POST …/needs/submit; the
 * backend's status and body come back as they are (409 conflict / locked, 422 errors).
 */
export async function forwardNeeds(env: LeadEnv, raw: unknown, clientIp: string | null): Promise<NeedsForward> {
  if (!raw || typeof raw !== 'object') return { status: 400, body: { error: 'bad_request' } }
  const { hash, action, answers, current_step, base_revision, hp, merge, patch, cleared } = raw as Record<string, unknown>
  if (typeof hash !== 'string' || !HASH_RE.test(hash)) return { status: 400, body: { error: 'bad_request' } }
  if (action !== 'draft' && action !== 'submit') return { status: 400, body: { error: 'bad_request' } }
  if (!env.BACKEND_URL) return { status: 503, body: { error: 'not_configured' } }
  const base = env.BACKEND_URL.trim().replace(/\/+$/, '').replace(/\/docs$/i, '')
  const url = `${base}/api/v1/crm/pages/${hash}/needs/${action}`
  // merge: several people on one form send only their changes (patch / cleared) and get everyone's answers back
  const payload =
    action === 'draft' && merge === true
      ? { merge: true, patch: patch ?? {}, cleared: Array.isArray(cleared) ? cleared : [], current_step: current_step ?? null, hp: hp ?? '' }
      : { answers: answers ?? {}, current_step: current_step ?? null, base_revision: base_revision ?? 0, hp: hp ?? '' }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12_000)
  try {
    const res = await fetch(url, {
      method: action === 'draft' ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(clientIp ? { 'X-Forwarded-For': clientIp } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const body = await res.json().catch(() => ({}))
    return { status: res.status, body }
  } catch (error) {
    console.error('needs forward failed:', error)
    return { status: 502, body: { error: 'upstream_unavailable' } }
  } finally {
    clearTimeout(timeout)
  }
}
