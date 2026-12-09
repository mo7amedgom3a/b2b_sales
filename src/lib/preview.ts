/**
 * Live preview inside the ops dashboard (Landing site page).
 *
 * Active only when the page is framed AND opened with `?ma_preview=1`. Then the page:
 * - takes draft site configs from the dashboard by postMessage (allowed origins only), applied
 *   in memory, never stored;
 * - loads no ad pixels and sends no tracking, attribution or known-visitor beacons, so previews
 *   never count as visits.
 */
export const PREVIEW_MESSAGE = 'ma-site-config-preview'
export const PREVIEW_READY = 'ma-site-preview-ready'

const DEFAULT_ORIGINS = [
  'https://mastery-b2b-admin.pages.dev',
  /^https:\/\/[a-z0-9-]+\.mastery-b2b-admin\.pages\.dev$/,
  /^http:\/\/localhost:\d+$/,
]
const EXTRA = (import.meta.env.VITE_PREVIEW_ORIGINS as string | undefined)?.split(',').map((o) => o.trim()).filter(Boolean) ?? []

export const isSitePreview: boolean = (() => {
  if (typeof window === 'undefined') return false
  try {
    return window.self !== window.top && new URLSearchParams(window.location.search).get('ma_preview') === '1'
  } catch {
    // Cross-origin top access throws only in odd sandboxes: still framed.
    return new URLSearchParams(window.location.search).get('ma_preview') === '1'
  }
})()

export function previewOriginAllowed(origin: string): boolean {
  return [...DEFAULT_ORIGINS, ...EXTRA].some((rule) => (typeof rule === 'string' ? rule === origin : rule.test(origin)))
}
