import { useMemo } from 'react'
import { b2bSnapshot } from '../content/b2bSnapshot'
import pathCourses from '../content/pathCourses.json'
import type { ApiB2BCategoryRef } from './api'
import { formatDuration } from './format'

export type PathCourse = {
  slug: string
  title: string
  image: string | null
  instructor: string | null
  avatar: string | null
  lessons: number | null
  duration: string | null
}

/** `cached`: from the synced JSON; `fallback`: a competency missing from it (bundled snapshot). */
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
const cachedCourses: Record<string, CachedProgram[] | undefined> = pathCourses.courses
const cachedTracks: PathTrack[] = pathCourses.tracks

function fromProgram(program: CachedProgram): PathCourse {
  const trainer = program.trainers[0]
  return {
    slug: program.slug ?? program.program_id,
    title: program.title.replace(/\u2060/g, '').trim(),
    image: program.image_url,
    instructor: trainer?.name ?? null,
    avatar: trainer?.avatar_url ?? null,
    lessons: program.lesson_count || null,
    duration: formatDuration(program.duration_seconds),
  }
}

/** Small stable hash so each selection shows a different slice of the snapshot. */
function spread(value: string) {
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/**
 * Real Mastery courses for the path builder, read from `src/content/pathCourses.json`
 * — picked from the B2B library API by `npm run sync:paths`, so the page makes no
 * course requests. A competency missing from the file shows a slice of the bundled
 * B2B snapshot. (`gap` and `track` stay in the signature; the competency is the key.)
 */
export function usePathCourses(competency: string, gap: string, _track?: string) {
  return useMemo(() => {
    const cached = cachedCourses[competency]
    if (cached?.length) return { courses: cached.map(fromProgram), status: 'cached' as PathCoursesStatus }
    const offset = spread(competency + gap) % b2bSnapshot.length
    const rotated = [...b2bSnapshot.slice(offset), ...b2bSnapshot.slice(0, offset)]
    return { courses: rotated.slice(0, COUNT).map(fromProgram), status: 'fallback' as PathCoursesStatus }
  }, [competency, gap])
}

/** The curated B2B track (name + its combined fields) from the synced JSON, or null. */
export function useB2BTrack(key: string | undefined): PathTrack | null {
  return useMemo(() => cachedTracks.find((item) => item.key === key) ?? null, [key])
}
