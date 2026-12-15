import { lazy, Suspense, useEffect, useState } from 'react'
import { Nav } from './sections/Nav'
import { Hero } from './sections/hero/Hero'
import { Footer } from './sections/Footer'
import { Sprite } from './ui/Sprite'
import { isPrerender } from './lib/prerender'

const Below = lazy(() => import('./Below'))
const MinimalLanding = lazy(() => import('./landings/MinimalLanding'))
const DirectLanding = lazy(() => import('./landings/DirectLanding'))
/** Rebrand sample: the homepage in the Liquid Glass design system (not indexed). */
const LiquidPage = lazy(() => import('./liquid/LiquidPage'))
/** Style sample: the homepage in the Classbase editorial-monochrome look (not indexed). */
const ClassbasePage = lazy(() => import('./classbase/ClassbasePage'))
/** Personalized company pages: /{slug}/{hash} (offer), /{slug}/{hash}/onboarding and /{slug}/{hash}/needs (never indexed). */
const CompanyPage = lazy(() => import('./company/CompanyPage'))

/** `/{slug}/{12-char hash}[/onboarding|/needs]` → the hash and page kind, else null. */
function companyRoute(path: string): { hash: string; kind: 'offer' | 'onboarding' | 'needs' } | null {
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 2 && /^[A-Za-z0-9]{12}$/.test(parts[1])) return { hash: parts[1], kind: 'offer' }
  if (parts.length === 3 && (parts[2] === 'onboarding' || parts[2] === 'needs') && /^[A-Za-z0-9]{12}$/.test(parts[1])) {
    return { hash: parts[1], kind: parts[2] }
  }
  return null
}

/** Indexed topic pages (see src/config/pages.json); each is its own chunk. */
const topicRoutes: Record<string, ReturnType<typeof lazy>> = {
  '/how': lazy(() => import('./topics/how/HowPage')),
  '/ai': lazy(() => import('./topics/ai/AiPage')),
  '/pricing': lazy(() => import('./topics/pricing/PricingPage')),
  '/paths': lazy(() => import('./topics/paths/PathsPage')),
}

function BelowFallback() {
  return (
    <div className="section section--tight">
      <div className="ma-container">
        <div className="boot-skeleton" aria-hidden="true" />
        <span className="sr-only">جارٍ تحميل بقية الصفحة…</span>
      </div>
    </div>
  )
}

/** The current main landing page. */
function HomePage() {
  // The prerender snapshot renders every section at once.
  const [showBelow, setShowBelow] = useState(isPrerender)

  useEffect(() => {
    if (isPrerender) return
    // Let the hero's JS and headline font win the first bandwidth window.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setShowBelow(true), { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(() => setShowBelow(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <Nav />
      <main id="main">
        <Hero />
        {showBelow ? (
          <Suspense fallback={<BelowFallback />}>
            <Below />
          </Suspense>
        ) : (
          <BelowFallback />
        )}
      </main>
      <Footer />
    </>
  )
}

function LandingFallback() {
  return (
    <div className="section section--tight">
      <div className="ma-container">
        <div className="boot-skeleton" style={{ minHeight: '60svh' }} aria-hidden="true" />
        <span className="sr-only">جارٍ تحميل الصفحة…</span>
      </div>
    </div>
  )
}

/**
 * Lightweight path router. Vite serves index.html for /minimal and /direct in
 * development; `public/_redirects` rewrites them to index.html on Pages.
 */
export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/minimal' || path.startsWith('/minimal/')) {
    return (
      <Suspense fallback={<LandingFallback />}>
        <MinimalLanding />
      </Suspense>
    )
  }

  const Topic = topicRoutes[path]
  if (Topic) {
    return (
      <Suspense fallback={<LandingFallback />}>
        <Topic />
      </Suspense>
    )
  }

  if (path === '/direct' || path.startsWith('/direct/')) {
    return (
      <Suspense fallback={<LandingFallback />}>
        <DirectLanding />
      </Suspense>
    )
  }

  if (path === '/sample_liqude') {
    return (
      <Suspense fallback={<LandingFallback />}>
        <LiquidPage />
      </Suspense>
    )
  }

  if (path === '/sample_classbase') {
    return (
      <Suspense fallback={<LandingFallback />}>
        <ClassbasePage />
      </Suspense>
    )
  }

  const company = companyRoute(path)
  if (company) {
    return (
      <Suspense fallback={<LandingFallback />}>
        <CompanyPage hash={company.hash} kind={company.kind} />
      </Suspense>
    )
  }

  return <HomePage />
}
