import { countries as fallback } from '../content/countries.ts'
import type { Country } from '../content/countries.ts'

export type { Country }

const collator = new Intl.Collator('ar')

function isCountry(value: unknown): value is Country {
  if (!value || typeof value !== 'object') return false
  const country = value as Partial<Country>
  return (
    typeof country.code === 'string' &&
    /^[A-Z]{2}$/.test(country.code) &&
    typeof country.ar === 'string' &&
    typeof country.en === 'string' &&
    typeof country.dial === 'string'
  )
}

export function sortCountries(list: readonly Country[]): Country[] {
  return [...list].sort((a, b) => collator.compare(a.ar, b.ar) || a.code.localeCompare(b.code))
}

let request: Promise<readonly Country[]> | null = null

/**
 * The bundled list is always available; `/api/countries` refreshes it from
 * REST Countries when the server has `REST_COUNTRY_TOKEN`. Failures are silent
 * and the generated fallback stays in place.
 */
export function loadCountries(): Promise<readonly Country[]> {
  if (request) return request

  request = (async () => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch('/api/countries', {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
      if (!response.ok) return fallback
      const data = (await response.json()) as { countries?: unknown }
      const list = Array.isArray(data.countries) ? data.countries.filter(isCountry) : []
      if (list.length === 0) return fallback

      // Keep the generated list as the floor: a partial API response must not
      // remove countries from the combobox.
      const merged = new Map(fallback.map((country) => [country.code, country]))
      for (const country of list) merged.set(country.code, country)
      return sortCountries([...merged.values()])
    } catch {
      return fallback
    } finally {
      window.clearTimeout(timeout)
    }
  })()

  return request
}

export { fallback as fallbackCountries }
