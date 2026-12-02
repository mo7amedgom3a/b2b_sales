import type { CSSProperties } from 'react'

type MonoLogoProps = {
  /** An off-white mono logo from `public/assets/logos/mono/` (its alpha is the logo shape). */
  src: string
  /** Company name for screen readers; omit when the name is printed next to the logo. */
  label?: string
  className?: string
}

/**
 * A client logo in one flat tone, like the logo belt in the proof band. The mono
 * file is used as a CSS mask filled with `currentColor`, so the same asset reads
 * on light and dark sections and follows the theme.
 */
export function MonoLogo({ src, label, className }: MonoLogoProps) {
  return (
    <span
      className={className ? `mono-logo ${className}` : 'mono-logo'}
      style={{ '--mono-logo': `url("${src}")` } as CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
