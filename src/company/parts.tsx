import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { MessageCircle, Phone, Mail } from 'lucide-react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import type { Brand, Rep } from './api'
import { brandStyle, useBrandFont } from './brand'
import { initials, whatsappLink } from './format'

const YEAR = new Date().getFullYear()

/** Types the text once (one text node, so Arabic stays connected); instant under reduced motion. */
export function TypeIn({ text, className, delay = 350 }: { text: string; className?: string; delay?: number }) {
  const reduce = usePrefersReducedMotion()
  const [typed, setTyped] = useState({ text, count: 0 })
  const count = reduce ? text.length : typed.text === text ? typed.count : 0
  useEffect(() => {
    if (reduce) return
    let timer = 0
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        setTyped((prev) => {
          const n = prev.text === text ? prev.count : 0
          if (n >= text.length) {
            window.clearInterval(timer)
            return prev
          }
          return { text, count: n + 1 }
        })
      }, Math.max(28, Math.min(70, 1100 / Math.max(text.length, 1))))
    }, delay)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(timer)
    }
  }, [text, reduce, delay])
  const done = count >= text.length
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, count)}
        <span className={done ? 'cp-caret is-done' : 'cp-caret'} />
      </span>
    </span>
  )
}

export function RepCard({
  rep,
  message,
  tone = 'dark',
  avatar = true,
  showEmail = false,
}: {
  rep: Rep
  message: string
  tone?: 'dark' | 'light'
  avatar?: boolean
  showEmail?: boolean
}) {
  const wa = whatsappLink(rep.whatsapp ?? rep.phone, message)
  return (
    <div className={`cp-rep cp-rep--${tone}`}>
      <div className="cp-rep__who">
        {rep.photo_url ? (
          <img className="cp-rep__photo" src={rep.photo_url} alt={rep.name} width={56} height={56} loading="lazy" decoding="async" />
        ) : avatar ? (
          <span className="cp-rep__avatar" aria-hidden="true">
            {initials(rep.name)}
          </span>
        ) : null}
        <div>
          <div className="cp-rep__label">{rep.label || `${rep.title || 'خبير المبيعات'} المسؤول عن حسابكم`}</div>
          <div className="cp-rep__name">{rep.name}</div>
          {rep.email && showEmail ? (
            <a className="cp-rep__email" href={`mailto:${rep.email}`} dir="ltr">
              {rep.email}
            </a>
          ) : null}
        </div>
      </div>
      <div className="cp-rep__actions">
        {wa ? (
          <a className="cp-btn cp-btn--coral" href={wa} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} aria-hidden="true" /> واتساب
          </a>
        ) : null}
        {rep.phone ? (
          <a className="cp-btn cp-btn--ghost" href={`tel:${rep.phone.replace(/[^\d+]/g, '')}`}>
            <Phone size={17} aria-hidden="true" /> اتصال
          </a>
        ) : null}
        {!wa && !rep.phone && rep.email ? (
          <a className="cp-btn cp-btn--ghost" href={`mailto:${rep.email}`}>
            <Mail size={17} aria-hidden="true" /> البريد
          </a>
        ) : null}
      </div>
    </div>
  )
}

/** The company's logo next to ours (or its name when it has no logo yet). */
function CoBrand({ brand }: { brand: Brand }) {
  const [broken, setBroken] = useState(false)
  const name = brand.company ?? ''
  return (
    <span className="cp-cobrand">
      <span className="cp-cobrand__x" aria-hidden="true">
        ×
      </span>
      {brand.logo_url && !broken ? (
        <span className="cp-cobrand__logo">
          <img src={brand.logo_url} alt={name} onError={() => setBroken(true)} decoding="async" />
        </span>
      ) : (
        <span className="cp-cobrand__name">{name}</span>
      )}
    </span>
  )
}

export function Shell({ children, tag, brand }: { children: ReactNode; tag: string; brand?: Brand | null }) {
  useBrandFont(brand?.font)
  const branded = Boolean(brand?.primary)
  return (
    <div className={branded ? 'cp cp--branded' : 'cp'} dir="rtl" style={brandStyle(brand)}>
      <header className="cp-top">
        <div className="cp-wrap cp-top__inner">
          <span className="cp-top__brand">
            <svg className="ma-logo" width="132" height="15" role="img" aria-label="Mastery Academy">
              <use href="#ma-logo" />
            </svg>
            {brand && (brand.logo_url || brand.company) ? <CoBrand brand={brand} /> : <span className="cp-top__sub">أكاديمية المبيعات · الأعمال</span>}
          </span>
          <span className="cp-top__tag">{tag}</span>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="cp-foot">
        <div className="cp-wrap cp-foot__inner">
          <span>ماستري أكاديمي | الأعمال · جميع الحقوق محفوظة {YEAR}</span>
          <span>هذه الصفحة خاصة بكم ولا تُشارك علنًا</span>
        </div>
      </footer>
    </div>
  )
}
