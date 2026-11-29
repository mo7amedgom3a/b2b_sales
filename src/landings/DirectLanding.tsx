import { useRef } from 'react'
import { ManageAcademy } from '../sections/AI'
import { Footer } from '../sections/Footer'
import { HeroVisual } from '../sections/hero/HeroVisual'
import { Offer } from '../sections/offer/Offer'
import { Proof } from '../sections/proof/Proof'
import { useScrollFx } from '../motion/useScrollFx'
import { Sprite } from '../ui/Sprite'
import { WhatsAppFab } from '../ui/WhatsAppFab'
import { CloseBand } from './CloseBand'
import { DirectHero } from './DirectHero'
import { HowSection } from './HowSection'
import { LandingNav } from './LandingNav'
import { SuccessBand } from './SuccessBand'
import { useLandingMeta } from './useLandingMeta'

const navLinks = [
  { label: 'المزايا', href: '#offer' },
  { label: 'الخطوات', href: '#how' },
  { label: 'الاعتمادات', href: '#clients' },
  { label: 'القصة', href: '#stories' },
] as const

const footerLinks = [
  { label: 'المزايا', href: '#offer' },
  { label: 'الخطوات', href: '#how' },
  { label: 'الاعتمادات', href: '#clients' },
  { label: 'القصة', href: '#stories' },
] as const

/**
 * /direct — form first. The booking card sits in the hero, then the offer
 * curve, the orbit, the AI stage, proof, the success story and a closing CTA
 * that returns to the hero form.
 */
export default function DirectLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)
  useLandingMeta(
    'ماستري أكاديمي — احجز جلسة تشخيص لفريقك',
    'احجز جلسة تشخيص مجانية لفريق المبيعات وخدمة العملاء، واخرج بخطة تدريب واضحة ومؤشرات تقيس الأثر.',
  )

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <LandingNav links={navLinks} cross={{ label: 'الصفحة الكاملة', href: '/minimal' }} />
      <main id="main" ref={rootRef}>
        <DirectHero />
        <section className="section section--tight lp-figure" aria-label="منصة ماستري من الداخل">
          <div className="ma-container">
            <HeroVisual priority={false} />
          </div>
        </section>
        <Offer sectionIndex="01" />
        <HowSection index="02" />
        <ManageAcademy />
        <Proof />
        <SuccessBand index="04" />
        <CloseBand />
      </main>
      <Footer links={footerLinks} />
      <WhatsAppFab />
    </>
  )
}
