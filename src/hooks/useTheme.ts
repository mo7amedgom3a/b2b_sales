import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

type ThemeOptions = {
  /** localStorage key; a page with its own default keeps its own key so `/` is unaffected. */
  storageKey?: string
  /** Theme when nothing is stored: light by default (client, 2026-12-08); 'system' follows prefers-color-scheme. */
  fallback?: Theme | 'system'
}

function getInitialTheme(storageKey: string, fallback: Theme | 'system'): Theme {
  if (typeof window === 'undefined') return fallback === 'dark' ? 'dark' : 'light'
  const stored = window.localStorage.getItem(storageKey)
  if (stored === 'light' || stored === 'dark') return stored
  if (fallback !== 'system') return fallback
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * `ma-theme-v2`: the old `ma-theme` key was written on every visit, so it holds the OS
 * theme of anyone who came before light became the default (2026-12-08). Only a click on
 * the toggle is saved now. Keep index.html's pre-paint script on the same key.
 */
export function useTheme({ storageKey = 'ma-theme-v2', fallback = 'light' }: ThemeOptions = {}) {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme(storageKey, fallback))

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return {
    theme,
    toggle: () =>
      setTheme((current) => {
        const next = current === 'light' ? 'dark' : 'light'
        try {
          window.localStorage.setItem(storageKey, next)
        } catch {
          /* private mode: the choice lasts for this page only */
        }
        return next
      }),
  }
}
