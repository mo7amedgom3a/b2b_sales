import { clientLogos } from '../content/ar'
import { Marquee } from '../motion/Marquee'

/** Off-white, transparent copies of the client logos (public/assets/logos/mono). */
const monoLogo = (src: string) => src.replace('/assets/logos/', '/assets/logos/mono/')

/** Client logos straight under the hero, plain and grayscale with faded edges (no card). */
export function LiquidLogos() {
  return (
    <section className="lq-logos" id="clients" aria-labelledby="lq-logos-title">
      <div className="ma-container">
        <h2 className="lq-logos__title em-reveal" id="lq-logos-title">
          شركات تثق بماستري لتدريب فرق مبيعاتها
        </h2>
        <div className="lq-logos__belt em-reveal">
          <Marquee label="شعارات عملاء ماستري">
            {clientLogos.map((logo) => (
              <span className="proof-logo" key={logo.name} title={logo.name}>
                <img src={monoLogo(logo.src)} alt={logo.name} loading="lazy" decoding="async" />
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  )
}
