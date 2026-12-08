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

export function useTheme({ storageKey = 'ma-theme', fallback = 'light' }: ThemeOptions = {}) {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme(storageKey, fallback))

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem(storageKey, theme)
  }, [theme, storageKey])

  return {
    theme,
    toggle: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
  }
}
