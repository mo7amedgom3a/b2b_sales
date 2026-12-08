import type { LeadEnv } from './leads.ts'

const HASH_RE = /^[A-Za-z0-9]{12}$/

/**
 * The write path behind `POST /api/pages-view` (Pages Function and Vite dev middleware):
 * a customer opened their personalized offer / onboarding page. Forwarded to the backend
 * (`/api/v1/crm/pages/{hash}/view`) as best effort; a failing backend is ignored.
 */
export async function forwardPageView(env: LeadEnv, raw: unknown): Promise<{ ok: boolean }> {
  const hash = raw && typeof raw === 'object' ? (raw as Record<string, unknown>).hash : null
  if (typeof hash !== 'string' || !HASH_RE.test(hash)) return { ok: false }
  if (!env.BACKEND_URL) return { ok: true }
  const base = env.BACKEND_URL.trim().replace(/\/+$/, '').replace(/\/docs$/i, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 6000)
  try {
    await fetch(`${base}/api/v1/crm/pages/${hash}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: '{}',
      signal: controller.signal,
    })
  } catch (error) {
    console.error('page view beacon failed (ignored):', error)
  } finally {
    clearTimeout(timeout)
  }
  return { ok: true }
}
