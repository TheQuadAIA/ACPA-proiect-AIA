// Numărul de ore necesare pe categorie: valori provizorii, de confirmat cu clientul
const REQUIRED = { B: 30, A: 15, C: 40 }

export default function HoursDone({ students }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            {['Cursant', 'Categorie', 'Ore efectuate', 'Ore necesare', 'Progres'].map((h) => (
              <th
                key={h}
                style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid rgba(128,128,128,0.4)' }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => {
            const required = REQUIRED[s.category] ?? 30
            const done = s.hours_done ?? 0
            const pct = Math.min(100, Math.round((done / required) * 100))
            return (
              <tr key={s.id}>
                <td style={{ padding: 8 }}>{s.full_name}</td>
                <td style={{ padding: 8 }}>{s.category}</td>
                <td style={{ padding: 8 }}>{done}</td>
                <td style={{ padding: 8 }}>{required}</td>
                <td style={{ padding: 8, minWidth: 160 }}>
                  <progress value={done} max={required} style={{ width: 110 }} /> {pct}%
                </td>
              </tr>
            )
          })}
          {students.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: 12, opacity: 0.7 }}>
                Nu există cursanți.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}