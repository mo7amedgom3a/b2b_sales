import { lazy, Suspense, useEffect, useRef } from 'react'
import type { ComponentType } from 'react'
import { homeSections } from '../config/sections'
import { video } from '../content/ar'
import { useLandingMeta } from '../landings/useLandingMeta'
import { Footer } from '../sections/Footer'
import { HeroVideoFrame, HeroVideoSpeakers } from '../sections/hero/HeroVideo'
import { Sprite } from '../ui/Sprite'
import { CbHero } from './CbHero'
import { CbNav } from './CbNav'
import { CbProof } from './CbProof'
import { useCbReveal } from './useCbReveal'
import './cb-tokens.css'
import './cb.css'
import './cb-skin.css'

/** Sections this page renders in its own version (same content, different layout). */
const PAGE_SECTIONS: Partial<Record<string, ComponentType<{ sectionIndex?: string }>>> = {
  how: lazy(() => import('./CbSections').then((mod) => ({ default: mod.CbHowWeWork }))),
  ai: lazy(() => import('./CbSections').then((mod) => ({ default: mod.CbAI }))),
}

/** The homepage's sections after the proof band, numbered exactly as on `/` (see Below.tsx). */
const sections = homeSections
  .filter((section) => section.visible)
  .map((section, _, list) => {
    const position = list.filter((item) => item.numbered).indexOf(section)
    return { ...section, sectionIndex: position >= 0 ? String(position + 1).padStart(2, '0') : undefined }
  })
  .filter((section) => section.key !== 'proof')
  // Compare and AI: the tile grids with mini demos instead of the home page's tabs.
  .map((section) => {
    const Component = PAGE_SECTIONS[section.key] ?? section.Component
    return { ...section, Component }
  })

function useClassbaseDocument() {
  useEffect(() => {
    document.body.classList.add('cb-body')
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)
    return () => {
      document.body.classList.remove('cb-body')
      robots.remove()
    }
  }, [])
}

/**
 * /sample_classbase — the homepage in the Classbase look (Classbase.txt): minimal monochrome
 * "editorial SaaS", white ground, hairlines, big soft panels, one brand gradient on the agent.
 * A style sample, not indexed.
 */
export default function ClassbasePage() {
  const rootRef = useRef<HTMLDivElement>(null)
  useLandingMeta(
    'ماستري أكاديمي | الأعمال — Classbase (نموذج)',
    'نموذج لهوية ماستري أكاديمي بأسلوب تحريري أحادي اللون: خطوط رفيعة، مساحات واسعة، ووكيل تدريب حي.',
  )
  useClassbaseDocument()
  useCbReveal(rootRef)

  return (
    <div className="cb-page" dir="rtl" data-motion="quiet" ref={rootRef}>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <CbNav />
      <main id="main">
        <CbHero />
        <CbProof />

        <section className="cb-film" id="video" aria-labelledby="cb-film-title">
          <div className="cb-container cb-film__grid">
            <div className="cb-film__copy cb-reveal">
              <p className="cb-label">{video.kicker}</p>
              <h2 className="cb-h2" id="cb-film-title">
                {video.title}
              </h2>
              <p className="cb-film__line">{video.line}</p>
              <HeroVideoSpeakers />
            </div>
            <div className="cb-film__panel cb-reveal">
              <HeroVideoFrame />
            </div>
          </div>
        </section>

        {/* The sections are lazy chunks: suspend here so the hero never waits on them. */}
        <Suspense fallback={<div className="cb-container cb-pending" aria-hidden="true" />}>
          <div className="below">
            {sections.map(({ key, sectionIndex, Component }) => (
              <Component key={key} sectionIndex={sectionIndex} />
            ))}
          </div>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
