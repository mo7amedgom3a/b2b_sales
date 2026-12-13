import { useLayoutEffect, useRef } from 'react'
import { heroVisual } from '../../content/ar'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useInViewAutoplay } from '../../motion/useInViewAutoplay'
import { LaptopDashboard, PhoneDashboard } from './visual/DashboardScreens'
import { HeroBadges } from './visual/HeroBadges'
import { useDashboardCycle } from './visual/useDashboardCycle'

/**
 * The team photo (the page's LCP image) at 720 and 1241px. It renders at ~97vw
 * on phones (620 of the 640px narrow crop) and at most 620px wide elsewhere.
 * Keep in step with the preload in index.html.
 */
const TEAM_SRCSET = '/assets/hero/hero-sales-team-720.webp 720w, /assets/hero/hero-sales-team.webp 1241w'
const TEAM_SIZES = '(max-width: 660px) 97vw, 620px'

/** The composition is drawn once at 960×520 and scaled as one piece. */
const DESIGN = { w: 960, h: 520 } as const
/** Under this width, crop to the central 640px (frame + team) and drop the side badges. */
const NARROW = { below: 640, w: 640, shift: -160 } as const

/**
 * Hero product picture (ported from the Framer hero): rings, glow and the
 * Mastery mark behind a glass frame holding a live company dashboard
 * (laptop + phone on one clock), the team in front, four floating badges.
 * Everything animates with CSS; React only drives the dashboard's clock.
 */
export function HeroVisual({ priority = true }: { priority?: boolean } = {}) {
  const reduce = usePrefersReducedMotion()
  const { ref, paused } = useInViewAutoplay<HTMLElement>({ threshold: 0.15 })
  const stageRef = useRef<HTMLDivElement>(null)
  const { screen, tick, loading } = useDashboardCycle(paused, reduce)

  // Fit the fixed-size canvas to the available width (set before paint: no jump).
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const fit = () => {
      const width = stage.clientWidth
      if (!width) return
      const narrow = width < NARROW.below
      const scale = width / (narrow ? NARROW.w : DESIGN.w)
      stage.style.setProperty('--hv-s', scale.toFixed(4))
      stage.style.setProperty('--hv-x', `${narrow ? NARROW.shift : 0}px`)
      stage.dataset.narrow = narrow ? 'true' : 'false'
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  return (
    <figure className="hero-visual" ref={ref} data-paused={paused ? 'true' : 'false'}>
      <div className="hero-visual__stage" ref={stageRef}>
        <div className="hv-canvas">
          <div className="hv-glow" aria-hidden="true" />
          <div className="hv-ring hv-ring--outer" aria-hidden="true" />
          <div className="hv-ring hv-ring--inner" aria-hidden="true" />
          <svg className="hv-mark" viewBox="0 0 140.9 58.71" aria-hidden="true">
            <use href="#ma-mark" />
          </svg>

          <div className="hv-frame" aria-hidden="true">
            <div className="hv-frame__canvas">
              <div className="hv-frame__laptop">
                <LaptopDashboard screen={screen} tick={tick} loading={loading} reduce={reduce} />
              </div>
              <div className="hv-frame__phone">
                <PhoneDashboard screen={screen} tick={tick} loading={loading} reduce={reduce} />
              </div>
            </div>
          </div>

          <div className="hv-team">
            <img
              src="/assets/hero/hero-sales-team.webp"
              srcSet={TEAM_SRCSET}
              sizes={TEAM_SIZES}
              alt={heroVisual.alt}
              width="1241"
              height="634"
              fetchPriority={priority ? 'high' : 'auto'}
              loading={priority ? undefined : 'lazy'}
              decoding="async"
            />
          </div>

          <HeroBadges />
        </div>
      </div>

      <figcaption className="hero-visual__caption">
        <span aria-hidden="true" />
        {heroVisual.caption}
      </figcaption>
    </figure>
  )
}
