import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Row,
  Col,
  Card,
  Button,
  Badge,
  Modal,
  Form,
  Spinner,
  Alert,
} from "react-bootstrap";
import {
  FiMenu,
  FiPlus,
  FiWind,
  FiDroplet,
  FiSun,
  FiCloud,
  FiCloudRain,
  FiAlignLeft,
  FiTrash2,
} from "react-icons/fi";
import { buildWeatherUrl } from "../config";
import SunSpinner from "../components/SunSpinner";

const DEFAULT_CITIES = [
  { label: "Genova", query: "Genova,IT" },
  { label: "Milano", query: "Milano,IT" },
  { label: "Roma", query: "Roma,IT" },
  { label: "Napoli", query: "Napoli,IT" },
  { label: "Torino", query: "Torino,IT" },
  { label: "Firenze", query: "Firenze,IT" },
];

const MieCitta = ({
  selectedCity = "Genova",
  onSelectCity,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  const navigate = useNavigate();

  const [savedCities, setSavedCities] = useState(() => {
    try {
      const saved = localStorage.getItem("weather_cities_v2");
      if (!saved) return DEFAULT_CITIES;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed.map((item) =>
            typeof item === "string"
              ? {
                  label: item,
                  query: item.toLowerCase() === "roma" ? "Roma,IT" : item,
                }
              : item,
          )
        : DEFAULT_CITIES;
    } catch {
      return DEFAULT_CITIES;
    }
  });

  const [citiesWeather, setCitiesWeather] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errore, setErrore] = useState(null);

  // Stato Modal "+ Aggiungi nuova città"
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCityName, setNewCityName] = useState("");

  useEffect(() => {
    localStorage.setItem("weather_cities_v2", JSON.stringify(savedCities));
  }, [savedCities]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAllCities = async () => {
      setIsLoading(true);
      setErrore(null);
      try {
        const requests = savedCities.map(async (cityObj) => {
          const url = buildWeatherUrl("weather", {
            q: cityObj.query,
            units: "metric",
          });
          const res = await fetch(url, { signal: controller.signal });
          if (!res.ok) return null;
          const data = await res.json();
          return {
            label: cityObj.label,
            query: cityObj.query,
            temp: Math.round(data.main.temp),
            windKmh: Math.round(data.wind.speed * 3.6),
            humidity: data.main.humidity,
            description:
              data.weather[0].description.charAt(0).toUpperCase() +
              data.weather[0].description.slice(1),
            main: data.weather[0].main,
          };
        });

        const results = await Promise.all(requests);
        setCitiesWeather(results.filter(Boolean));
      } catch (err) {
        if (err.name !== "AbortError") {
          setErrore("Errore nel caricamento delle città.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllCities();
    return () => controller.abort();
  }, [savedCities]);

  const handleAddCitySubmit = (e) => {
    e.preventDefault();
    const trimmed = newCityName.trim();
    if (!trimmed) return;

    const alreadyExists = savedCities.some(
      (c) => c.label.toLowerCase() === trimmed.toLowerCase(),
    );

    if (!alreadyExists) {
      const formattedLabel = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      setSavedCities([
        ...savedCities,
        {
          label: formattedLabel,
          query: trimmed.toLowerCase() === "roma" ? "Roma,IT" : trimmed,
        },
      ]);
    }

    setNewCityName("");
    setShowAddModal(false);
  };

  const handleRemoveCity = (e, labelToRemove) => {
    e.stopPropagation();
    if (savedCities.length <= 1) return;
    setSavedCities(
      savedCities.filter(
        (c) => c.label.toLowerCase() !== labelToRemove.toLowerCase(),
      ),
    );
  };

  const handleCardClick = (label) => {
    if (onSelectCity) onSelectCity(label);
  };

  const renderIcon = (main) => {
    if (main === "Clear") return <FiSun size={42} className="text-warning" />;
    if (main === "Rain" || main === "Drizzle")
      return <FiCloudRain size={42} className="text-secondary" />;
    if (main === "Mist" || main === "Fog" || main === "Haze")
      return <FiAlignLeft size={42} className="text-secondary" />;
    return <FiCloud size={42} className="text-secondary" />;
  };

  const maxBarValue = Math.max(
    ...citiesWeather.map((c) => Math.max(c.temp, c.windKmh)),
    25,
  );

  return (
    <div className="p-4">
      {/* Intestazione */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <Button
            type="button"
            variant="light"
            size="sm"
            onClick={onToggleSidebar}
            className="theme-toggle-btn rounded-circle border-0"
            title={isSidebarOpen ? "Chiudi menu" : "Apri menu"}
          >
            <FiMenu size={18} />
          </Button>
          <h2 className="h4 fw-bold mb-0">
            Le mie città preferite &amp; Confronto rapido
          </h2>
        </div>

        <Button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="add-city-teal-btn rounded-3 border-0 px-3 py-2 d-flex align-items-center gap-2"
        >
          <FiPlus size={16} />
          <span>Aggiungi nuova città</span>
        </Button>
      </div>

      {isLoading && <SunSpinner />}

      {errore && <Alert variant="warning">{errore}</Alert>}

      {!isLoading && !errore && (
        <>
          {/* Griglia Card Città (3 colonne su desktop) */}
          <Row className="row-cols-1 row-cols-md-2 row-cols-lg-3 g-3 mb-4">
            {citiesWeather.map((cityData) => {
              const isDefault =
                selectedCity.toLowerCase() === cityData.label.toLowerCase();

              return (
                <Col key={cityData.label}>
                  <Card
                    className={`favorite-city-card h-100 ${
                      isDefault ? "is-default" : ""
                    }`}
                  >
                    <Card.Body className="p-4 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <h3 className="h5 fw-bold mb-0">{cityData.label}</h3>

                          <div className="d-flex align-items-center gap-2">
                            {isDefault && (
                              <Badge
                                bg="light"
                                text="dark"
                                className="default-city-badge rounded-2 fw-semibold"
                              >
                                Default
                              </Badge>
                            )}
                            {savedCities.length > 1 && (
                              <Button
                                type="button"
                                variant="link"
                                size="sm"
                                onClick={(e) =>
                                  handleRemoveCity(e, cityData.label)
                                }
                                className="p-0 text-muted-custom"
                                title="Rimuovi città"
                              >
                                <FiTrash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between my-3">
                          <div>
                            <div className="display-6 fw-bold mb-1">
                              {cityData.temp} °C
                            </div>
                            <small className="text-muted-custom">
                              {cityData.description}
                            </small>
                          </div>
                          <div>{renderIcon(cityData.main)}</div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center justify-content-between pt-3 border-top-custom small">
                        <span>
                          <FiWind
                            size={14}
                            className="me-1 text-muted-custom"
                          />
                          Vento <strong>{cityData.windKmh} km/h</strong>
                        </span>
                        <span>
                          <FiDroplet
                            size={14}
                            className="me-1 text-muted-custom"
                          />
                          Umidità <strong>{cityData.humidity}%</strong>
                        </span>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>

          {/* Grafico Comparativo */}
          <Card className="chart-box border-0">
            <Card.Body className="p-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <h3 className="h6 fw-bold mb-0">
                  Grafico comparativo (Temperatura e Vento)
                </h3>
                <div className="d-flex align-items-center gap-3 small text-muted-custom">
                  <span className="d-flex align-items-center gap-1">
                    <span className="legend-dot-teal" /> Temperatura (°C)
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    <span className="legend-dot-amber" /> Vento (km/h)
                  </span>
                </div>
              </div>

              <div className="comparison-chart-area pt-3">
                <Row className="g-3 align-items-end text-center">
                  {citiesWeather.map((c) => {
                    const tempHeight = Math.max(
                      12,
                      Math.round((Math.max(c.temp, 0) / maxBarValue) * 110),
                    );
                    const windHeight = Math.max(
                      12,
                      Math.round((c.windKmh / maxBarValue) * 110),
                    );

                    return (
                      <Col key={c.label}>
                        <div
                          className="d-flex align-items-end justify-content-center gap-2"
                          style={{ height: "120px" }}
                        >
                          <div
                            className="comp-bar-teal"
                            style={{ height: `${tempHeight}px` }}
                            title={`${c.label}: ${c.temp} °C`}
                          />
                          <div
                            className="comp-bar-amber"
                            style={{ height: `${windHeight}px` }}
                            title={`${c.label}: ${c.windKmh} km/h`}
                          />
                        </div>
                        <small className="fw-semibold d-block mt-2">
                          {c.label}
                        </small>
                        <small
                          className="text-muted-custom"
                          style={{ fontSize: "0.74rem" }}
                        >
                          {c.temp}° / {c.windKmh} km/h
                        </small>
                      </Col>
                    );
                  })}
                </Row>
              </div>
            </Card.Body>
          </Card>
        </>
      )}

      {/* Modal per aggiungere una nuova città */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5 fw-bold">Aggiungi nuova città</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddCitySubmit}>
          <Modal.Body>
            <Form.Group controlId="newCityInput">
              <Form.Label className="small fw-semibold">
                Nome della città
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Es. Palermo, Bologna, Venezia..."
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                autoFocus
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              type="button"
              variant="light"
              onClick={() => setShowAddModal(false)}
            >
              Annulla
            </Button>
            <Button type="submit" className="add-city-teal-btn border-0">
              Aggiungi
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default MieCitta;
