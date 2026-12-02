import { useRef } from 'react'
import type { ReactNode } from 'react'
import { topicPage, topicPages } from '../config/pages'
import type { TopicKey } from '../config/pages'
import { useScrollFx } from '../motion/useScrollFx'
import { Footer } from '../sections/Footer'
import { Sprite } from '../ui/Sprite'
import { WhatsAppFab } from '../ui/WhatsAppFab'
import { LandingNav } from './LandingNav'
import { useLandingMeta } from './useLandingMeta'

/** Every topic page links to the others; the cross-link returns home. */
const links = topicPages.map((page) => ({ label: page.label, href: page.path }))

/**
 * Shared chrome for the indexed topic pages (/how, /ai, /paths, /pricing):
 * landing nav, scroll effects, footer and WhatsApp button, plus the page's
 * title and description from pages.json.
 */
export function TopicShell({ page, children }: { page: TopicKey; children: ReactNode }) {
  const meta = topicPage(page)
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)
  useLandingMeta(meta.title, meta.description)

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <LandingNav links={links} cross={{ label: 'الصفحة الرئيسية', href: '/' }} />
      <main id="main" className="tp-page" data-topic={page} ref={rootRef}>
        {children}
      </main>
      <Footer links={links} />
      <WhatsAppFab />
    </>
  )
}
