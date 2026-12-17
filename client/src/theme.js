import { useState, useEffect } from 'react'

const KEY = 'theme-mode'

// mode: 'auto' (după sistem) | 'light' | 'dark'
export function useTheme() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(KEY) || 'auto'
    } catch {
      return 'auto'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (mode === 'auto') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', mode)
    }
    try {
      localStorage.setItem(KEY, mode)
    } catch {
      // ignorăm, setarea nu se salvează
    }
  }, [mode])

  return [mode, setMode]
}