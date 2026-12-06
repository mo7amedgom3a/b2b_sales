import { readAttribution, readLastTouch } from './attribution'
import { EMAIL_PATTERN } from './booking'
import { identifyVisitor, readBehavior } from './tracking'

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
