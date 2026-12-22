import { useEffect, useState } from 'react'

export default function ScoreRing({ value, size = 168, label = 'Overall' }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    let raf, start
    const target = Math.max(0, Math.min(100, value))
    const step = (t) => {
      start ??= t
      const p = Math.min(1, (t - start) / 1100)
      setShown(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])

  const r = size / 2 - 12
  const c = 2 * Math.PI * r
  const tone = value >= 75 ? 'good' : value >= 50 ? 'ok' : 'low'
  return (
    <div className={`ring ring-${tone}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="ring-bg" cx={size / 2} cy={size / 2} r={r} />
        <circle
          className="ring-fg"
          cx={size / 2} cy={size / 2} r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-text">
        <strong>{shown}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}
