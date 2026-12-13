import { useRef } from 'react'
import { ManageAcademy } from '../sections/AI'
import { Booking } from '../sections/Booking'
import { Footer } from '../sections/Footer'
import { Gaps } from '../sections/gaps/Gaps'
import { Proof } from '../sections/proof/Proof'
import { useScrollFx } from '../motion/useScrollFx'
import { useOffscreenPause } from '../motion/useOffscreenPause'
import { Sprite } from '../ui/Sprite'
import { HowSection } from './HowSection'
import { LandingHero } from './LandingHero'
import { LandingNav } from './LandingNav'
import { SuccessBand } from './SuccessBand'
import { useLandingMeta } from './useLandingMeta'
import { AccreditationsBand } from '../sections/proof/AccreditationsBand'

const navLinks = [
  { label: 'الفجوات', href: '#problem' },
  { label: 'الحل', href: '#how' },
  { label: 'الذكاء', href: '#ai' },
  { label: 'القصة', href: '#stories' },
] as const

const footerLinks = [
  { label: 'الفجوات', href: '#problem' },
  { label: 'الخطوات', href: '#how' },
  { label: 'الذكاء', href: '#ai' },
  { label: 'الجلسة', href: '#booking' },
] as const

/**
 * /minimal — the value-proposition cut: hero, proof, pain, the orbit, the AI
 * stage, the success story and the full booking form. (The offer curve was
 * removed on the client's request, 2026-12-02.)
 */
export default function MinimalLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)
  useOffscreenPause(rootRef)
  useLandingMeta(
    'ماستري أكاديمي — فريقك يخسر صفقات كانت لك',
    'نشخّص فجوات فريق المبيعات وخدمة العملاء، وندرّبه 15 دقيقة يومياً، ونقيس الأثر بمؤشرات واضحة. احجز جلسة استشارية.',
  )

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <LandingNav links={navLinks} cross={{ label: 'النموذج المباشر', href: '/direct' }} />
      <main id="main" ref={rootRef}>
        <LandingHero />
        <Proof />
        <Gaps />
        <HowSection />
        <ManageAcademy />
        <SuccessBand />
        <AccreditationsBand />
        <Booking />
      </main>
      <Footer links={footerLinks} />
    </>
  )
}
