import { useState, useEffect } from 'react'
import { X, Clock } from 'lucide-react'

function toLocalInput(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

function hhmm(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

// 1 = luni ... 7 = duminică
function weekdayOf(d) {
  return d.getDay() === 0 ? 7 : d.getDay()
}

const overlaps = (aS, aE, bS, bE) => aS < bE && bS < aE

export default function BookingForm({ slot, data, bookings, availability, onSave, onClose }) {
  const instructors = data.instructors.filter((i) => i.active)
  const vehicles = data.vehicles.filter((v) => v.active)
  const students = data.students

  const [start, setStart] = useState(toLocalInput(slot))
  const [duration, setDuration] = useState(90)
  const [instructorId, setInstructorId] = useState(instructors[0]?.id ?? '')
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? '')
  const [studentId, setStudentId] = useState(students[0]?.id ?? '')
  const [error, setError] = useState('')
  const [errorKey, setErrorKey] = useState(0)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function fail(message) {
    setError(message)
    setErrorKey((k) => k + 1)
  }

  const startDate = new Date(start)
  const dayHours = isNaN(startDate)
    ? []
    : availability
        .filter((a) => a.instructorId === instructorId && a.weekday === weekdayOf(startDate))
        .sort((a, b) => a.from.localeCompare(b.from))

  function submit(e) {
    e.preventDefault()
    if (!instructorId || !vehicleId || !studentId) {
      fail('Alege instructor, autoturism și cursant')
      return
    }
    const s = new Date(start)
    const end = new Date(s.getTime() + duration * 60000)
    if (s < new Date()) {
      fail('Nu poți rezerva în trecut')
      return
    }

    const sameDay = s.toDateString() === end.toDateString()
    const works = sameDay && dayHours.some((a) => a.from <= hhmm(s) && hhmm(end) <= a.to)
    if (!works) {
      fail('Instructorul nu lucrează în acest interval')
      return
    }

    const clash = bookings.find(
      (b) =>
        overlaps(s, end, new Date(b.start), new Date(b.end)) &&
        (b.instructorId === instructorId || b.vehicleId === vehicleId || b.studentId === studentId)
    )
    if (clash) {
      const what =
        clash.instructorId === instructorId
          ? 'Instructorul'
          : clash.vehicleId === vehicleId
          ? 'Autoturismul'
          : 'Cursantul'
      fail(`${what} are deja o rezervare în acest interval`)
      return
    }
    onSave({
      id: crypto.randomUUID(),
      instructorId,
      vehicleId,
      studentId,
      start: s.toISOString(),
      end: end.toISOString(),
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Rezervare nouă</h3>
          <button type="button" className="icon-btn" onClick={onClose} title="Închide (Esc)">
            <X size={18} />
          </button>
        </div>

        <div className="modal-grid">
          <label className="field full">
            Început
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
            />
          </label>

          <label className="field">
            Durată
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              <option value={60}>60 min</option>
              <option value={90}>90 min</option>
              <option value={120}>120 min</option>
            </select>
          </label>

          <label className="field">
            Instructor
            <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)}>
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.full_name}
                </option>
              ))}
            </select>
          </label>

          <p className={`hint full ${dayHours.length === 0 ? 'warn' : ''}`}>
            <Clock size={16} />
            {dayHours.length === 0
              ? 'Instructorul nu lucrează în această zi.'
              : `Program în această zi: ${dayHours.map((a) => `${a.from}–${a.to}`).join(', ')}`}
          </p>

          <label className="field">
            Autoturism
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plate} · {v.model}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Cursant
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p key={errorKey} className="form-error">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Anulează
          </button>
          <button type="submit">Rezervă</button>
        </div>
      </form>
    </div>
  )
}