import { ai, hero } from '../content/ar'
import { CbAgentScreen } from './CbAgentScreen'

/**
 * Classbase hero: a quiet live eyebrow, the big medium-weight headline (72px, line height 1.35),
 * one line of support, two pill buttons, then the self-running product screen on a big panel.
 */
export function CbHero() {
  return (
    <section className="cb-hero" id="top">
      <div className="cb-container cb-hero__copy">
        <p className="cb-eyebrow cb-reveal">
          <span className="cb-live__dot" aria-hidden="true" />
          {hero.eyebrow}
        </p>
        <h1 className="cb-hero__title cb-reveal">
          {hero.title}
          <br />
          {hero.rotator[0]}.
        </h1>
        <p className="cb-hero__lead cb-reveal">{ai.lead}</p>
        <div className="cb-hero__actions cb-reveal">
          <a className="cb-btn cb-btn--primary" href="#booking">
            {hero.primary}
          </a>
          <a className="cb-btn" href="#how">
            كيف نعمل
          </a>
        </div>
      </div>

      <div className="cb-container">
        <div className="cb-hero__panel cb-reveal">
          <CbAgentScreen />
        </div>
      </div>
    </section>
  )
}
