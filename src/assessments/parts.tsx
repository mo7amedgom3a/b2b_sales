import type { ReactNode } from 'react'
import { topicPages } from '../config/pages'
import { LandingNav } from '../landings/LandingNav'
import { useLandingMeta } from '../landings/useLandingMeta'
import { Footer } from '../sections/Footer'
import { Button } from '../ui/Button'
import { Sprite } from '../ui/Sprite'

const links = topicPages.map((page) => ({ label: page.label, href: page.path }))

type ShellProps = {
  title: string
  description: string
  /** While answering: no menu or footer, only the logo and the way out. */
  focus?: boolean
  children: ReactNode
}

export function AssessmentShell({ title, description, focus = false, children }: ShellProps) {
  useLandingMeta(`${title} | ماستري أكاديمي`, description)
  return (
    <div className={focus ? 'as-page as-page--focus' : 'as-page'}>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      {focus ? (
        <header className="as-bar">
          <div className="ma-container as-bar__inner">
            <a href="/" aria-label="ماستري أكاديمي — الصفحة الرئيسية">
              <svg className="ma-logo" width="150" height="17" aria-hidden="true">
                <use href="#ma-logo" />
              </svg>
            </a>
            <span>{title}</span>
          </div>
        </header>
      ) : (
        <LandingNav links={links} cross={{ label: 'الصفحة الرئيسية', href: '/' }} ctaHref="/#booking" />
      )}
      <main id="main" className="as-main">
        {children}
      </main>
      {focus ? null : <Footer links={links} ctaHref="/#booking" />}
    </div>
  )
}

export function Loading() {
  return (
    <div className="ma-container as-narrow">
      <div className="boot-skeleton" aria-hidden="true" />
      <span className="sr-only">جارٍ التحميل…</span>
    </div>
  )
}

type MessageProps = { title: string; body: string; onRetry?: () => void }

export function Message({ title, body, onRetry }: MessageProps) {
  return (
    <div className="ma-container as-narrow as-message" role="status">
      <h1>{title}</h1>
      <p>{body}</p>
      {onRetry ? (
        <Button onClick={onRetry}>أعد المحاولة</Button>
      ) : (
        <Button href="/assessments" variant="secondary">
          كل التقييمات
        </Button>
      )}
    </div>
  )
}

export function MessagePage(props: MessageProps) {
  return (
    <AssessmentShell title={props.title} description={props.body}>
      <Message {...props} />
    </AssessmentShell>
  )
}
