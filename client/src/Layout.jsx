import { useState } from 'react'
import {
  CalendarDays,
  Clock,
  Timer,
  ClipboardList,
  GraduationCap,
  Users,
  Car,
  LogOut,
  CheckCircle2,
  Info,
  AlertTriangle,
} from 'lucide-react'
import Calendar from './Calendar'
import AdminList from './AdminList'
import BookingForm from './BookingForm'
import Availability from './Availability'
import HoursDone from './HoursDone'
import ThemeToggle from './ThemeToggle'
import {
  demoVehicles,
  demoInstructors,
  demoStudents,
  demoBookings,
  demoAvailability,
} from './demoData'

const MENU = {
  admin: ['Calendar', 'Disponibilitate', 'Ore efectuate', 'Rezervări', 'Cursanți', 'Instructori', 'Autoturisme'],
  instructor: ['Calendar', 'Disponibilitate', 'Ore efectuate'],
  student: ['Calendar', 'Rezervări', 'Ore efectuate'],
}

const ICONS = {
  Calendar: CalendarDays,
  Disponibilitate: Clock,
  'Ore efectuate': Timer,
  Rezervări: ClipboardList,
  Cursanți: GraduationCap,
  Instructori: Users,
  Autoturisme: Car,
}

const SUBTITLES = {
  Calendar: 'Rezervările săptămânii. Click pe un slot pentru o rezervare nouă.',
  Disponibilitate: 'Programul săptămânal al instructorilor.',
  'Ore efectuate': 'Progresul cursanților pe categorii.',
  Rezervări: 'Toate rezervările.',
  Cursanți: 'Gestionează cursanții școlii.',
  Instructori: 'Gestionează instructorii școlii.',
  Autoturisme: 'Gestionează flota de autoturisme.',
}

const ROLE_LABELS = { admin: 'Administrator', instructor: 'Instructor', student: 'Cursant' }

const TOAST_ICONS = { success: CheckCircle2, info: Info, warn: AlertTriangle }

const SECTIONS = {
  Autoturisme: {
    key: 'vehicles',
    columns: [
      { key: 'plate', label: 'Număr', type: 'text' },
      { key: 'model', label: 'Model', type: 'text' },
      { key: 'active', label: 'Status', type: 'bool' },
    ],
  },
  Instructori: {
    key: 'instructors',
    columns: [
      { key: 'full_name', label: 'Nume', type: 'text' },
      { key: 'phone', label: 'Telefon', type: 'text' },
      { key: 'active', label: 'Status', type: 'bool' },
    ],
  },
  Cursanți: {
    key: 'students',
    columns: [
      { key: 'full_name', label: 'Nume', type: 'text' },
      { key: 'phone', label: 'Telefon', type: 'text' },
      { key: 'category', label: 'Categorie', type: 'select', options: ['B', 'A', 'C'] },
      { key: 'hours_done', label: 'Ore efectuate', type: 'number' },
    ],
  },
}

const CANCEL_LIMIT_HOURS = 24
const COLORS = ['#5b5bf0', '#059669', '#d97706', '#9333ea']

function initials(name) {
  return (name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function Layout({ user, page, onNavigate, onLogout, mode, setMode }) {
  const items = MENU[user.role] || ['Calendar']

  const [data, setData] = useState({
    vehicles: demoVehicles,
    instructors: demoInstructors,
    students: demoStudents,
  })
  const [bookings, setBookings] = useState(demoBookings)
  const [availability, setAvailability] = useState(demoAvailability)
  const [slot, setSlot] = useState(null)
  const [toasts, setToasts] = useState([])

  function notify(message, type = 'success') {
    const id = crypto.randomUUID()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3300)
  }

  function colorOf(instructorId) {
    const idx = Math.max(data.instructors.findIndex((i) => i.id === instructorId), 0)
    return COLORS[idx % COLORS.length]
  }

  const events = bookings.map((b) => {
    const ins = data.instructors.find((i) => i.id === b.instructorId)
    const stu = data.students.find((s) => s.id === b.studentId)
    return {
      id: b.id,
      title: `${stu ? stu.full_name : '?'} · ${ins ? ins.full_name : '?'}`,
      start: b.start,
      end: b.end,
      color: colorOf(b.instructorId),
    }
  })

  function cancelBooking(id) {
    const b = bookings.find((x) => x.id === id)
    if (!b) return

    const hoursLeft = (new Date(b.start) - new Date()) / 3600000
    const tooLate = hoursLeft < CANCEL_LIMIT_HOURS

    if (tooLate && user.role !== 'admin') {
      notify(`Anularea nu mai e posibilă: termenul este de ${CANCEL_LIMIT_HOURS} de ore.`, 'warn')
      return
    }

    const message = tooLate
      ? 'Termenul de anulare a trecut. Anulezi oricum (doar admin)?'
      : 'Anulezi această rezervare?'

    if (window.confirm(message)) {
      setBookings((list) => list.filter((x) => x.id !== id))
      notify('Rezervarea a fost anulată', 'info')
    }
  }

  const section = SECTIONS[page]
  const PageIcon = ICONS[page] || CalendarDays

  let content
  if (page === 'Calendar') {
    content = (
      <>
        <div className="legend">
          {data.instructors
            .filter((i) => i.active)
            .map((i) => (
              <span key={i.id}>
                <i className="dot" style={{ background: colorOf(i.id) }} />
                {i.full_name}
              </span>
            ))}
        </div>
        <Calendar events={events} onSlotClick={setSlot} onEventClick={cancelBooking} />
      </>
    )
  } else if (page === 'Disponibilitate') {
    content = (
      <Availability
        instructors={data.instructors}
        availability={availability}
        setAvailability={setAvailability}
        notify={notify}
      />
    )
  } else if (page === 'Ore efectuate') {
    content = <HoursDone students={data.students} />
  } else if (section) {
    content = (
      <AdminList
        key={page}
        title={page}
        items={data[section.key]}
        setItems={(value) => setData((d) => ({ ...d, [section.key]: value }))}
        columns={section.columns}
        notify={notify}
      />
    )
  } else {
    content = (
      <div className="empty-state">
        <PageIcon size={42} />
        <strong>{page}</strong>
        <span>Această pagină va fi construită în curând.</span>
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <Car size={20} />
          </div>
          <span>Haiduc-Auto</span>
        </div>

        <nav className="nav-list" aria-label="Navigare principală">
          {items.map((item, i) => {
            const Icon = ICONS[item] || CalendarDays
            return (
              <button
                key={item}
                className={`nav-item ${page === item ? 'active' : ''}`}
                aria-current={page === item ? 'page' : undefined}
                aria-label={item}
                title={item}
                style={{ '--i': i }}
                onClick={() => onNavigate(item)}
              >
                <Icon size={18} />
                {item}
              </button>
            )
          })}
        </nav>

        <ThemeToggle mode={mode} setMode={setMode} />

        <div className="user-box">
          <div className="avatar">{initials(user.full_name)}</div>
          <div>
            <div className="user-name">{user.full_name}</div>
            <div className="user-role">{ROLE_LABELS[user.role] || user.role}</div>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Ieșire">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="page-enter" key={page}>
          <div className="page-header">
            <h2>{page}</h2>
            <p>{SUBTITLES[page]}</p>
          </div>
          <div className="card">{content}</div>
        </div>
      </main>

      {slot && (
        <BookingForm
          slot={slot}
          data={data}
          bookings={bookings}
          availability={availability}
          onSave={(b) => {
            setBookings((list) => [...list, b])
            setSlot(null)
            notify('Rezervarea a fost creată')
          }}
          onClose={() => setSlot(null)}
        />
      )}

      <div className="toasts">
        {toasts.map((t) => {
          const Icon = TOAST_ICONS[t.type] || Info
          return (
            <div key={t.id} className={`toast ${t.type}`}>
              <Icon size={20} />
              {t.message}
            </div>
          )
        })}
      </div>
    </div>
  )
}
