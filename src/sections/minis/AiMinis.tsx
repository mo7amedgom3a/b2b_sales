import { Bot, Check, GraduationCap, Play } from 'lucide-react'
import { motion } from 'motion/react'
import { ai, demoPeople } from '../../content/ar'
import { EASE, face, pop } from './shared'

/**
 * Small looping demonstrations for the home AI grid, one per `ai.tabs` id. The
 * full interactive demos stay on /ai.
 */

/* كوتش المحاكاة: the customer objects, the rep answers, the coach scores. */
export function SimMini() {
  const skills = [
    ['وضوح القيمة', 88],
    ['الإنصات', 79],
  ] as const
  return (
    <div className="mini mini-chat">
      <motion.div className="mini-bubble mini-bubble--them" {...pop(0.2)}>
        <img src={face(6)} alt="" width={22} height={22} />
        <p>لماذا أدفع أكثر؟</p>
      </motion.div>
      <motion.div className="mini-bubble mini-bubble--me" {...pop(1)}>
        <p>لأن التأخير يكلّفكم أكثر كل شهر.</p>
      </motion.div>
      <motion.div className="mini-coach" {...pop(1.8)}>
        <span className="mini-coach__icon">
          <Bot aria-hidden="true" />
        </span>
        <ul>
          {skills.map(([label, value], i) => (
            <li key={label}>
              <small>{label}</small>
              <span className="mini-track">
                <motion.i
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: value / 100 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 2.1 + i * 0.15 }}
                />
              </span>
              <b dir="ltr">{value}</b>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  )
}

/* كوتش الدرس: a question inside the lesson, an answer, a quick check. */
export function LessonMini() {
  return (
    <div className="mini mini-lesson">
      <div className="mini-replay mini-replay--flat">
        <div className="mini-replay__thumb">
          <Play aria-hidden="true" />
        </div>
        <span className="mini-track">
          <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 0.42 }} transition={{ duration: 1.2, ease: EASE, delay: 0.2 }} />
        </span>
      </div>
      <motion.div className="mini-bubble mini-bubble--coach" {...pop(0.9)}>
        <span className="mini-coach__icon">
          <GraduationCap aria-hidden="true" />
        </span>
        <p>اسأل عن المشكلة أولاً، ثم اربط السعر بالنتيجة.</p>
      </motion.div>
      <motion.span className="mini-pill mini-pill--good" {...pop(2)}>
        <Check aria-hidden="true" /> أسأل عن تكلفة المشكلة
      </motion.span>
    </div>
  )
}

/* أدر أكاديميتك: any assistant → Mastery → your academy's answer. */
export function McpMini() {
  const top = [...demoPeople].sort((a, b) => b.hours - a.hours).slice(0, 3)
  return (
    <div className="mini mini-mcp">
      <div className="mini-mcp__flow">
        <div className="mini-mcp__models">
          {ai.models.map((model, i) => (
            <motion.img key={model.id} src={model.logo} alt="" width={22} height={22} {...pop(0.1 + i * 0.12)} />
          ))}
        </div>
        <span className="mini-mcp__wire">
          <i />
        </span>
        <motion.span className="mini-pill mini-pill--ink" {...pop(0.5)}>
          MCP
        </motion.span>
        <span className="mini-mcp__wire">
          <i />
        </span>
        <motion.span className="mini-mcp__data" {...pop(0.7)}>
          أكاديميتك
        </motion.span>
      </div>
      <motion.p className="mini-mcp__ask" {...pop(1)}>
        من أكثر الموظفين نشاطاً هذا الشهر؟
      </motion.p>
      <ul className="mini-mcp__rows">
        {top.map((person, i) => (
          <motion.li key={person.id} {...pop(1.6 + i * 0.15)}>
            <span dir="ltr">{i + 1}</span>
            <b>{person.name}</b>
            <span className="mini-track">
              <motion.i
                initial={{ scaleX: 0 }}
                animate={{ scaleX: person.completion / 100 }}
                transition={{ duration: 0.8, ease: EASE, delay: 1.8 + i * 0.15 }}
              />
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
