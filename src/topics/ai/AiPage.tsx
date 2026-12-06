import { BarChart3, BookOpenCheck, Bot, CalendarCheck, Check, Network, Quote, ShieldCheck, Sparkles, Trophy, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import { ai, demoPeople, pages, reports, visibleAiTabs } from '../../content/ar'
import { cn } from '../../lib/cx'
import { TopicGroupHead, TopicSection } from '../../landings/TopicSection'
import { TopicHero } from '../../landings/TopicHero'
import { TopicShell } from '../../landings/TopicShell'
import { Replay } from '../../motion/Replay'
import { useInViewAutoplay } from '../../motion/useInViewAutoplay'
import { LessonMock, McpMock, ModelLogo, SimMock } from '../../sections/AI'
import type { ModelId } from '../../sections/AI'
import { Booking } from '../../sections/Booking'
import { GapsView, ProfileView, TopView } from '../../sections/Reports'
import { SectionJump } from '../../ui/SectionJump'
import type { JumpItem } from '../../ui/SectionJump'

const copy = pages.ai
type TabId = (typeof ai.tabs)[number]['id']
const tabIcons: Record<TabId, LucideIcon> = { sim: Bot, lesson: BookOpenCheck, mcp: Network }
const viewIcons: LucideIcon[] = [Trophy, BarChart3, UserRound]

const jumpItems: JumpItem[] = [
  ...visibleAiTabs.map((tab) => ({ id: tab.id, label: tab.label, Icon: tabIcons[tab.id] })),
  ...copy.views.map((view, index) => ({ id: view.id, label: view.title, Icon: viewIcons[index] })),
  { id: 'booking', label: 'احجز جلسة', Icon: CalendarCheck },
]

/** A tab's live demo in its own stage; it plays only while on screen and loops by itself. */
function DemoStage({ tab, onModel }: { tab: TabId; onModel?: (id: ModelId) => void }) {
  const { ref, paused } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.3 })
  const onCycle = useCallback(() => {}, [])
  const [onProgress] = useState(() => (_value: number) => {})
  const props = { paused, onCycle, onProgress }

  return (
    <div className="aix aix-stage-wrap focus-glow" ref={ref}>
      <div className="aix-stage" aria-live="polite">
        {tab === 'sim' ? <SimMock {...props} /> : null}
        {tab === 'lesson' ? <LessonMock {...props} /> : null}
        {tab === 'mcp' ? <McpMock {...props} onModel={onModel ?? (() => {})} /> : null}
        <span className="aix-stage__note">مثال توضيحي</span>
      </div>
    </div>
  )
}

/** The assistants a company can connect; the one answering in the demo is highlighted. */
function ModelPills({ active }: { active: ModelId }) {
  return (
    <span className="aix-models tp-models">
      {ai.models.map((model) => (
        <span className={cn('aix-models__item', model.id === active && 'is-active')} key={model.id}>
          <ModelLogo id={model.id} size={20} />
          {model.name}
        </span>
      ))}
    </span>
  )
}

/** /ai — the home «الذكاء الاصطناعي» tabs and the hidden reports dashboard, each as its own section. */
export default function AiPage() {
  const [model, setModel] = useState<ModelId>('claude')
  const onModel = useCallback((id: ModelId) => setModel(id), [])

  return (
    <TopicShell page="ai">
      <TopicHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        mark={copy.hero.mark}
        lead={ai.lead}
        stats={copy.hero.stats}
        firstSection={visibleAiTabs[0].id}
      />
      <SectionJump items={jumpItems} label={copy.jumpLabel} variant="nodes" />

      {visibleAiTabs.map((tab, index) => (
        <TopicSection
          key={tab.id}
          id={tab.id}
          kicker={tab.label}
          kickerIcon={tabIcons[tab.id]}
          title={tab.title}
          lead={tab.short}
          flip={index % 2 === 1}
          band={index % 2 === 1}
          figure={<DemoStage tab={tab.id} onModel={tab.id === 'mcp' ? onModel : undefined} />}
        >
          {tab.id === 'mcp' ? <ModelPills active={model} /> : null}
          <ul className="tp-list">
            {copy.points[tab.id].map((point) => (
              <li key={point}>
                {tab.id === 'mcp' && point.includes('صلاحيات') ? <ShieldCheck aria-hidden="true" /> : <Check aria-hidden="true" />}
                <span>{point}</span>
              </li>
            ))}
          </ul>
          {tab.id === 'mcp' ? (
            <p className="tp-output">
              <Sparkles aria-hidden="true" />
              <span>{ai.extra}</span>
            </p>
          ) : null}
        </TopicSection>
      ))}

      <TopicGroupHead id="dashboard" kicker={copy.dashboardGroup.kicker} title={reports.title} lead={reports.lead} />
      {copy.views.map((view, index) => (
        <TopicSection
          key={view.id}
          id={view.id}
          kicker={copy.dashboardGroup.kicker}
          kickerIcon={viewIcons[index]}
          title={view.title}
          flip={index % 2 === 1}
          band={index % 2 === 0}
          figure={
            <div className="tp-frame tp-frame--demo rep-dash">
              {/* The charts grow once; replay them while the section is on screen. */}
              <Replay every={6500}>
                {index === 0 ? <TopView /> : null}
                {index === 1 ? <GapsView /> : null}
                {index === 2 ? <ProfileView person={demoPeople[0]} /> : null}
              </Replay>
              <span className="aix-stage__note">{reports.demoLabel}</span>
            </div>
          }
        >
          <ul className="tp-list">
            {view.bullets.map((bulletIndex) => {
              const bullet = reports.bullets[bulletIndex]
              if (!bullet) return null
              const [title, body] = bullet
              return (
                <li key={title}>
                  <Check aria-hidden="true" />
                  <span>
                    <b>{title}</b> — {body}
                  </span>
                </li>
              )
            })}
          </ul>
          {index === copy.views.length - 1 ? (
            <p className="tp-output">
              <Quote aria-hidden="true" />
              <span>{reports.note}</span>
            </p>
          ) : null}
        </TopicSection>
      ))}

      <Booking />
    </TopicShell>
  )
}
