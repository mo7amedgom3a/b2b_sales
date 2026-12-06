import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowUpLeft, Loader2, Play } from 'lucide-react'
import type Hls from 'hls.js'
import { video } from '../../content/ar'
import { mergeTrainers } from '../../lib/experts'
import { markBehavior, track } from '../../lib/tracking'
import type { TrainerCard } from '../../lib/experts'
import { Avatar } from '../../ui/Avatar'

/** Bias the first pick toward a mid rendition so a weak connection is not flooded. */
const HLS_OPTIONS = {
  capLevelToPlayerSize: true,
  startLevel: -1,
  abrEwmaDefaultEstimate: 1_200_000,
  abrBandWidthFactor: 0.85,
  abrBandWidthUpFactor: 0.6,
  maxStarvationDelay: 4,
  maxLoadingDelay: 4,
  maxBufferLength: 30,
  maxMaxBufferLength: 60,
  maxBufferSize: 60 * 1000 * 1000,
  backBufferLength: 30,
  manifestLoadingMaxRetry: 4,
  levelLoadingMaxRetry: 4,
  fragLoadingMaxRetry: 6,
  fragLoadingRetryDelay: 500,
  fragLoadingMaxRetryTimeout: 8_000,
}

function pickSpeakers(people: TrainerCard[]) {
  return video.speakers
    .map((name) => people.find((person) => person.name === name))
    .filter((person): person is TrainerCard => Boolean(person))
}

/**
 * The video window inside the hero. The poster and the play button paint with
 * the page; nothing is downloaded until the visitor presses play. On a click
 * the adaptive HLS player mounts, starts unmuted, and keeps the native controls
 * for pause/seek/volume. It pauses when scrolled away and resumes on return.
 */
export function HeroVideoFrame() {
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [ready, setReady] = useState(false)
  const [blocked, setBlocked] = useState(false)
  // One video_play / video_50 per page view (the video loops and resumes on scroll).
  const trackedRef = useRef({ play: false, half: false })

  const play = (unmute = false) => {
    const player = videoRef.current
    if (!player) return
    if (unmute) player.muted = false
    void player
      .play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true))
  }

  useEffect(() => {
    if (!started) return
    const player = videoRef.current
    if (!player) return

    let cancelled = false
    let hls: Hls | null = null

    const fallbackToMp4 = () => {
      if (cancelled) return
      player.src = video.mp4
      player.load()
    }

    if (player.canPlayType('application/vnd.apple.mpegurl')) {
      player.src = video.hls
      player.load()
    } else {
      void import('hls.js')
        .then(({ default: HlsPlayer }) => {
          if (cancelled) return
          if (!HlsPlayer.isSupported()) {
            fallbackToMp4()
            return
          }
          hls = new HlsPlayer(HLS_OPTIONS)
          hls.loadSource(video.hls)
          hls.attachMedia(player)
          hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
            if (!data.fatal) return
            if (data.type === HlsPlayer.ErrorTypes.MEDIA_ERROR) {
              hls?.recoverMediaError()
              return
            }
            hls?.destroy()
            hls = null
            fallbackToMp4()
          })
        })
        .catch(fallbackToMp4)
    }

    return () => {
      cancelled = true
      hls?.destroy()
      hls = null
    }
  }, [started])

  useEffect(() => {
    const node = frameRef.current
    const player = videoRef.current
    if (!node || !player || !started || !ready || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (player.paused) play()
        } else {
          player.pause()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [started, ready])

  const start = () => {
    if (!started) {
      setStarted(true)
      return
    }
    if (ready) play(true)
  }

  const loading = started && !ready

  return (
    <div className="hero-video__glow" ref={frameRef}>
      <div className="hero-video__frame">
        <div className="hero-video__media">
          <img
            className="hero-video__poster"
            src={video.poster}
            alt="مشهد من الفيديو التعريفي لماستري"
            width="960"
            height="540"
            loading="lazy"
            fetchPriority="low"
          />
          {started ? (
            <video
              ref={videoRef}
              className={ready ? 'hero-video__embed is-loaded' : 'hero-video__embed'}
              poster={video.poster}
              controls
              playsInline
              loop
              preload="auto"
              muted={false}
              onCanPlay={() => {
                setReady(true)
                play(true)
              }}
              onPlay={() => {
                if (trackedRef.current.play) return
                trackedRef.current.play = true
                track('video_play', { video: 'hero' })
              }}
              onTimeUpdate={(event) => {
                if (trackedRef.current.half) return
                const { currentTime, duration } = event.currentTarget
                if (!Number.isFinite(duration) || duration <= 0 || currentTime / duration < 0.5) return
                trackedRef.current.half = true
                track('video_50', { video: 'hero' })
                markBehavior('video_watched')
              }}
              aria-label={video.title}
            />
          ) : null}
          {!started || !ready || blocked ? (
            <button
              className="hero-video__play"
              type="button"
              onClick={start}
              disabled={loading}
              aria-busy={loading}
              aria-label={loading ? 'جارٍ تحميل الفيديو' : video.cta}
            >
              <span className="hero-video__play-inner">
                <span className="hero-video__play-icon" aria-hidden="true">
                  {loading ? <Loader2 className="hero-video__spinner" /> : <Play />}
                </span>
                <span>{loading ? 'جارٍ التحميل…' : video.cta}</span>
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** «مع د. … و د. …»: the two speakers, linked to their profiles. */
export function HeroVideoSpeakers() {
  // The two founders: static profiles (they are the academy's own experts, not library trainers).
  const speakers = pickSpeakers(mergeTrainers([]).filter((person) => person.founder))

  return (
    <div className="hero-video__speakers">
      {speakers.length > 0 ? (
        <>
          <span className="hero-video__speakers-label">مع</span>
          {speakers.map((person, index) => (
            <Fragment key={person.name}>
              {index > 0 ? (
                <span className="hero-video__speakers-sep" aria-hidden="true">
                  و
                </span>
              ) : null}
              <a
                className="hero-video__speaker"
                href={person.profile}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('expert_click', { expert: person.name })}
                aria-label={`الملف الشخصي لـ${person.name} على منصة ماستري — يفتح في تبويب جديد`}
              >
                <Avatar initial={person.initial} tone={person.tone} size={36} photo={person.photo} alt="" />
                <span className="hero-video__speaker-text">
                  <span className="hero-video__speaker-name">
                    {person.name}
                    <ArrowUpLeft aria-hidden="true" />
                  </span>
                  <span className="hero-video__speaker-title">{person.title ?? person.role}</span>
                </span>
              </a>
            </Fragment>
          ))}
        </>
      ) : (
        <span>
          مع <b>{video.speakers[0]}</b> و<b>{video.speakers[1]}</b>
        </span>
      )}
    </div>
  )
}
