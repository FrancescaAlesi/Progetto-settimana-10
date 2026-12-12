import { useState } from 'react';
import { Card } from 'react-bootstrap';

const TemperatureChart = ({ forecastList, unit }) => {
  const [activePointIndex, setActivePointIndex] = useState(1);
  const tempSymbol = unit === 'metric' ? '°C' : '°F';

  const dailyPoints = forecastList
    .filter((item) => item.dt_txt.includes('15:00:00'))
    .slice(0, 5)
    .map((item) => {
      const d = new Date(item.dt * 1000);
      return {
        label: d.toLocaleDateString('it-IT', {
          day: '2-digit',
          month: '2-digit'
        }),
        hour: '15:00',
        temp: Number(item.main.temp.toFixed(1)),
        desc:
          item.weather[0].description.charAt(0).toUpperCase() +
          item.weather[0].description.slice(1)
      };
    });

  const svgWidth = 620;
  const svgHeight = 145;
  const padLeft = 28;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 22;
  const maxTemp = unit === 'metric' ? 16 : 95;

  const chartCoords = dailyPoints.map((pt, idx) => {
    const stepX =
      dailyPoints.length > 1
        ? (svgWidth - padLeft - padRight) / (dailyPoints.length - 1)
        : 0;
    const x = padLeft + idx * stepX;
    const ratio = Math.min(Math.max(pt.temp / maxTemp, 0), 1);
    const y = svgHeight - padBottom - ratio * (svgHeight - padTop - padBottom);
    const leftPercent = (x / svgWidth) * 100;
    const topPercent = (y / svgHeight) * 100;
    return { ...pt, x, y, leftPercent, topPercent, stepX };
  });

  const linePath = chartCoords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  const areaPath =
    chartCoords.length > 0
      ? `${linePath} L ${chartCoords[chartCoords.length - 1].x} ${
          svgHeight - padBottom
        } L ${chartCoords[0].x} ${svgHeight - padBottom} Z`
      : '';

  const activePoint = chartCoords[activePointIndex];
  const yTicks = unit === 'metric' ? [0, 4, 8, 12, 16] : [0, 25, 50, 75, 95];

  return (
    <Card className="chart-box border-0">
      <Card.Body className="p-3">
        <Card.Title as="p" className="fw-semibold small mb-2">
          Temperature intorno alle 15:04 nei prossimi giorni
        </Card.Title>
        <div className="chart-svg-container">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-100 overflow-visible"
          >
            <defs>
              <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1ca397" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#1ca397" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {yTicks.map((val) => {
              const yPos =
                svgHeight -
                padBottom -
                (val / maxTemp) * (svgHeight - padTop - padBottom);
              return (
                <g key={val}>
                  <text x="0" y={yPos + 3} fontSize="9" fill="#8c837a">
                    {val}°
                  </text>
                  <line
                    x1={padLeft}
                    y1={yPos}
                    x2={svgWidth - padRight}
                    y2={yPos}
                    stroke="rgba(0,0,0,0.06)"
                  />
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#tempAreaGrad)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#169388"
                strokeWidth="2.5"
              />
            )}

            {/* Linea verticale guida sul punto attivo */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={activePoint.y}
                x2={activePoint.x}
                y2={svgHeight - padBottom}
                stroke="#169388"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* Etichette, cerchietti e fasce hover larghe per movimento fluido */}
            {chartCoords.map((pt, idx) => {
              const hitWidth = pt.stepX || 80;
              return (
                <g
                  key={pt.label}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setActivePointIndex(idx)}
                  onMouseMove={() => setActivePointIndex(idx)}
                  onClick={() => setActivePointIndex(idx)}
                >
                  <text
                    x={pt.x}
                    y={svgHeight - 4}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill={activePointIndex === idx ? '#1f1c1a' : '#6e655f'}
                    fontWeight={activePointIndex === idx ? '700' : '400'}
                  >
                    {pt.label}
                  </text>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={activePointIndex === idx ? 5 : 3.2}
                    fill={activePointIndex === idx ? '#169388' : '#ffffff'}
                    stroke="#169388"
                    strokeWidth="2"
                  />
                  {/* Area invisibile larga per intercettare subito il passaggio del mouse */}
                  <rect
                    x={pt.x - hitWidth / 2}
                    y={0}
                    width={hitWidth}
                    height={svgHeight}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>

          {activePoint && (
            <div
              className="chart-tooltip shadow-sm"
              style={{
                left: `${
                  activePointIndex >= chartCoords.length - 1
                    ? activePoint.leftPercent - 16
                    : activePoint.leftPercent + 11
                }%`,
                top: `${Math.min(Math.max(activePoint.topPercent + 8, 22), 55)}%`
              }}
            >
              <div
                className="fw-semibold text-muted-custom"
                style={{ fontSize: '0.7rem' }}
              >
                {activePoint.label} • {activePoint.hour}
              </div>
              <div className="fw-bold" style={{ fontSize: '0.78rem' }}>
                ☁️ {activePoint.temp} {tempSymbol} •{' '}
                <span className="fw-normal">{activePoint.desc}</span>
              </div>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default TemperatureChart;