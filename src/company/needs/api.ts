import type { Answers, Issue } from './logic'

/**
 * Autosave and submit go through the same-origin Pages Function `POST /api/needs`
 * (functions/api/needs.ts), which forwards to the backend's
 * PUT /crm/pages/{hash}/needs/draft and POST /crm/pages/{hash}/needs/submit.
 * Dev samples (DEMO…) never leave the browser.
 */

export type SyncResult =
  | { ok: true; revision: number; answers: Answers; step: string | null; formStatus: 'draft' | 'submitted' }
  | { ok: false; reason: 'locked' | 'offline' | 'error' }

export type SubmitResult = { ok: true } | { ok: false; reason: 'invalid'; issues: Issue[] } | { ok: false; reason: 'locked' | 'offline' | 'error' }

const isDemo = (hash: string) => import.meta.env.DEV && hash.startsWith('DEMO')

/** Dev samples keep their shared copy in memory (a stand-in for the server). */
const demoStore: Record<string, Answers> = {}

async function post(body: Record<string, unknown>): Promise<Response> {
  return fetch('/api/needs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    keepalive: JSON.stringify(body).length < 60_000,
  })
}

/**
 * Several people at the company fill the same form, each from their own browser. The server
 * keeps the one shared copy: we send only what changed here (`patch`, `cleared` ids) and get
 * everyone's answers back. An empty patch is a read (nothing is written).
 */
export async function syncDraft(hash: string, patch: Answers, cleared: string[], step: string | null): Promise<SyncResult> {
  if (isDemo(hash)) {
    const merged = { ...(demoStore[hash] ?? {}), ...patch }
    for (const id of cleared) delete merged[id]
    demoStore[hash] = merged
    return { ok: true, revision: 1, answers: { ...merged }, step, formStatus: hash === 'DEMO00000004' ? 'submitted' : 'draft' }
  }
  try {
    const res = await post({ hash, action: 'draft', merge: true, patch, cleared, current_step: step })
    const data = (await res.json().catch(() => ({}))) as {
      revision?: number
      answers?: Answers
      current_step?: string | null
      form_status?: string
      detail?: { code?: string }
    }
    if (res.ok && typeof data.revision === 'number') {
      return {
        ok: true,
        revision: data.revision,
        answers: data.answers ?? {},
        step: data.current_step ?? null,
        formStatus: data.form_status === 'submitted' ? 'submitted' : 'draft',
      }
    }
    if (res.status === 409 && data.detail?.code === 'locked') return { ok: false, reason: 'locked' }
    return { ok: false, reason: 'error' }
  } catch {
    return { ok: false, reason: 'offline' }
  }
}

export async function submitNeeds(hash: string, answers: Answers, step: string): Promise<SubmitResult> {
  if (isDemo(hash)) return { ok: true }
  try {
    const res = await post({ hash, action: 'submit', answers, current_step: step })
    if (res.ok) return { ok: true }
    const data = (await res.json().catch(() => ({}))) as { detail?: { code?: string; errors?: Issue[] } }
    if (res.status === 422) return { ok: false, reason: 'invalid', issues: data.detail?.errors ?? [] }
    if (res.status === 409) return { ok: false, reason: 'locked' }
    return { ok: false, reason: 'error' }
  } catch {
    return { ok: false, reason: 'offline' }
  }
}

/** The company's own copy of its answers (PDF or Excel), built by the backend from the last save. */
export function exportUrl(hash: string, format: 'pdf' | 'xlsx'): string {
  return `/api/v1/crm/pages/${encodeURIComponent(hash)}/needs/export?format=${format}`
}
