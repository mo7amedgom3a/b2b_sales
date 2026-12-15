import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import type { Brand } from './api'

/**
 * A company page in "Mastery × company" style: the company's colours become `--cp-brand*`
 * variables on the page root (company.css / needs.css use them for accents, rails, chips and the
 * hero wash), while Mastery keeps its coral for calls to action and its logo in the top bar.
 */

const HEX = /^#[0-9a-f]{6}$/i

function channel(c: number): number {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** White or near-black text, whichever reads better on `hex`. */
export function onColor(hex: string): string {
  return contrast(hex, '#ffffff') >= contrast(hex, '#101828') ? '#ffffff' : '#101828'
}

/** Darkens a colour until it reaches 4.5:1 on white (for brand-coloured text and icons). */
export function readableOnWhite(hex: string): string {
  let [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
  for (let i = 0; i < 20 && contrast(toHex(r, g, b), '#ffffff') < 4.5; i++) {
    r = Math.round(r * 0.88)
    g = Math.round(g * 0.88)
    b = Math.round(b * 0.88)
  }
  return toHex(r, g, b)
}

const toHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`

/** Google Fonts the dashboard offers (b2b_backend domain/company_brand.FONTS). */
const FONTS: Record<string, { family: string; css: string }> = {
  'ibm-plex-arabic': { family: '"IBM Plex Sans Arabic"', css: 'IBM+Plex+Sans+Arabic:wght@400;500;600;700' },
  tajawal: { family: '"Tajawal"', css: 'Tajawal:wght@400;500;700;800' },
  cairo: { family: '"Cairo"', css: 'Cairo:wght@400;500;600;700;800' },
  almarai: { family: '"Almarai"', css: 'Almarai:wght@400;700;800' },
  'noto-kufi': { family: '"Noto Kufi Arabic"', css: 'Noto+Kufi+Arabic:wght@400;500;600;700;800' },
}

/** CSS variables for the page root; empty when the company has no colours (pure Mastery look). */
export function brandStyle(brand: Brand | null | undefined): CSSProperties {
  if (!brand) return {}
  const vars: Record<string, string> = {}
  const primary = brand.primary && HEX.test(brand.primary) ? brand.primary : null
  const accent = brand.accent && HEX.test(brand.accent) ? brand.accent : primary
  const ink = brand.ink && HEX.test(brand.ink) ? brand.ink : null
  if (primary) {
    vars['--cp-brand'] = primary
    vars['--cp-brand-on'] = onColor(primary)
    vars['--cp-brand-text'] = readableOnWhite(primary)
  }
  if (accent) vars['--cp-brand-2'] = accent
  if (ink) vars['--cp-brand-ink'] = ink
  const font = FONTS[brand.font]
  if (font) vars['--cp-brand-font'] = `${font.family}, var(--font-arabic)`
  return vars as CSSProperties
}

/** Loads the brand's font once (one stylesheet link; nothing for our own font). */
export function useBrandFont(key: string | null | undefined): void {
  useEffect(() => {
    const font = key ? FONTS[key] : undefined
    if (!font) return
    const id = `cp-font-${key}`
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${font.css}&display=swap`
    document.head.appendChild(link)
  }, [key])
}
