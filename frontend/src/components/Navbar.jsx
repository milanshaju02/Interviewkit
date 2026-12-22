import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Moon, Sun, MessageSquareText } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Navbar() {
  const { user, name, signOut } = useAuth()
  const initials = (name || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  const { theme, toggle } = useTheme()
  const nav = useNavigate()
  return (
    <header className="nav no-print">
      <Link to="/" className="brand"><span className="logo"><MessageSquareText size={18} /></span> InterviewKit</Link>
      <nav>
        {user && <NavLink to="/upload">New interview</NavLink>}
        {user && <NavLink to="/tips">Tips</NavLink>}
        <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {user && (
          <Link to="/dashboard" className="account" title={user.email}>
            <span className="avatar-sm">{initials}</span>
            <span className="acc-name">{name}</span>
          </Link>
        )}
        {user ? (
          <button className="btn btn-ghost btn-sm" onClick={async () => { await signOut(); nav('/') }}>Sign out</button>
        ) : (
          <Link className="btn btn-primary btn-sm" to="/login">Sign in</Link>
        )}
      </nav>
    </header>
  )
}
