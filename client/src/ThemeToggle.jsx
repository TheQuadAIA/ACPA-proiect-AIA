import { Sun, Moon, Monitor } from 'lucide-react'

const OPTIONS = [
  { value: 'auto', icon: Monitor, label: 'Automat (după sistem)' },
  { value: 'light', icon: Sun, label: 'Mod luminos' },
  { value: 'dark', icon: Moon, label: 'Mod întunecat' },
]

export default function ThemeToggle({ mode, setMode }) {
  return (
    <div className="theme-toggle" role="group" aria-label="Temă">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className={mode === o.value ? 'active' : ''}
          onClick={() => setMode(o.value)}
          title={o.label}
          aria-label={o.label}
        >
          <o.icon size={16} />
        </button>
      ))}
    </div>
  )
}