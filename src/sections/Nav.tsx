import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpLeft, Bot, CircleHelp, Package, Route, Trophy } from 'lucide-react'
import { navLinks, site } from '../content/ar'
import { useActiveSection } from '../hooks/useActiveSection'
import { useMobileMenu } from '../hooks/useMobileMenu'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/cx'
import { track } from '../lib/tracking'
import { NavSheet } from '../ui/NavSheet'
import { AnimateIcon, AnimatedMenu, AnimatedMoon, AnimatedSun, AnimatedX } from '../ui/animated-icons'

const SECTION_IDS = ['paths', 'ai', 'stories', 'pricing', 'faq'] as const

const linkIcons = {
  '#paths': Route,
  '#ai': Bot,
  '#stories': Trophy,
  '#pricing': Package,
  '#faq': CircleHelp,
} as const

export function Nav() {
  const headerRef = useRef<HTMLElement>(null)
  const { open, mounted, top, toggle: toggleMenu, close } = useMobileMenu(headerRef)
  const [progress, setProgress] = useState(0)
  const { theme, toggle } = useTheme()
  const active = useActiveSection(SECTION_IDS)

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

  return (
    <header className="nav" ref={headerRef}>
      <div className="ma-container nav__inner">
        <a className="nav__brand" href="#top" aria-label={`${site.name} — أكاديمية المبيعات`}>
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
            {navLinks.map((link) => {
              const Icon = linkIcons[link.href as keyof typeof linkIcons] ?? Route
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={active === link.href.slice(1) ? 'page' : undefined}
                    onClick={() => {
                      track('nav_click', { target: link.href.replace(/^#/, '') })
                      close()
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ma-nav__actions nav__actions">
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__theme"
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? (
              <AnimateIcon animateOnHover>
                <AnimatedSun size={20} />
              </AnimateIcon>
            ) : (
              <AnimateIcon animateOnHover>
                <AnimatedMoon size={20} />
              </AnimateIcon>
            )}
          </button>
          <span className="nav__sep" aria-hidden="true" />
          <a
            className="ma-btn ma-btn--primary ma-btn--sm nav__cta"
            href="#booking"
            onClick={() => track('nav_click', { target: 'booking' })}
          >
            احجز جلسة استشارية
          </a>
          <button
            className="ma-btn ma-btn--bare ma-btn--icon nav__menu"
            type="button"
            onClick={toggleMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            {open ? (
              <AnimateIcon animateOnHover>
                <AnimatedX size={22} />
              </AnimateIcon>
            ) : (
              <AnimateIcon animateOnHover>
                <AnimatedMenu size={22} />
              </AnimateIcon>
            )}
          </button>
        </div>
      </div>

      <div style={{ height: 2, overflow: 'hidden' }} aria-hidden="true">
        <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {mounted ? (
        <NavSheet id="mobile-menu" open={open} top={top} onClose={close}>
          <ul className="nav__mobile-list">
            {navLinks.map((link, index) => {
              const Icon = linkIcons[link.href as keyof typeof linkIcons] ?? Route
              return (
                <li key={link.href} style={{ '--i': index } as CSSProperties}>
                  <a
                    href={link.href}
                    onClick={() => {
                      track('nav_click', { target: link.href.replace(/^#/, '') })
                      close()
                    }}
                  >
                    <Icon aria-hidden="true" />
                    <span>{link.label}</span>
                    <ArrowUpLeft size={16} aria-hidden="true" />
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="nav__mobile-actions" style={{ '--i': navLinks.length } as CSSProperties}>
            <a
              className={cn('ma-btn', 'ma-btn--primary', 'ma-btn--block')}
              href="#booking"
              onClick={() => {
                track('nav_click', { target: 'booking' })
                close()
              }}
            >
              احجز جلسة استشارية
            </a>
          </div>
        </NavSheet>
      ) : null}
    </header>
  )
}
