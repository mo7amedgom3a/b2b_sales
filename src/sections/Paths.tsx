import {
  BookOpen,
  Building2,
  CalendarClock,
  ChevronDown,
  Globe,
  Headset,
  Layers,
  type LucideIcon,
  MapPin,
  Phone,
  Route,
  Shuffle,
  Sparkles,
  Store,
  Target,
  TriangleAlert,
  UserCog,
  UsersRound,
  Wand2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { paths } from '../content/ar'
import { SITE_URL } from '../lib/api'
import { useB2BTrack, useComposedPath } from '../lib/usePathCourses'
import type { PathCourse, PathDim } from '../lib/usePathCourses'
import { useInViewAutoplay } from '../motion/useInViewAutoplay'
import { TypewriterChars } from '../motion/TypewriterText'
import { useExitGhosts, useTypewriter } from '../motion/useTypewriter'
import { Reveal } from '../motion/Reveal'
import { LearnMore } from '../ui/LearnMore'
import { SecHead } from '../ui/SecHead'
import { Tag } from '../ui/Tag'

type Selection = Record<string, number>

const initialSelection: Selection = { competency: 2, sector: 1, level: 0, env: 0 }

const dimensionIcons: Record<string, LucideIcon> = {
  core: Target,
  competency: Target,
  sector: Building2,
  level: UserCog,
  env: MapPin,
}

/** One icon per sales environment (same order as the `env` options). */
const envIcons: LucideIcon[] = [MapPin, Store, Phone, Globe, Headset]

const dimByKey = (key: string) => paths.dimensions.find((item) => item.key === key)

function initialOf(name: string | null) {
  const cleaned = (name ?? '').replace(/^(د|أ|م|م\.|د\.|أ\.)\.?\s*/u, '').trim()
  return Array.from(cleaned)[0] ?? 'م'
}

/** The icon of the pick a course answers (the environment uses its own option icon). */
function ReasonIcon({ reason }: { reason: NonNullable<PathCourse['reason']> }) {
  const env = dimByKey('env')
  const envIndex = reason.dim === 'env' && env ? env.options.findIndex((option) => option === reason.option) : -1
  const Icon = reason.dim === 'env' ? (envIcons[envIndex] ?? MapPin) : (dimensionIcons[reason.dim] ?? Target)
  return <Icon aria-hidden="true" />
}

function CourseRow({ course, index }: { course: PathCourse; index: number }) {
  return (
    <motion.li
      className="path-course"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Course name + trainer only: thumbnail, duration and lesson count were removed (client request, 2026-12-02). */}
      <span className="path-course__trainer-photo">
        <Avatar className="size-10">
          {course.avatar ? <AvatarImage src={course.avatar} alt="" /> : null}
          <AvatarFallback className="text-[13px]">{initialOf(course.instructor)}</AvatarFallback>
        </Avatar>
      </span>
      <span className="path-course__body">
        <a
          className="path-course__title"
          href={`${SITE_URL}/courses/${course.slug}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {course.title}
        </a>
        {course.instructor || course.reason ? (
          <span className="path-course__meta">
            {course.instructor ? <span className="path-course__trainer">{course.instructor}</span> : null}
            {course.reason ? (
              <span className={`path-course__reason path-course__reason--${course.reason.dim}`}>
                <ReasonIcon reason={course.reason} />
                {course.reason.option}
              </span>
            ) : null}
          </span>
        ) : null}
      </span>
    </motion.li>
  )
}

function TrainerStack({ courses }: { courses: PathCourse[] }) {
  const trainers = Array.from(
    new Map(courses.filter((course) => course.instructor).map((course) => [course.instructor, course])).values(),
  )
  if (trainers.length === 0) return null
  return (
    <div className="trainer-stack" aria-label={`${trainers.length} خبراء في هذا المسار`}>
      <div className="trainer-stack__avatars">
        {trainers.map((course) => (
          <Avatar className="trainer-stack__avatar size-7" key={course.instructor}>
            {course.avatar ? <AvatarImage src={course.avatar} alt={course.instructor ?? ''} /> : null}
            <AvatarFallback className="text-[11px]">{initialOf(course.instructor)}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <span>
        <UsersRound aria-hidden="true" /> {trainers.length} خبراء يدرّبون هذا المسار
      </span>
    </div>
  )
}

type PathsProps = { sectionIndex?: string; showLearnMore?: boolean; variant?: 'teaser' | 'full' }

/**
 * Home shows only the heading and «اعرف المزيد» (client, 2026-12-03); the live builder
 * lives on /paths (`variant="full"`, `showLearnMore={false}` there, where the link would
 * point back to the same page).
 */
export function Paths({ sectionIndex = '05', showLearnMore = true, variant = 'teaser' }: PathsProps = {}) {
  if (variant === 'full') return <PathsBuilder sectionIndex={sectionIndex} showLearnMore={showLearnMore} />
  return (
    <section className="section section--band paths paths--teaser" id="paths">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={paths.title} lead={paths.lead} icon={Route} />
        {showLearnMore ? <LearnMore page="paths" /> : null}
      </div>
    </section>
  )
}

function PathsBuilder({ sectionIndex, showLearnMore }: { sectionIndex: string; showLearnMore: boolean }) {
  const reduce = useReducedMotion()
  const { ref, paused, hoverProps } = useInViewAutoplay<HTMLDivElement>({ threshold: 0.25 })
  /** Expanded option groups: «الفجوات والجدارات» starts open, the rest show only their pick. */
  const [openGroups, setOpenGroups] = useState<string[]>(['core'])
  const toggleGroup = (key: string) =>
    setOpenGroups((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]))
  const [selection, setSelection] = useState<Selection>(initialSelection)

  useEffect(() => {
    if (reduce || paused) return
    const timer = window.setInterval(() => {
      const dim = paths.dimensions[Math.floor(Math.random() * paths.dimensions.length)]
      if (!dim) return
      const index = Math.floor(Math.random() * dim.options.length)
      setSelection((current) => ({ ...current, [dim.key]: index }))
    }, 5200)
    return () => window.clearInterval(timer)
  }, [reduce, paused, selection])

  const optionOf = (key: string) => {
    const dim = dimByKey(key)
    if (!dim) return ''
    return dim.options[selection[key] ?? 0] ?? dim.options[0] ?? ''
  }

  const competencyDim = paths.dimensions.find((item) => item.key === 'competency')
  const trackKey =
    competencyDim && 'tracks' in competencyDim ? competencyDim.tracks[selection.competency ?? 0] : undefined
  // One course per pick (skill, sector, level, environment), so every change shows in the list.
  const pathPicks: Record<PathDim, string> = {
    competency: optionOf('competency'),
    sector: optionOf('sector'),
    level: optionOf('level'),
    env: optionOf('env'),
  }
  const { courses, status } = useComposedPath(pathPicks)
  const track = useB2BTrack(trackKey)

  const composed = `مسار ${optionOf('level')} (${optionOf('env')}) في ${optionOf('sector')} — يبني جدارة «${optionOf('competency')}» ويعالج فجوتها.`
  const { text: typedPath, phase } = useTypewriter([composed], {
    loop: false,
    restartKey: composed,
    holdMs: 60_000,
    paused,
    jitterMs: [14, 30],
    punctuationHoldMs: 60,
  })
  const ghosts = useExitGhosts(typedPath)
  const typed = phase !== 'typing' || reduce

  const progress = Math.max(
    6,
    Math.round((Array.from(typedPath).length / Math.max(1, Array.from(composed).length)) * 100),
  )

  // The typed path must finish and the live course request must settle before the list shows.
  const ready = typed && status !== 'loading'

  const shuffle = () => {
    setSelection(
      Object.fromEntries(
        paths.dimensions.map((dim) => [dim.key, Math.floor(Math.random() * dim.options.length)]),
      ),
    )
  }

  return (
    <section className="section section--band paths" id="paths">
      <div className="ma-container">
        <SecHead index={sectionIndex} title={paths.title} lead={paths.lead} icon={Route} />

        <div className="paths__grid">
          <div className="dim">
            {paths.groups.map((group) => {
              const Icon = dimensionIcons[group.key] ?? Target
              const isOpen = openGroups.includes(group.key)
              const panelId = `dim-${group.key}`
              const dims = group.dims.map(dimByKey).filter((dim) => dim !== undefined)
              const summary = group.dims.map(optionOf).join(' · ')
              return (
                <div className={isOpen ? 'dim__row is-open' : 'dim__row'} key={group.key}>
                  <button
                    type="button"
                    className="dim__toggle"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleGroup(group.key)}
                  >
                    <Icon className="dim__icon" aria-hidden="true" />
                    <span className="dim__toggle-label">{group.label}</span>
                    <span className="dim__toggle-value" key={summary}>
                      {summary}
                    </span>
                    <ChevronDown className="dim__chevron" aria-hidden="true" />
                  </button>
                  <div className="dim__panel" id={panelId} hidden={!isOpen}>
                    {dims.map((dim) => (
                      <div className="dim__part" key={dim.key}>
                        {dims.length > 1 ? (
                          <span className="dim__part-label">
                            {(() => {
                              const PartIcon = dimensionIcons[dim.key] ?? Target
                              return <PartIcon aria-hidden="true" />
                            })()}
                            {dim.label}
                          </span>
                        ) : null}
                        <ToggleGroup
                          type="single"
                          className="chips"
                          aria-label={dim.label}
                          value={String(selection[dim.key] ?? 0)}
                          onValueChange={(value) => {
                            if (!value) return
                            // The pick shows at once; the random walk carries on from it.
                            setSelection((current) => ({ ...current, [dim.key]: Number(value) }))
                            // Single-choice groups close so the path card is back in view.
                            if (dims.length === 1) setOpenGroups((current) => current.filter((item) => item !== group.key))
                          }}
                        >
                          {dim.options.map((option, index) => {
                            const ChipIcon = dim.key === 'env' ? envIcons[index] : undefined
                            return (
                              <ToggleGroupItem className="chip" value={String(index)} key={option}>
                                {ChipIcon ? <ChipIcon className="chip__icon" aria-hidden="true" /> : null}
                                {option}
                              </ToggleGroupItem>
                            )
                          })}
                        </ToggleGroup>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <div ref={ref} {...hoverProps}>
            <Reveal delay={0.08}>
              <div className="focus-glow">
              <div className="builder">
                <div className="builder__top">
                  <span className="builder__title">
                    <Wand2 aria-hidden="true" />
                    {paths.builder.title}
                  </span>
                  <span className="builder__actions">
                    <Tag tone="soft" icon={<Sparkles aria-hidden="true" />}>أكثر من 1000 احتمال</Tag>
                    <button type="button" className="builder__shuffle" onClick={shuffle} aria-label="مسار عشوائي">
                      <Shuffle aria-hidden="true" />
                    </button>
                  </span>
                </div>
                <div className="builder__body">
                  <div className="builder__path">
                    <TypewriterChars text={typedPath} ghosts={ghosts} caret={!typed} phase={phase} />
                    <span className="sr-only" aria-live="polite">
                      {typed ? composed : ''}
                    </span>
                  </div>
                  <div className="builder__meta">
                    <Tag tone="yellow" icon={<UserCog aria-hidden="true" />}>{optionOf('level')}</Tag>
                    <Tag tone="sky" icon={<Building2 aria-hidden="true" />}>{optionOf('sector')}</Tag>
                    <Tag tone="coral" icon={<TriangleAlert aria-hidden="true" />}>{optionOf('competency')}</Tag>
                    <Tag tone="soft" icon={<MapPin aria-hidden="true" />}>{optionOf('env')}</Tag>
                  </div>
                  <div className="builder__bar">
                    <div className="track">
                      <div className="fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="builder__courses">
                    <span className="builder__courses-title">
                      <BookOpen aria-hidden="true" />
                      {paths.coursesTitle}
                      {status === 'live' ? <span className="builder__live" role="img" aria-label="بيانات مباشرة" /> : null}
                    </span>
                    {track ? (
                      <span className="builder__track" title={track.categories.map((item) => item.name).join(' · ')}>
                        <Layers aria-hidden="true" />
                        مسار {track.name}
                        <span aria-hidden="true">·</span>
                        {track.categories.length} مجالات · {track.program_count} برنامج
                      </span>
                    ) : null}
                    <div className="builder__agent">
                      {ready ? (
                        <>
                          <ul className="path-courses" key={courses.map((course) => course.slug).join()}>
                            <AnimatePresence initial>
                              {courses.map((course, index) => (
                                <CourseRow course={course} index={index} key={course.slug} />
                              ))}
                            </AnimatePresence>
                          </ul>
                          <TrainerStack courses={courses} />
                        </>
                      ) : (
                        <ul className="builder__loading" aria-hidden="true">
                          {[0, 1, 2].map((row) => (
                            <li className="builder__skeleton-row" key={row}>
                              <span className="ma-skeleton builder__skeleton-thumb" />
                              <span className="builder__skeleton-lines">
                                <span className="ma-skeleton builder__skeleton-line" />
                                <span className="ma-skeleton builder__skeleton-line is-short" />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="builder__foot">
                    <span>
                      <CalendarClock aria-hidden="true" />
                      {paths.builder.note}
                    </span>
                    <span className="builder__count">
                      <Layers aria-hidden="true" /> {paths.groups.length} أبعاد
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </Reveal>
          </div>
        </div>

        {showLearnMore ? <LearnMore page="paths" /> : null}
      </div>
    </section>
  )
}
