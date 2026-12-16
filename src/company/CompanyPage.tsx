import { lazy, Suspense, useEffect, useState } from 'react'
import { Sprite } from '../ui/Sprite'
import { loadCompanyPage, reportView } from './api'
import type { CompanyPage as Page, PageKind } from './api'
import { usePreview } from './preview'
import { Shell } from './parts'
import './company.css'

const OfferPage = lazy(() => import('./OfferPage'))
const OnboardingPage = lazy(() => import('./OnboardingPage'))

/** The training-needs form moved to the business site (public/_redirects sends its own address). */
const NEEDS_SITE = 'https://business.emasteryacademy.com'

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

const TITLES: Record<PageKind, string> = { offer: 'عرض السعر', onboarding: 'رحلة التهيئة', needs: 'تحليل الاحتياج' }
const TAGS: Record<PageKind, string> = { offer: 'عرض سعر مخصص', onboarding: 'رحلة التهيئة', needs: 'نموذج تحليل الاحتياج' }

/** /{slug}/{hash}[/onboarding]: loads the page and renders its kind. */
export default function CompanyPage({ hash, kind }: { hash: string; kind: PageKind }) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const loaded = state.status === 'ready' ? state.page : null
  // The dashboard's editor shows unsaved brand / copy / form changes live (?ma_preview=1).
  const { page, preview } = usePreview(loaded)
  useNoIndex(page ? `${TITLES[page.kind]} · ${page.company}` : 'ماستري أكاديمي | الأعمال')

  useEffect(() => {
    let alive = true
    void loadCompanyPage(hash).then((result) => {
      if (!alive) return
      if (result.ok && result.page.kind === 'needs') {
        window.location.replace(`${NEEDS_SITE}/${result.page.slug}/${result.page.hash}/needs${window.location.search}`)
        return
      }
      if (result.ok) {
        setState({ status: 'ready', page: result.page })
        if (!preview) reportView(hash)
      } else setState({ status: result.reason === 'not_found' ? 'missing' : 'error' })
    })
    return () => {
      alive = false
    }
  }, [hash, preview])

  // Canonical address: the API's slug, and the path of the page's real kind.
  useEffect(() => {
    if (!page) return
    const want = `/${page.slug}/${page.hash}${page.kind === 'offer' ? '' : `/${page.kind}`}`
    if (decodeURI(window.location.pathname.replace(/\/+$/, '')) !== decodeURI(want)) {
      window.history.replaceState(null, '', want + window.location.search)
    }
  }, [page])

  const tag = TAGS[page?.kind ?? kind]

  return (
    <>
      <Sprite />
      <Shell tag={tag} brand={page?.brand}>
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
          <Suspense fallback={<Skeleton />}>
            {page.kind === 'offer' ? <OfferPage page={page} /> : null}
            {page.kind === 'onboarding' ? <OnboardingPage page={page} /> : null}
          </Suspense>
        ) : null}
      </Shell>
    </>
  )
}
