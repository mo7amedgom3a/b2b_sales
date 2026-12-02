import type { CSSProperties, ReactNode } from 'react'

type NavSheetProps = {
  id: string
  open: boolean
  /** Viewport y where the header ends; the sheet and its backdrop start there. */
  top: number
  onClose: () => void
  children: ReactNode
}

/** The phone menu: a sheet fixed under the header that slides down, over a dimmed page. */
export function NavSheet({ id, open, top, onClose, children }: NavSheetProps) {
  const state = open ? 'open' : 'closed'
  const style = { '--sheet-top': `${top}px` } as CSSProperties
  return (
    <>
      <div className="nav__backdrop" data-state={state} style={style} onClick={onClose} aria-hidden="true" />
      <div className="nav__mobile" id={id} data-state={state} style={style}>
        <div className="ma-container">{children}</div>
      </div>
    </>
  )
}
