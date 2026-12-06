import { BookOpen, Building2, GraduationCap, UsersRound } from 'lucide-react'
import { clientLogos, stats } from '../../content/ar'
import { CountUp } from '../../motion/CountUp'
import { Marquee } from '../../motion/Marquee'
import { Accreditations } from './Accreditations'

const statIcons = [
  { Icon: BookOpen, tone: 'coral' },
  { Icon: UsersRound, tone: 'yellow' },
  { Icon: Building2, tone: 'purple' },
  { Icon: GraduationCap, tone: 'sky' },
] as const

/** Off-white, transparent copies of the client logos (public/assets/logos/mono); CSS inks them on light. */
const monoLogo = (src: string) => src.replace('/assets/logos/', '/assets/logos/mono/')

/**
 * The proof band, on the page background in both themes (client, 2026-12-06):
 * heading, the Mastery numbers as one bordered strip, the client logos in one
 * tone with faded edges, then the accrediting bodies.
 */
export function Proof() {
  return (
    <section className="proof" id="clients" aria-labelledby="proof-title">
      <div className="ma-container">
        <header className="proof__head">
          <h2 className="proof__label" id="proof-title">
            شركات تثق بماستري لتدريب فرق مبيعاتها
          </h2>
          <p className="proof__sub">أكثر من 10 قطاعات: التجارة والتجزئة · العقار · التأمين · التمويل · الصحة</p>
        </header>

        <div className="proof__stats">
          {stats.map((stat, index) => {
            const { Icon, tone } = statIcons[index] ?? statIcons[0]
            const prefix = 'prefix' in stat ? stat.prefix : undefined
            return (
              <div className="proof-stat" key={stat.label}>
                <span className={`proof-stat__chip proof-stat__chip--${tone}`} aria-hidden="true">
                  <Icon />
                </span>
                <CountUp
                  className="proof-stat__value"
                  value={stat.value}
                  prefix={prefix}
                  label={`${prefix ?? ''}${stat.value.toLocaleString('en-US')} ${stat.label}`}
                />
                <div className="proof-stat__label">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="proof__belt">
        <Marquee label="شعارات عملاء ماستري">
          {clientLogos.map((logo) => (
            <span className="proof-logo" key={logo.name} title={logo.name}>
              <img src={monoLogo(logo.src)} alt={logo.name} loading="lazy" decoding="async" />
            </span>
          ))}
        </Marquee>
      </div>

      <div className="ma-container">
        <Accreditations />
      </div>
    </section>
  )
}
