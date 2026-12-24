import { ArrowRight, CalendarCheck, Check, Link2, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { track } from '../lib/tracking'
import { Button } from '../ui/Button'
import type { AssessmentResult } from './api'
import { rememberResultToken } from './storage'

const RADIUS = 54
const LENGTH = 2 * Math.PI * RADIUS

type ResultProps = { result: AssessmentResult; slug: string; token: string }

export function Result({ result, slug, token }: ResultProps) {
  const { level, axes, priorities, cta } = result
  const [copied, setCopied] = useState<'' | 'done' | 'failed'>('')
  const url = `${window.location.origin}/assessments/${slug}/r/${token}`
  const priorityLabels = axes.filter((axis) => priorities.includes(axis.id)).map((axis) => axis.label)
  const phone = cta.whatsapp_number.replace(/\D/g, '')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied('done')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <div className="ma-container as-result">
      <section className="as-score" aria-labelledby="as-title">
        <div className="as-ring" role="img" aria-label={`الدرجة ${result.score} من 100`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="as-ring__track" cx="60" cy="60" r={RADIUS} />
            {result.score > 0 ? (
              <circle
                className="as-ring__fill"
                cx="60"
                cy="60"
                r={RADIUS}
                strokeDasharray={`${(LENGTH * result.score) / 100} ${LENGTH}`}
              />
            ) : null}
          </svg>
          <p aria-hidden="true">
            <strong>{result.score}</strong>
            <span>من 100</span>
          </p>
        </div>
        <div>
          <p className="as-kicker">
            {result.title}: {level.name}
          </p>
          <h1 id="as-title" tabIndex={-1}>
            {level.title}
          </h1>
          <p className="as-lead">{level.body}</p>
        </div>
      </section>

      <section className="as-block" aria-labelledby="as-axes">
        <h2 id="as-axes">درجتك في كل محور</h2>
        {priorityLabels.length ? (
          <p className="as-legend">
            <span className="as-legend__key" aria-hidden="true" />
            {priorityLabels.length > 1 ? 'ابدأ بهذين المحورين' : 'ابدأ بهذا المحور'}: {priorityLabels.join('، ')}
          </p>
        ) : null}
        <ul className="as-axes">
          {axes.map((axis) => (
            <li key={axis.id} data-priority={priorities.includes(axis.id) || undefined}>
              <span className="as-axes__label">{axis.label}</span>
              <span className="as-axes__band">{axis.band_label}</span>
              <span className="as-axes__plot">
                <span className="as-axes__bar" style={{ '--share': axis.percent / 100 } as CSSProperties} aria-hidden="true" />
                <span className="as-axes__value" dir="ltr">
                  {axis.percent}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="as-block" aria-labelledby="as-steps">
        <h2 id="as-steps">ابدأ بهذه الخطوات هذا الأسبوع</h2>
        <ol className="as-todo">
          {level.steps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        {level.solution ? (
          <p className="as-solution">
            <strong>الحل المقترح:</strong>{' '}
            {level.solution_url ? <a href={level.solution_url}>{level.solution}</a> : level.solution}
          </p>
        ) : null}
      </section>

      <section className="as-cta" aria-labelledby="as-cta">
        <h2 id="as-cta">{cta.title}</h2>
        <p>{cta.body}</p>
        <div className="as-actions">
          <Button
            href={cta.book_url}
            size="lg"
            onClick={() => {
              rememberResultToken(token)
              track('assessment_book_click', { assessment: slug, level: level.id })
            }}
          >
            <CalendarCheck aria-hidden="true" />
            {cta.book_label}
            <ArrowRight className="btn-arrow" aria-hidden="true" />
          </Button>
          {phone ? (
            <Button
              href={`https://wa.me/${phone}?text=${encodeURIComponent(cta.whatsapp_text)}`}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              variant="soft"
              onClick={() => track('assessment_whatsapp_click', { assessment: slug, level: level.id })}
            >
              <MessageCircle aria-hidden="true" />
              {cta.whatsapp_label}
            </Button>
          ) : null}
        </div>
      </section>

      <div className="as-share">
        <Button variant="ghost" onClick={() => void copy()}>
          {copied === 'done' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
          {copied === 'done' ? 'تم نسخ الرابط' : 'انسخ رابط النتيجة'}
        </Button>
        <p className="as-note" role="status">
          {copied === 'failed' ? (
            <span dir="ltr">{url}</span>
          ) : (
            'كل من يملك الرابط يمكنه رؤية النتيجة، دون بياناتك الشخصية.'
          )}
        </p>
      </div>
    </div>
  )
}
