import { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Form, Spinner, Alert } from 'react-bootstrap';
import {
  FiMenu,
  FiSearch,
  FiMapPin,
  FiSun,
  FiCloud,
  FiCloudRain,
  FiDroplet,
  FiThermometer,
  FiWind
} from 'react-icons/fi';
import { buildWeatherUrl } from '../config';

const DEFAULT_CITIES = [
  { label: 'Genova', query: 'Genova,IT' },
  { label: 'Milano', query: 'Milano,IT' },
  { label: 'Roma', query: 'Roma,IT' },
  { label: 'Napoli', query: 'Napoli,IT' }
];

const Previsioni = ({
  city = 'Genova',
  onSelectCity,
  isSidebarOpen,
  onToggleSidebar
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [savedCities] = useState(() => {
    try {
      const saved = localStorage.getItem('weather_cities_v2');
      return saved ? JSON.parse(saved) : DEFAULT_CITIES;
    } catch {
      return DEFAULT_CITIES;
    }
  });

  const [forecastList, setForecastList] = useState([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errore, setErrore] = useState(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    if (onSelectCity) onSelectCity(searchInput.trim());
    setSearchInput('');
    setSelectedDayIndex(0);
  };

  const handlePillClick = (item) => {
    const label = typeof item === 'string' ? item : item.label;
    if (onSelectCity) onSelectCity(label);
    setSelectedDayIndex(0);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchForecast = async () => {
      setIsLoading(true);
      setErrore(null);
      try {
        const matched = savedCities.find(
          (c) => c?.label?.toLowerCase() === city.toLowerCase()
        );
        const query =
          matched?.query || (city.toLowerCase() === 'roma' ? 'Roma,IT' : city);

        const url = buildWeatherUrl('forecast', { q: query, units: 'metric' });
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`Città "${city}" non trovata.`);
        const data = await res.json();
        setForecastList(data.list || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setErrore(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchForecast();
    return () => controller.abort();
  }, [city, savedCities]);

  const groupedByDay = forecastList.reduce((acc, item) => {
    const dateKey = item.dt_txt.split(' ')[0];
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(item);
    return acc;
  }, {});

  const daysSummary = Object.entries(groupedByDay)
    .slice(0, 5)
    .map(([dateKey, slots]) => {
      const dateObj = new Date(`${dateKey}T12:00:00`);
      const dayLabel = dateObj.toLocaleDateString('it-IT', {
        weekday: 'long',
        day: 'numeric',
        month: 'short'
      });
      const formattedLabel =
        dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1);

      const tempsMax = slots.map((s) => s.main.temp_max);
      const tempsMin = slots.map((s) => s.main.temp_min);
      const maxTemp = Math.round(Math.max(...tempsMax));
      const minTemp = Math.round(Math.min(...tempsMin));

      const maxPop = Math.round(
        Math.max(...slots.map((s) => (s.pop || 0) * 100))
      );

      const midSlot = slots[Math.floor(slots.length / 2)] || slots[0];
      const descRaw = midSlot.weather[0].description;
      const description = descRaw.charAt(0).toUpperCase() + descRaw.slice(1);
      const mainWeather = midSlot.weather[0].main;

      return {
        dateKey,
        label: formattedLabel,
        maxTemp,
        minTemp,
        pop: maxPop,
        description,
        mainWeather
      };
    });

  const startIndex = selectedDayIndex * 8;
  const hourlySlots = forecastList.slice(startIndex, startIndex + 7);

  const colWidth = 100;
  const svgWidth = hourlySlots.length * colWidth || 700;
  const svgHeight = 100;

  const temps = hourlySlots.map((s) => s.main.temp);
  const minT = temps.length ? Math.min(...temps) : 0;
  const maxT = temps.length ? Math.max(...temps) : 20;
  const rangeT = maxT - minT || 1;

  const points = hourlySlots.map((slot, idx) => {
    const x = idx * colWidth + colWidth / 2;
    const normalized = (slot.main.temp - minT) / rangeT;
    const y = 76 - normalized * 54;
    const leftPct = (x / svgWidth) * 100;
    const topPct = (y / svgHeight) * 100;
    return { x, y, leftPct, topPct, slot };
  });

  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const cpX = (prev.x + pt.x) / 2;
      return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  };

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${svgHeight} L ${
          points[0].x
        } ${svgHeight} Z`
      : '';

  const renderWeatherIcon = (main, size = 36) => {
    if (main === 'Clear') return <FiSun size={size} className="text-warning" />;
    if (main === 'Rain' || main === 'Drizzle')
      return <FiCloudRain size={size} className="text-secondary" />;
    return <FiCloud size={size} className="text-secondary" />;
  };

  return (
    <div className="p-4">
      {/* Intestazione con solo pulsante menu, titolo, ricerca e pillole città */}
      <Row className="align-items-center justify-content-between g-3 mb-4">
        <Col xs={12} xl="auto" className="d-flex align-items-center gap-3">
          <Button
            type="button"
            variant="light"
            size="sm"
            onClick={onToggleSidebar}
            className="theme-toggle-btn rounded-circle border-0"
            title={isSidebarOpen ? 'Chiudi menu' : 'Apri menu'}
          >
            <FiMenu size={18} />
          </Button>
          <h2 className="h4 fw-bold mb-0">
            Previsioni per i prossimi 5 giorni - {city}
          </h2>
        </Col>

        <Col
          xs={12}
          xl="auto"
          className="d-flex flex-wrap align-items-center gap-2"
        >
          <Form
            onSubmit={handleSearchSubmit}
            className="search-pill d-flex align-items-center px-3 py-2"
          >
            <FiSearch className="me-2 text-muted-custom" size={15} />
            <FiMapPin size={13} className="me-1 text-muted-custom" />
            <Form.Control
              type="text"
              size="sm"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cerca città..."
              className="border-0 bg-transparent p-0 shadow-none search-input-custom"
            />
          </Form>

          <div className="d-flex align-items-center flex-wrap gap-1">
            {savedCities.map((item) => {
              const label = typeof item === 'string' ? item : item.label;
              const isActive = city.toLowerCase() === label.toLowerCase();
              return (
                <Button
                  key={label}
                  variant="light"
                  size="sm"
                  onClick={() => handlePillClick(item)}
                  className={`city-pill rounded-pill border-0 ${
                    isActive ? 'active' : ''
                  }`}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </Col>
      </Row>

      {isLoading && (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Caricamento...</span>
          </Spinner>
        </div>
      )}

      {errore && <Alert variant="warning">{errore}</Alert>}

      {!isLoading && !errore && (
        <>
          <Row className="row-cols-1 row-cols-sm-2 row-cols-lg-5 g-3 mb-4">
            {daysSummary.map((day, idx) => (
              <Col key={day.dateKey}>
                <Card
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`forecast-day-card border-0 text-center h-100 ${
                    selectedDayIndex === idx ? 'active-day' : ''
                  }`}
                >
                  <Card.Body className="p-3 d-flex flex-column justify-content-between">
                    <div>
                      <div className="fw-semibold small mb-1">{day.label}</div>
                      <div className="fs-4 fw-bold">
                        {day.maxTemp}°{' '}
                        <span className="text-muted-custom fw-normal fs-5">
                          / {day.minTemp}°C
                        </span>
                      </div>
                    </div>

                    <div className="my-3">
                      {renderWeatherIcon(day.mainWeather, 40)}
                    </div>

                    <div>
                      <div className="small text-muted-custom">
                        <FiDroplet size={13} className="me-1" />
                        {day.pop}%
                      </div>
                      <small className="text-muted-custom d-block mt-1">
                        {day.description}
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <Card className="chart-box border-0">
            <Card.Body className="p-4">
              <h3 className="h6 fw-bold mb-3">
                Evoluzione Oraria (Dettaglio ogni 3 ore)
              </h3>

              <div className="position-relative">
                <Row className="g-2 text-center">
                  {hourlySlots.map((slot) => {
                    const hour = new Date(slot.dt * 1000).toLocaleTimeString(
                      'it-IT',
                      { hour: '2-digit', minute: '2-digit' }
                    );
                    const windKmh = (slot.wind.speed * 3.6).toFixed(1);
                    const popPct = Math.round((slot.pop || 0) * 100);

                    return (
                      <Col key={slot.dt}>
                        <div className="hourly-slot-box py-3 px-1">
                          <small className="text-muted-custom d-block mb-2">
                            {hour}
                          </small>
                          <div className="mb-2">
                            {renderWeatherIcon(slot.weather[0].main, 24)}
                          </div>

                          <div style={{ height: '72px' }} />

                          <div className="small fw-bold mt-2">
                            <FiThermometer size={12} className="me-1" />
                            {Math.round(slot.main.temp)}°C
                          </div>
                          <div
                            className="text-muted-custom"
                            style={{ fontSize: '0.75rem' }}
                          >
                            <FiWind size={11} className="me-1" />
                            {windKmh} km/h
                          </div>
                          <div
                            className="text-muted-custom"
                            style={{ fontSize: '0.75rem' }}
                          >
                            <FiDroplet size={11} className="me-1" />
                            {popPct}%
                          </div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>

                {points.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '76px',
                      left: 0,
                      right: 0,
                      height: '72px',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}
                  >
                    <svg
                      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                      preserveAspectRatio="none"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'block'
                      }}
                    >
                      <defs>
                        <linearGradient
                          id="hourlyGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#1ca397"
                            stopOpacity="0.45"
                          />
                          <stop
                            offset="100%"
                            stopColor="#1ca397"
                            stopOpacity="0.02"
                          />
                        </linearGradient>
                      </defs>
                      <path d={areaPath} fill="url(#hourlyGrad)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#169388"
                        strokeWidth="3"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>

                    {points.map((p, i) => (
                      <span
                        key={p.slot.dt}
                        className={`hourly-dot ${i === 3 ? 'active' : ''}`}
                        style={{
                          left: `${p.leftPct}%`,
                          top: `${p.topPct}%`
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
};

export default Previsioni;