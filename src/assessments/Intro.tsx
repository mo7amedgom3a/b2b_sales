import { ArrowRight, Check, Clock, ListChecks } from 'lucide-react'
import { Button } from '../ui/Button'
import type { Assessment } from './api'
import { countLabel, minutesLabel } from './format'

type IntroProps = {
  assessment: Assessment
  /** Answers already given in an unfinished attempt. */
  answered: number
  onBegin: () => void
  /** Set when this device has a finished attempt. */
  onShowResult?: () => void
}

export function Intro({ assessment, answered, onBegin, onShowResult }: IntroProps) {
  const { intro, questions } = assessment
  const resuming = answered > 0
  return (
    <section className="ma-container as-intro" aria-labelledby="as-title">
      <div className="as-intro__copy">
        <p className="as-kicker">{assessment.title}</p>
        <h1 id="as-title" tabIndex={-1}>
          {intro.title}
        </h1>
        <p className="as-lead">{intro.subtitle}</p>
        <ul className="as-facts">
          <li>
            <ListChecks aria-hidden="true" />
            {countLabel(questions.length)}
          </li>
          <li>
            <Clock aria-hidden="true" />
            {minutesLabel(assessment.minutes)}
          </li>
        </ul>
        <div className="as-actions">
          {onShowResult ? (
            <>
              <Button size="lg" onClick={onShowResult}>
                اعرض نتيجتي السابقة
              </Button>
              <Button size="lg" variant="soft" onClick={onBegin}>
                أعد التقييم
              </Button>
            </>
          ) : (
            <Button size="lg" onClick={onBegin}>
              {resuming ? 'أكمل التقييم' : intro.button}
              <ArrowRight className="btn-arrow" aria-hidden="true" />
            </Button>
          )}
        </div>
        {resuming ? (
          <p className="as-note">
            أجبت عن {answered} من {questions.length}، وإجاباتك محفوظة على هذا الجهاز.
          </p>
        ) : intro.trust ? (
          <p className="as-note">{intro.trust}</p>
        ) : null}
      </div>
      {intro.benefits.length ? (
        <div className="as-benefits">
          <h2>ماذا ستحصل عليه؟</h2>
          <ul>
            {intro.benefits.map((benefit) => (
              <li key={benefit}>
                <Check aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
