import { useState, useEffect } from 'react'
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap'
import { WiStrongWind, WiRaindrop, WiThermometer, WiHumidity } from 'react-icons/wi'
import SearchBar from '../components/SearchBar'
import MetricCard from '../components/MetricCard'
import TemperatureChart from '../components/TemperatureChart'
import WeatherSidebar from '../components/WeatherSidebar'

const API_KEY = import.meta.env.VITE_OWM_KEY

const Dashboard = () => {
  const [city, setCity] = useState('Genova')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [unit, setUnit] = useState('metric')
  const [darkMode, setDarkMode] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchWeatherData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const baseParams = `q=${encodeURIComponent(city)}&units=${unit}&lang=it&appid=${API_KEY}`

        // Chiamate in parallelo per dimezzare i tempi di caricamento
        const [currentRes, forecastRes] = await Promise.all([
          fetch(`https://api.openweathermap.org/data/2.5/weather?${baseParams}`, {
            signal: controller.signal,
          }),
          fetch(`https://api.openweathermap.org/data/2.5/forecast?${baseParams}`, {
            signal: controller.signal,
          }),
        ])

        if (!currentRes.ok) {
          if (currentRes.status === 404) {
            throw new Error(`Città "${city}" non trovata, riprova.`)
          }
          throw new Error('Errore nel recupero dei dati meteo.')
        }

        if (!forecastRes.ok) {
          throw new Error('Errore nel recupero delle previsioni.')
        }

        const [currentData, forecastData] = await Promise.all([
          currentRes.json(),
          forecastRes.json(),
        ])

        setWeather(currentData)
        setForecast(forecastData.list || [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchWeatherData()
    return () => controller.abort()
  }, [city, unit])

  const dailyChartPoints = forecast.filter((item) => item.dt_txt.includes('15:00:00')).slice(0, 5)
  const nextHourly = forecast.slice(0, 4)

  const tempUnit = unit === 'metric' ? '°C' : '°F'
  const speedUnit = unit === 'metric' ? 'km/h' : 'mph'
  const windSpeed = weather
    ? unit === 'metric'
      ? (weather.wind.speed * 3.6).toFixed(1)
      : weather.wind.speed.toFixed(1)
    : 0
  const rainProb = forecast[0] ? Math.round((forecast[0].pop || 0) * 100) : 0

  return (
    <div className={`dashboard-wrapper ${darkMode ? 'theme-dark' : 'theme-light'}`}>
      <Container fluid className="p-0">
        <Row className="g-0 min-vh-100">
          <Col lg={8} className="p-4 p-xl-5 d-flex flex-column justify-content-between">
            <div>
              <SearchBar
                selectedCity={city}
                currentCity={weather?.name}
                country={weather?.sys?.country}
                onSearchCity={setCity}
                unit={unit}
                onChangeUnit={setUnit}
                darkMode={darkMode}
                onToggleTheme={() => setDarkMode((prev) => !prev)}
                isLoading={isLoading}
              />

              {error && (
                <Alert variant="warning" dismissible onClose={() => setError(null)} className="rounded-4">
                  {error}
                </Alert>
              )}

              {isLoading && !weather ? (
                <div className="text-center py-5 my-auto">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Caricamento...</span>
                  </Spinner>
                </div>
              ) : (
                weather && (
                  <div
                    className={`d-flex flex-column flex-grow-1 justify-content-evenly pt-3 ${
                      isLoading ? 'opacity-50' : ''
                    }`}
                  >
                    <Row className="g-4 mb-4">
                      <Col md={6}>
                        <MetricCard
                          icon={<WiStrongWind size={46} />}
                          label="Vento"
                          value={`${windSpeed} ${speedUnit}`}
                          badge={`Direzione ${weather.wind.deg}°`}
                        />
                      </Col>

                      <Col md={6}>
                        <MetricCard
                          icon={<WiRaindrop size={46} />}
                          label="Probabilità di pioggia"
                          value={`${rainProb}.0 %`}
                          badge="Prossime 3h"
                        />
                      </Col>

                      <Col md={6}>
                        <MetricCard
                          icon={<WiThermometer size={46} />}
                          label="Temperatura percepita"
                          value={`${weather.main.feels_like.toFixed(1)} ${tempUnit}`}
                          badge={`Min ${Math.round(weather.main.temp_min)}° / Max ${Math.round(
                            weather.main.temp_max
                          )}°`}
                        />
                      </Col>

                      <Col md={6}>
                        <MetricCard
                          icon={<WiHumidity size={46} />}
                          label="Umidità"
                          value={`${weather.main.humidity}.0 %`}
                          badge={`${weather.main.pressure} hPa`}
                        />
                      </Col>
                    </Row>

                    <TemperatureChart points={dailyChartPoints} unit={tempUnit} />
                  </div>
                )
              )}
            </div>
          </Col>

          <WeatherSidebar
            weather={weather}
            nextHourly={nextHourly}
            tempUnit={tempUnit}
            isLoading={isLoading}
          />
        </Row>
      </Container>
    </div>
  )
}

export default Dashboard