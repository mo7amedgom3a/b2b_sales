import type { ReactNode, SVGProps } from 'react'

/**
 * The header's animated icons (sun, moon, menu, close) in plain SVG + CSS.
 * They move like the `motion` versions in animated-icons.tsx, but the header is
 * on the first screen: keeping `motion` out of it keeps ~130 kB of script out
 * of the first load. The motion lives in components.css (`.nav-ico`).
 */
type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number }

/** Hover / focus wrapper; CSS animates the icon inside it. */
export function NavIconHover({ children }: { children: ReactNode }) {
  return <span className="anim-icon nav-ico-hover">{children}</span>
}

function Svg({ size = 18, className, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `anim-svg nav-ico ${className}` : 'anim-svg nav-ico'}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle className="nav-ico__core" cx="12" cy="12" r="4" />
      <g className="nav-ico__rays">
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </g>
    </Svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g className="nav-ico__moon">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </g>
    </Svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path className="nav-ico__bar nav-ico__bar--top" d="M4 6h16" />
      <path className="nav-ico__bar nav-ico__bar--mid" d="M4 12h16" />
      <path className="nav-ico__bar nav-ico__bar--bottom" d="M4 18h16" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g className="nav-ico__x">
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </g>
    </Svg>
  )
}
