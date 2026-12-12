import { useState } from 'react';
import { Row, Col, Form, Button, ButtonGroup } from 'react-bootstrap';
import { FiSearch, FiMapPin, FiPlus, FiSun, FiMoon } from 'react-icons/fi';

const TopBar = ({
  currentWeather,
  displayCityName,
  savedCities,
  onSelectCity,
  onAddCity,
  unit,
  onChangeUnit,
  darkMode,
  onToggleDarkMode
}) => {
  const [searchInput, setSearchInput] = useState('');

  const now = new Date();
  const monthYear = now.toLocaleDateString('it-IT', {
    month: 'long',
    year: 'numeric'
  });
  const fullDate = now.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    onSelectCity(searchInput.trim());
    setSearchInput('');
  };

  return (
    <Row className="align-items-center justify-content-between g-3 mb-4">
      <Col xs={12} md="auto">
        <h2 className="fw-bold mb-0 fs-5 text-lowercase">{monthYear}</h2>
        <small className="text-muted-custom text-lowercase">{fullDate}</small>
      </Col>

      <Col xs={12} md="auto">
        <Form
          onSubmit={handleSubmit}
          className="search-pill d-flex align-items-center px-3 py-2"
        >
          <FiSearch className="me-2 text-muted-custom" size={16} />
          <FiMapPin size={13} className="me-1 text-muted-custom" />
          <Form.Control
            type="text"
            size="sm"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              currentWeather
                ? `${displayCityName || currentWeather.name}, ${
                    currentWeather.sys.country === 'IT'
                      ? 'Italia'
                      : currentWeather.sys.country
                  }`
                : 'Cerca città...'
            }
            className="border-0 bg-transparent p-0 shadow-none search-input-custom"
          />
        </Form>
      </Col>

      <Col xs={12} md="auto" className="d-flex align-items-center flex-wrap gap-1">
        {savedCities.map((item) => {
          const cityLabel = typeof item === 'string' ? item : item.label;
          const isActive =
            displayCityName?.toLowerCase() === cityLabel.toLowerCase();

          return (
            <Button
              key={cityLabel}
              variant="light"
              size="sm"
              onClick={() => onSelectCity(item)}
              className={`city-pill rounded-pill border-0 ${
                isActive ? 'active' : ''
              }`}
            >
              {cityLabel}
            </Button>
          );
        })}
        <Button
          variant="light"
          size="sm"
          onClick={onAddCity}
          title="Aggiungi città corrente"
          className="city-pill add-pill rounded-circle border-0"
        >
          <FiPlus size={14} />
        </Button>
      </Col>

      <Col xs={12} md="auto" className="d-flex align-items-center gap-2">
        <ButtonGroup size="sm" className="unit-switch p-1 rounded-pill">
          <Button
            variant="light"
            onClick={() => onChangeUnit('metric')}
            className={`unit-btn rounded-pill border-0 ${
              unit === 'metric' ? 'active' : ''
            }`}
          >
            °C
          </Button>
          <Button
            variant="light"
            onClick={() => onChangeUnit('imperial')}
            className={`unit-btn rounded-pill border-0 ${
              unit === 'imperial' ? 'active' : ''
            }`}
          >
            °F
          </Button>
        </ButtonGroup>

        <Button
          variant="light"
          size="sm"
          onClick={onToggleDarkMode}
          className="theme-toggle-btn rounded-circle border-0"
          aria-label="Cambia tema"
        >
          {darkMode ? <FiSun size={15} /> : <FiMoon size={15} />}
        </Button>
      </Col>
    </Row>
  );
};

export default TopBar;