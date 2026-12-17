import { useState, useEffect } from 'react'
import Login from './Login'
import Layout from './Layout'
import { useTheme } from './theme'

const API = 'http://localhost:3000'

export default function App() {
  const [mode, setMode] = useTheme()
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('Calendar')
  const [previewPage, setPreviewPage] = useState('Calendar')

  useEffect(() => {
    if (!token) return
    fetch(`${API}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (!r.ok) throw new Error('Sesiune invalidă')
        return r.json()
      })
      .then(setUser)
      .catch(() => {
        setToken(null)
        setUser(null)
      })
  }, [token])

  function logout() {
    setToken(null)
    setUser(null)
    setPage('Calendar')
  }

  const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview')

  if (preview) {
    return (
      <Layout
        user={{ full_name: 'Alexandru Popescu', role: 'admin' }}
        page={previewPage}
        onNavigate={setPreviewPage}
        onLogout={() => {}}
        mode={mode}
        setMode={setMode}
      />
    )
  }

  if (!token) return <Login onLogin={setToken} mode={mode} setMode={setMode} />

  if (!user) {
    return (
      <div className="splash">
        <div className="spinner dark" />
        <p>Se încarcă...</p>
      </div>
    )
  }

  return (
    <Layout
      user={user}
      page={page}
      onNavigate={setPage}
      onLogout={logout}
      mode={mode}
      setMode={setMode}
    />
  )
}
