import { ArrowUpLeft, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { site } from '../content/ar'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/cx'

export type LandingLink = { label: string; href: string }

type LandingNavProps = {
  links: readonly LandingLink[]
  cross: LandingLink
  ctaHref?: string
  ctaLabel?: string
}

/**
 * The marketing nav, same chrome as the main site: logo lockup, inline links,
 * theme toggle, coral CTA, progress rail and the mobile sheet.
 */
export function LandingNav({ links, cross, ctaHref = '#booking', ctaLabel = 'احجز جلسة تشخيص' }: LandingNavProps) {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const { theme, toggle } = useTheme()

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="nav">
      <div className="ma-container nav__inner">
        <a className="nav__brand" href="/" aria-label={`${site.name} — الصفحة الرئيسية`}>
          <span className="nav__brand-lockup">
            <svg className="ma-logo" width="150" height="17" role="img" aria-label="Mastery Academy">
              <use href="#ma-logo" />
            </svg>
            <span className="nav__brand-sub" aria-hidden="true">أكاديمية المبيعات</span>
          </span>
          <span className="nav__b2b">الأعمال</span>
        </a>

        <nav className="nav__nav" aria-label="التنقل الرئيسي">
          <ul className="ma-nav__links nav__links">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ma-nav__actions nav__actions">
          <a className="lp-nav__cross" href={cross.href}>
            {cross.label}
            <ArrowUpLeft size={14} aria-hidden="true" />
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__theme"
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
          <span className="nav__sep" aria-hidden="true" />
          <a className="ma-btn ma-btn--primary ma-btn--sm nav__cta" href={ctaHref}>
            {ctaLabel}
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__menu"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div style={{ height: 2, overflow: 'hidden' }} aria-hidden="true">
        <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {open ? (
        <div className="nav__mobile" id="landing-menu">
          <div className="ma-container">
            <ul className="nav__mobile-list">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setOpen(false)}>
                    <span>{link.label}</span>
                    <ArrowUpLeft size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li>
                <a href={cross.href} onClick={() => setOpen(false)}>
                  <span>{cross.label}</span>
                  <ArrowUpLeft size={16} aria-hidden="true" />
                </a>
              </li>
            </ul>
            <div className="nav__mobile-actions">
              <a
                className={cn('ma-btn', 'ma-btn--primary', 'ma-btn--block')}
                href={ctaHref}
                onClick={() => setOpen(false)}
              >
                {ctaLabel}
              </a>
              <a className="ma-btn ma-btn--soft ma-btn--block" href={site.whatsappHref} target="_blank" rel="noopener noreferrer">
                واتساب
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
