import { video } from '../content/ar'
import { HeroVideoFrame, HeroVideoSpeakers } from '../sections/hero/HeroVideo'

/** The homepage film (on `/` it opens out of the hero on scroll), here as one glass panel. */
export function LiquidFilm() {
  return (
    <section className="lq-film" id="video" aria-labelledby="lq-film-title">
      <div className="ma-container">
        <div className="lq-film__panel em-glass em-reveal">
          <div className="lq-film__head">
            <span className="em-badge">
              <span className="em-badge__dot" aria-hidden="true" />
              {video.kicker}
            </span>
            <h2 className="lq-film__title" id="lq-film-title">
              {video.title}
            </h2>
            <p className="lq-film__line">{video.line}</p>
          </div>
          <HeroVideoFrame />
          <HeroVideoSpeakers />
        </div>
      </div>
    </section>
  )
}
