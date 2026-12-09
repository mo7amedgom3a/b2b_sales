import { isSitePreview } from './preview'
import { BEHAVIOR_MAX, BEHAVIOR_PATTERN } from './booking'
import { isPrerender } from './prerender'

/**
 * Conversion events for the ad pixels loaded by src/lib/pixels.ts (Meta Pixel via
 * VITE_META_PIXEL_IDS, Google tag via VITE_GTAG_IDS). Each call is a no-op when its
 * pixel is not loaded, and tracking never affects the booking result.
 */
export function trackLead(source: string): void {
  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: source })
    }
  } catch {
    /* tracking is best effort */
  }
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { form_source: source })
    }
  } catch {
    /* tracking is best effort */
  }
}

/**
 * Ties this browser's ActiveCampaign site-tracking history to the contact the backend
 * creates for the booking (src/lib/pixels.ts loads `vgo` when an AC account id is set).
 * Tracking never affects the booking result.
 */
export function identifyVisitor(email: string): void {
  rememberIdentity(email)
  try {
    if (typeof window.vgo !== 'function' || !email) return
    window.vgo('setEmail', email.trim())
    window.vgo('process')
  } catch {
    /* tracking is best effort */
  }
}

const IDENTITY_KEY = 'mastery.identity.v1'
const IDENTITY_TTL_MS = 90 * 24 * 60 * 60 * 1000

/** The email this browser gave us (hero box or booking), kept 90 days for first-party visit signals. */
function rememberIdentity(email: string): void {
  try {
    const value = email.trim()
    if (!value) return
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify({ email: value, expires: Date.now() + IDENTITY_TTL_MS }))
  } catch {
    /* storage blocked */
  }
}

/** The remembered email, or null (none, expired or storage blocked). */
export function readIdentity(): string | null {
  try {
    const raw = window.localStorage.getItem(IDENTITY_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { email?: unknown; expires?: unknown } | null
    if (!parsed || typeof parsed.email !== 'string') return null
    if (typeof parsed.expires === 'number' && parsed.expires < Date.now()) {
      window.localStorage.removeItem(IDENTITY_KEY)
      return null
    }
    return parsed.email
  } catch {
    return null
  }
}

export type TrackParams = Record<string, string | number | boolean>

/**
 * A page interaction (see docs/segmntations.md §2.2): pushed to `dataLayer` (GTM),
 * sent to the Google tag and to the Meta Pixel as a custom event when they are loaded.
 * ActiveCampaign needs nothing here: its site tracking already records the page views.
 */
export function track(name: string, params: TrackParams = {}): void {
  // The build-time snapshot (scripts/prerender.mjs) and the dashboard preview are not visitors.
  if (isPrerender || isSitePreview) return
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event: name, ...params })
  } catch {
    /* tracking is best effort */
  }
  try {
    if (typeof window.gtag === 'function') window.gtag('event', name, params)
  } catch {
    /* tracking is best effort */
  }
  try {
    if (typeof window.fbq === 'function') window.fbq('trackCustom', name, params)
  } catch {
    /* tracking is best effort */
  }
}

const BEHAVIOR_KEY = 'mastery.behavior.v1'
const BEHAVIOR_TTL_MS = 90 * 24 * 60 * 60 * 1000

type StoredBehavior = { expires: number; codes: string[] }

function behaviorStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    try {
      return window.sessionStorage
    } catch {
      return null
    }
  }
}

/** The behaviour flags of this browser (last 90 days), oldest first. */
export function readBehavior(): string[] {
  try {
    const storage = behaviorStorage()
    const raw = storage?.getItem(BEHAVIOR_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Partial<StoredBehavior> | null
    if (!parsed || !Array.isArray(parsed.codes)) return []
    if (typeof parsed.expires === 'number' && parsed.expires < Date.now()) {
      storage?.removeItem(BEHAVIOR_KEY)
      return []
    }
    return parsed.codes.filter((code): code is string => typeof code === 'string' && BEHAVIOR_PATTERN.test(code))
  } catch {
    return []
  }
}

/**
 * Remembers a segmentation signal (e.g. `pricing_click_growth`, `faq_qiwa`) for the
 * booking payload. Deduplicated; the newest flags win once the list is full.
 */
export function markBehavior(code: string): void {
  try {
    if (!BEHAVIOR_PATTERN.test(code)) return
    const codes = readBehavior()
    if (codes.includes(code)) return
    const next = [...codes, code].slice(-BEHAVIOR_MAX)
    const record: StoredBehavior = { expires: Date.now() + BEHAVIOR_TTL_MS, codes: next }
    behaviorStorage()?.setItem(BEHAVIOR_KEY, JSON.stringify(record))
  } catch {
    /* tracking is best effort */
  }
}

/** Topic pages that count as a visit signal (`visited_how`, …). */
export const TOPIC_BEHAVIOR: Record<string, string> = {
  '/how': 'visited_how',
  '/ai': 'visited_ai',
  '/paths': 'visited_paths',
  '/pricing': 'visited_pricing',
}

/** Call once at startup: landing on a topic page marks its `visited_*` flag. */
export function markTopicVisit(): void {
  try {
    const path = window.location.pathname.replace(/\/+$/, '') || '/'
    const code = TOPIC_BEHAVIOR[path]
    if (code) markBehavior(code)
  } catch {
    /* tracking is best effort */
  }
}
