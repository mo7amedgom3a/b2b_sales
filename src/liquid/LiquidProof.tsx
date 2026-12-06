import { stats } from '../content/ar'
import { CountUp } from '../motion/CountUp'
import { Accreditations } from '../sections/proof/Accreditations'

/**
 * The numbers, Jisr-style: one dark band (in both themes) with very large numerals,
 * then the accrediting bodies on a glass panel.
 */
export function LiquidProof() {
  return (
    <section className="lq-band lq-dark lq-proof" aria-labelledby="lq-proof-title">
      <div className="ma-container">
        <h2 className="lq-band__title em-reveal" id="lq-proof-title">
          أرقام تتحدث عن أثر التدريب
        </h2>
        <p className="lq-band__sub em-reveal">التجارة والتجزئة · العقار · التأمين · التمويل · الصحة</p>

        <div className="lq-numbers">
          {stats.map((stat) => {
            const prefix = 'prefix' in stat ? stat.prefix : undefined
            return (
              <div className="lq-number em-reveal" key={stat.label}>
                <CountUp
                  className="lq-number__value"
                  value={stat.value}
                  prefix={prefix}
                  label={`${prefix ?? ''}${stat.value.toLocaleString('en-US')} ${stat.label}`}
                />
                <div className="lq-number__label">{stat.label}</div>
              </div>
            )
          })}
        </div>

        <div className="lq-proof__accr em-glass em-reveal">
          <Accreditations />
        </div>
      </div>
    </section>
  )
}
