import { createContext, useContext, useEffect, useMemo, useState } from 'react'

type Mode = 'auto' | 'light' | 'dark'
type ThemeContextValue = { isDark: boolean; toggleDark: () => void }

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const getStored = () => {
    try { return (localStorage.getItem('theme_pref') as Mode | null) ?? 'auto' } catch { return 'auto' }
  }
  const [mode, setMode] = useState<Mode>(getStored)
  const [systemDark, setSystemDark] = useState<boolean>(() => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const isDark = useMemo(() => (mode === 'auto' ? systemDark : mode === 'dark'), [mode, systemDark])

  useEffect(() => {
    const root = document.documentElement
    if (isDark) root.classList.add('theme-dark')
    else root.classList.remove('theme-dark')
  }, [isDark])

  useEffect(() => {
    try { localStorage.setItem('theme_pref', mode) } catch {}
  }, [mode])

  const toggleDark = () => setMode(m => (m === 'auto' ? (systemDark ? 'light' : 'dark') : m === 'dark' ? 'light' : 'auto'))

  return <ThemeContext.Provider value={{ isDark, toggleDark }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
