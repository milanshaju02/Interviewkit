import { Link } from 'react-router-dom'
import { FileText, Mic, BarChart3, GraduationCap, Sparkles, ShieldCheck, ArrowRight, SkipForward } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: FileText, title: 'Reads your resume', text: 'Upload a PDF or DOCX. The AI finds your skills and projects, and the gaps for your target role.' },
  { icon: Sparkles, title: 'Questions that are yours', text: '11 questions across technical, project and HR rounds, built from what is on your resume.' },
  { icon: Mic, title: 'Talk or type', text: 'Answer with your voice or the keyboard. The interviewer asks follow-ups when an answer is thin.' },
  { icon: SkipForward, title: 'Stuck? Skip it', text: 'Do not know one? Skip without a score and keep going, so you still practise every question.' },
  { icon: BarChart3, title: 'Scored per answer', text: 'Accuracy, depth and clarity for every answer, with the concepts you missed called out.' },
  { icon: GraduationCap, title: 'A study plan', text: 'A week-by-week plan with free resources, aimed at your weakest areas.' },
]

const steps = [
  ['Upload', 'Add your resume (PDF or DOCX)'],
  ['Choose', 'Pick your target role and level'],
  ['Interview', 'Answer by voice or text'],
  ['Improve', 'Get your report and study plan'],
]

export default function Landing() {
  const { user } = useAuth()
  return (
    <main>
      <section className="hero">
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="badge"><span className="live" /> AI mock interviews, free</span>
            <h1>Practise the interview <span className="grad">before it counts.</span></h1>
            <p className="lead">
              Upload your resume. Get interviewed on your own skills and projects, with real follow-up questions, then see exactly what to fix.
            </p>
            <div className="row">
              <Link className="btn btn-primary btn-lg" to={user ? '/upload' : '/login'}>
                {user ? 'Start an interview' : 'Get started free'} <ArrowRight size={18} />
              </Link>
              {user && <Link className="btn btn-ghost btn-lg" to="/dashboard">My dashboard</Link>}
            </div>
            <ul className="trust">
              <li><b>11</b> personalised questions</li>
              <li><b>3</b> interview rounds</li>
              <li><b>0</b> cost to you</li>
            </ul>
          </div>

          <div className="mock" aria-hidden="true">
            <div className="mock-bar"><i /><i /><i /><span>InterviewKit · Live interview</span></div>
            <div className="mock-body">
              <div className="msg ai"><div className="avatar"><Sparkles size={14} /></div><div className="bubble ai">You listed React on your resume. How does the virtual DOM decide what to re-render?</div></div>
              <div className="msg user"><div className="bubble user">It compares the new tree with the old one and updates only what changed.</div></div>
              <div className="msg ai"><div className="avatar"><Sparkles size={14} /></div><div className="bubble ai">Good start. What role do keys play in that comparison?</div></div>
              <div className="mock-score"><span>Answer score</span><b>7.5<small>/10</small></b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <h2 className="section-title">How it works</h2>
        <ol className="how">
          {steps.map(([t, d], i) => (
            <li key={t} style={{ animationDelay: `${i * 90}ms` }}>
              <span className="num">{i + 1}</span>
              <h4>{t}</h4>
              <p>{d}</p>
            </li>
          ))}
        </ol>

        <h2 className="section-title">Everything you need to prepare</h2>
        <div className="grid3">
          {features.map(({ icon: Icon, title, text }, i) => (
            <article className="card feature" key={title} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="ficon"><Icon size={20} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="cta">
          <ShieldCheck size={28} />
          <div>
            <h3>Your reports stay private</h3>
            <p>Everything is saved to your own account. Practise as often as you like.</p>
          </div>
          <Link className="btn btn-light btn-lg" to={user ? '/upload' : '/login'}>{user ? 'New interview' : 'Create free account'}</Link>
        </div>
      </section>
      <footer className="footer">Built by Milan · College of Engineering, Chengannur</footer>
    </main>
  )
}
