import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Mic, MicOff, Volume2, VolumeX, Send, Clock, Flag, SkipForward, Sparkles, Check, Minus } from 'lucide-react'
import { api } from '../lib/api'
import { canListen, canSpeak, startListening, speak, stopSpeaking } from '../lib/speech'
import Spinner from '../components/Spinner'

const MAX_FOLLOWUPS = 2
const SKIP_TEXT = 'Skipped this question.'
const TYPE_LABEL = { technical: 'Technical', project: 'Project', hr: 'HR' }

function loadSession() {
  try { return JSON.parse(sessionStorage.getItem('ik_session')) } catch { return null }
}
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// Reveals the newest AI message letter by letter so the interviewer feels live.
function Typewriter({ text, animate, onTick }) {
  const [n, setN] = useState(animate ? 0 : text.length)
  useEffect(() => {
    if (!animate) { setN(text.length); return }
    let i = 0
    const t = setInterval(() => {
      i += 2
      setN(i)
      onTick && onTick()
      if (i >= text.length) clearInterval(t)
    }, 16)
    return () => clearInterval(t)
  }, [text, animate])
  return <>{text.slice(0, n)}</>
}

export default function Interview() {
  const nav = useNavigate()
  const session = useMemo(loadSession, [])
  const questions = session?.questions || []

  const [messages, setMessages] = useState([])
  const [idx, setIdx] = useState(0)
  const [status, setStatus] = useState({}) // question id -> 'answered' | 'skipped'
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceOut, setVoiceOut] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [followupNote, setFollowupNote] = useState(false)

  // Mutable interview state lives in refs so async handlers never read stale values.
  const idxRef = useRef(0)
  const followups = useRef(0)
  const history = useRef([])
  const results = useRef({}) // question id -> { scores, answers, missing, strengths, feedback }
  const skippedRef = useRef({}) // question id -> true
  const recRef = useRef(null)
  const bottomRef = useRef(null)
  const voiceRef = useRef(false)
  const started = useRef(false)
  const doneRef = useRef(false)

  voiceRef.current = voiceOut

  function say(role, content, historyText) {
    setMessages((m) => [...m, { role, content }])
    history.current.push({ role: role === 'ai' ? 'interviewer' : 'candidate', content: historyText || content })
    if (role === 'ai' && voiceRef.current) speak(content)
  }

  const scrollDown = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })

  useEffect(() => {
    if (!questions.length || started.current) return
    started.current = true
    say('ai', `Hi! I've gone through your resume. Let's begin. ${questions[0].question}`)
  }, [])

  useEffect(() => { scrollDown() }, [messages, sending])
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const warn = (e) => { if (!doneRef.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => { window.removeEventListener('beforeunload', warn); stopSpeaking(); recRef.current?.stop() }
  }, [])

  if (!session || !questions.length) return <Navigate to="/upload" replace />

  function toggleMic() {
    if (listening) { recRef.current?.stop(); return }
    stopSpeaking()
    const base = text ? text + ' ' : ''
    recRef.current = startListening({
      onText: (t) => setText(base + t),
      onEnd: () => setListening(false),
    })
    if (recRef.current) setListening(true)
  }

  function toggleVoice() {
    if (voiceOut) stopSpeaking()
    setVoiceOut(!voiceOut)
  }

  async function finish() {
    const answered = Object.entries(results.current)
    if (!answered.length) { setError('Answer at least one question before finishing. Skipped questions are not scored.'); return false }
    doneRef.current = true
    stopSpeaking(); recRef.current?.stop()
    setFinishing(true)
    const scores = answered.map(([id, r]) => {
      const q = questions.find((x) => String(x.id) === id)
      const avg = r.scores.reduce((a, b) => a + b, 0) / r.scores.length
      return {
        question_id: q.id, question: q.question, type: q.type, skill: q.skill,
        score: Math.round(avg * 10) / 10,
        answer: r.answers.join(' | '),
        feedback: r.feedback,
        strengths: [...new Set(r.strengths)],
        missing_concepts: [...new Set(r.missing)],
      }
    })
    const skipped = Object.keys(skippedRef.current).map((id) => {
      const q = questions.find((x) => String(x.id) === id)
      return { question_id: q.id, question: q.question, type: q.type, skill: q.skill }
    })
    try {
      const report = await api('/api/report/generate', {
        method: 'POST',
        json: {
          interview_id: session.interview_id,
          role: session.role, level: session.level,
          scores, skipped, weak_areas: session.resume_data?.weak_areas || [],
          duration_mins: Math.max(1, Math.round(seconds / 60)),
        },
      })
      sessionStorage.removeItem('ik_session')
      nav(`/report/${report.interview_id}`, { state: { report }, replace: true })
      return true
    } catch (e) {
      doneRef.current = false
      setFinishing(false)
      setError(e.message)
      return false
    }
  }

  function endEarly() {
    if (window.confirm('End the interview now? Only the questions you answered will be scored.')) finish()
  }

  // Move to the next question, or finish after the last one.
  async function advance(lead) {
    const i = idxRef.current
    followups.current = 0
    setFollowupNote(false)
    if (i + 1 < questions.length) {
      idxRef.current = i + 1
      setIdx(i + 1)
      say('ai', `${lead} ${questions[i + 1].question}`)
      return false
    }
    say('ai', `${lead} That was the last question. Thank you! Preparing your report...`)
    return finish()
  }

  async function skip() {
    if (sending) return
    recRef.current?.stop(); stopSpeaking()
    setText(''); setError('')
    const i = idxRef.current
    const q = questions[i]
    say('user', SKIP_TEXT, `(The candidate skipped this question: ${q.question})`)
    const already = results.current[q.id]
    if (already) {
      // They already answered part of it, so keep that score.
      setStatus((s) => ({ ...s, [q.id]: 'answered' }))
    } else {
      skippedRef.current[q.id] = true
      setStatus((s) => ({ ...s, [q.id]: 'skipped' }))
    }
    await advance("No problem, we'll move on.")
  }

  async function send() {
    const answer = text.trim()
    if (!answer || sending) return
    recRef.current?.stop(); stopSpeaking()
    setText(''); setError(''); setSending(true)
    say('user', answer)
    const i = idxRef.current
    const q = questions[i]
    try {
      const data = await api('/api/interview/respond', {
        method: 'POST',
        json: {
          interview_id: session.interview_id,
          current_question: q,
          candidate_answer: answer,
          conversation_history: history.current.slice(0, -1),
          questions_remaining: questions.length - i - 1,
        },
      })
      const r = results.current[q.id] || { scores: [], answers: [], missing: [], strengths: [], feedback: '' }
      r.scores.push(data.score.score)
      r.answers.push(answer)
      r.missing.push(...(data.score.missing_concepts || []))
      r.strengths.push(...(data.score.strengths || []))
      r.feedback = data.score.feedback || r.feedback
      results.current[q.id] = r
      delete skippedRef.current[q.id]

      if (data.action === 'followup' && followups.current < MAX_FOLLOWUPS) {
        followups.current += 1
        setFollowupNote(true)
        say('ai', data.ai_response)
      } else {
        setStatus((s) => ({ ...s, [q.id]: 'answered' }))
        await advance(data.ai_response)
      }
    } catch (e) {
      // Remove the failed answer so the candidate can resend it.
      setMessages((m) => m.slice(0, -1))
      history.current.pop()
      setText(answer)
      setError(e.message)
    } finally {
      setSending(false)
    }
  }

  if (finishing) return <Spinner label="Scoring your interview and building your study plan..." />

  const answeredCount = Object.values(status).filter((v) => v === 'answered').length
  const skippedCount = Object.values(status).filter((v) => v === 'skipped').length
  const progress = Math.round(((answeredCount + skippedCount) / questions.length) * 100)
  const lastAi = messages.map((m) => m.role).lastIndexOf('ai')

  return (
    <main className="iv-shell">
      <aside className="iv-rail">
        <div className="iv-rail-head">
          <span className="eyebrow">Interview</span>
          <h3>{session.role}</h3>
          <p className="muted small">{session.level}</p>
        </div>
        <ol className="qlist">
          {questions.map((q, i) => {
            const st = status[q.id]
            const cls = st === 'skipped' ? 'skipped' : st === 'answered' ? 'done' : i === idx ? 'current' : ''
            return (
              <li key={q.id} className={cls}>
                <span className="qdot">{st === 'answered' ? <Check size={13} /> : st === 'skipped' ? <Minus size={13} /> : i + 1}</span>
                <span>{TYPE_LABEL[q.type] || 'Question'}</span>
                {st === 'skipped' && <em>skipped</em>}
              </li>
            )
          })}
        </ol>
        <div className="iv-rail-foot">
          <div className="timer"><Clock size={15} /> {fmt(seconds)}</div>
          <p className="muted small">{answeredCount} answered · {skippedCount} skipped</p>
        </div>
      </aside>

      <section className="iv-main">
        <div className="iv-top">
          <div>
            <strong>Question {Math.min(idx + 1, questions.length)} of {questions.length}</strong>
            {followupNote && <span className="chip chip-soft">Follow-up</span>}
          </div>
          <div className="row">
            {canSpeak && (
              <button className={`icon-btn ${voiceOut ? 'on' : ''}`} onClick={toggleVoice} aria-label="Read questions aloud" title="Read questions aloud">
                {voiceOut ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={endEarly}><Flag size={14} /> Finish</button>
          </div>
        </div>
        <div className="progress"><div style={{ width: `${progress}%` }} /></div>

        <div className="chat">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.role === 'ai' && <div className="avatar"><Sparkles size={16} /></div>}
              <div className={`bubble ${m.role} ${m.content === SKIP_TEXT ? 'skip-bubble' : ''}`}>
                {m.role === 'ai'
                  ? <Typewriter text={m.content} animate={i === lastAi} onTick={scrollDown} />
                  : m.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="msg ai">
              <div className="avatar pulse"><Sparkles size={16} /></div>
              <div className="bubble ai typing"><i /><i /><i /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="error">{error}</p>}
        <div className="composer">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder={listening ? 'Listening... speak your answer' : 'Type your answer. Enter to send, Shift+Enter for a new line.'}
            rows={3}
            disabled={sending}
          />
          <div className="composer-bar">
            <button className="btn btn-skip" onClick={skip} disabled={sending} title="Skip this question. It will not be scored.">
              <SkipForward size={15} /> Skip
            </button>
            <div className="row">
              {canListen && (
                <button className={`icon-btn big ${listening ? 'rec' : ''}`} onClick={toggleMic} aria-label="Voice answer" disabled={sending}>
                  {listening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
              )}
              <button className="btn btn-primary" onClick={send} disabled={sending || !text.trim()}><Send size={16} /> Send</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
