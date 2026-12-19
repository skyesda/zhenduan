import React, { useLayoutEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const root = document.documentElement
const system = window.matchMedia('(prefers-color-scheme: dark)')
const systemTheme = () => (system.matches ? 'dark' : 'light')

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => root.dataset.theme || systemTheme())
  const dark = theme === 'dark'
  const title = dark ? '切换到浅色模式' : '切换到深色模式'
  const Icon = dark ? Sun : Moon

  useLayoutEffect(() => {
    root.dataset.theme = theme
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root)
      .getPropertyValue('--page')
      .trim()
  }, [theme])

  useLayoutEffect(() => {
    function syncSystem() {
      if (!root.dataset.preference) setTheme(systemTheme())
    }
    function syncTabs(event) {
      if (event.key !== 'zx-theme' && event.key !== null) return
      if (['light', 'dark'].includes(event.newValue)) {
        root.dataset.preference = event.newValue
        setTheme(event.newValue)
      } else {
        delete root.dataset.preference
        syncSystem()
      }
    }
    syncSystem()
    system.addEventListener('change', syncSystem)
    window.addEventListener('storage', syncTabs)
    return () => {
      system.removeEventListener('change', syncSystem)
      window.removeEventListener('storage', syncTabs)
    }
  }, [])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    root.dataset.preference = next
    setTheme(next)
    try {
      localStorage.setItem('zx-theme', next)
    } catch {
      // Keep the in-memory preference for this page.
    }
  }

  return (
    <button className="themeToggle" title={title} aria-label={title} onClick={toggle}>
      <Icon size={19} />
    </button>
  )
}
