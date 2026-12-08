import { lazy, Suspense, useEffect, useState } from 'react'
import { Sprite } from '../ui/Sprite'
import { loadCompanyPage, reportView } from './api'
import type { CompanyPage as Page } from './api'
import { Shell } from './parts'
import './company.css'

const OfferPage = lazy(() => import('./OfferPage'))
const OnboardingPage = lazy(() => import('./OnboardingPage'))

type State = { status: 'loading' } | { status: 'ready'; page: Page } | { status: 'missing' } | { status: 'error' }

/** Never index a personalized page, whatever the host headers say. */
function useNoIndex(title: string | null) {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previous = meta?.content ?? null
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'noindex, nofollow, noarchive'
    document.querySelectorAll('link[rel="canonical"]').forEach((link) => link.remove())
    return () => {
      if (meta && previous !== null) meta.content = previous
    }
  }, [])
  useEffect(() => {
    if (title) document.title = title
  }, [title])
}

function Skeleton() {
  return (
    <div className="cp-wrap cp-skel" aria-busy="true">
      <div className="cp-skel__bar" />
      <div className="cp-skel__bar cp-skel__bar--short" />
      <div className="cp-skel__block" />
      <span className="sr-only">جارٍ تجهيز صفحتكم…</span>
    </div>
  )
}

/** /{slug}/{hash}[/onboarding]: loads the page and renders the offer or the onboarding journey. */
export default function CompanyPage({ hash, kind }: { hash: string; kind: 'offer' | 'onboarding' }) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const page = state.status === 'ready' ? state.page : null
  useNoIndex(
    page ? (page.kind === 'offer' ? `عرض السعر · ${page.company}` : `رحلة التهيئة · ${page.company}`) : 'ماستري أكاديمي | الأعمال',
  )

  useEffect(() => {
    let alive = true
    void loadCompanyPage(hash).then((result) => {
      if (!alive) return
      if (result.ok) {
        setState({ status: 'ready', page: result.page })
        reportView(hash)
      } else setState({ status: result.reason === 'not_found' ? 'missing' : 'error' })
    })
    return () => {
      alive = false
    }
  }, [hash])

  // Canonical address: the API's slug, and the path of the page's real kind.
  useEffect(() => {
    if (!page) return
    const want = `/${page.slug}/${page.hash}${page.kind === 'onboarding' ? '/onboarding' : ''}`
    if (decodeURI(window.location.pathname.replace(/\/+$/, '')) !== decodeURI(want)) {
      window.history.replaceState(null, '', want + window.location.search)
    }
  }, [page])

  const tag = (page?.kind ?? kind) === 'offer' ? 'عرض سعر مخصص' : 'رحلة التهيئة'

  return (
    <>
      <Sprite />
      <Shell tag={tag}>
        {state.status === 'loading' ? <Skeleton /> : null}
        {state.status === 'missing' || state.status === 'error' ? (
          <section className="cp-wrap cp-missing">
            <h1>{state.status === 'missing' ? 'هذا الرابط غير متاح' : 'تعذّر تحميل الصفحة'}</h1>
            <p>
              {state.status === 'missing'
                ? 'قد يكون الرابط انتهى أو تم تحديثه. تواصلوا مع خبير المبيعات المسؤول عن حسابكم ويرسل لكم الرابط الجديد.'
                : 'حدث خلل مؤقت. حدّثوا الصفحة بعد لحظات.'}
            </p>
            <a className="cp-btn cp-btn--coral" href="mailto:business@emasteryacademy.com">
              تواصلوا معنا
            </a>
          </section>
        ) : null}
        {page ? (
          <Suspense fallback={<Skeleton />}>{page.kind === 'offer' ? <OfferPage page={page} /> : <OnboardingPage page={page} />}</Suspense>
        ) : null}
      </Shell>
    </>
  )
}
