import { useState } from 'react'
import { Plus, X } from 'lucide-react'

const DAYS = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică']

export default function Availability({ instructors, availability, setAvailability, notify }) {
  const active = instructors.filter((i) => i.active)
  const [instructorId, setInstructorId] = useState(active[0]?.id ?? '')
  const [weekday, setWeekday] = useState(1)
  const [from, setFrom] = useState('08:00')
  const [to, setTo] = useState('16:00')
  const [error, setError] = useState('')
  const [errorKey, setErrorKey] = useState(0)

  const mine = availability.filter((a) => a.instructorId === instructorId)

  function fail(message) {
    setError(message)
    setErrorKey((k) => k + 1)
  }

  function add(e) {
    e.preventDefault()
    setError('')
    if (from >= to) {
      fail('Ora de început trebuie să fie înainte de ora de sfârșit')
      return
    }
    const clash = mine.some((a) => a.weekday === weekday && from < a.to && a.from < to)
    if (clash) {
      fail('Intervalul se suprapune cu unul existent în aceeași zi')
      return
    }
    setAvailability([...availability, { id: crypto.randomUUID(), instructorId, weekday, from, to }])
    if (notify) notify('Interval adăugat')
  }

  function remove(id) {
    setAvailability(availability.filter((a) => a.id !== id))
    if (notify) notify('Interval șters', 'info')
  }

  if (active.length === 0) {
    return (
      <div className="empty-state">
        <strong>Niciun instructor activ</strong>
        <span>Adaugă unul din pagina Instructori.</span>
      </div>
    )
  }

  return (
    <div>
      <div className="avail-top">
        <label htmlFor="instructor">Instructor</label>
        <select
          id="instructor"
          value={instructorId}
          onChange={(e) => setInstructorId(e.target.value)}
        >
          {active.map((i) => (
            <option key={i.id} value={i.id}>
              {i.full_name}
            </option>
          ))}
        </select>
      </div>

      <form className="add-form" onSubmit={add}>
        <select value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
          {DAYS.map((d, i) => (
            <option key={d} value={i + 1}>
              {d}
            </option>
          ))}
        </select>
        <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} required />
        <span className="muted">până la</span>
        <input type="time" value={to} onChange={(e) => setTo(e.target.value)} required />
        <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Adaugă interval
        </button>
      </form>

      {error && (
        <p key={errorKey} className="form-error" style={{ marginBottom: 16 }}>
          {error}
        </p>
      )}

      <div className="week-list">
        {DAYS.map((d, i) => {
          const slots = mine
            .filter((a) => a.weekday === i + 1)
            .sort((a, b) => a.from.localeCompare(b.from))
          return (
            <div
              key={d}
              className={`day-row ${slots.length === 0 ? 'off' : ''}`}
              style={{ '--i': i }}
            >
              <span className="day-name">{d}</span>
              <div className="day-slots">
                {slots.length === 0 && <span className="muted">Indisponibil</span>}
                {slots.map((s) => (
                  <span key={s.id} className="slot-chip">
                    {s.from} – {s.to}
                    <button onClick={() => remove(s.id)} title="Șterge intervalul">
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}