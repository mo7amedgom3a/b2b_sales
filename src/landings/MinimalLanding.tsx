import { useRef } from 'react'
import { ManageAcademy } from '../sections/AI'
import { Booking } from '../sections/Booking'
import { Footer } from '../sections/Footer'
import { Gaps } from '../sections/gaps/Gaps'
import { Offer } from '../sections/offer/Offer'
import { Proof } from '../sections/proof/Proof'
import { useScrollFx } from '../motion/useScrollFx'
import { Sprite } from '../ui/Sprite'
import { WhatsAppFab } from '../ui/WhatsAppFab'
import { HowSection } from './HowSection'
import { LandingHero } from './LandingHero'
import { LandingNav } from './LandingNav'
import { SuccessBand } from './SuccessBand'
import { useLandingMeta } from './useLandingMeta'

const navLinks = [
  { label: 'الفجوات', href: '#problem' },
  { label: 'الحل', href: '#offer' },
  { label: 'الذكاء', href: '#ai' },
  { label: 'القصة', href: '#stories' },
] as const

const footerLinks = [
  { label: 'الفجوات', href: '#problem' },
  { label: 'الحل', href: '#offer' },
  { label: 'الخطوات', href: '#how' },
  { label: 'الجلسة', href: '#booking' },
] as const

/**
 * /minimal — the value-proposition cut: hero, proof, pain, the living offer
 * curve, the orbit, the AI stage, the success story and the full booking form.
 */
export default function MinimalLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)
  useLandingMeta(
    'ماستري أكاديمي — فريقك يخسر صفقات ليست خاسرة',
    'نشخّص فجوات فريق المبيعات وخدمة العملاء، وندرّبه 15 دقيقة يومياً، ونقيس الأثر بمؤشرات واضحة. احجز جلسة تشخيص مجانية.',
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
        <Gaps sectionIndex="01" />
        <Offer sectionIndex="02" />
        <HowSection index="03" />
        <ManageAcademy />
        <SuccessBand index="05" />
        <Booking />
      </main>
      <Footer links={footerLinks} />
      <WhatsAppFab />
    </>
  )
}
