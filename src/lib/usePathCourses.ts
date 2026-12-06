import { useMemo } from 'react'
import { b2bSnapshot } from '../content/b2bSnapshot'
import pathCourses from '../content/pathCourses.json'
import type { ApiB2BCategoryRef } from './api'
import { formatDuration } from './format'

/** The path dimensions whose options carry a course pool (`paths.dimensions` keys in ar.ts). */
export type PathDim = 'competency' | 'sector' | 'level' | 'env'

export type PathCourse = {
  slug: string
  title: string
  image: string | null
  instructor: string | null
  avatar: string | null
  lessons: number | null
  duration: string | null
  /** In the composed path: the dimension (and its picked option) this course answers. */
  reason?: { dim: PathDim; option: string }
}

/** `cached`: from the synced JSON; `fallback`: an option missing from it (bundled snapshot). */
export type PathCoursesStatus = 'loading' | 'live' | 'cached' | 'fallback'

/** The fields of a B2B program the path builder renders (what `npm run sync:paths` stores). */
type CachedProgram = {
  program_id: string
  title: string
  slug: string | null
  image_url: string | null
  lesson_count: number
  duration_seconds: number | null
  trainers: { name: string; avatar_url: string | null }[]
}

export type PathTrack = { key: string; name: string; categories: ApiB2BCategoryRef[]; program_count: number }

const COUNT = 4
const programs: Record<string, CachedProgram | undefined> = pathCourses.programs
const pools: Record<PathDim, Record<string, string[] | undefined>> = pathCourses.pools
const cachedTracks: PathTrack[] = pathCourses.tracks

function fromProgram(program: CachedProgram): PathCourse {
  const trainer = program.trainers[0]
  return {
    slug: program.slug ?? program.program_id,
    title: program.title.replace(/⁠/g, '').trim(),
    image: program.image_url,
    instructor: trainer?.name ?? null,
    avatar: trainer?.avatar_url ?? null,
    lessons: program.lesson_count || null,
    duration: formatDuration(program.duration_seconds),
  }
}

/** Small stable hash so an option missing from the synced file still gets its own slice of the snapshot. */
function spread(value: string) {
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** The ranked programs synced for one option, best first. */
function poolOf(dim: PathDim, option: string): CachedProgram[] {
  return (pools[dim]?.[option] ?? []).map((id) => programs[id]).filter((program) => program !== undefined)
}

function snapshotSlice(seed: string, count: number) {
  const offset = spread(seed) % b2bSnapshot.length
  return [...b2bSnapshot.slice(offset), ...b2bSnapshot.slice(0, offset)].slice(0, count).map(fromProgram)
}

/**
 * Real Mastery courses for one competency (the /paths page), read from
 * `src/content/pathCourses.json`, which `npm run sync:paths` builds from the B2B
 * library, so the page makes no course requests.
 */
export function usePathCourses(competency: string) {
  return useMemo(() => {
    const pool = poolOf('competency', competency)
    if (pool.length) return { courses: pool.slice(0, COUNT).map(fromProgram), status: 'cached' as PathCoursesStatus }
    return { courses: snapshotSlice(competency, COUNT), status: 'fallback' as PathCoursesStatus }
  }, [competency])
}

/** The order the composed list answers the picks in: the skill first, then where, who and how they sell. */
const SLOTS: PathDim[] = ['competency', 'sector', 'level', 'env']

/**
 * The path builder's list: one course per dimension, so changing any pick changes
 * the list. Each slot takes the best unused course from its option's pool, and a
 * course that also fits the other picks wins (closing + real estate gives «الإغلاق
 * في قطاع العقارات»). A slot whose pool is used up gives its place to the next
 * competency course.
 */
export function useComposedPath(selection: Record<PathDim, string>) {
  const { competency, sector, level, env } = selection
  return useMemo(() => {
    const picks: Record<PathDim, string> = { competency, sector, level, env }
    const ranked = Object.fromEntries(SLOTS.map((dim) => [dim, poolOf(dim, picks[dim])])) as Record<PathDim, CachedProgram[]>
    if (SLOTS.every((dim) => ranked[dim].length === 0)) {
      return { courses: snapshotSlice(SLOTS.map((dim) => picks[dim]).join('|'), COUNT), status: 'fallback' as PathCoursesStatus }
    }

    /** A course page; several programs (parts of one course) can share it. */
    const page = (program: CachedProgram) => program.slug ?? program.program_id
    const members = Object.fromEntries(SLOTS.map((dim) => [dim, new Set(ranked[dim].map((p) => p.program_id))])) as Record<
      PathDim,
      Set<string>
    >
    /** How many of the other picks a program also answers (by the program itself, so its title fits them). */
    const overlap = (program: CachedProgram, own: PathDim) =>
      SLOTS.filter((dim) => dim !== own && members[dim].has(program.program_id)).length

    const used = new Set<string>()
    const take = (dim: PathDim): PathCourse | null => {
      const candidates = ranked[dim]
        .map((program, rank) => ({ program, rank }))
        .filter(({ program }) => !used.has(page(program)))
        .sort((a, b) => overlap(b.program, dim) - overlap(a.program, dim) || a.rank - b.rank)
      const best = candidates[0]?.program
      if (!best) return null
      used.add(page(best))
      return { ...fromProgram(best), reason: { dim, option: picks[dim] } }
    }

    const courses: PathCourse[] = []
    for (const dim of SLOTS) {
      const course = take(dim) ?? take('competency')
      if (course) courses.push(course)
    }
    return { courses, status: 'cached' as PathCoursesStatus }
  }, [competency, sector, level, env])
}

/** The curated B2B track (name + its combined fields) from the synced JSON, or null. */
export function useB2BTrack(key: string | undefined): PathTrack | null {
  return useMemo(() => cachedTracks.find((item) => item.key === key) ?? null, [key])
}
