/**
 * Recover from a lazy chunk that fails to load after a deploy.
 *
 * A tab opened on an older build (or one that caught the edge mid-deploy) can
 * ask for an `assets/*.js` file the server no longer has. Pages' SPA fallback
 * answers with `index.html`, the browser rejects it as a module, and the
 * section never renders. Reloading picks up the current `index.html` and its
 * matching chunks. A timestamp guard stops a reload loop if the chunk is
 * really broken.
 */
const KEY = 'chunk-reload-at'
const WINDOW_MS = 10_000

const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Expected a JavaScript-or-Wasm module script/i

function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0)
    if (Date.now() - last < WINDOW_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    // Storage blocked: still reload, the browser will cap obvious loops.
  }
  window.location.reload()
  return true
}

export function installChunkReload(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnce()) event.preventDefault()
  })
  window.addEventListener('unhandledrejection', (event) => {
    const message = String((event.reason as Error | undefined)?.message ?? event.reason ?? '')
    if (CHUNK_ERROR.test(message) && reloadOnce()) event.preventDefault()
  })
}
