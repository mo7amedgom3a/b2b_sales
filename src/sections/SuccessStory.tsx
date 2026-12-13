import { useCallback, useEffect, useRef, useState } from 'react'
import { story } from '../content/ar'
import { Reveal } from '../motion/Reveal'
import { ChevronLeft, ChevronRight, MessagesSquare, Quote, TrendingUp, Trophy } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { SecHead } from '../ui/SecHead'
import { Tag } from '../ui/Tag'
import { InlineVideo } from '../ui/InlineVideo'
import { MonoLogo } from '../ui/MonoLogo'
import { markBehavior, track } from '../lib/tracking'
import { SectionCta } from '../ui/SectionCta'

export function SuccessStory({ sectionIndex = '09' }: { sectionIndex?: string } = {}) {
  const [playing, setPlaying] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  // The side button starts the video in place and brings the frame into view.
  const play = () => {
    if (!playing) {
      track('story_video_play')
      markBehavior('story_video_watched')
    }
    setPlaying(true)
    frameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section className="section story" id="stories">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={story.title} lead={story.challenge} icon={Trophy} />

        <div className="story-video">
          <Reveal>
            <div ref={frameRef}>
              <InlineVideo
                className="story-video__frame"
                youtubeId={story.youtubeId}
                title={story.videoTitle}
                poster="/assets/testimonials/testimonial-cover.jpg"
                posterAlt="فريق الأصول العقارية في مقر العمل"
                playing={playing}
                onPlay={play}
                start={story.youtubeStart}
                label={story.videoTitle}
                fallback={story.videoNote}
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div>
              <Tag tone="cream">من العميل</Tag>
              <p className="story-quote" style={{ marginBlockStart: 14 }}>
                {story.quote}
              </p>
              <p className="story-company">
                <MonoLogo className="story-company__logo" src={story.quoteCompany.logo} />
                {story.quoteCompany.name}
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal className="story-results-row">
          <div className="story-results">
            <div>
              <p className="story-results__label">
                <TrendingUp aria-hidden="true" /> النتيجة — خلال 6 أشهر
              </p>
            </div>
            {story.results.map((result, index) => (
              <div className="story-result" key={result.label} data-fx="rise">
                <div className="story-result__value" dir={index < 2 ? 'ltr' : 'rtl'}>
                  {result.value}
                </div>
                <div className="story-result__label">{result.label}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="testimonials">
          <TestimonialCarousel />
        </div>

        <SectionCta place="stories" />
      </div>
    </section>
  )
}

type Testimonial = {
  quote: string
  name: string
  role: string
  initial: string
  tone: string
  company?: string
  logo?: string
}

/** Typed loosely so a future entry without a company logo still gets the initials avatar. */
const testimonials: readonly Testimonial[] = story.testimonials

/**
 * «آراء عملاء آخرين»: a row of cards moved one at a time by the arrows (and by swipe or
 * trackpad, which scroll-snap keeps on a card edge). Three per view on desktop, two on
 * tablets, one on phones. RTL-aware: «التالي» moves toward the reading end.
 */
function TestimonialCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    // In RTL scrollLeft runs 0 → negative, so compare magnitudes.
    const offset = Math.abs(track.scrollLeft)
    setEdges({ start: offset <= 2, end: offset + track.clientWidth >= track.scrollWidth - 2 })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    measure()
    track.addEventListener('scroll', measure, { passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => {
      track.removeEventListener('scroll', measure)
      observer.disconnect()
    }
  }, [measure])

  const move = (direction: 1 | -1) => {
    const track = trackRef.current
    const card = track?.firstElementChild as HTMLElement | null
    if (!track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const rtl = getComputedStyle(track).direction === 'rtl'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: (rtl ? -1 : 1) * direction * (card.offsetWidth + gap), behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div className="testimonials__head">
        <h3>
          <MessagesSquare aria-hidden="true" />
          {story.testimonialsTitle}
        </h3>
        <div className="testimonials__nav">
          <button
            type="button"
            className="testimonials__arrow"
            onClick={() => move(-1)}
            disabled={edges.start}
            aria-label="الرأي السابق"
            aria-controls="testimonials-track"
          >
            <ChevronRight className="testimonials__arrow-icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="testimonials__arrow"
            onClick={() => move(1)}
            disabled={edges.end}
            aria-label="الرأي التالي"
            aria-controls="testimonials-track"
          >
            <ChevronLeft className="testimonials__arrow-icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="testimonials__track"
        id="testimonials-track"
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={story.testimonialsTitle}
        tabIndex={0}
      >
        {testimonials.map((item, index) => (
          <article
            className="testimonial"
            key={item.name}
            aria-roledescription="slide"
            aria-label={`${index + 1} من ${testimonials.length}`}
          >
            <span className="testimonial__mark" aria-hidden="true">
              <Quote />
            </span>
            <p className="testimonial__quote">{item.quote}</p>
            <div className="testimonial__person">
              {item.logo ? (
                <MonoLogo className="testimonial__logo" src={item.logo} label={item.company ?? item.name} />
              ) : (
                <Avatar initial={item.initial} tone={item.tone} size={36} />
              )}
              <div>
                <div className="testimonial__name">{item.name}</div>
                <div className="testimonial__role">{item.role}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
