// The page follows the visitor's system until they pick the other theme, and that pick is remembered.
// Runs inline before the first paint, so a dark page never flashes white. It sets data-theme on <html>.
export const themeScript = `(() => {
  const system = matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    let picked
    try { picked = localStorage.getItem('theme') } catch {}
    document.documentElement.dataset.theme = picked === 'light' || picked === 'dark' ? picked : system.matches ? 'dark' : 'light'
  }
  apply()
  system.addEventListener('change', apply)
  addEventListener('storage', apply)
})()`

export function toggleTheme() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  root.dataset.theme = next
  try {
    // Switching back to the system's theme means following the system again.
    if (next === system) localStorage.removeItem('theme')
    else localStorage.setItem('theme', next)
  } catch {} // Storage is blocked: the pick lasts until the next page load.
}
