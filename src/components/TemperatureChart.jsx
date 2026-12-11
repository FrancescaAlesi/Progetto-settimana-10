const TemperatureChart = ({ points, unit }) => {
  if (!points || points.length < 2) return null

  const width = 600
  const height = 160
  const padX = 35
  const padY = 25

  const temps = points.map((p) => Math.round(p.main.temp))
  const minT = Math.min(...temps) - 3
  const maxT = Math.max(...temps) + 3
  const range = maxT - minT || 1

  const coords = points.map((p, index) => {
    const x = padX + (index * (width - padX * 2)) / (points.length - 1)
    const y = height - padY - ((Math.round(p.main.temp) - minT) / range) * (height - padY * 2)
    const dateObj = new Date(p.dt * 1000)
    const label = dateObj.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })
    return { x, y, temp: Math.round(p.main.temp), label }
  })

  // Costruzione curva morbida
  const linePath = coords.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x} ${point.y}`
    const prev = arr[i - 1]
    const cx = (prev.x + point.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${point.y}, ${point.x} ${point.y}`
  }, '')

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${
    height - padY
  } Z`

  return (
    <section className="chart-card p-4">
      <h2 className="h6 fw-semibold mb-3">
        Temperature intorno alle 15:00 nei prossimi giorni
      </h2>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-100" style={{ maxHeight: '190px' }}>
        <defs>
          <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        <path d={areaPath} fill="url(#tempGradient)" />
        <path d={linePath} fill="none" stroke="#0d9488" strokeWidth="3.5" strokeLinecap="round" />

        {coords.map((c, idx) => (
          <g key={idx}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#0d9488" />
            <text x={c.x} y={c.y - 10} textAnchor="middle" fontSize="11" fill="currentColor" fontWeight="600">
              {c.temp}
              {unit}
            </text>
            <text x={c.x} y={height - 5} textAnchor="middle" fontSize="11" fill="currentColor" opacity="0.7">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </section>
  )
}

export default TemperatureChart