/**
 * True while scripts/prerender.mjs snapshots the page into static HTML.
 * Use it to render content that is normally deferred or collapsed (lazy
 * sections, closed accordion panels) so crawlers get the full text.
 */
export const isPrerender =
  typeof window !== 'undefined' && (window as { __PRERENDER__?: boolean }).__PRERENDER__ === true
