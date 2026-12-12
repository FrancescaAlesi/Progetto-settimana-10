import { Nav, Button } from 'react-bootstrap';
import { NavLink } from 'react-router';
import { FiGrid, FiCalendar, FiWind, FiMapPin, FiSun, FiMoon } from 'react-icons/fi';

const NavigationSidebar = ({ darkMode, onToggleDarkMode }) => {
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

  return (
    <aside className="nav-sidebar p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="mb-4">
          <h2 className="fw-bold mb-0 fs-5 text-lowercase text-dark">
            {monthYear}
          </h2>
          <small className="text-muted-custom text-lowercase">{fullDate}</small>
        </div>

        <Nav className="flex-column gap-2">
          <Nav.Link
            as={NavLink}
            to="/"
            end
            className="sidebar-nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-nowrap"
          >
            <FiGrid size={18} />
            <span>Dashboard</span>
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/previsioni"
            className="sidebar-nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-nowrap"
          >
            <FiCalendar size={18} />
            <span>Previsioni</span>
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/qualita-aria"
            className="sidebar-nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-nowrap"
          >
            <FiWind size={18} />
            <span>Qualità dell'Aria</span>
          </Nav.Link>

          <Nav.Link
            as={NavLink}
            to="/mie-citta"
            className="sidebar-nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-nowrap"
          >
            <FiMapPin size={18} />
            <span>Le Mie Città</span>
          </Nav.Link>
        </Nav>
      </div>

      {/* Pulsante Tema Chiaro / Scuro unico in fondo alla sidebar */}
      <div className="pt-4 mt-4 border-top-custom">
        <Button
          type="button"
          variant="light"
          onClick={onToggleDarkMode}
          className="sidebar-theme-btn w-100 d-flex align-items-center gap-3 px-3 py-2 rounded-3 border-0"
        >
          {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
          <span>{darkMode ? 'Tema Chiaro' : 'Tema Scuro'}</span>
        </Button>
      </div>
    </aside>
  );
};

export default NavigationSidebar;