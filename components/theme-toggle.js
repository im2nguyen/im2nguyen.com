'use client'

import { MoonIcon, SunIcon } from 'lucide-react'
import { toggleTheme } from '../lib/theme'

// Both icons are rendered and CSS shows one, because the server cannot know the theme.
export function ThemeToggle() {
  return <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Switch between light and dark">
    <MoonIcon className="dark:hidden" size={15} aria-hidden="true" />
    <SunIcon className="hidden dark:block" size={15} aria-hidden="true" />
  </button>
}
