import { useEffect, useRef } from 'react'
import { hero, video } from '../../content/ar'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { loadGsap, requestRefresh } from '../../motion/gsap'
import { HeroEmailCta } from './HeroEmailCta'
import { HeroRotator } from './HeroRotator'
import { HeroVideoFrame, HeroVideoSpeakers } from './HeroVideo'
import { HeroVisual } from './HeroVisual'
import { SectionCta } from '../../ui/SectionCta'

/**
 * One pinned stage. First screen: the claim, the CTA and the whole product
 * picture (team, dashboard, app) — compact enough to fit without cropping.
 * A scroll then crossfades that picture into the film: the copy and the visual
 * recede and blur, the video window rises out of the page and expands, and the
 * film's headline and speakers join it. Scrolling back reverses it.
 */
export function Hero() {
  const reduce = usePrefersReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track || reduce) return
    let cancelled = false
    let cleanup = () => {}

    void loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return
        const stage = track.querySelector<HTMLElement>('.hero__stage')
        const copy = track.querySelector<HTMLElement>('.hero__copy')
        const visual = track.querySelector<HTMLElement>('.hero-visual')
        const cinema = track.querySelector<HTMLElement>('.hero__cinema')
        const frame = track.querySelector<HTMLElement>('.hero__window')
        const swap = track.querySelector<HTMLElement>('.hero__swap')
        const speakers = track.querySelector<HTMLElement>('.hero__speakers')
        const glow = track.querySelector<HTMLElement>('.hero__glow')
        if (!stage || !copy || !visual || !cinema || !frame || !swap || !speakers) return

        const mm = gsap.matchMedia()
        mm.add({ phone: '(max-width: 767px)', wide: '(min-width: 768px)' }, (context) => {
          const { phone } = context.conditions as { phone: boolean; wide: boolean }

          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: track,
              start: () => `top top+=${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72}`,
              end: 'bottom bottom',
              scrub: phone ? 0.5 : 0.8,
              invalidateOnRefresh: true,
            },
          })

          // Opening picture: whole and sharp. The film is waiting just behind it.
          gsap.set(cinema, { autoAlpha: 0 })
          gsap.set(frame, {
            scale: phone ? 0.66 : 0.72,
            y: phone ? 22 : 48,
            transformOrigin: '50% 50%',
          })
          gsap.set([swap, speakers], { autoAlpha: 0, y: 20 })

          // Phones skip the blur: a scrubbed filter re-rasterizes the whole picture
          // (dashboard, badges, photo) every frame, which is what made the hero stutter.
          const recede = (amount: number) => (phone ? {} : { filter: `blur(${amount}px)` })
          timeline
            .to(copy, { autoAlpha: 0, y: phone ? -24 : -48, scale: 0.96, ...recede(7), duration: 0.38 }, 0)
            .to(visual, { autoAlpha: 0, y: 16, scale: 0.94, ...recede(5), duration: 0.38 }, 0.04)
            .fromTo(cinema, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, 0.12)
            .to(frame, { scale: 1, y: 0, duration: 1, ease: 'power2.inOut' }, 0.02)
            .fromTo(swap, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.45)
            .fromTo(
              speakers,
              { autoAlpha: 0, y: 20 },
              { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' },
              0.55,
            )
          if (glow) timeline.to(glow, phone ? { opacity: 0.35, duration: 0.8 } : { opacity: 0.35, scale: 1.2, duration: 0.8 }, 0)
          // Hold the settled film for a beat before the page moves on.
          timeline.to({}, { duration: 0.22 })
        })

        requestRefresh()
        cleanup = () => mm.revert()
      })
      .catch(() => {
        // Without GSAP the compact hero stays put; stack the film under it so it is not lost.
        track.classList.add('is-cinema-fallback')
      })

    return () => {
      cancelled = true
      cleanup()
      track.classList.remove('is-cinema-fallback')
    }
  }, [reduce])

  return (
    <section className="hero" id="top">
      <div className="hero__track" ref={trackRef}>
        <div className="hero__stage">
          <div className="hero__glow" aria-hidden="true" />

          <div className="ma-container hero__copy">
            <p className="hero__eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {hero.eyebrow}
            </p>
            <h1 className="hero__title">
              <span className="hero__title-main">{hero.title}</span>
              <HeroRotator phrases={hero.rotator} />
            </h1>
            <div className="hero__ctas">
              <HeroEmailCta />
            </div>
          </div>

          <HeroVisual />

          {/* The film, revealed on scroll. */}
          <div className="hero__cinema" id="video">
            <div className="hero__swap">
              <span className="hero-video__kicker">
                <span className="eyebrow__dot" aria-hidden="true" />
                {video.kicker}
              </span>
              <h2 className="hero-video__title">{video.title}</h2>
            </div>
            <div className="hero__window">
              <HeroVideoFrame />
            </div>
            <div className="ma-container hero__speakers">
              <HeroVideoSpeakers />
              <SectionCta place="hero_film" className="section-cta--hero" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
