import { Bot, Gauge, GraduationCap, Route, Stethoscope } from 'lucide-react'

/** Same icon per step as the demo's step columns. Shared by Offer and How's pillar strip. */
export const pillarIcons = {
  gaps: Stethoscope,
  path: Route,
  training: GraduationCap,
  sim: Bot,
  dash: Gauge,
} as const
