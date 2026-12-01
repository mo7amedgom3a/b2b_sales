#!/usr/bin/env node
/**
 * Regenerates `src/content/pathCourses.json`: the courses the «المسارات» path
 * builder shows for each competency, picked from the B2B library API once at
 * build-prep time, so the page itself never calls the API for them. Run:
 *
 *   npm run sync:paths
 *
 * Source: production API by default; `PATHS_API_BASE=http://127.0.0.1:8010`
 * points it at a local backend. The pick mirrors what the page used to do
 * live: keyword matches for the competency first, topped up from its track.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const API = (process.env.PATHS_API_BASE ?? 'https://api.v3.emasteryacademy.com').replace(/\/$/, '')
const OUT = resolve(ROOT, 'src/content/pathCourses.json')
const COUNT = 4

/** The competency `terms` and `tracks` lists from `paths.dimensions` in ar.ts (same order). */
function competencies() {
  const source = readFileSync(resolve(ROOT, 'src/content/ar.ts'), 'utf8')
  const block = source.slice(source.indexOf("key: 'competency'"))
  const list = (name) => {
    const match = block.match(new RegExp(`${name}:\\s*\\[([^\\]]*)\\]`))
    if (!match) throw new Error(`competency.${name} not found in src/content/ar.ts`)
    return [...match[1].matchAll(/'([^']*)'/g)].map((m) => m[1])
  }
  const terms = list('terms')
  const tracks = list('tracks')
  if (terms.length !== tracks.length) throw new Error('competency terms and tracks differ in length')
  return terms.map((term, i) => ({ term, track: tracks[i] }))
}

async function getJson(path) {
  const response = await fetch(`${API}${path}`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`)
  return response.json()
}

const courses = (params) => getJson(`/api/v1/b2b/courses?${new URLSearchParams(params)}`)

/** Same stable hash the page uses, so each competency shows its own slice of the track. */
function spread(value) {
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** Only the fields the path builder renders. */
function slim(program) {
  return {
    program_id: program.program_id,
    title: program.title,
    slug: program.slug,
    image_url: program.image_url,
    lesson_count: program.lesson_count,
    duration_seconds: program.duration_seconds,
    trainers: program.trainers.slice(0, 1).map(({ name, avatar_url }) => ({ name, avatar_url })),
  }
}

async function pick({ term, track }) {
  const [byTerm, byTrack] = await Promise.all([
    courses({ q: term, limit: String(COUNT) }),
    courses({ track, limit: '12' }),
  ])
  const fill = byTrack.items.map((_, i) => byTrack.items[(i + spread(term + term)) % byTrack.items.length])
  const seen = new Set()
  const picked = []
  for (const program of [...byTerm.items, ...fill]) {
    // A program and a standalone course can share a slug (legacy linkName); keep one.
    const slug = program.slug ?? program.program_id
    if (seen.has(program.program_id) || seen.has(slug)) continue
    seen.add(program.program_id)
    seen.add(slug)
    picked.push(slim(program))
    if (picked.length === COUNT) break
  }
  if (picked.length === 0) throw new Error(`no B2B programs for «${term}»`)
  return picked
}

const list = competencies()
const tracks = (await getJson('/api/v1/b2b/tracks')).items
const byTerm = {}
for (const item of list) {
  byTerm[item.term] = await pick(item)
  console.log(`  ${item.term} (${item.track}): ${byTerm[item.term].map((c) => c.slug).join(', ')}`)
}

const used = new Set(list.map((item) => item.track))
const data = {
  syncedAt: new Date().toISOString(),
  source: API,
  tracks: tracks
    .filter((track) => used.has(track.key))
    .map(({ key, name, categories, program_count }) => ({ key, name, categories, program_count })),
  courses: byTerm,
}
writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`)
console.log(`Wrote ${list.length} competencies and ${data.tracks.length} tracks to src/content/pathCourses.json`)
