import { useState } from 'react';
import { Routes, Route, Outlet } from 'react-router';
import { Container, Row, Col } from 'react-bootstrap';
import NavigationSidebar from './components/NavigationSidebar';
import Dashboard from './pages/Dashboard';
import Previsioni from './pages/Previsioni';
import MieCitta from './pages/MieCitta';
import NotFound from './pages/NotFound';
import './styles/app.css';

const MainLayout = ({ isSidebarOpen, darkMode, onToggleDarkMode }) => {
  return (
    <div
      className={`weather-dashboard-wrapper ${darkMode ? 'theme-dark' : ''}`}
    >
      <Container fluid className="weather-card-shell p-0">
        <Row className="g-0">
          {isSidebarOpen && (
            <Col xs={12} md={3} lg={2} className="border-end-custom">
              <NavigationSidebar
                darkMode={darkMode}
                onToggleDarkMode={onToggleDarkMode}
              />
            </Col>
          )}

          <Col
            xs={12}
            md={isSidebarOpen ? 9 : 12}
            lg={isSidebarOpen ? 10 : 12}
          >
            {/* Qui React Router inietta la pagina attiva */}
            <Outlet />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Genova');
  const [darkMode, setDarkMode] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <Routes>
      <Route
        element={
          <MainLayout
            isSidebarOpen={isSidebarOpen}
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
          />
        }
      >
        <Route
          path="/"
          element={
            <Dashboard
              onToggleSidebar={toggleSidebar}
              onCityChange={setSelectedCity}
            />
          }
        />
        <Route
          path="/meteo/:cityName"
          element={
            <Dashboard
              onToggleSidebar={toggleSidebar}
              onCityChange={setSelectedCity}
            />
          }
        />
        <Route
          path="/previsioni"
          element={
            <Previsioni
              city={selectedCity}
              onSelectCity={setSelectedCity}
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={toggleSidebar}
            />
          }
        />
        <Route
          path="/mie-citta"
          element={
            <MieCitta
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={toggleSidebar}
            />
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;