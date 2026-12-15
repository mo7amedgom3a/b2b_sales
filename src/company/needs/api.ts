import type { Answers, Issue } from './logic'

/**
 * Autosave and submit go through the same-origin Pages Function `POST /api/needs`
 * (functions/api/needs.ts), which forwards to the backend's
 * PUT /crm/pages/{hash}/needs/draft and POST /crm/pages/{hash}/needs/submit.
 * Dev samples (DEMO…) never leave the browser.
 */

export type SaveResult =
  | { ok: true; revision: number }
  | { ok: false; reason: 'conflict'; current: number }
  | { ok: false; reason: 'locked' | 'offline' | 'error' }

export type SubmitResult = { ok: true } | { ok: false; reason: 'invalid'; issues: Issue[] } | { ok: false; reason: 'locked' | 'offline' | 'error' }

const isDemo = (hash: string) => import.meta.env.DEV && hash.startsWith('DEMO')
const draftKey = (hash: string) => `needs-draft:${hash}`

/** Local copy of the answers: survives a lost connection or a closed tab. */
export function keepLocal(hash: string, answers: Answers, step: string): void {
  try {
    localStorage.setItem(draftKey(hash), JSON.stringify({ answers, step, at: Date.now() }))
  } catch {
    /* private mode / quota: the server copy is enough */
  }
}

export function readLocal(hash: string): { answers: Answers; step: string; at: number } | null {
  try {
    const raw = localStorage.getItem(draftKey(hash))
    return raw ? (JSON.parse(raw) as { answers: Answers; step: string; at: number }) : null
  } catch {
    return null
  }
}

export function dropLocal(hash: string): void {
  try {
    localStorage.removeItem(draftKey(hash))
  } catch {
    /* ignore */
  }
}

async function post(body: Record<string, unknown>): Promise<Response> {
  return fetch('/api/needs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    keepalive: JSON.stringify(body).length < 60_000,
  })
}

export async function saveDraft(hash: string, answers: Answers, step: string, baseRevision: number): Promise<SaveResult> {
  if (isDemo(hash)) return { ok: true, revision: baseRevision + 1 }
  try {
    const res = await post({ hash, action: 'draft', answers, current_step: step, base_revision: baseRevision })
    const data = (await res.json().catch(() => ({}))) as { revision?: number; detail?: { code?: string; current_revision?: number } }
    if (res.ok && typeof data.revision === 'number') return { ok: true, revision: data.revision }
    if (res.status === 409 && data.detail?.code === 'locked') return { ok: false, reason: 'locked' }
    if (res.status === 409) return { ok: false, reason: 'conflict', current: data.detail?.current_revision ?? baseRevision }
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
