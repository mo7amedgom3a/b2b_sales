import { ArrowRight } from 'lucide-react'
import { Reveal } from '../motion/Reveal'
import { Button } from '../ui/Button'

/** Closing conversion band for the direct page; it returns to the hero form. */
export function CloseBand() {
  return (
    <section className="section section--ink lp-close" aria-labelledby="lp-close-title">
      <div className="ma-container lp-close__inner">
        <Reveal>
          <div>
            <h2 id="lp-close-title">اعرف أين يقف فريقك</h2>
            <p>جلسة استشارية مع مستشار متخصص في قطاعك.</p>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <Button href="#booking" variant="primary" size="lg">
            احجز جلسة استشارية
            <ArrowRight className="btn-arrow icon-inline" size={20} aria-hidden="true" />
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
