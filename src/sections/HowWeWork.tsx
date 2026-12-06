import { Clock, Radio, Scale, Sparkles, Truck, Workflow } from 'lucide-react'
import { how } from '../content/ar'
import { useCardStack } from '../motion/useCardStack'
import { Reveal } from '../motion/Reveal'
import { LearnMore } from '../ui/LearnMore'
import { SecHead } from '../ui/SecHead'
import { DemoTable } from './demo/DemoTable'
import { CompareProcess } from './how/compare/CompareProcess'

const deliveryIcons = { clock: Clock, live: Radio, spark: Sparkles } as const
export function HowWeWork({ sectionIndex = '04' }: { sectionIndex?: string } = {}) {
  const deliveryRef = useCardStack<HTMLDivElement>({ breakpoint: 767 })

  return (
    <section className="section how" id="how">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={how.title} lead={how.lead} icon={Workflow} />

        {/* The five-pillar strip (HowPillars) was removed on the client's request (2026-12-02).
            The four-step orbit (HowOrbit) gave way to the platform table (2026-12-03). */}
        <DemoTable frameClassName="how-demo focus-glow" />

        <div className="delivery">
          <div className="delivery__head">
            <h3>
              <Truck aria-hidden="true" />
              {how.deliveryTitle}
            </h3>
          </div>
          <div className="delivery__grid stack" ref={deliveryRef}>
            {how.delivery.map((item, index) => {
              const Icon = deliveryIcons[item.icon]
              return (
                <div className="stack__item" key={item.title}>
                  <Reveal className="stack__card" delay={index * 0.05}>
                    <article className="delivery-card">
                      <span className="delivery-card__icon">
                        <Icon aria-hidden="true" />
                      </span>
                      <h4>{item.title}</h4>
                      <p>{item.body}</p>
                    </article>
                  </Reveal>
                </div>
              )
            })}
          </div>
        </div>

        <div className="compare">
          <div className="compare__head">
            <h3>
              <Scale aria-hidden="true" />
              {how.compareTitle}
            </h3>
          </div>

          <CompareProcess />
        </div>

        <LearnMore page="how" />
      </div>
    </section>
  )
}
