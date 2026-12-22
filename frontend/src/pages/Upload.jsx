import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, FileText, X } from 'lucide-react'
import { api } from '../lib/api'
import Spinner from '../components/Spinner'

const ROLES = ['Software Developer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'Data Scientist', 'ML Engineer', 'DevOps Engineer', 'QA / Test Engineer']
const LEVELS = ['Fresher', 'Junior (1-2 yrs)', 'Mid (3-5 yrs)']
const STATUS = ['Reading your resume...', 'Finding your skills and projects...', 'Spotting gaps for your role...', 'Writing your questions...', 'Almost ready...']

const centerSelect = { textAlign: 'center', textAlignLast: 'center' }

export default function Upload() {
  const nav = useNavigate()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [role, setRole] = useState(ROLES[0])
  const [level, setLevel] = useState(LEVELS[0])
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [statusIdx, setStatusIdx] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!busy) return
    const t = setInterval(() => setStatusIdx((i) => Math.min(i + 1, STATUS.length - 1)), 6000)
    return () => clearInterval(t)
  }, [busy])

  function pick(f) {
    setError('')
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf', 'docx'].includes(ext)) return setError('Please choose a PDF or DOCX file.')
    if (f.size > 5 * 1024 * 1024) return setError('File is larger than 5 MB.')
    setFile(f)
  }

  async function start() {
    if (!file) return setError('Choose your resume first.')
    setBusy(true); setStatusIdx(0); setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('role', role)
      form.append('level', level)
      const data = await api('/api/upload', { method: 'POST', form })
      sessionStorage.setItem('ik_session', JSON.stringify({ ...data, role, level }))
      nav('/interview')
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  if (busy) return <Spinner label={STATUS[statusIdx]} />

  return (
    <main className="container narrow" style={{ textAlign: 'center' }}>
      <h2>New interview</h2>
      <p className="muted">Upload your resume and choose the role you are preparing for.</p>

      <div
        className={`drop ${drag ? 'drop-active' : ''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]) }}
        role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current.click()}
      >
        <input ref={inputRef} type="file" accept=".pdf,.docx" hidden onChange={(e) => pick(e.target.files[0])} />
        {file ? (
          <div className="file-chip" onClick={(e) => e.stopPropagation()}>
            <FileText size={18} /> {file.name}
            <button className="icon-btn" onClick={() => setFile(null)} aria-label="Remove file"><X size={16} /></button>
          </div>
        ) : (
          <>
            <UploadCloud size={32} />
            <p><strong>Drop your resume here</strong> or click to browse</p>
            <small>PDF or DOCX, up to 5 MB</small>
          </>
        )}
      </div>

      <div className="two-col">
        <label style={{ textAlign: 'center' }}>Target role
          <select style={centerSelect} value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label style={{ textAlign: 'center' }}>Experience level
          <select style={centerSelect} value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%', marginTop: 8 }}>
        <button className="btn btn-primary btn-lg" onClick={start}>Analyze resume and start</button>
        <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>Analysis takes about 20 to 40 seconds.</p>
      </div>
    </main>
  )
}