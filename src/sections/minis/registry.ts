import type { ComponentType } from 'react'
import type { ai } from '../../content/ar'
import { LessonMini, McpMini, SimMini } from './AiMinis'
import { CostMini, FitMini, FollowMini, MeasureMini, PracticeMini, ReplayMini, ScaleMini, TimeMini } from './CompareMinis'

type MiniEntry = { Mini: ComponentType; ms: number }

/** One per `how.compare` row (same order), with how long it holds before replaying (ms). */
export const compareMinis: MiniEntry[] = [
  { Mini: TimeMini, ms: 5200 },
  { Mini: FitMini, ms: 5000 },
  { Mini: PracticeMini, ms: 5000 },
  { Mini: ScaleMini, ms: 5000 },
  { Mini: ReplayMini, ms: 5600 },
  { Mini: MeasureMini, ms: 4800 },
  { Mini: FollowMini, ms: 5400 },
  { Mini: CostMini, ms: 5200 },
]

/** One per `ai.tabs` id. */
export const aiMinis: Record<(typeof ai.tabs)[number]['id'], MiniEntry> = {
  sim: { Mini: SimMini, ms: 5200 },
  lesson: { Mini: LessonMini, ms: 5000 },
  mcp: { Mini: McpMini, ms: 5400 },
}
