import { Accreditations } from './Accreditations'

/**
 * The academy's accreditations as their own band, lower on the page (manager,
 * 2026-12-13: moved out of the proof band near the top, to just before booking).
 */
export function AccreditationsBand() {
  return (
    <section className="section section--tight accr-band" aria-label="اعتمادات الأكاديمية">
      <div className="ma-container">
        <Accreditations />
      </div>
    </section>
  )
}
