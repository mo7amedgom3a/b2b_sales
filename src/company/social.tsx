import { Globe } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Mastery's official accounts (same list as the storefront's Organization `sameAs`,
 * mastery-front/src/config/site.ts). Only accounts the brand controls: add TikTok here once its
 * handle is confirmed.
 */
const ACCOUNTS: { key: string; label: string; url: string }[] = [
  { key: 'site', label: 'الموقع', url: 'https://emasteryacademy.com' },
  { key: 'instagram', label: 'Instagram', url: 'https://instagram.com/emasteryacademy' },
  { key: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/emasteryacademy' },
  { key: 'x', label: 'X', url: 'https://x.com/emasteryacademy' },
  { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/emasteryacademy' },
  { key: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/c/eMasteryAcademy' },
]

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    {children}
  </svg>
)

const ICONS: Record<string, ReactNode> = {
  site: <Globe size={20} aria-hidden="true" />,
  instagram: svg(
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </g>,
  ),
  facebook: svg(<path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" />),
  x: svg(<path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />),
  linkedin: svg(<path fill="currentColor" d="M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3V9zm6 0h2.9v1.7h.1c.4-.8 1.4-1.9 3.1-1.9 3.2 0 3.9 2.1 3.9 4.9V21h-3v-6.4c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9V9z" />),
  youtube: svg(<path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />),
  tiktok: svg(<path fill="currentColor" d="M16.6 3c.3 2.2 1.7 3.8 3.9 4v3.1a7 7 0 0 1-3.9-1.2v6.3a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.2a2.6 2.6 0 1 0 1.8 2.5V3h3.1z" />),
}

/** «تعرّف أكثر على ماستري»: the site and Mastery's social accounts. */
export function MasterySocial({ title = 'تعرّف أكثر على ماستري' }: { title?: string }) {
  return (
    <nav className="cp-social" aria-label={title}>
      <p className="cp-social__title">{title}</p>
      <ul className="cp-social__list">
        {ACCOUNTS.map((a) => (
          <li key={a.key}>
            <a className="cp-social__link" href={a.url} target="_blank" rel="noopener noreferrer" aria-label={a.label} title={a.label}>
              {ICONS[a.key]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
