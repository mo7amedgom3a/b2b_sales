import { isPrerender } from './prerender'
import { loadSiteConfig, siteConfigNow } from './siteConfig'
import { resolvePixels } from './siteConfigCore'
import type { SitePixels } from './siteConfigCore'

/**
 * Meta Pixel, Google tag and ActiveCampaign site tracking, loaded once per page view with the IDs
 * from the runtime site config, or the build env (VITE_META_PIXEL_IDS, VITE_GTAG_IDS,
 * VITE_AC_ACCOUNT_ID) when the config has none or does not answer in time. Skipped during the
 * prerender snapshot. Conversion events go through src/lib/tracking.ts (window.fbq / gtag / vgo).
 */
const ENV = {
  meta: import.meta.env.VITE_META_PIXEL_IDS as string | undefined,
  gtag: import.meta.env.VITE_GTAG_IDS as string | undefined,
  ac: import.meta.env.VITE_AC_ACCOUNT_ID as string | undefined,
}

let loaded = false

function script(src: string, parent: HTMLElement): void {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  parent.appendChild(s)
}

function loadMeta(ids: string[]): void {
  if (!ids.length || window.fbq) return
  type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[][]; push?: unknown; loaded?: boolean; version?: string }
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as Fbq
  fbq.queue = []
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  window.fbq = fbq as Window['fbq']
  ;(window as { _fbq?: unknown })._fbq = fbq
  script('https://connect.facebook.net/en_US/fbevents.js', document.head)
  ids.forEach((id) => window.fbq?.('init', id))
  window.fbq?.('track', 'PageView')
}

function loadGtag(ids: string[]): void {
  if (!ids.length || window.gtag) return
  script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids[0])}`, document.head)
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js reads the `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  ids.forEach((id) => window.gtag?.('config', id))
}

function loadActiveCampaign(account: string | null): void {
  if (!account || window.vgo) return
  const w = window as Window & { visitorGlobalObjectAlias?: string }
  w.visitorGlobalObjectAlias = 'vgo'
  const vgo = ((...args: unknown[]) => {
    ;(vgo.q = vgo.q || []).push(args)
  }) as NonNullable<Window['vgo']>
  vgo.l = Date.now()
  w.vgo = vgo
  script('https://diffuser-cdn.app-us1.com/diffuser/diffuser.js', document.body)
  w.vgo('setAccount', account)
  w.vgo('setTrackByDefault', true)
  w.vgo('process')
}

function load(pixels: SitePixels): void {
  if (loaded) return
  loaded = true
  for (const run of [() => loadMeta(pixels.meta), () => loadGtag(pixels.gtag), () => loadActiveCampaign(pixels.ac_account_id)]) {
    try {
      run()
    } catch {
      /* tracking is best effort */
    }
  }
}

/** Call once at boot. Uses a stored config at once, otherwise waits for the fetch (≤ 1.5 s). */
export function installPixels(): void {
  if (typeof window === 'undefined' || isPrerender) return
  const known = siteConfigNow()
  if (known.configured) load(resolvePixels(known, ENV))
  void loadSiteConfig().then((config) => load(resolvePixels(config, ENV)))
}
