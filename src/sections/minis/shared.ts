export const EASE = [0.22, 1, 0.36, 1] as const

/** Fade up with a delay (seconds). */
export const pop = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: EASE, delay },
})

export const face = (n: number) => `/assets/avatars/a${String(n).padStart(2, '0')}.webp`
