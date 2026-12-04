import { Moon, Sun } from './Icons'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-fg transition hover:border-accent"
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  )
}
