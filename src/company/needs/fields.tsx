import { motion, useReducedMotion } from 'motion/react'
import { Check, Info, Sparkles, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { IMPORTANCE, IMPORTANCE_LABELS, OTHER } from './logic'
import type { Answers, Question } from './logic'

type FieldProps = {
  q: Question
  answers: Answers
  error?: string
  disabled?: boolean
  set: (id: string, value: unknown) => void
}

const ease = [0.22, 1, 0.36, 1] as const

function Label({ q, htmlFor }: { q: Question; htmlFor?: string }) {
  const Tag = htmlFor ? 'label' : 'span'
  return (
    <div className="nd-q__head">
      <Tag className="nd-q__label" {...(htmlFor ? { htmlFor } : { id: `${q.id}-label` })}>
        {q.code ? <span className="nd-q__code">{q.code}</span> : null}
        <span>{q.label}</span>
        {q.required ? (
          <span className="nd-q__req" aria-label="مطلوب">
            *
          </span>
        ) : null}
      </Tag>
      {q.optional ? <span className="nd-q__opt">اختياري</span> : null}
      {q.hint ? <span className="nd-q__hint">{q.hint}</span> : null}
    </div>
  )
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return (
    <motion.p className="nd-q__error" id={`${id}-error`} role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
      {error}
    </motion.p>
  )
}

function Frame({ q, error, children, htmlFor }: { q: Question; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className={error ? 'nd-q is-invalid' : 'nd-q'} data-q={q.id}>
      <Label q={q} htmlFor={htmlFor} />
      {children}
      <ErrorText id={q.id} error={error} />
    </div>
  )
}

// ------------------------------------------------------------------ text

export function TextField({ q, answers, error, disabled, set }: FieldProps) {
  const value = typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''
  const id = `nd-${q.id}`
  const common = {
    id,
    value,
    disabled,
    placeholder: q.placeholder ?? (q.type === 'textarea' ? 'اكتب هنا…' : 'اكتب هنا'),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${q.id}-error` : undefined,
  }
  return (
    <Frame q={q} error={error} htmlFor={id}>
      {q.type === 'textarea' ? (
        <textarea className="nd-input nd-input--area" rows={4} maxLength={2000} {...common} onChange={(e) => set(q.id, e.target.value)} />
      ) : (
        <input
          className="nd-input"
          maxLength={300}
          type={q.type === 'email' ? 'email' : q.type === 'phone' ? 'tel' : q.type === 'date' ? 'date' : 'text'}
          dir={q.type === 'email' || q.type === 'phone' ? 'ltr' : undefined}
          inputMode={q.type === 'phone' ? 'tel' : q.type === 'email' ? 'email' : undefined}
          autoComplete={q.id === 'email' ? 'email' : q.id === 'phone' ? 'tel' : q.id === 'name' ? 'name' : q.id === 'company' ? 'organization' : q.id === 'job_title' ? 'organization-title' : undefined}
          {...common}
          placeholder={q.type === 'phone' ? '+966 5X XXX XXXX' : common.placeholder}
          onFocus={q.type === 'phone' && !value ? () => set(q.id, '+966 ') : undefined}
          onChange={(e) => set(q.id, e.target.value)}
        />
      )}
    </Frame>
  )
}

// ------------------------------------------------------------------ choices

export function ChoiceField({ q, answers, error, disabled, set }: FieldProps) {
  const multi = q.type === 'multi'
  const raw = answers[q.id]
  // a multi question answered while it was single choice holds a string
  const selected = new Set(Array.isArray(raw) ? (raw as string[]).map(String) : typeof raw === 'string' && raw ? [raw] : [])
  const options = [...(q.options ?? []), ...(q.other ? [{ value: OTHER, label: 'أخرى (يُرجى التحديد)' }] : [])]
  const reduce = useReducedMotion()
  const toggle = (value: string) => {
    if (multi) {
      const next = new Set(selected)
      if (next.has(value)) next.delete(value)
      else {
        next.add(value)
        // «لا يوجد…» style answers exclude the others (and the other way round).
        const exclusive = ['none', 'no']
        if (exclusive.includes(value)) {
          for (const v of [...next]) {
            if (v !== value) next.delete(v)
          }
        } else {
          for (const v of exclusive) next.delete(v)
        }
      }
      set(q.id, [...next])
    } else set(q.id, selected.has(value) && !q.required ? '' : value)
  }
  const cols = Math.min(Math.max(q.columns ?? 2, 1), 4)
  return (
    <Frame q={q} error={error}>
      <div
        className={`nd-choices nd-choices--${cols}`}
        role={multi ? 'group' : 'radiogroup'}
        aria-labelledby={`${q.id}-label`}
        aria-describedby={error ? `${q.id}-error` : undefined}
      >
        {options.map((o) => {
          const on = selected.has(o.value)
          return (
            <motion.button
              key={o.value}
              type="button"
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              disabled={disabled}
              className={on ? 'nd-choice is-on' : 'nd-choice'}
              onClick={() => toggle(o.value)}
              whileTap={reduce ? undefined : { scale: 0.97 }}
            >
              <span className={multi ? 'nd-choice__box' : 'nd-choice__box nd-choice__box--round'} aria-hidden="true">
                <motion.span
                  initial={false}
                  animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.22, ease }}
                  className="nd-choice__tick"
                >
                  <Check size={14} strokeWidth={3} />
                </motion.span>
              </span>
              <span className="nd-choice__label">{o.label}</span>
            </motion.button>
          )
        })}
      </div>
      {selected.has(OTHER) ? (
        <motion.input
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="nd-input nd-input--other"
          placeholder="اكتب هنا"
          aria-label={`${q.label}: أخرى`}
          maxLength={300}
          disabled={disabled}
          value={typeof answers[`${q.id}_other`] === 'string' ? (answers[`${q.id}_other`] as string) : ''}
          onChange={(e) => set(`${q.id}_other`, e.target.value)}
        />
      ) : null}
    </Frame>
  )
}

// ------------------------------------------------------------------ count table

export function CountTable({ q, answers, error, disabled, set }: FieldProps) {
  const value = (answers[q.id] && typeof answers[q.id] === 'object' ? answers[q.id] : {}) as Record<string, number | string>
  const total = Object.values(value).reduce<number>((n, v) => n + (Number(String(v).replaceAll(',', '')) || 0), 0)
  return (
    <Frame q={q} error={error}>
      <div className="nd-counts" role="group" aria-labelledby={`${q.id}-label`}>
        {(q.rows ?? []).map((row) => (
          <label key={row.id} className="nd-count">
            <span className="nd-count__label">
              <strong>{row.label}</strong>
              {row.hint ? <small>{row.hint}</small> : null}
            </span>
            <input
              className="nd-input nd-count__input"
              inputMode="numeric"
              dir="ltr"
              placeholder="0"
              disabled={disabled}
              value={value[row.id] ?? ''}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
                const next = { ...value }
                if (digits) next[row.id] = Number.parseInt(digits, 10)
                else delete next[row.id]
                set(q.id, next)
              }}
            />
          </label>
        ))}
        <div className="nd-count nd-count--total" aria-live="polite">
          <span className="nd-count__label">
            <strong>الإجمالي</strong>
          </span>
          <span className="nd-count__sum">{total.toLocaleString('en-US')}</span>
        </div>
      </div>
    </Frame>
  )
}

// ------------------------------------------------------------------ importance matrix

export function ImportanceMatrix({ q, answers, error, disabled, set }: FieldProps) {
  const value = (answers[q.id] && typeof answers[q.id] === 'object' ? answers[q.id] : {}) as Record<string, string>
  const cap = q.max_essential ?? 0
  const essentials = Object.values(value).filter((v) => v === 'essential').length
  const full = cap > 0 && essentials >= cap
  const reduce = useReducedMotion()
  const groups: { name: string; rows: NonNullable<Question['rows']> }[] = []
  for (const row of q.rows ?? []) {
    const name = row.group ?? ''
    const group = groups.find((g) => g.name === name)
    if (group) group.rows.push(row)
    else groups.push({ name, rows: [row] })
  }
  const pick = (rowId: string, level: string) => {
    const next = { ...value }
    if (next[rowId] === level) delete next[rowId]
    else next[rowId] = level
    set(q.id, next)
  }
  return (
    <Frame q={q} error={error}>
      {cap ? (
        <div className={full ? 'nd-cap is-full' : 'nd-cap'} aria-live="polite">
          <span className="nd-cap__dots" aria-hidden="true">
            {Array.from({ length: cap }, (_, i) => (
              <motion.span key={i} className={i < essentials ? 'is-on' : ''} animate={{ scale: i < essentials ? 1 : 0.8 }} />
            ))}
          </span>
          <span>
            «أساسي»: <strong>{essentials}</strong> من {cap}
            {full ? ' — وصلتم للحد الأقصى، غيّروا ميزة إلى «مرغوب» لاختيار غيرها' : ''}
          </span>
        </div>
      ) : null}
      <div className="nd-matrix">
        {groups.map((group) => (
          <div key={group.name} className="nd-matrix__group">
            {group.name ? <div className="nd-matrix__gname">{group.name}</div> : null}
            {group.rows.map((row) => (
              <div key={row.id} className={value[row.id] ? `nd-mrow is-${value[row.id]}` : 'nd-mrow'}>
                <div className="nd-mrow__label">
                  <strong>
                    {row.label}
                    {row.star ? (
                      <span className="nd-star" title="متاحة ضمن منصة ماستري">
                        <Star size={12} fill="currentColor" aria-hidden="true" /> متاحة في ماستري
                      </span>
                    ) : null}
                  </strong>
                  {row.hint ? <small>{row.hint}</small> : null}
                </div>
                <div className="nd-seg" role="radiogroup" aria-label={row.label}>
                  {IMPORTANCE.map((level) => {
                    const on = value[row.id] === level
                    const blocked = level === 'essential' && full && !on
                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={disabled || blocked}
                        className={on ? `nd-seg__opt is-on is-${level}` : 'nd-seg__opt'}
                        onClick={() => pick(row.id, level)}
                      >
                        {on ? (
                          <motion.span
                            layoutId={reduce ? undefined : `seg-${q.id}-${row.id}`}
                            className={`nd-seg__pill nd-seg__pill--${level}`}
                            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          />
                        ) : null}
                        <span>{IMPORTANCE_LABELS[level]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      {q.note ? <p className="nd-q__note">{q.note}</p> : null}
    </Frame>
  )
}

// ------------------------------------------------------------------ scale

export function ScaleField({ q, answers, error, disabled, set }: FieldProps) {
  const value = typeof answers[q.id] === 'number' ? (answers[q.id] as number) : null
  return (
    <Frame q={q} error={error}>
      <div className="nd-scale">
        <span className="nd-scale__end">{q.min_label}</span>
        <div className="nd-scale__opts" role="radiogroup" aria-labelledby={`${q.id}-label`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              disabled={disabled}
              className={value !== null && n <= value ? 'nd-scale__opt is-on' : 'nd-scale__opt'}
              onClick={() => set(q.id, value === n ? null : n)}
            >
              {n}
            </button>
          ))}
        </div>
        <span className="nd-scale__end">{q.max_label}</span>
      </div>
    </Frame>
  )
}

// ------------------------------------------------------------------ rank

export function RankField({ q, answers, error, disabled, set }: FieldProps) {
  const value = (answers[q.id] && typeof answers[q.id] === 'object' ? answers[q.id] : {}) as Record<string, number>
  const pick = q.pick ?? 3
  const used = Object.keys(value).length
  const toggle = (rowId: string) => {
    const next = { ...value }
    if (next[rowId]) {
      const removed = next[rowId]
      delete next[rowId]
      for (const k of Object.keys(next)) if (next[k] > removed) next[k] -= 1
    } else if (used < pick) next[rowId] = used + 1
    set(q.id, next)
  }
  return (
    <Frame q={q} error={error}>
      <p className="nd-rank__hint" aria-live="polite">
        {used < pick ? (
          <>
            اضغطوا على الهدف رقم <strong>{used + 1}</strong> من {pick}
          </>
        ) : (
          'اكتمل الترتيب. اضغطوا على أي هدف لإزالته.'
        )}
      </p>
      <ol className="nd-rank">
        {(q.rows ?? []).map((row) => {
          const n = value[row.id]
          return (
            <li key={row.id}>
              <button
                type="button"
                aria-pressed={Boolean(n)}
                disabled={disabled || (!n && used >= pick)}
                className={n ? 'nd-rank__opt is-on' : 'nd-rank__opt'}
                onClick={() => toggle(row.id)}
              >
                <motion.span className="nd-rank__no" key={n ?? 0} initial={{ scale: 0.6 }} animate={{ scale: 1 }} aria-hidden="true">
                  {n ?? ''}
                </motion.span>
                <span>{row.label}</span>
                {n ? <span className="sr-only">الترتيب {n}</span> : null}
              </button>
            </li>
          )
        })}
      </ol>
    </Frame>
  )
}

// ------------------------------------------------------------------ info

export function InfoCard({ q }: { q: Question }) {
  if (q.table) {
    return (
      <div className="nd-info nd-info--table">
        <div className="nd-info__title">
          <Sparkles size={18} aria-hidden="true" /> {q.label}
        </div>
        <div className="nd-levels" role="table" aria-label={q.label}>
          {q.table.rows.map((row, i) => (
            <motion.div
              key={i}
              role="row"
              className="nd-level"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease }}
            >
              {row.map((cell, j) => (
                <div key={j} role="cell" className={j === 0 ? 'nd-level__name' : 'nd-level__cell'}>
                  {j > 0 ? <span className="nd-level__head">{q.table?.head[j]}</span> : null}
                  {cell}
                </div>
              ))}
            </motion.div>
          ))}
        </div>
        {q.note ? <p className="nd-q__note">{q.note}</p> : null}
      </div>
    )
  }
  return (
    <div className="nd-info">
      <div className="nd-info__title">
        <Info size={18} aria-hidden="true" /> {q.label}
      </div>
      {q.body ? <p>{q.body}</p> : null}
    </div>
  )
}

export function Field(props: FieldProps) {
  switch (props.q.type) {
    case 'single':
    case 'multi':
      return <ChoiceField {...props} />
    case 'count_table':
      return <CountTable {...props} />
    case 'importance_matrix':
      return <ImportanceMatrix {...props} />
    case 'scale':
      return <ScaleField {...props} />
    case 'rank':
      return <RankField {...props} />
    case 'info':
      return <InfoCard q={props.q} />
    default:
      return <TextField {...props} />
  }
}
