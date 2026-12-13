import { useRef } from 'react'
import { ManageAcademy } from '../sections/AI'
import { Footer } from '../sections/Footer'
import { HeroVisual } from '../sections/hero/HeroVisual'
import { Proof } from '../sections/proof/Proof'
import { useScrollFx } from '../motion/useScrollFx'
import { useOffscreenPause } from '../motion/useOffscreenPause'
import { Sprite } from '../ui/Sprite'
import { CloseBand } from './CloseBand'
import { DirectHero } from './DirectHero'
import { LandingNav } from './LandingNav'
import { SuccessBand } from './SuccessBand'
import { useLandingMeta } from './useLandingMeta'
import { AccreditationsBand } from '../sections/proof/AccreditationsBand'

const navLinks = [
  { label: 'المنصة', href: '#platform' },
  { label: 'الذكاء', href: '#ai' },
  { label: 'الاعتمادات', href: '#clients' },
  { label: 'القصة', href: '#stories' },
] as const

const footerLinks = [
  { label: 'المنصة', href: '#platform' },
  { label: 'الذكاء', href: '#ai' },
  { label: 'الاعتمادات', href: '#clients' },
  { label: 'القصة', href: '#stories' },
] as const

/**
 * /direct — form first. The booking card sits in the hero, then the platform
 * demo, the AI stage, proof, the success story and a closing CTA that returns
 * to the hero form. (The offer curve and the four-step orbit were removed on
 * the client's request, 2026-12-02.)
 */
export default function DirectLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)
  useOffscreenPause(rootRef)
  useLandingMeta(
    'ماستري أكاديمي — احجز جلسة استشارية لفريقك',
    'احجز جلسة استشارية لفريق المبيعات وخدمة العملاء، واخرج بخطة تدريب واضحة ومؤشرات تقيس الأثر.',
  )

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <LandingNav links={navLinks} cross={{ label: 'الصفحة الكاملة', href: '/' }} />
      <main id="main" ref={rootRef}>
        <DirectHero />
        <section className="section section--tight lp-figure" id="platform" aria-label="منصة ماستري من الداخل">
          <div className="ma-container">
            <HeroVisual priority={false} />
          </div>
        </section>
        <ManageAcademy />
        <Proof />
        <SuccessBand />
        <AccreditationsBand />
        <CloseBand />
      </main>
      <Footer links={footerLinks} />
    </>
  )
}
