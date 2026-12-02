import NumberFlow from '@number-flow/react'
import { Check, Play, RotateCcw, TrendingUp } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { EASE, face, pop } from './shared'

/**
 * Small looping demonstrations for the home «مع ماستري مقابل التقليدي» grid, one
 * per row of `how.compare` (same order). Each is a light sketch of the idea, not
 * the full scene (those stay on /how). Mounted fresh on every loop.
 */

/* الوقت: minutes a day, every workday, the ring fills. */
export function TimeMini() {
  const r = 34
  const c = 2 * Math.PI * r
  const days = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس']
  return (
    <div className="mini mini-time">
      <div className="mini-time__ring">
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <circle className="mini-ring__track" cx="40" cy="40" r={r} />
          <motion.circle
            className="mini-ring__bar"
            cx="40"
            cy="40"
            r={r}
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 2.4, ease: EASE, delay: 0.2 }}
          />
        </svg>
        <b dir="ltr">15</b>
        <small>دقيقة</small>
      </div>
      <ul className="mini-time__days">
        {days.map((day, i) => (
          <motion.li key={day} {...pop(0.4 + i * 0.4)}>
            <span className="mini-check">
              <Check aria-hidden="true" />
            </span>
            {day}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* المواءمة: the diagnosis splits into one track per team. */
export function FitMini() {
  const teams = [
    ['المبيعات', 'الاعتراضات'],
    ['خدمة العملاء', 'التعاطف'],
    ['المشرفون', 'الكوتشينغ'],
  ]
  return (
    <div className="mini mini-fit">
      <motion.span className="mini-pill mini-pill--ink" {...pop(0.1)}>
        تشخيص الفريق
      </motion.span>
      <motion.span
        className="mini-fit__stem"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.4, delay: 0.5 }}
      />
      <div className="mini-fit__teams">
        {teams.map(([team, skill], i) => (
          <motion.div className="mini-fit__team" key={team} {...pop(0.8 + i * 0.25)}>
            <b>{team}</b>
            <motion.small {...pop(1.7 + i * 0.25)}>{skill}</motion.small>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* التطبيق العملي: an objection, a reply, an instant score. */
export function PracticeMini() {
  return (
    <div className="mini mini-chat">
      <motion.div className="mini-bubble mini-bubble--them" {...pop(0.2)}>
        <img src={face(6)} alt="" width={22} height={22} />
        <p>السعر أعلى من الميزانية!</p>
      </motion.div>
      <motion.div className="mini-bubble mini-bubble--me" {...pop(1.1)}>
        <p>كم يكلّفكم التأخير كل شهر؟</p>
      </motion.div>
      <motion.span
        className="mini-score"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2, type: 'spring', stiffness: 380, damping: 16 }}
      >
        <b dir="ltr">82</b>/100
      </motion.span>
    </div>
  )
}

/* الأعداد: faces pile in, the count rolls up. */
export function ScaleMini() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const id = window.setTimeout(() => setCount(1240), 500)
    return () => window.clearTimeout(id)
  }, [])
  return (
    <div className="mini mini-scale">
      <div className="mini-scale__faces">
        {[1, 2, 3, 4, 5, 7].map((n, i) => (
          <motion.img
            key={n}
            src={face(n)}
            alt=""
            width={34}
            height={34}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 360, damping: 18 }}
          />
        ))}
      </div>
      <b className="mini-big" dir="ltr">
        <NumberFlow value={count} locales="en-US" />+
      </b>
      <small>موظف يتدرّب في الوقت نفسه</small>
    </div>
  )
}

/* المراجعة: a lesson plays, rewinds, plays again. */
export function ReplayMini() {
  return (
    <div className="mini mini-replay">
      <div className="mini-replay__thumb">
        <Play aria-hidden="true" />
      </div>
      <div className="mini-replay__info">
        <b>الدرس 3 · إدارة الاعتراضات</b>
        <span className="mini-track">
          <motion.i
            initial={{ scaleX: 0 }}
            animate={{ scaleX: [0, 0.72, 0.72, 0.18, 0.6] }}
            transition={{ duration: 4.2, times: [0, 0.4, 0.5, 0.6, 1], ease: 'easeInOut' }}
          />
        </span>
        <motion.span className="mini-pill mini-pill--soft" {...pop(2.2)}>
          <RotateCcw aria-hidden="true" /> إعادة × 2
        </motion.span>
      </div>
    </div>
  )
}

/* القياس: bars grow, the trend badge lands. */
export function MeasureMini() {
  const bars = [38, 52, 47, 66, 74, 88]
  return (
    <div className="mini mini-measure">
      <div className="mini-measure__bars">
        {bars.map((h, i) => (
          <motion.i
            key={i}
            style={{ height: `${h}%` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.15 }}
          />
        ))}
      </div>
      <motion.span className="mini-pill mini-pill--good" {...pop(1.4)}>
        <TrendingUp aria-hidden="true" /> <span dir="ltr">+18%</span> لحظياً
      </motion.span>
    </div>
  )
}

/* المتابعة: checkpoints tick off along the year. */
export function FollowMini() {
  const steps = ['تشخيص', 'إطلاق', 'مراجعة', 'تقرير']
  return (
    <div className="mini mini-follow">
      <span className="mini-follow__line">
        <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.4, ease: 'linear', delay: 0.3 }} />
      </span>
      <ol>
        {steps.map((step, i) => (
          <li key={step}>
            <motion.span
              className="mini-check mini-check--lg"
              initial={{ scale: 0.3, opacity: 0.3 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.75, type: 'spring', stiffness: 380, damping: 16 }}
            >
              <Check aria-hidden="true" />
            </motion.span>
            <small>{step}</small>
          </li>
        ))}
      </ol>
      <motion.small className="mini-follow__note" {...pop(2.8)}>
        مستشار تدريب معك طوال السنة
      </motion.small>
    </div>
  )
}

/* التكلفة: per-course costs pile up; one yearly cost covers the team. */
export function CostMini() {
  return (
    <div className="mini mini-cost">
      <div className="mini-cost__row">
        <small>التقليدي</small>
        <span className="mini-cost__bar mini-cost__bar--old">
          {['مدرب', 'قاعة', 'تنقل', 'ساعات عمل'].map((item, i) => (
            <motion.i
              key={item}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.35 }}
            >
              {item}
            </motion.i>
          ))}
        </span>
      </div>
      <div className="mini-cost__row">
        <small>ماستري</small>
        <span className="mini-cost__bar">
          <motion.i
            className="mini-cost__new"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: 1.9 }}
          >
            لكل موظف · السنة كلها
          </motion.i>
        </span>
      </div>
    </div>
  )
}
