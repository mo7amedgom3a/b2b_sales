import { ArrowLeft, Quote, SearchCheck, Trophy, TriangleAlert, Wrench } from 'lucide-react'
import { story } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { SecHead } from '../ui/SecHead'

/**
 * The SuccessStory content without the video/testimonial wall: the diagnostic
 * gap table and the measured results, animated by the same Reveal/data-fx
 * choreography as the full section.
 */
export function SuccessBand({ index = '05' }: { index?: string }) {
  const testimonial = story.testimonials[0]

  return (
    <section className="section story lp-success" id="stories" aria-labelledby="lp-success-title">
      <div className="ma-container">
        <SecHead index={index} title={story.title} lead={story.challenge} icon={Trophy} />

        <div className="story__grid">
          <Reveal>
            <div className="gap-table">
              <div className="gap-row gap-row--head">
                <span>
                  <SearchCheck aria-hidden="true" /> الفجوة التي كشفها التشخيص
                </span>
                <span>
                  <Wrench aria-hidden="true" /> الحل
                </span>
              </div>
              {story.rows.map(([gap, solution]) => (
                <div className="gap-row" key={gap} data-fx="rise">
                  <span className="gap-row__gap">
                    <TriangleAlert aria-hidden="true" />
                    {gap}
                  </span>
                  <span className="gap-row__solution">
                    <ArrowLeft className="gap-row__arrow" aria-hidden="true" />
                    {solution}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="story-results">
              <div>
                <p className="story-results__label">النتيجة — خلال 6 أشهر</p>
              </div>
              {story.results.map((result, resultIndex) => (
                <div className="story-result" key={result.label} data-fx="rise">
                  <div className="story-result__value" dir={resultIndex < 2 ? 'ltr' : 'rtl'}>
                    {result.value}
                  </div>
                  <div className="story-result__label">{result.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {testimonial ? (
          <Reveal delay={0.12}>
            <figure className="lp-quote">
              <Quote aria-hidden="true" />
              <blockquote>{testimonial.quote}</blockquote>
              <figcaption>
                {testimonial.name} — {testimonial.role}
              </figcaption>
            </figure>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
