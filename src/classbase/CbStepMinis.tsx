import NumberFlow from '@number-flow/react'
import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { demoPeople, reports } from '../content/ar'
import { PracticeMini } from '../sections/minis/CompareMinis'
import { EASE, pop } from '../sections/minis/shared'
import { Avatar } from '../ui/Avatar'

/**
 * Small looping demonstrations for «من التشخيص إلى الأثر», one per `heroDemoSteps` kind, in the
 * same vocabulary as sections/minis (`.mini-*`). They replace the demo table's tab rail on this
 * page. Every number comes from the shared illustrative team (`demoPeople`). Mounted fresh per loop.
 */

/** reports.skills index of «الاعتراضات». */
const OBJECTIONS = reports.skills.indexOf('الاعتراضات')

function status(value: number) {
  if (value < 60) return { label: 'فجوة', tone: 'gap' } as const
  if (value < 70) return { label: 'يحتاج تدريباً', tone: 'mid' } as const
  return { label: 'جيد', tone: 'good' } as const
}

/* تشخيص: each rep's objection-handling score draws in and gets its status. */
export function GapsStepMini() {
  const people = demoPeople.slice(0, 4)
  return (
    <div className="mini cbm-gaps">
      <motion.span className="mini-pill mini-pill--soft" {...pop(0.05)}>
        {reports.skills[OBJECTIONS]}
      </motion.span>
      <ul className="cbm-rows">
        {people.map((person, i) => {
          const value = person.values[OBJECTIONS]
          const s = status(value)
          return (
            <motion.li key={person.id} {...pop(0.25 + i * 0.22)}>
              <Avatar initial={person.initial} tone={person.tone} size={22} />
              <b>{person.first}</b>
              <span className="mini-track">
                <motion.i
                  className={`cbm-fill cbm-fill--${s.tone}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: value / 100 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.45 + i * 0.22 }}
                />
              </span>
              <motion.small className={`cbm-status cbm-status--${s.tone}`} {...pop(1.4 + i * 0.22)}>
                {s.label}
              </motion.small>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

/* مسار: the line draws down through four courses, each ticks as it is reached. */
export function PathStepMini() {
  const courses = ['أساسيات منتجات التأمين', 'بناء الثقة في أول لقاء', 'التعامل مع الاعتراضات', 'الإغلاق والمتابعة']
  return (
    <div className="mini cbm-path">
      <motion.span className="mini-pill mini-pill--ink" {...pop(0.05)}>
        مبيعات التأمين الميدانية
      </motion.span>
      <ol className="cbm-path__list">
        <motion.span
          className="cbm-path__line"
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.8, ease: EASE, delay: 0.3 }}
        />
        {courses.map((course, i) => (
          <motion.li key={course} {...pop(0.35 + i * 0.4)}>
            <motion.span
              className="mini-check"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.55 + i * 0.4, type: 'spring', stiffness: 420, damping: 18 }}
            >
              <Check aria-hidden="true" />
            </motion.span>
            <span>{course}</span>
            <small dir="rtl">أسبوع {i + 1}</small>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

/* التدريب: today's 15 minutes per rep, each on their own gap, filling then done. */
export function TrainingStepMini() {
  const plan = [
    { person: demoPeople[1], lesson: 'الاعتراضات' },
    { person: demoPeople[3], lesson: 'الاعتراضات' },
    { person: demoPeople[2], lesson: 'الإغلاق' },
  ]
  return (
    <div className="mini cbm-train">
      <motion.small className="cbm-train__head" {...pop(0.05)}>
        جلسة اليوم · <b dir="ltr">15</b> دقيقة لكل موظف
      </motion.small>
      <ul className="cbm-rows">
        {plan.map(({ person, lesson }, i) => (
          <motion.li key={person.id} {...pop(0.25 + i * 0.25)}>
            <Avatar initial={person.initial} tone={person.tone} size={22} />
            <b>{person.first}</b>
            <span className="cbm-chip">{lesson}</span>
            <span className="mini-track">
              <motion.i
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.4, ease: 'linear', delay: 0.6 + i * 0.35 }}
              />
            </span>
            <motion.span
              className="mini-check"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 2.05 + i * 0.35, type: 'spring', stiffness: 420, damping: 18 }}
            >
              <Check aria-hidden="true" />
            </motion.span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* كوتش: «درّب أحمد على اعتراض السعر» — the objection, the reply, the score (the practice mini). */
export const CoachStepMini = PracticeMini

/* لوحة المؤشرات: the five most active reps this month, bars rising, the total rolling up. */
export function DashStepMini() {
  const max = Math.max(...demoPeople.map((person) => person.hours))
  const total = Math.round(demoPeople.reduce((sum, person) => sum + person.hours, 0))
  const [count, setCount] = useState(0)
  useEffect(() => {
    const id = window.setTimeout(() => setCount(total), 400)
    return () => window.clearTimeout(id)
  }, [total])

  return (
    <div className="mini cbm-dash">
      <div className="cbm-dash__kpi">
        <small>ساعات التعلّم هذا الشهر</small>
        <b className="mini-big" dir="ltr">
          <NumberFlow value={count} locales="en-US" />
        </b>
      </div>
      <div className="cbm-dash__bars">
        {demoPeople.map((person, i) => (
          <div className="cbm-dash__col" key={person.id}>
            <motion.i
              className={i === 0 ? 'is-top' : undefined}
              style={{ height: `${(person.hours / max) * 100}%` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.3 + i * 0.12 }}
            />
            <small>{person.first}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
