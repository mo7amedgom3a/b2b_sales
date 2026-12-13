import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { homeSections } from './config/sections'
import { useSiteConfig } from './lib/siteConfig'
import { applySiteSections, numberSections } from './lib/siteConfigCore'
import { track } from './lib/tracking'
import { useOffscreenPause } from './motion/useOffscreenPause'
import { useScrollFx } from './motion/useScrollFx'

/** Section ids whose first view is tracked, keyed by the name used in the analytics spec. */
const VIEW_SECTIONS: Record<string, string> = {
  clients: 'proof',
  problem: 'problem',
  how: 'how',
  paths: 'paths',
  ai: 'ai',
  stories: 'stories',
  pricing: 'pricing',
  faq: 'faq',
  booking: 'booking',
}

/** One `section_view` per section per page view, once it reaches the upper 70% of the viewport. */
function useSectionViews(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    try {
      const seen = new Set<string>()
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const section = VIEW_SECTIONS[entry.target.id]
            observer.unobserve(entry.target)
            if (!section || seen.has(section)) continue
            seen.add(section)
            track('section_view', { section })
          }
        },
        { rootMargin: '0px 0px -30% 0px' },
      )
      for (const id of Object.keys(VIEW_SECTIONS)) {
        const node = root.querySelector(`section#${id}`)
        if (node) observer.observe(node)
      }
      return () => observer.disconnect()
    } catch {
      /* tracking is best effort */
    }
  }, [rootRef])
}

/**
 * Everything below the hero is one deferred chunk, so the first paint only pays for the hero.
 * Each section is its own lazy chunk; there is deliberately no Suspense here, so the page
 * commits all visible sections at once (App's boundary shows the skeleton meanwhile) and the
 * scroll layer and #anchors always see the full page.
 */
export default function Below() {
  const rootRef = useRef<HTMLDivElement>(null)
  // Build order first (prerender + first paint), then the dashboard's order once it arrives.
  const { sections } = useSiteConfig()
  const visible = useMemo(() => numberSections(applySiteSections(homeSections, sections)), [sections])
  useScrollFx(rootRef)
  useOffscreenPause(rootRef)
  useSectionViews(rootRef)

  return (
    <div className="below" ref={rootRef}>
      {visible.map(({ key, sectionIndex, Component }) => (
        <Component key={key} sectionIndex={sectionIndex} />
      ))}
    </div>
  )
}
