/**
 * First-touch campaign attribution for the booking forms.
 *
 * Captured once per browser session on the first page view (UTM tags, click ids,
 * referrer, landing path) and sent with the booking, so every lead in the CRM
 * keeps the campaign that brought it in.
 */

import type { Attribution } from './booking'

export type { Attribution }

const STORAGE_KEY = 'mastery.attribution.v1'
const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'] as const

function clip(value: string | null | undefined, max: number): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed.slice(0, max) : undefined
}

function externalReferrer(): string | undefined {
  try {
    if (!document.referrer) return undefined
    const ref = new URL(document.referrer)
    return ref.host === window.location.host ? undefined : clip(ref.href, 1000)
  } catch {
    return undefined
  }
}

/** Call once at startup. Keeps the first touch; a later visit with new UTM tags replaces it. */
export function captureAttribution(): void {
  try {
    const query = new URLSearchParams(window.location.search)
    const fromUrl: Attribution = {}
    for (const key of PARAMS) {
      const value = clip(query.get(key), key === 'gclid' || key === 'fbclid' ? 300 : 200)
      if (value) fromUrl[key] = value
    }
    const hasCampaign = Object.keys(fromUrl).length > 0
    if (!hasCampaign && window.sessionStorage.getItem(STORAGE_KEY)) return

    const record: Attribution = {
      ...fromUrl,
      referrer: externalReferrer(),
      landing_path: clip(window.location.pathname + window.location.search, 500),
    }
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Storage blocked (private mode): attribution is best-effort.
  }
}

export function readAttribution(): Attribution | undefined {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Attribution) : undefined
  } catch {
    return undefined
  }
}
