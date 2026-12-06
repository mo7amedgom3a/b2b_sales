/**
 * Conversion events for the ad pixels loaded in index.html (Meta Pixel via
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
