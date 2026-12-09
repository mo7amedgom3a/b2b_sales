/**
 * Campaign attribution for the booking forms and the hero email capture.
 *
 * - First touch: the first page view of the browser (UTM tags, click ids, referrer,
 *   landing path), kept for 90 days in localStorage (sessionStorage when localStorage
 *   is blocked). A later campaign visit inside the window does NOT replace it.
 * - Last touch: the latest visit that carried campaign params or an external referrer,
 *   kept for the session.
 *
 * Both are sent with the booking, so every lead in the CRM keeps the campaign that
 * first brought it in and the one that brought it back.
 */

import type { Attribution } from './booking'

export type { Attribution }

const FIRST_KEY = 'mastery.attribution.v2'
const LAST_KEY = 'mastery.attribution.last.v1'
/** The pre-v2 session-only first touch: still read, so a session that started before the upgrade keeps it. */
const LEGACY_KEY = 'mastery.attribution.v1'
const TTL_MS = 90 * 24 * 60 * 60 * 1000

const CAMPAIGN_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'] as const
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid', 'li_fat_id', 'sccid'] as const

type Stored = { expires: number; value: Attribution }

function clip(value: string | null | undefined, max: number): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed.slice(0, max) : undefined
}

function externalReferrer(): string | undefined {
  try {
    if (!document.referrer) return undefined
    const ref = new URL(document.referrer)
    return ref.host === window.location.host ? undefined : clip(ref.href, 1000)
  } catch {
    return undefined
  }
}

/** Campaign params and click ids of the current URL (keys read case-insensitively, e.g. Snapchat's `ScCid`). */
function campaignFromUrl(): Attribution {
  const query = new URLSearchParams(window.location.search)
  const lower = new Map<string, string>()
  for (const [key, value] of query) {
    const name = key.toLowerCase()
    if (!lower.has(name) && value.trim()) lower.set(name, value)
  }
  const out: Attribution = {}
  for (const key of CAMPAIGN_PARAMS) {
    const value = clip(lower.get(key), 200)
    if (value) out[key] = value
  }
  for (const key of CLICK_IDS) {
    const value = clip(lower.get(key), 300)
    if (value) out[key] = value
  }
  return out
}

function storageFor(kind: 'local' | 'session'): Storage | null {
  try {
    const storage = kind === 'local' ? window.localStorage : window.sessionStorage
    // Safari private mode and some embedded views throw on write.
    const probe = '__mastery_probe__'
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return storage
  } catch {
    return null
  }
}

function readStored(storage: Storage | null, key: string): Attribution | undefined {
  try {
    const raw = storage?.getItem(key)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as Partial<Stored> | null
    if (!parsed || typeof parsed !== 'object' || !parsed.value || typeof parsed.value !== 'object') return undefined
    if (typeof parsed.expires === 'number' && parsed.expires < Date.now()) {
      storage?.removeItem(key)
      return undefined
    }
    return parsed.value
  } catch {
    return undefined
  }
}

function writeStored(storage: Storage | null, key: string, value: Attribution): void {
  try {
    const record: Stored = { expires: Date.now() + TTL_MS, value }
    storage?.setItem(key, JSON.stringify(record))
  } catch {
    // Storage full or blocked: attribution is best-effort.
  }
}

/** The legacy (v1) record: the bare attribution object in sessionStorage. */
function readLegacy(): Attribution | undefined {
  try {
    const raw = window.sessionStorage.getItem(LEGACY_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Attribution) : undefined
  } catch {
    return undefined
  }
}

/** The storage that holds the 90-day first touch: localStorage, or the session when it is blocked. */
function firstTouchStorage(): Storage | null {
  return storageFor('local') ?? storageFor('session')
}

/** A touch that names a channel: campaign params, a click id or an external referrer. */
function isAttributable(value: Attribution): boolean {
  const record = value as Record<string, unknown>
  return [...CAMPAIGN_PARAMS, ...CLICK_IDS, 'referrer'].some((key) => typeof record[key] === 'string' && record[key] !== '')
}

/** Call once at startup: records the first touch (once per 90 days) and refreshes the last touch. */
export function captureAttribution(): void {
  try {
    const fromUrl = campaignFromUrl()
    const referrer = externalReferrer()
    const hasCampaign = Object.keys(fromUrl).length > 0
    const record: Attribution = {
      ...fromUrl,
      referrer,
      landing_path: clip(window.location.pathname + window.location.search, 500),
      captured_at: new Date().toISOString(),
    }

    // First touch = the first *attributable* visit: a direct one (no campaign params, click
    // id or external referrer, e.g. a typed URL or a shared company page link) is replaced
    // by the first campaign / referral visit, so ads are not credited to "direct".
    const first = firstTouchStorage()
    const stored = readStored(first, FIRST_KEY)
    if (!stored) writeStored(first, FIRST_KEY, readLegacy() ?? record)
    else if ((hasCampaign || referrer) && !isAttributable(stored)) writeStored(first, FIRST_KEY, record)

    // A plain internal navigation (no campaign, no external referrer) keeps the last touch.
    const session = storageFor('session')
    if (hasCampaign || referrer || !readStored(session, LAST_KEY)) writeStored(session, LAST_KEY, record)
  } catch {
    // Storage blocked (private mode): attribution is best-effort.
  }
}

/** The first touch (90 days), or undefined. */
export function readAttribution(): Attribution | undefined {
  try {
    return readStored(firstTouchStorage(), FIRST_KEY) ?? readLegacy()
  } catch {
    return undefined
  }
}

/** The latest campaign / external-referrer visit of this session, or undefined. */
export function readLastTouch(): Attribution | undefined {
  try {
    return readStored(storageFor('session'), LAST_KEY)
  } catch {
    return undefined
  }
}
