/**
 * A small bridge between the hero email capture and the booking form.
 *
 * The form (`Booking`) lives in the deferred `Below` chunk and may not be mounted when the
 * hero submits, so the email is kept here until it consumes it; when the form is already
 * mounted, the custom event updates it in place.
 */

const EVENT = 'mastery:booking-email'

let pending: string | null = null

/** Hand the hero email to the booking form (and remember it until the form mounts). */
export function requestBookingWithEmail(email: string): void {
  const value = email.trim()
  if (!value) return
  pending = value
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: value }))
}

/** The email waiting for a not-yet-mounted booking form, if any. */
export function takePendingBookingEmail(): string | null {
  const value = pending
  pending = null
  return value
}

/** Listen for hero submissions while the booking form is mounted. */
export function onBookingEmail(handler: (email: string) => void): () => void {
  const listener = (event: Event) => {
    const detail = (event as CustomEvent<string>).detail
    if (detail) handler(detail)
  }
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}
