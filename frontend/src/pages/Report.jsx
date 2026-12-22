import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Printer, Clock, CheckCircle2, AlertCircle, SkipForward } from 'lucide-react'
import { api } from '../lib/api'
import ScoreRing from '../components/ScoreRing'
import Spinner from '../components/Spinner'

const tone = (s) => (s >= 7.5 ? 'good' : s >= 5 ? 'ok' : 'low')

export default function Report() {
  const { id } = useParams()
  const loc = useLocation()
  const [report, setReport] = useState(loc.state?.report || null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (report) return
    api(`/api/report/${id}`).then(setReport).catch((e) => setError(e.message))
  }, [id])

  if (error) return <main className="container narrow"><p className="error">{error}</p><Link to="/dashboard">Back to dashboard</Link></main>
  if (!report) return <Spinner label="Loading report..." />

  // Average score per skill for the skill bars.
  const bySkill = {}
  report.scores.forEach((s) => { (bySkill[s.skill || 'General'] ||= []).push(s.score) })
  const skills = Object.entries(bySkill)
    .map(([name, v]) => ({ name, score: v.reduce((a, b) => a + b, 0) / v.length }))
    .sort((a, b) => b.score - a.score)

  const plan = report.study_plan || {}
  const date = report.created_at ? new Date(report.created_at).toLocaleDateString() : ''

  return (
    <main className="container">
      <div className="report-head">
        <ScoreRing value={report.overall_score} />
        <div>
          <h2>{report.role}</h2>
          <p className="muted">{report.level} · {date} · <Clock size={14} className="inline" /> {report.duration_mins} min</p>
          <div className="row chips">
            <span className="chip chip-good">{report.scores.length} answered</span>
            {report.skipped?.length > 0 && <span className="chip chip-muted">{report.skipped.length} skipped, not scored</span>}
          </div>
          {plan.overall_feedback && <p className="lead-sm">{plan.overall_feedback}</p>}
          {report.saved === false && <p className="error">This report could not be saved to your account. Print it now to keep a copy.</p>}
          <div className="row no-print">
            <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</button>
            <Link className="btn btn-primary" to="/upload">Practice again</Link>
          </div>
        </div>
      </div>

      <section>
        <h3>Skills</h3>
        <div className="card bars">
          {skills.map((s) => (
            <div className="bar-row" key={s.name}>
              <span>{s.name}</span>
              <div className="bar"><div className={`fill fill-${tone(s.score)}`} style={{ width: `${s.score * 10}%` }} /></div>
              <b>{s.score.toFixed(1)}</b>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Question by question</h3>
        {report.scores.map((s, i) => (
          <details className="card qcard" key={i}>
            <summary>
              <span className={`pill pill-${tone(s.score)}`}>{s.score}/10</span>
              <span className="qtext">{s.question}</span>
              <span className="tag">{s.type}</span>
            </summary>
            <div className="qbody">
              <p><b>Your answer</b><br />{s.answer}</p>
              {s.feedback && <p><b>Feedback</b><br />{s.feedback}</p>}
              {s.strengths?.length > 0 && <ul className="ok-list">{s.strengths.map((x, j) => <li key={j}><CheckCircle2 size={15} /> {x}</li>)}</ul>}
              {s.missing_concepts?.length > 0 && <ul className="miss-list">{s.missing_concepts.map((x, j) => <li key={j}><AlertCircle size={15} /> Missed: {x}</li>)}</ul>}
            </div>
          </details>
        ))}
      </section>

      {report.skipped?.length > 0 && (
        <section>
          <h3>Skipped questions</h3>
          <p className="muted small">These were not scored. They are topics to review first.</p>
          {report.skipped.map((s, i) => (
            <div className="card skipcard" key={i}>
              <SkipForward size={16} />
              <span className="qtext">{s.question}</span>
              <span className="tag">{s.skill}</span>
            </div>
          ))}
        </section>
      )}

      <section>
        <h3>Your study plan</h3>
        {plan.plan?.length ? (
          <div className="grid3">
            {plan.plan.map((w) => (
              <article className="card week" key={w.week}>
                <span className="eyebrow">Week {w.week}</span>
                <h4>{w.focus}</h4>
                <ul>{w.topics?.map((t, i) => <li key={i}>{t}</li>)}</ul>
                {w.resources?.length > 0 && <><small className="muted">Free resources</small><ul className="res">{w.resources.map((r, i) => <li key={i}>{r}</li>)}</ul></>}
              </article>
            ))}
          </div>
        ) : <p className="muted">No study plan was generated this time.</p>}
      </section>
    </main>
  )
}
