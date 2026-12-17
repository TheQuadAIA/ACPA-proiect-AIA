import { useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'

export default function AdminList({ title, items, setItems, columns, notify }) {
  const emptyForm = Object.fromEntries(
    columns.map((c) => [c.key, c.type === 'bool' ? true : c.type === 'select' ? c.options[0] : ''])
  )
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')

  function add(e) {
    e.preventDefault()
    const item = { id: crypto.randomUUID(), ...form }
    columns.forEach((c) => {
      if (c.type === 'number') item[c.key] = Number(form[c.key]) || 0
    })
    setItems([...items, item])
    setForm(emptyForm)
    if (notify) notify('Element adăugat')
  }

  function toggle(id, key) {
    setItems(items.map((i) => (i.id === id ? { ...i, [key]: !i[key] } : i)))
  }

  function remove(id) {
    if (window.confirm('Sigur vrei să ștergi?')) {
      setItems(items.filter((i) => i.id !== id))
      if (notify) notify('Element șters', 'info')
    }
  }

  const visible = items.filter((i) =>
    Object.values(i).join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <form className="add-form" onSubmit={add}>
        {columns.map((c) => {
          if (c.type === 'bool') {
            return (
              <label key={c.key} className="check-label">
                <input
                  type="checkbox"
                  checked={form[c.key]}
                  onChange={(e) => setForm({ ...form, [c.key]: e.target.checked })}
                />
                Activ
              </label>
            )
          }
          if (c.type === 'select') {
            return (
              <select
                key={c.key}
                value={form[c.key]}
                onChange={(e) => setForm({ ...form, [c.key]: e.target.value })}
              >
                {c.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )
          }
          return (
            <input
              key={c.key}
              type={c.type === 'number' ? 'number' : 'text'}
              placeholder={c.label}
              value={form[c.key]}
              onChange={(e) => setForm({ ...form, [c.key]: e.target.value })}
              required
            />
          )
        })}
        <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Adaugă
        </button>
      </form>

      <div className="search">
        <Search size={16} />
        <input
          placeholder={`Caută în ${title.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.map((item, idx) => (
              <tr key={item.id} className="row-in" style={{ '--i': Math.min(idx, 12) }}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>
                    {c.type === 'bool' ? (
                      <button
                        className={`badge-btn ${item[c.key] ? 'on' : 'off'}`}
                        onClick={() => toggle(item.id, c.key)}
                      >
                        {item[c.key] ? 'Activ' : 'Inactiv'}
                      </button>
                    ) : (
                      item[c.key]
                    )}
                  </td>
                ))}
                <td data-label="Acțiuni" style={{ textAlign: 'right' }}>
                  <button className="icon-btn" onClick={() => remove(item.id)} title="Șterge">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="empty-row">
                  Nimic de afișat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
