// Runs before the stylesheet and React to avoid flashing the wrong theme.
;(() => {
  const root = document.documentElement
  let preference
  try {
    preference = localStorage.getItem('zx-theme')
  } catch {
    // Storage may be blocked in a private window.
  }
  if (preference === 'dark' || preference === 'light') root.dataset.preference = preference
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  root.dataset.theme = root.dataset.preference || (system.matches ? 'dark' : 'light')
  root.style.colorScheme = root.dataset.theme
})()
