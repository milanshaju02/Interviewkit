import { Link } from 'react-router-dom'
import { Target, Code2, FolderGit2, Users, ListChecks, Lightbulb, ArrowRight } from 'lucide-react'

const star = [
  ['S', 'Situation', 'Set the scene in one or two sentences. Where, when, what was the context?'],
  ['T', 'Task', 'What was your responsibility or goal in that situation?'],
  ['A', 'Action', 'What did YOU do, step by step? Say "I", not "we".'],
  ['R', 'Result', 'What happened? Add a number if you can: time saved, users, marks, bugs fixed.'],
]

const areas = [
  {
    icon: Code2, title: 'Technical questions',
    points: [
      'Start with a one-line definition, then explain how it works, then give a small example.',
      'Say your thinking out loud. Interviewers score the reasoning, not only the final answer.',
      'Mention trade-offs: when you would use it, and when you would not.',
      'If you are unsure, say what you do know and how you would find out the rest.',
    ],
  },
  {
    icon: FolderGit2, title: 'Project questions',
    points: [
      'Prepare a 60-second summary for each project: problem, your role, tech used, result.',
      'Know why you chose each technology and what you would change if you rebuilt it.',
      'Be ready to explain one hard bug or challenge and how you solved it.',
      'Never claim work that is not yours. Follow-up questions will find it.',
    ],
  },
  {
    icon: Users, title: 'HR questions',
    points: [
      'Keep answers to about a minute and a half. Specific beats long.',
      'Use real examples from college, projects or internships.',
      'Stay positive about past teams and teachers, even when describing a conflict.',
      'End with what you learned or what you would do differently.',
    ],
  },
]

const hr = [
  ['Tell me about yourself', 'Present, past, future. Who you are now (final-year student, key skills), one or two highlights (projects, internship), and why this role. About 60 seconds.'],
  ['What is your biggest weakness?', 'Pick a real, fixable weakness, say what you are doing about it, and show progress. Avoid "I work too hard".'],
  ['Why should we hire you?', 'Connect your strongest skills and projects to what the role needs. Be specific, not general.'],
  ['Tell me about a time you faced a challenge', 'Use STAR. Choose a project or team situation where you took action and learned something.'],
  ['Where do you see yourself in five years?', 'Show you want to grow in the field: deeper skills, more responsibility. Do not name a competitor or say you will leave.'],
]

const checklist = [
  'Read your resume line by line. Every skill listed can be asked about.',
  'Revise the basics of your top 3 skills (data structures, DBMS, OS, networks if relevant).',
  'Prepare your 60-second project summaries and "tell me about yourself".',
  'Charge your laptop, test your camera and microphone, check your internet.',
  'Keep water nearby, sit in a quiet place and sleep well.',
  'Prepare two or three questions to ask the interviewer.',
]

export default function Tips() {
  return (
    <main className="container">
      <div className="tips-head">
        <span className="ficon"><Lightbulb size={22} /></span>
        <h2>Interview tips</h2>
        <p className="muted">A short guide to read before your next practice round.</p>
      </div>

      <h3><Target size={20} className="inline" /> Structure answers with STAR</h3>
      <p className="muted small">Best for project and HR questions that start with "Tell me about a time...".</p>
      <div className="grid4">
        {star.map(([l, t, d]) => (
          <article className="card star" key={l}>
            <span className="num">{l}</span>
            <h4>{t}</h4>
            <p>{d}</p>
          </article>
        ))}
      </div>

      <h3>What to focus on in each round</h3>
      <div className="grid3">
        {areas.map(({ icon: Icon, title, points }) => (
          <article className="card feature" key={title}>
            <span className="ficon"><Icon size={20} /></span>
            <h3>{title}</h3>
            <ul className="tip-list">{points.map((p) => <li key={p}>{p}</li>)}</ul>
          </article>
        ))}
      </div>

      <h3>Common HR questions and how to answer</h3>
      {hr.map(([q, a]) => (
        <details className="card qcard" key={q}>
          <summary><span className="qtext">{q}</span></summary>
          <div className="qbody"><p>{a}</p></div>
        </details>
      ))}

      <h3><ListChecks size={20} className="inline" /> Before the interview</h3>
      <div className="card">
        <ul className="check-list">{checklist.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>

      <div className="cta">
        <Lightbulb size={28} />
        <div>
          <h3>Ready to practise?</h3>
          <p>Try these tips in a real mock interview built from your resume.</p>
        </div>
        <Link className="btn btn-light btn-lg" to="/upload">Start an interview <ArrowRight size={18} /></Link>
      </div>
    </main>
  )
}
