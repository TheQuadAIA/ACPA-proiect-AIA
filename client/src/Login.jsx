import { useState } from 'react'
import {
  Car,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CalendarCheck,
  ShieldCheck,
  Timer,
} from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const API = 'http://localhost:3000'

const FEATURES = [
  { icon: CalendarCheck, text: 'Rezervări fără suprapuneri' },
  { icon: ShieldCheck, text: 'Anulări cu termen controlat' },
  { icon: Timer, text: 'Evidența orelor efectuate' },
]

export default function Login({ onLogin, mode, setMode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [errorKey, setErrorKey] = useState(0)
  const [loading, setLoading] = useState(false)

  function fail(message) {
    setError(message)
    setErrorKey((k) => k + 1)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        fail(data.error || 'Eroare la autentificare')
      } else {
        onLogin(data.access_token)
      }
    } catch {
      fail('Serverul nu răspunde')
    }
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />

        <div className="brand">
          <div className="brand-logo">
            <Car size={20} />
          </div>
          <span>Haiduc-Auto</span>
        </div>

        <div>
          <h1>Programările școlii tale, într-un singur loc.</h1>
          <p>Calendare clare, instructori organizați și zero suprapuneri.</p>
          <div className="features">
            {FEATURES.map((f, i) => (
              <div className="feature" key={f.text} style={{ '--i': i }}>
                <f.icon size={20} />
                {f.text}
              </div>
            ))}
          </div>
        </div>

        <small>© Haiduc-Auto</small>
      </div>

      <div className="login-panel">
        <ThemeToggle mode={mode} setMode={setMode} />

        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Bine ai revenit</h2>
          <p className="subtitle">Autentifică-te pentru a continua.</p>

          <label className="field">
            Email
            <div className="input-icon">
              <Mail size={16} className="lead" />
              <input
                type="email"
                placeholder="nume@exemplu.ro"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="field">
            Parolă
            <div className="input-icon">
              <Lock size={16} className="lead" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="eye"
                onClick={() => setShowPassword((s) => !s)}
                title={showPassword ? 'Ascunde parola' : 'Arată parola'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <p key={errorKey} className="form-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading && <span className="spinner" />}
            {loading ? 'Se verifică...' : 'Intră în cont'}
          </button>
        </form>
      </div>
    </div>
  )
}