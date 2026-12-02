import {
  Building2,
  CalendarCheck,
  Globe,
  GraduationCap,
  Headset,
  Library as LibraryIcon,
  MapPin,
  Phone,
  Store,
  Target,
  UserCog,
  Wand2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { pages, paths } from '../../content/ar'
import { SITE_URL } from '../../lib/api'
import { usePathCourses } from '../../lib/usePathCourses'
import { TopicSection } from '../../landings/TopicSection'
import { TopicHero } from '../../landings/TopicHero'
import { TopicShell } from '../../landings/TopicShell'
import { Reveal } from '../../motion/Reveal'
import { Booking } from '../../sections/Booking'
import { Library } from '../../sections/Library'
import { Paths } from '../../sections/Paths'
import { Trainers } from '../../sections/Trainers'
import { SectionJump } from '../../ui/SectionJump'
import type { JumpItem } from '../../ui/SectionJump'

const copy = pages.paths
type DimensionKey = (typeof paths.dimensions)[number]['key']
const dimensionIcons: Record<DimensionKey, LucideIcon> = { competency: Target, sector: Building2, level: UserCog, env: MapPin }
const envIcons: LucideIcon[] = [MapPin, Store, Phone, Globe, Headset]
const dimId = (key: string) => `dim-${key}`

const jumpItems: JumpItem[] = [
  ...paths.dimensions.map((dim) => ({ id: dimId(dim.key), label: dim.label, Icon: dimensionIcons[dim.key] })),
  { id: 'paths', label: copy.builderTitle, Icon: Wand2 },
  { id: 'trainers', label: 'الخبراء', Icon: GraduationCap },
  { id: 'library', label: 'المكتبة', Icon: LibraryIcon },
  { id: 'booking', label: 'احجز جلسة', Icon: CalendarCheck },
]

const initialOf = (name: string | null) => Array.from((name ?? '').replace(/^(د|أ|م)\.?\s*/u, '').trim())[0] ?? 'م'

/** One competency with a few programs from the synced B2B library (name + trainer only). */
function CompetencyCard({ option, term, track }: { option: string; term: string; track?: string }) {
  const { courses } = usePathCourses(term, term, track)
  const list = courses.slice(0, 3)
  return (
    <article className="tp-option tp-option--wide">
      <h3 className="tp-option__title">
        <Target aria-hidden="true" />
        {option}
      </h3>
      {list.length ? (
        <ul className="tp-courses">
          {list.map((course) => (
            <li key={course.slug}>
              <Avatar className="size-8">
                {course.avatar ? <AvatarImage src={course.avatar} alt="" /> : null}
                <AvatarFallback className="text-[11px]">{initialOf(course.instructor)}</AvatarFallback>
              </Avatar>
              <span>
                <a href={`${SITE_URL}/courses/${course.slug}`} target="_blank" rel="noopener noreferrer">
                  {course.title}
                </a>
                {course.instructor ? <small>{course.instructor}</small> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tp-option__line">{copy.noCourses}</p>
      )}
    </article>
  )
}

function optionLine(key: DimensionKey, option: string): string {
  if (key === 'sector' && option === 'أخرى') return copy.optionLine.sectorOther
  const template = key === 'sector' ? copy.optionLine.sector : key === 'level' ? copy.optionLine.level : copy.optionLine.env
  return template.replace('{x}', option)
}

/** /paths — the four path dimensions as sections, then the live builder, the experts and the library. */
export default function PathsPage() {
  return (
    <TopicShell page="paths">
      <TopicHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        mark={copy.hero.mark}
        lead={paths.lead}
        stats={copy.hero.stats}
        firstSection={dimId(paths.dimensions[0].key)}
      />
      <SectionJump items={jumpItems} label={copy.jumpLabel} variant="nodes" />

      {paths.dimensions.map((dim, index) => {
        const Icon = dimensionIcons[dim.key]
        return (
          <TopicSection
            key={dim.key}
            id={dimId(dim.key)}
            kicker="بُعد من أبعاد المسار"
            kickerIcon={Icon}
            title={dim.label}
            lead={copy.dimensions[dim.key]}
            band={index % 2 === 1}
            stacked
          >
            <div className={dim.key === 'competency' ? 'tp-options tp-options--wide' : 'tp-options'}>
              {dim.options.map((option, optionIndex) => {
                if (dim.key === 'competency' && 'terms' in dim) {
                  return (
                    <Reveal key={option} delay={optionIndex * 0.03}>
                      <CompetencyCard option={option} term={dim.terms[optionIndex] ?? option} track={dim.tracks[optionIndex]} />
                    </Reveal>
                  )
                }
                const OptionIcon = dim.key === 'env' ? (envIcons[optionIndex] ?? MapPin) : Icon
                return (
                  <Reveal key={option} delay={optionIndex * 0.03}>
                    <article className="tp-option">
                      <h3 className="tp-option__title">
                        <OptionIcon aria-hidden="true" />
                        {option}
                      </h3>
                      <p className="tp-option__line">{optionLine(dim.key, option)}</p>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          </TopicSection>
        )
      })}

      <Paths showLearnMore={false} />
      <Trainers />
      <Library />
      <Booking />
    </TopicShell>
  )
}
