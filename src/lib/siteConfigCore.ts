/**
 * Runtime site config (`GET /api/v1/b2b/site-config`, edited in the operations dashboard):
 * pure parsing and merging, no DOM or React, so `npm run test:site-config` runs it in Node.
 *
 * Anything missing or malformed falls back to the build: env pixel IDs and the order/visibility
 * in `src/config/sections.ts`.
 */

export type SitePixels = { meta: string[]; gtag: string[]; ac_account_id: string | null }
export type SiteSection = { key: string; visible: boolean }
export type SiteConfig = {
  configured: boolean
  pixels: SitePixels | null
  sections: SiteSection[] | null
  updated_at: string | null
}

export const EMPTY_SITE_CONFIG: SiteConfig = { configured: false, pixels: null, sections: null, updated_at: null }

const META_ID = /^\d{5,20}$/
const GTAG_ID = /^(G|AW|GT|DC)-[A-Z0-9]{4,20}$/
const AC_ID = /^\d{1,20}$/

export const validMetaId = (id: string): boolean => META_ID.test(id)
export const validGtagId = (id: string): boolean => GTAG_ID.test(id)
export const validAcId = (id: string): boolean => AC_ID.test(id)

const ids = (raw: unknown, valid: (id: string) => boolean): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter((v): v is string => typeof v === 'string').map((v) => v.trim()).filter(valid))].slice(0, 10) : []

/** Comma list from the build env (`%VITE_*%` placeholders and blanks are dropped). */
export function envIds(raw: string | undefined, valid: (id: string) => boolean): string[] {
  if (!raw || raw.startsWith('%')) return []
  return ids(raw.split(','), valid)
}

/** Defensive parse of the API body: never throws, unknown fields are ignored. */
export function parseSiteConfig(raw: unknown): SiteConfig {
  if (!raw || typeof raw !== 'object') return EMPTY_SITE_CONFIG
  const body = raw as Record<string, unknown>
  if (body.configured !== true) return EMPTY_SITE_CONFIG
  let pixels: SitePixels | null = null
  if (body.pixels && typeof body.pixels === 'object') {
    const p = body.pixels as Record<string, unknown>
    const ac = typeof p.ac_account_id === 'string' && validAcId(p.ac_account_id.trim()) ? p.ac_account_id.trim() : null
    pixels = { meta: ids(p.meta, validMetaId), gtag: ids(p.gtag, validGtagId), ac_account_id: ac }
  }
  let sections: SiteSection[] | null = null
  if (Array.isArray(body.sections)) {
    const seen = new Set<string>()
    sections = []
    for (const item of body.sections) {
      if (!item || typeof item !== 'object') continue
      const { key, visible } = item as Record<string, unknown>
      if (typeof key !== 'string' || typeof visible !== 'boolean' || seen.has(key)) continue
      seen.add(key)
      sections.push({ key, visible })
    }
  }
  return { configured: true, pixels, sections, updated_at: typeof body.updated_at === 'string' ? body.updated_at : null }
}

export type EnvPixels = { meta?: string; gtag?: string; ac?: string }

/** Pixel IDs to load: the config's when it has a pixels block, otherwise the build env's. */
export function resolvePixels(config: SiteConfig, env: EnvPixels): SitePixels {
  if (config.configured && config.pixels) return config.pixels
  const ac = env.ac && !env.ac.startsWith('%') && validAcId(env.ac.trim()) ? env.ac.trim() : null
  return { meta: envIds(env.meta, validMetaId), gtag: envIds(env.gtag, validGtagId), ac_account_id: ac }
}

type Ordered = { key: string; visible: boolean }

/**
 * Applies the config's order/visibility to the build sections. Unknown config keys are ignored;
 * build sections the config does not list keep their visibility and follow, in build order.
 */
export function applySiteSections<T extends Ordered>(build: readonly T[], config: readonly SiteSection[] | null): T[] {
  if (!config) return [...build]
  const byKey = new Map(build.map((s) => [s.key, s]))
  const listed = config.filter((c) => byKey.has(c.key)).map((c) => ({ ...byKey.get(c.key)!, visible: c.visible }))
  const keys = new Set(listed.map((s) => s.key))
  return [...listed, ...build.filter((s) => !keys.has(s.key))]
}

/** Visible sections with their running SecHead number ('01', '02', …) for numbered ones. */
export function numberSections<T extends Ordered & { numbered: boolean }>(list: readonly T[]): (T & { sectionIndex?: string })[] {
  let n = 0
  return list
    .filter((s) => s.visible)
    .map((s) => (s.numbered ? { ...s, sectionIndex: String(++n).padStart(2, '0') } : { ...s, sectionIndex: undefined }))
}
