import { useRef } from 'react'
import { homeSections } from './config/sections'
import { useScrollFx } from './motion/useScrollFx'

/** Visible sections with their running SecHead number ('01', '02', …), fixed at load. */
const visible = homeSections
  .filter((section) => section.visible)
  .map((section, _, list) => {
    const position = list.filter((item) => item.numbered).indexOf(section)
    return { ...section, sectionIndex: position >= 0 ? String(position + 1).padStart(2, '0') : undefined }
  })

/**
 * Everything below the hero is one deferred chunk, so the first paint only pays for the hero.
 * Each section is its own lazy chunk; there is deliberately no Suspense here, so the page
 * commits all visible sections at once (App's boundary shows the skeleton meanwhile) and the
 * scroll layer and #anchors always see the full page.
 */
export default function Below() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollFx(rootRef)

  return (
    <div className="below" ref={rootRef}>
      {visible.map(({ key, sectionIndex, Component }) => (
        <Component key={key} sectionIndex={sectionIndex} />
      ))}
    </div>
  )
}
