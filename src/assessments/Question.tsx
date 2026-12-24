import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '../ui/Button'
import type { Assessment } from './api'

type QuestionProps = {
  question: Assessment['questions'][number]
  index: number
  total: number
  value: string
  onAnswer: (optionId: string) => void
  onNext: () => void
  onBack: () => void
}

/**
 * One question per screen. A tap or click moves on by itself after a short beat; the keyboard does
 * not, because the arrow keys select every option on the way: there «التالي» moves on.
 */
export function Question({ question, index, total, value, onAnswer, onNext, onBack }: QuestionProps) {
  const pointer = useRef(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const next = () => {
    window.clearTimeout(timer.current)
    onNext()
  }
  const choose = (optionId: string) => {
    onAnswer(optionId)
    window.clearTimeout(timer.current)
    if (pointer.current) timer.current = window.setTimeout(onNext, 320)
    pointer.current = false
  }

  return (
    <form
      className="ma-container as-narrow as-question"
      onSubmit={(event) => {
        event.preventDefault()
        if (value) next()
      }}
    >
      <div className="as-progress">
        <div className="as-progress__row">
          <span>
            السؤال {index + 1} من {total}
          </span>
          {question.axis_label ? <span>{question.axis_label}</span> : null}
        </div>
        <div
          className="as-progress__track"
          role="progressbar"
          aria-label="تقدّمك في التقييم"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + 1}
        >
          <span style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      </div>

      <div role="radiogroup" aria-labelledby="as-title" className="as-options-wrap">
        <h1 id="as-title" tabIndex={-1}>
          {question.label}
        </h1>
        <div className="as-options">
          {question.options.map((option) => (
            <label
              className="as-option"
              key={option.id}
              data-checked={option.id === value || undefined}
              onPointerDown={() => {
                pointer.current = true
              }}
            >
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={option.id === value}
                onKeyDown={() => {
                  pointer.current = false
                }}
                onChange={() => choose(option.id)}
              />
              <span className="as-option__mark" aria-hidden="true">
                <Check />
              </span>
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="as-steps">
        <Button variant="ghost" onClick={onBack}>
          السابق
        </Button>
        <Button type="submit" disabled={!value}>
          التالي
          <ArrowRight className="btn-arrow" aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}
