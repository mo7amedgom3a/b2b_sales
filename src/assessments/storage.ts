/**
 * What this browser remembers of an assessment, so a refresh or a closed tab loses nothing:
 * the attempt's key, its answers, and the private result key once finished. No contact details.
 */
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const TOKEN = /^[0-9a-f]{32}$/
const RESULT_KEY = 'mastery.assessment.result.v1'
const keyOf = (slug: string) => `mastery.assessment.v1.${slug}`

export type Attempt = {
  respondent: string
  version_id: string
  answers: Record<string, string>
  /** Set once finished. */
  token?: string
}

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { expires?: unknown; value?: T } | null
    if (!parsed?.value || typeof parsed.expires !== 'number' || parsed.expires < Date.now()) {
      window.localStorage.removeItem(key)
      return null
    }
    return parsed.value
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify({ expires: Date.now() + TTL_MS, value }))
  } catch {
    /* storage blocked: the quiz still works until the page is closed */
  }
}

export function newAttempt(versionId: string): Attempt {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return {
    respondent: Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(''),
    version_id: versionId,
    answers: {},
  }
}

export function loadAttempt(slug: string): Attempt | null {
  const value = read<Attempt>(keyOf(slug))
  if (!value || !TOKEN.test(value.respondent) || typeof value.answers !== 'object' || !value.answers) return null
  return value
}

export const saveAttempt = (slug: string, attempt: Attempt) => write(keyOf(slug), attempt)

/** The latest result seen here: sent with a booking, so the consultant knows the score. */
export const rememberResultToken = (token: string) => write(RESULT_KEY, token)

export function readResultToken(): string | undefined {
  const token = read<string>(RESULT_KEY)
  return typeof token === 'string' && TOKEN.test(token) ? token : undefined
}
