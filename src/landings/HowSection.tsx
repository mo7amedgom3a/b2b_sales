import { Workflow } from 'lucide-react'
import { how } from '../content/ar'
import { SecHead } from '../ui/SecHead'
import { DemoTable } from '../sections/demo/DemoTable'

/** The platform table from the main site's How section, reused as a compact process section. */
export function HowSection({ index = '03' }: { index?: string }) {
  return (
    <section className="section how lp-how" id="how" aria-label="من التشخيص إلى الأثر">
      <div className="ma-container">
        <SecHead index={index} title={how.title} lead={how.lead} icon={Workflow} />
        <DemoTable frameClassName="how-demo focus-glow" />
      </div>
    </section>
  )
}
