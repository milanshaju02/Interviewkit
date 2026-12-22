import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { CheckCircle2, MessageSquareText } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const perks = ['Interview questions built from your resume', 'Follow-ups like a real interviewer', 'Scores, feedback and a study plan', 'Every report saved to your dashboard']

export default function Login() {
  const { user, loading } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [mode, setMode] = useState('in')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (!loading && user) return <Navigate to={loc.state?.from || '/upload'} replace />

  async function submit(e) {
    e.preventDefault()
    setError(''); setInfo(''); setBusy(true)
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        nav(loc.state?.from || '/upload', { replace: true })
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim() } },
        })
        if (error) throw error
        if (!data.session) setInfo('Account created. Check your email to confirm, then sign in.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth">
      <div className="auth-side">
        <div className="blob b1" /><div className="blob b2" />
        <div className="auth-side-inner">
          <span className="brand light"><MessageSquareText size={22} /> InterviewKit</span>
          <h2>Walk into your next interview prepared.</h2>
          <ul>{perks.map((p) => <li key={p}><CheckCircle2 size={18} /> {p}</li>)}</ul>
        </div>
      </div>
      <div className="auth-form">
        <form className="form" onSubmit={submit}>
          <h2>{mode === 'in' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="muted">{mode === 'in' ? 'Sign in to continue your practice.' : 'It takes a few seconds and it is free.'}</p>
          {mode === 'up' && (
            <label>Full name
              <input type="text" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)}
                autoComplete="name" placeholder="Your full name" />
            </label>
          )}
          <label>Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>Password
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'in' ? 'current-password' : 'new-password'} placeholder="At least 6 characters" />
          </label>
          {error && <p className="error">{error}</p>}
          {info && <p className="success">{info}</p>}
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Please wait...' : mode === 'in' ? 'Sign in' : 'Sign up'}</button>
          <p className="muted center-text">
            {mode === 'in' ? 'New here?' : 'Already have an account?'}{' '}
            <button type="button" className="link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(''); setInfo('') }}>
              {mode === 'in' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </form>
      </div>
    </main>
  )
}
