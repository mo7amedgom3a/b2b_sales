import { isSitePreview } from './preview'
import { readAttribution, readLastTouch } from './attribution'
import { EMAIL_PATTERN } from './booking'
import { isPrerender } from './prerender'
import { TOPIC_BEHAVIOR, identifyVisitor, readBehavior, readIdentity } from './tracking'

const VISITOR_SENT_KEY = 'mastery.visitor.sent.v1'

/** Emails this browser already sent to `/api/visitors` (lower-cased). */
function sentVisitors(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(VISITOR_SENT_KEY) ?? '[]') as unknown
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

/**
 * A known visitor: the hero email, before any booking. Fire-and-forget POST to the
 * same-origin `/api/visitors` (once per email per browser) and ties ActiveCampaign site
 * tracking to the email. Never throws and never delays the hand-off to the booking form.
 */
export function identifyKnownVisitor(rawEmail: string, source: 'hero' = 'hero'): void {
  if (isSitePreview) return
  try {
    const email = rawEmail.trim()
    if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) return
    identifyVisitor(email)

    const sent = sentVisitors()
    const key = email.toLowerCase()
    if (sent.includes(key)) return
    void fetch('/api/visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email,
        source,
        attribution: readAttribution(),
        lastTouch: readLastTouch(),
        behavior: readBehavior(),
      }),
      keepalive: true,
    })
      .then((response) => {
        if (!response.ok) return
        try {
          window.localStorage.setItem(VISITOR_SENT_KEY, JSON.stringify([...sent, key].slice(-20)))
        } catch {
          /* storage blocked: may send again next time */
        }
      })
      .catch(() => {
        /* tracking is best effort */
      })
  } catch {
    /* tracking is best effort */
  }
}

const VISIT_SENT_KEY = 'mastery.visit.sent.v1'

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * A visitor we already know (hero email or booking) opened a topic page (/pricing, /paths, /how,
 * /ai): tell the backend once per page per day. It scores intent and, for a lead who has not
 * booked yet and is back on /pricing, asks the rep to call (A06). Fire-and-forget, never throws.
 */
export function reportTopicVisit(): void {
  try {
    if (isPrerender) return
    const page = window.location.pathname.replace(/\/+$/, '') || '/'
    if (!TOPIC_BEHAVIOR[page]) return
    const email = readIdentity()
    if (!email || !EMAIL_PATTERN.test(email)) return
    let sent: Record<string, string> = {}
    try {
      const parsed = JSON.parse(window.localStorage.getItem(VISIT_SENT_KEY) ?? '{}') as unknown
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) sent = parsed as Record<string, string>
    } catch {
      sent = {}
    }
    const day = today()
    if (sent[page] === day) return
    void fetch('/api/visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, source: 'page', page, behavior: readBehavior() }),
      keepalive: true,
    })
      .then((response) => {
        if (!response.ok) return
        try {
          window.localStorage.setItem(VISIT_SENT_KEY, JSON.stringify({ ...sent, [page]: day }))
        } catch {
          /* storage blocked: may send again */
        }
      })
      .catch(() => {
        /* tracking is best effort */
      })
  } catch {
    /* tracking is best effort */
  }
}
