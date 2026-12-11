import { Row, Col } from 'react-bootstrap'
import {
  WiSunrise,
  WiSunset,
  WiDaySunny,
  WiCloudy,
  WiRain,
  WiSnow,
  WiThunderstorm,
  WiFog,
} from 'react-icons/wi'
import { FiHeart } from 'react-icons/fi'

const regionNames = new Intl.DisplayNames(['it'], { type: 'region' })

const WeatherSidebar = ({ weather, nextHourly, tempUnit, isLoading }) => {
  if (!weather) return null

  const nowUnix = Math.floor(Date.now() / 1000)

  const formatCityTime = (unixTimestamp, timezoneOffset) => {
    const date = new Date((unixTimestamp + timezoneOffset) * 1000)
    return date.toLocaleTimeString('it-IT', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    })
  }

  const getRelativeHours = (targetUnix, currentUnix) => {
    const diffHours = Math.round((targetUnix - currentUnix) / 3600)
    if (diffHours === 0) return 'adesso'
    return diffHours > 0 ? `tra ${diffHours} ore` : `${Math.abs(diffHours)} ore fa`
  }

  const renderWeatherIcon = (mainCondition, size = 48) => {
    switch (mainCondition) {
      case 'Clear':
        return <WiDaySunny size={size} />
      case 'Clouds':
        return <WiCloudy size={size} />
      case 'Rain':
      case 'Drizzle':
        return <WiRain size={size} />
      case 'Snow':
        return <WiSnow size={size} />
      case 'Thunderstorm':
        return <WiThunderstorm size={size} />
      default:
        return <WiFog size={size} />
    }
  }

  const fullCountryName = weather.sys?.country
    ? regionNames.of(weather.sys.country)
    : ''

  const displayCityName =
    weather.name === 'Rome' && weather.sys?.country === 'IT' ? 'Roma' : weather.name

  return (
    <Col
      lg={4}
      className={`sidebar-panel p-4 p-xl-5 d-flex flex-column justify-content-between ${
        isLoading ? 'opacity-75' : ''
      }`}
    >
      <div>
        {/* Intestazione Città + Cuoricino + Ora */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <div className="d-flex align-items-center gap-2">
              <h2 className="h1 fw-bold mb-0">{displayCityName}</h2>
              <FiHeart size={20} className="opacity-50" />
            </div>
            <span className="fs-4 opacity-50">{fullCountryName}</span>
          </div>
          <span className="fs-3 fw-semibold">
            {formatCityTime(nowUnix, weather.timezone)}
          </span>
        </div>

        {/* Temperatura Principale + Nuvola più grande */}
        <div className="position-relative my-4 pb-4 border-bottom border-secondary-subtle">
          <div className="position-relative" style={{ zIndex: 2 }}>
            <div className="display-3 fw-bold">
              {Math.round(weather.main.temp)} {tempUnit}
            </div>
            <p className="mb-0 text-capitalize fs-5 opacity-75">
              {weather.weather[0]?.description}
            </p>
          </div>

          <div className="sidebar-weather-icon">
            {renderWeatherIcon(weather.weather[0]?.main, 240)}
          </div>
        </div>

        {/* Alba e Tramonto */}
        <div className="mb-4">
          <h3 className="h5 fw-semibold mb-3">Alba e tramonto</h3>

          <div className="sun-card d-flex align-items-center justify-content-between p-3 mb-3">
            <div className="d-flex align-items-center gap-3">
              <WiSunrise size={38} />
              <div>
                <small className="d-block opacity-75">Alba</small>
                <strong className="fs-5">
                  {formatCityTime(weather.sys.sunrise, weather.timezone)}
                </strong>
              </div>
            </div>
            <small className="opacity-75">
              {getRelativeHours(weather.sys.sunrise, nowUnix)}
            </small>
          </div>

          <div className="sun-card d-flex align-items-center justify-content-between p-3">
            <div className="d-flex align-items-center gap-3">
              <WiSunset size={38} />
              <div>
                <small className="d-block opacity-75">Tramonto</small>
                <strong className="fs-5">
                  {formatCityTime(weather.sys.sunset, weather.timezone)}
                </strong>
              </div>
            </div>
            <small className="opacity-75">
              {getRelativeHours(weather.sys.sunset, nowUnix)}
            </small>
          </div>
        </div>
      </div>

      {/* Previsioni Orarie in basso */}
      <div>
        <h3 className="h6 fw-semibold mb-3">Previsioni orarie</h3>
        <Row className="g-2">
          {nextHourly.map((slot) => {
            const hourLabel = slot.dt_txt.split(' ')[1].slice(0, 5)
            return (
              <Col xs={3} key={slot.dt}>
                <div className="hourly-mini-card text-center p-2">
                  <small className="d-block opacity-75 mb-1">{hourLabel}</small>
                  <div className="my-1">{renderWeatherIcon(slot.weather[0]?.main, 28)}</div>
                  <strong className="d-block small">{Math.round(slot.main.temp)}°</strong>
                </div>
              </Col>
            )
          })}
        </Row>
      </div>
    </Col>
  )
}

export default WeatherSidebar