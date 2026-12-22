import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Plus } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

function Trend({ items }) {
  const pts = [...items].reverse().map((i) => i.overall_score)
  if (pts.length < 2) return <p className="muted small">Complete two or more interviews to see your trend.</p>
  const w = 600, h = 140, p = 16
  const x = (i) => p + (i * (w - 2 * p)) / (pts.length - 1)
  const y = (v) => h - p - (v / 100) * (h - 2 * p)
  const line = pts.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="trend" role="img" aria-label="Score trend">
      <polyline points={line} fill="none" strokeWidth="3" />
      {pts.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4"><title>{v}</title></circle>)}
    </svg>
  )
}

export default function Dashboard() {
  const { name, user } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/dashboard').then((d) => setItems(d.interviews)).catch((e) => setError(e.message))
  }, [])

  async function remove(id) {
    if (!window.confirm('Delete this interview report?')) return
    try {
      await api(`/api/report/${id}`, { method: 'DELETE' })
      setItems((l) => l.filter((x) => x.id !== id))
    } catch (e) { setError(e.message) }
  }

  if (error && !items) return <main className="container narrow"><p className="error">{error}</p></main>
  if (!items) return <Spinner label="Loading your interviews..." />

  const avg = items.length ? Math.round(items.reduce((a, b) => a + b.overall_score, 0) / items.length) : 0
  const best = items.length ? Math.max(...items.map((i) => i.overall_score)) : 0

  return (
    <main className="container">
      <div className="row between">
        <div>
          <h2>Welcome back, {name.split(' ')[0]}</h2>
          <p className="muted small">{name} · {user?.email}</p>
        </div>
        <Link className="btn btn-primary" to="/upload"><Plus size={16} /> New interview</Link>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        <div className="card stat"><span>Interviews</span><b>{items.length}</b></div>
        <div className="card stat"><span>Average score</span><b>{avg}</b></div>
        <div className="card stat"><span>Best score</span><b>{best}</b></div>
      </div>

      <section>
        <h3>Score trend</h3>
        <div className="card"><Trend items={items} /></div>
      </section>

      <section>
        <h3>History</h3>
        {items.length === 0 ? (
          <div className="card empty">
            <p>No interviews yet.</p>
            <Link className="btn btn-primary" to="/upload">Start your first one</Link>
          </div>
        ) : items.map((it) => (
          <div className="card hist" key={it.id}>
            <Link to={`/report/${it.id}`} className="hist-main">
              <strong>{it.role}</strong>
              <span className="muted small">{it.level} · {new Date(it.created_at).toLocaleDateString()} · {it.duration_mins} min</span>
            </Link>
            <span className={`pill pill-${it.overall_score >= 75 ? 'good' : it.overall_score >= 50 ? 'ok' : 'low'}`}>{it.overall_score}</span>
            <button className="icon-btn" onClick={() => remove(it.id)} aria-label="Delete"><Trash2 size={16} /></button>
          </div>
        ))}
      </section>
    </main>
  )
}
