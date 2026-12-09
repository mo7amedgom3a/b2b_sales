import { useSyncExternalStore } from 'react'
import { API_BASE } from './api'
import { isPrerender } from './prerender'
import { EMPTY_SITE_CONFIG, parseSiteConfig } from './siteConfigCore'
import type { SiteConfig } from './siteConfigCore'

/**
 * The runtime site config, fetched once at boot. Never throws: a slow (> 1.5 s), failed or
 * malformed response leaves the build defaults (EMPTY_SITE_CONFIG). The last good answer is kept
 * in sessionStorage so later pages of the visit apply it at once.
 */
const PATH = '/api/v1/b2b/site-config'
const STORAGE_KEY = 'ma-site-config:v1'
const TIMEOUT_MS = 1500

let current: SiteConfig = readStored() ?? EMPTY_SITE_CONFIG
let started: Promise<SiteConfig> | null = null
const listeners = new Set<() => void>()

function readStored(): SiteConfig | null {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? parseSiteConfig(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

function set(next: SiteConfig, raw: unknown): void {
  current = next
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(raw))
  } catch {
    /* private mode / quota */
  }
  listeners.forEach((listener) => listener())
}

/** Starts the fetch (once) and resolves with the config to use, after at most ~1.5 s. */
export function loadSiteConfig(): Promise<SiteConfig> {
  if (started) return started
  if (typeof window === 'undefined' || isPrerender) return (started = Promise.resolve(current))
  started = (async () => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const response = await fetch(`${API_BASE}${PATH}`, {
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        signal: controller.signal,
      })
      if (!response.ok) return current
      const raw: unknown = await response.json()
      set(parseSiteConfig(raw), raw)
    } catch {
      /* API down or slow: keep the build defaults / the stored answer */
    } finally {
      window.clearTimeout(timer)
    }
    return current
  })()
  return started
}

/** Already-known config without waiting (stored answer or the defaults). */
export function siteConfigNow(): SiteConfig {
  return current
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Re-renders when the boot fetch lands. The server/prerender snapshot is always the defaults. */
export function useSiteConfig(): SiteConfig {
  return useSyncExternalStore(subscribe, () => current, () => EMPTY_SITE_CONFIG)
}
