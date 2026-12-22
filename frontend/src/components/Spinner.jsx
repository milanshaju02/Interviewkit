export default function Spinner({ label }) {
  return (
    <div className="spinner-wrap" role="status">
      <div className="spinner" />
      {label && <p>{label}</p>}
    </div>
  )
}
