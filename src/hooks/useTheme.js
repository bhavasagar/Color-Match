import { useState, useCallback } from 'react'

export function useTheme() {
  // Read initial theme from the DOM (already set by the blocking script in index.html)
  const [theme, setTheme] = useState(
    () => document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  )

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('colorMatch_theme', next)
    setTheme(next)
  }, [])

  return { theme, toggleTheme }
}
