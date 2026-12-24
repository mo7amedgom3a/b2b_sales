import { ArrowRight, Clock, ListChecks } from 'lucide-react'
import { Button } from '../ui/Button'
import { fetchAssessments } from './api'
import { countLabel, minutesLabel } from './format'
import { AssessmentShell, Loading, Message } from './parts'
import { LOAD_FAILED, useLoad } from './useLoad'

const TITLE = 'تقييمات مجانية لفرق المبيعات'
const LEAD = 'تقييمات قصيرة ومجانية تكشف نقاط القوة والفجوات في فريق مبيعاتك، مع توصيات عملية تبدأ بها هذا الأسبوع.'

export function AssessmentList() {
  const [state, retry] = useLoad(fetchAssessments)

  return (
    <AssessmentShell title={TITLE} description={LEAD}>
      <div className="ma-container as-list">
        <div className="as-head">
          <h1>{TITLE}</h1>
          <p>{LEAD}</p>
        </div>
        {state.status === 'loading' ? <Loading /> : null}
        {state.status === 'failed' || state.status === 'missing' ? <Message {...LOAD_FAILED} onRetry={retry} /> : null}
        {state.status === 'ready' && state.data.length === 0 ? (
          <p className="as-empty">لا توجد تقييمات منشورة حاليًا. عُد قريبًا.</p>
        ) : null}
        {state.status === 'ready' && state.data.length > 0 ? (
          <ul className="as-cards">
            {state.data.map((item) => (
              <li className="as-card" key={item.slug}>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <ul className="as-facts">
                  <li>
                    <ListChecks aria-hidden="true" />
                    {countLabel(item.questions)}
                  </li>
                  <li>
                    <Clock aria-hidden="true" />
                    {minutesLabel(item.minutes)}
                  </li>
                </ul>
                <Button href={`/assessments/${item.slug}`} ariaLabel={`ابدأ التقييم: ${item.title}`}>
                  ابدأ التقييم
                  <ArrowRight className="btn-arrow" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </AssessmentShell>
  )
}
