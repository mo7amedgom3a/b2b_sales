export type CountryRecord = {
  /** ISO 3166-1 alpha-2. */
  code: string
  /** Arabic common name. */
  ar: string
  /** English common name. */
  en: string
  /** International calling code without `+`. */
  dial: string
}

type RawCountry = {
  codes?: { alpha_2?: string }
  names?: { common?: string; translations?: { ara?: { common?: string } } }
  calling_codes?: string[]
}

type RawPage = {
  data?: {
    objects?: RawCountry[]
    meta?: { total?: number; count?: number }
  }
}

const API = 'https://api.restcountries.com/countries/v5'
/** The current REST Countries plan caps a page at 100 objects. */
const PAGE = 100
const MAX_PAGES = 12

async function fetchPage(token: string, offset: number): Promise<{ objects: RawCountry[]; total: number }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(`${API}?limit=${PAGE}&offset=${offset}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`REST_COUNTRIES_HTTP_${response.status}`)
    const page = (await response.json()) as RawPage
    const objects = page.data?.objects
    if (!Array.isArray(objects)) throw new Error('REST_COUNTRIES_BAD_PAYLOAD')
    return { objects, total: Number(page.data?.meta?.total ?? objects.length) }
  } finally {
    clearTimeout(timeout)
  }
}

function toCountry(object: RawCountry): CountryRecord | null {
  const code = String(object.codes?.alpha_2 ?? '').trim().toUpperCase()
  if (code.length !== 2) return null
  const en = String(object.names?.common ?? '').trim()
  const ar = String(object.names?.translations?.ara?.common ?? en).trim()
  const dial = String(object.calling_codes?.[0] ?? '').trim()
  if (!en) return null
  return { code, ar: ar || en, en, dial }
}

/** Every country with an alpha-2 code, sorted by Arabic name. One API key per call. */
export async function fetchCountries(token: string): Promise<CountryRecord[]> {
  const byCode = new Map<string, CountryRecord>()
  let offset = 0
  let total = Number.POSITIVE_INFINITY

  for (let index = 0; index < MAX_PAGES; index += 1) {
    const page = await fetchPage(token, offset)
    for (const object of page.objects) {
      const country = toCountry(object)
      if (country) byCode.set(country.code, country)
    }
    total = page.total
    const count = page.objects.length
    if (count === 0 || offset + count >= total) break
    offset += count
  }

  const collator = new Intl.Collator('ar')
  return [...byCode.values()].sort((a, b) => collator.compare(a.ar, b.ar) || a.code.localeCompare(b.code))
}
