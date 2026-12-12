import { Row, Col, Card, Button } from 'react-bootstrap';
import {
  FiHeart,
  FiCloud,
  FiSunrise,
  FiSunset
} from 'react-icons/fi';

const WeatherSidebar = ({
  currentWeather,
  displayCityName,
  forecastList,
  unit,
  isFavorite,
  onToggleFavorite
}) => {
  const tempSymbol = unit === 'metric' ? '°C' : '°F';
  const currentTime = new Date().toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const formatTimeFromUnix = (unix, timezoneOffset = 0) => {
    const date = new Date((unix + timezoneOffset) * 1000);
    return date.toUTCString().slice(17, 22);
  };

  const getRelativeHoursText = (unix) => {
    const diffHours = Math.round((unix * 1000 - Date.now()) / (1000 * 60 * 60));
    if (diffHours === 0) return 'adesso';
    if (diffHours < 0) return `${Math.abs(diffHours)} ore fa`;
    return `tra ${diffHours} ore`;
  };

  return (
    <div className="d-flex flex-column justify-content-between h-100">
      <div>
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <div className="d-flex align-items-center gap-2">
              <h1 className="h3 fw-bold mb-0">
                {displayCityName || currentWeather.name}
              </h1>
              <Button
                variant="link"
                onClick={onToggleFavorite}
                className="p-0 text-reset"
                aria-label="Aggiungi ai preferiti"
              >
                <FiHeart
                  size={18}
                  fill={isFavorite ? '#e05353' : 'none'}
                  color={isFavorite ? '#e05353' : 'currentColor'}
                />
              </Button>
            </div>
            <span className="text-muted-custom">
              {currentWeather.sys.country === 'IT'
                ? 'Italia'
                : currentWeather.sys.country}
            </span>
          </div>
          <span className="fs-5 fw-semibold">{currentTime}</span>
        </div>

        <div className="d-flex align-items-center justify-content-between my-4">
          <div>
            <div className="display-5 fw-bold">
              {Math.round(currentWeather.main.temp)} {tempSymbol}
            </div>
            <div className="text-muted-custom">
              {currentWeather.weather[0].description}
            </div>
          </div>
          <div className="hero-weather-icon">
            <div className="hero-sun-glow" />
            <div className="hero-cloud-shape" />
          </div>
        </div>

        <h3 className="h6 fw-semibold mb-3">Alba e tramonto</h3>
        <div className="d-flex flex-column gap-2 mb-4">
          <Card className="sun-card border-0">
            <Card.Body className="d-flex align-items-center justify-content-between p-3">
              <div className="d-flex align-items-center gap-3">
                <FiSunrise size={24} />
                <div>
                  <small className="text-muted-custom d-block">Alba</small>
                  <span className="fw-bold fs-5">
                    {formatTimeFromUnix(
                      currentWeather.sys.sunrise,
                      currentWeather.timezone
                    )}
                  </span>
                </div>
              </div>
              <small className="text-muted-custom">
                {getRelativeHoursText(currentWeather.sys.sunrise)}
              </small>
            </Card.Body>
          </Card>

          <Card className="sun-card border-0">
            <Card.Body className="d-flex align-items-center justify-content-between p-3">
              <div className="d-flex align-items-center gap-3">
                <FiSunset size={24} />
                <div>
                  <small className="text-muted-custom d-block">Tramonto</small>
                  <span className="fw-bold fs-5">
                    {formatTimeFromUnix(
                      currentWeather.sys.sunset,
                      currentWeather.timezone
                    )}
                  </span>
                </div>
              </div>
              <small className="text-muted-custom">
                {getRelativeHoursText(currentWeather.sys.sunset)}
              </small>
            </Card.Body>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="h6 fw-semibold mb-3">Previsioni orarie</h3>
        <Row className="g-2">
          {forecastList.slice(0, 4).map((slot) => {
            const hourStr = new Date(slot.dt * 1000).toLocaleTimeString(
              'it-IT',
              {
                hour: '2-digit',
                minute: '2-digit'
              }
            );
            return (
              <Col xs={3} key={slot.dt}>
                <Card className="hourly-card border-0 text-center">
                  <Card.Body className="py-2 px-1">
                    <small className="text-muted-custom d-block">
                      {hourStr}
                    </small>
                    <div className="fw-bold small mt-1">
                      <FiCloud className="me-1" />
                      {Math.round(slot.main.temp)}°
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    </div>
  );
};

export default WeatherSidebar;