import { clientLogos, stats } from '../content/ar'
import { CountUp } from '../motion/CountUp'
import { Accreditations } from '../sections/proof/Accreditations'

/** Twelve client logos, still and grayscale: a quiet row, not a moving belt. */
const LOGOS = clientLogos.slice(0, 12)

/** Logos, then the four numbers as plain large type split by hairlines, then the accreditations. */
export function CbProof() {
  return (
    <section className="cb-proof" id="clients" aria-labelledby="cb-proof-title">
      <div className="cb-container">
        <h2 className="cb-label cb-reveal" id="cb-proof-title">
          شركات تثق بماستري لتدريب فرق مبيعاتها
        </h2>
        <ul className="cb-logos">
          {LOGOS.map((logo) => (
            <li className="cb-logo cb-reveal" key={logo.name}>
              <img src={logo.src} alt={logo.name} title={logo.name} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>

        <div className="cb-numbers">
          {stats.map((stat) => {
            const prefix = 'prefix' in stat ? stat.prefix : undefined
            return (
              <div className="cb-number cb-reveal" key={stat.label}>
                <CountUp
                  className="cb-number__value"
                  value={stat.value}
                  prefix={prefix}
                  label={`${prefix ?? ''}${stat.value.toLocaleString('en-US')} ${stat.label}`}
                />
                <div className="cb-number__label">{stat.label}</div>
              </div>
            )
          })}
        </div>

        <div className="cb-proof__accr cb-reveal">
          <Accreditations />
        </div>
      </div>
    </section>
  )
}
