import { useEffect, useRef } from 'react'
import { homeSections } from '../config/sections'
import { useLandingMeta } from '../landings/useLandingMeta'
import { useScrollFx } from '../motion/useScrollFx'
import { Footer } from '../sections/Footer'
import { Sprite } from '../ui/Sprite'
import { LiquidFilm } from './LiquidFilm'
import { LiquidHero } from './LiquidHero'
import { LiquidLogos } from './LiquidLogos'
import { LiquidNav } from './LiquidNav'
import { LiquidProof } from './LiquidProof'
import { useReveal } from './useReveal'
import './liquid-tokens.css'
import './liquid.css'
import './liquid-skin.css'

/**
 * The homepage's sections after the proof band, numbered exactly as on `/` (see Below.tsx).
 * Proof is rebuilt as LiquidLogos + LiquidProof above them.
 */
const sections = homeSections
  .filter((section) => section.visible)
  .map((section, _, list) => {
    const position = list.filter((item) => item.numbered).indexOf(section)
    return { ...section, sectionIndex: position >= 0 ? String(position + 1).padStart(2, '0') : undefined }
  })
  .filter((section) => section.key !== 'proof')

function useLiquidDocument() {
  useEffect(() => {
    document.body.classList.add('lq-body')

    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, follow'
    document.head.appendChild(robots)

    return () => {
      document.body.classList.remove('lq-body')
      robots.remove()
    }
  }, [])
}

/** Sections set on a dark band in both themes (the Jisr rhythm of light and dark). */
const DARK_BANDS = new Set(['ai'])

/**
 * /sample_liqude — the homepage rebuilt in the eMastery Liquid Glass design system:
 * thick frosted glass over the fixed light-ribbon scene. A rebrand sample, not indexed.
 */
export default function LiquidPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  useLandingMeta(
    'ماستري أكاديمي | الأعمال — Liquid Glass (نموذج)',
    'نموذج لهوية ماستري أكاديمي الجديدة: زجاج سائل ثلاثي الأبعاد فوق ضوء المرجان.',
  )
  useLiquidDocument()
  useScrollFx(rootRef)
  useReveal(rootRef)

  return (
    <div className="lq-page" dir="rtl" data-motion="quiet" ref={rootRef}>
      <div className="lq-backdrop" aria-hidden="true" />

      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <LiquidNav />
      <main id="main">
        <LiquidHero />
        <LiquidLogos />
        <LiquidFilm />
        <LiquidProof />
        <div className="below">
          {sections.map(({ key, sectionIndex, Component }) =>
            DARK_BANDS.has(key) ? (
              <div className="lq-band lq-dark" key={key}>
                <Component sectionIndex={sectionIndex} />
              </div>
            ) : (
              <Component key={key} sectionIndex={sectionIndex} />
            ),
          )}
        </div>
      </main>
      {/* Dark in both themes, like both references' footers. */}
      <div className="lq-dark lq-footer">
        <Footer />
      </div>
    </div>
  )
}
