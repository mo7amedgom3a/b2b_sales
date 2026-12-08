/**
 * Offer pricing: must match the backend `app/modules/crm/domain/offer_pricing.py` exactly.
 * Both sides are tested against the same vectors (pricing.vectors.json).
 */
export type Tier = { min: number; pct: number }
export type YearsRule = { years: number; pct: number }
export type PricingRules = {
  currency: string
  unit_price: number
  vat_pct: number
  min_users: number
  max_users: number
  tiers: Tier[]
  years: YearsRule[]
  max_discount_pct: number
  rep_max_pct: number
}
export type Quote = {
  users: number
  years: number
  tier_pct: number
  years_pct: number
  rep_pct: number
  pct: number
  gross: number
  discount: number
  net: number
  vat: number
  total: number
  total_display: number
  per_user_month: number
}

/** Half-up to 2 decimals (same as Python's Decimal ROUND_HALF_UP on the backend). */
export function round2(value: number): number {
  // Half-up on the decimal value (like the backend's Decimal ROUND_HALF_UP): 71.775 -> 71.78.
  // toPrecision(12) drops binary noise (71.77499999…) before rounding.
  const clean = Number(value.toPrecision(12))
  const sign = clean < 0 ? -1 : 1
  return (sign * Math.round(Number(`${Math.abs(clean)}e2`))) / 100
}

export function tierPct(users: number, rules: PricingRules): number {
  let pct = 0
  for (const tier of [...rules.tiers].sort((a, b) => a.min - b.min)) if (users >= tier.min) pct = tier.pct
  return pct
}

export function quote(users: number, years: number, repDiscountPct: number, rules: PricingRules): Quote {
  const tier_pct = tierPct(users, rules)
  const years_pct = rules.years.find((y) => y.years === years)?.pct ?? 0
  const rep_pct = Math.min(Math.max(repDiscountPct, 0), rules.rep_max_pct)
  const pct = Math.min(tier_pct + years_pct + rep_pct, rules.max_discount_pct)
  const gross = round2(rules.unit_price * users * years)
  const discount = round2((gross * pct) / 100)
  const net = round2(gross - discount)
  const vat = round2((net * rules.vat_pct) / 100)
  const total = round2(net + vat)
  const total_display = Math.ceil(total - 1e-9)
  const per_user_month = users > 0 && years > 0 ? round2(net / users / (12 * years)) : 0
  return { users, years, tier_pct, years_pct, rep_pct, pct, gross, discount, net, vat, total, total_display, per_user_month }
}

/** 17,820 → «17,820» (Latin digits, grouped; the site's MA Digits font renders them). */
export function money(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}
