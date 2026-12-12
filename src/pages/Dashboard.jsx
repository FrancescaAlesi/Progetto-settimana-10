import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { buildWeatherUrl } from '../config';
import TopBar from '../components/TopBar';
import MetricCards from '../components/MetricCards';
import TemperatureChart from '../components/TemperatureChart';
import WeatherSidebar from '../components/WeatherSidebar';

const DEFAULT_CITIES = [
  { label: 'Genova', query: 'Genova,IT' },
  { label: 'Milano', query: 'Milano,IT' },
  { label: 'Roma', query: 'Roma,IT' },
  { label: 'Napoli', query: 'Napoli,IT' }
];

const Dashboard = () => {
  const { cityName } = useParams();
  const navigate = useNavigate();

  const activeCity = cityName || 'Genova';

  const [savedCities, setSavedCities] = useState(() => {
    try {
      const saved = localStorage.getItem('weather_cities_v2');
      if (!saved) return DEFAULT_CITIES;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return DEFAULT_CITIES;
      // Converte eventuali stringhe residue nel formato { label, query }
      return parsed.map((item) =>
        typeof item === 'string'
          ? {
              label: item,
              query: item.toLowerCase() === 'roma' ? 'Roma,IT' : item
            }
          : item
      );
    } catch {
      return DEFAULT_CITIES;
    }
  });

  const [unit, setUnit] = useState('metric');
  const [darkMode, setDarkMode] = useState(false);

  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecastList, setForecastList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errore, setErrore] = useState(null);

  useEffect(() => {
    localStorage.setItem('weather_cities_v2', JSON.stringify(savedCities));
  }, [savedCities]);

  const handleSelectCity = (cityItem) => {
    const label = typeof cityItem === 'string' ? cityItem : cityItem?.label;
    if (label) {
      navigate(`/meteo/${encodeURIComponent(label)}`);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const matchedSaved = savedCities.find(
      (c) => c?.label?.toLowerCase() === activeCity.toLowerCase()
    );
    const apiQuery =
      matchedSaved?.query ||
      (activeCity.toLowerCase() === 'roma' ? 'Roma,IT' : activeCity);

    const fetchWeatherData = async () => {
      setIsLoading(true);
      setErrore(null);
      try {
        const currentUrl = buildWeatherUrl('weather', {
          q: apiQuery,
          units: unit
        });
        const forecastUrl = buildWeatherUrl('forecast', {
          q: apiQuery,
          units: unit
        });

        const [resCurrent, resForecast] = await Promise.all([
          fetch(currentUrl, { signal: controller.signal }),
          fetch(forecastUrl, { signal: controller.signal })
        ]);

        if (!resCurrent.ok || !resForecast.ok) {
          throw new Error(`Città "${activeCity}" non trovata o errore di rete.`);
        }

        const dataCurrent = await resCurrent.json();
        const dataForecast = await resForecast.json();

        setCurrentWeather(dataCurrent);
        setForecastList(dataForecast.list || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setErrore(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeatherData();
    return () => controller.abort();
  }, [activeCity, unit, savedCities]);

  const handleAddCity = () => {
    if (!currentWeather?.name) return;
    const displayName =
      currentWeather.name === 'Rome' && currentWeather.sys.country === 'IT'
        ? 'Roma'
        : currentWeather.name;

    const exists = savedCities.some(
      (c) => c?.label?.toLowerCase() === displayName.toLowerCase()
    );
    if (!exists) {
      setSavedCities([
        ...savedCities,
        {
          label: displayName,
          query: `${currentWeather.name},${currentWeather.sys.country}`
        }
      ]);
    }
  };

  const handleToggleFavorite = () => {
    if (!currentWeather?.name) return;
    const displayName =
      currentWeather.name === 'Rome' && currentWeather.sys.country === 'IT'
        ? 'Roma'
        : currentWeather.name;

    const exists = savedCities.some(
      (c) => c?.label?.toLowerCase() === displayName.toLowerCase()
    );

    if (exists) {
      if (savedCities.length > 1) {
        setSavedCities(
          savedCities.filter(
            (c) => c?.label?.toLowerCase() !== displayName.toLowerCase()
          )
        );
      }
    } else {
      setSavedCities([
        ...savedCities,
        {
          label: displayName,
          query: `${currentWeather.name},${currentWeather.sys.country}`
        }
      ]);
    }
  };

  const rainProbability = forecastList[0]?.pop
    ? (forecastList[0].pop * 100).toFixed(1)
    : '0.0';

  const normalizedName =
    currentWeather?.name === 'Rome' && currentWeather?.sys?.country === 'IT'
      ? 'Roma'
      : currentWeather?.name;

  const isFavorite =
    currentWeather &&
    savedCities.some(
      (c) => c?.label?.toLowerCase() === normalizedName?.toLowerCase()
    );

  return (
    <div
      className={`weather-dashboard-wrapper ${darkMode ? 'theme-dark' : ''}`}
    >
      <Container fluid className="weather-card-shell p-0">
        <Row className="g-0">
          <Col lg={8} className="left-panel p-4">
            <TopBar
              currentWeather={currentWeather}
              displayCityName={normalizedName}
              savedCities={savedCities}
              onSelectCity={handleSelectCity}
              onAddCity={handleAddCity}
              unit={unit}
              onChangeUnit={setUnit}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />

            {isLoading && (
              <div className="text-center py-5">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Caricamento...</span>
                </Spinner>
              </div>
            )}

            {errore && <Alert variant="warning">{errore}</Alert>}

            {!isLoading && !errore && currentWeather && (
              <>
                <MetricCards
                  currentWeather={currentWeather}
                  rainProbability={rainProbability}
                  unit={unit}
                />
                <TemperatureChart forecastList={forecastList} unit={unit} />
              </>
            )}
          </Col>

          <Col lg={4} className="right-panel p-4">
            {!isLoading && !errore && currentWeather && (
              <WeatherSidebar
                currentWeather={currentWeather}
                displayCityName={normalizedName}
                forecastList={forecastList}
                unit={unit}
                isFavorite={isFavorite}
                onToggleFavorite={handleToggleFavorite}
              />
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;