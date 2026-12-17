import { useState, useEffect } from 'react'
import { Users, Timer, TrendingUp } from 'lucide-react'

// Numărul de ore necesare pe categorie: valori provizorii, de confirmat cu clientul
const REQUIRED = { B: 30, A: 15, C: 40 }

function initials(name) {
  return (name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let raf
    let start
    const step = (t) => {
      if (!start) start = t
      const p = Math.min((t - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}

function Stat({ icon: Icon, label, value, suffix = '', index }) {
  const shown = useCountUp(value)
  return (
    <div className="stat" style={{ '--i': index }}>
      <div className="stat-icon">
        <Icon size={22} />
      </div>
      <div>
        <div className="label">{label}</div>
        <div className="value">
          {shown}
          {suffix}
        </div>
      </div>
    </div>
  )
}

export default function HoursDone({ students }) {
  const rows = students.map((s) => {
    const required = REQUIRED[s.category] ?? 30
    const done = s.hours_done ?? 0
    const pct = Math.min(100, Math.round((done / required) * 100))
    return { ...s, required, done, pct }
  })

  const totalHours = rows.reduce((sum, r) => sum + r.done, 0)
  const avg = rows.length ? Math.round(rows.reduce((sum, r) => sum + r.pct, 0) / rows.length) : 0

  return (
    <div>
      <div className="stats">
        <Stat icon={Users} label="Cursanți" value={rows.length} index={0} />
        <Stat icon={Timer} label="Ore efectuate în total" value={totalHours} index={1} />
        <Stat icon={TrendingUp} label="Progres mediu" value={avg} suffix="%" index={2} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Cursant</th>
              <th>Categorie</th>
              <th>Ore efectuate</th>
              <th>Ore necesare</th>
              <th>Progres</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.id} className="row-in" style={{ '--i': Math.min(idx, 12) }}>
                <td data-label="Cursant">
                  <div className="person">
                    <div className="avatar small">{initials(r.full_name)}</div>
                    {r.full_name}
                  </div>
                </td>
                <td data-label="Categorie">
                  <span className="cat-badge">{r.category}</span>
                </td>
                <td data-label="Ore efectuate">{r.done}</td>
                <td data-label="Ore necesare">{r.required}</td>
                <td data-label="Progres">
                  <div className="bar-cell">
                    <div className="bar">
                      <div
                        className={`bar-fill ${r.pct >= 100 ? 'done' : ''}`}
                        style={{ width: `${r.pct}%`, '--i': Math.min(idx, 12) }}
                      />
                    </div>
                    <span className="pct">{r.pct}%</span>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="empty-row">
                  Nu există cursanți.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
