// npm run test:pricing — checks src/company/pricing.ts against the shared vectors (same file the backend tests).
import { readFileSync } from 'node:fs'
import { quote } from '../src/company/pricing.ts'

const { rules, cases } = JSON.parse(readFileSync(new URL('../src/company/pricing.vectors.json', import.meta.url), 'utf8'))
let failed = 0
for (const c of cases) {
  const q = quote(c.users, c.years, c.rep, rules)
  for (const [key, want] of Object.entries(c.expect)) {
    if (Math.abs(q[key] - want) > 1e-9) {
      failed++
      console.error(`✗ ${c.name}.${key}: got ${q[key]}, want ${want}`)
    }
  }
}
console.log(failed ? `${failed} mismatch(es)` : `✓ ${cases.length} pricing vectors`)
process.exit(failed ? 1 : 0)
