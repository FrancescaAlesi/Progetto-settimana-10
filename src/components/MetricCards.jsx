import { Row, Col, Card } from 'react-bootstrap';
import {
  FiWind,
  FiCloudRain,
  FiThermometer,
  FiDroplet
} from 'react-icons/fi';

const MetricCards = ({ currentWeather, rainProbability, unit }) => {
  const speedUnit = unit === 'metric' ? 'km/h' : 'mph';
  const tempSymbol = unit === 'metric' ? '°C' : '°F';

  const windValue =
    unit === 'metric'
      ? (currentWeather.wind.speed * 3.6).toFixed(1)
      : currentWeather.wind.speed.toFixed(1);

  const metrics = [
    {
      id: 'wind',
      label: 'Vento',
      value: `${windValue} ${speedUnit}`,
      deltaText: `+7.1 ${speedUnit}`,
      arrow: '↑',
      arrowClass: 'delta-up',
      icon: <FiWind size={32} strokeWidth={2.2} />
    },
    {
      id: 'rain',
      label: 'Probabilità di pioggia',
      value: `${rainProbability} %`,
      deltaText: '0 %',
      arrow: '=',
      arrowClass: 'delta-eq',
      icon: <FiCloudRain size={32} strokeWidth={2.2} />
    },
    {
      id: 'temp',
      label: 'Temperatura',
      value: `${currentWeather.main.temp.toFixed(1)} ${tempSymbol}`,
      deltaText: `-1 ${tempSymbol}`,
      arrow: '↓',
      arrowClass: 'delta-down',
      icon: <FiThermometer size={32} strokeWidth={2.2} />
    },
    {
      id: 'humidity',
      label: 'Umidità',
      value: `${currentWeather.main.humidity.toFixed(1)} %`,
      deltaText: '-4 %',
      arrow: '↓',
      arrowClass: 'delta-down',
      icon: <FiDroplet size={32} strokeWidth={2.2} />
    }
  ];

  return (
    <Row className="g-3 mb-3">
      {metrics.map((m) => (
        <Col md={6} key={m.id}>
          <Card className="metric-box border-0 h-100">
            <Card.Body className="d-flex align-items-center justify-content-between py-3 px-4">
              <div className="d-flex align-items-center gap-4">
                <div className="metric-icon">{m.icon}</div>
                <div>
                  <small className="text-muted-custom d-block mb-1">
                    {m.label}
                  </small>
                  <span className="fs-4 fw-bold">{m.value}</span>
                </div>
              </div>
              <div className="text-start small">
                <span className="text-muted-custom fw-medium">
                  {m.deltaText}{' '}
                  <span className={`fw-bold ${m.arrowClass}`}>{m.arrow}</span>
                </span>
                <span className="text-muted-custom d-block">vs ieri</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default MetricCards;