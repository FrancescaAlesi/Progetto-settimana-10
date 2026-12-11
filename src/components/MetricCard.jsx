const MetricCard = ({ icon, label, value, badge }) => {
  return (
    <div className="metric-card d-flex align-items-center justify-content-between px-4 py-4 h-100">
      <div className="d-flex align-items-center gap-4">
        <div className="metric-icon">{icon}</div>
        <div>
          <span className="metric-label d-block mb-1">{label}</span>
          <span className="metric-value fw-bold">{value}</span>
        </div>
      </div>
      {badge && <span className="metric-badge">{badge}</span>}
    </div>
  )
}

export default MetricCard