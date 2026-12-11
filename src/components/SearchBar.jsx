import { Form, Spinner } from 'react-bootstrap'
import { FiSearch, FiSun, FiMoon } from 'react-icons/fi'

const FAVORITE_CITIES = [
  { label: 'Genova', query: 'Genova,IT' },
  { label: 'Milano', query: 'Milano,IT' },
  { label: 'Roma', query: 'Roma,IT' },
  { label: 'Napoli', query: 'Napoli,IT' },
]

const SearchBar = ({
  selectedCity,
  currentCity,
  country,
  onSearchCity,
  unit,
  onChangeUnit,
  darkMode,
  onToggleTheme,
  isLoading,
}) => {
  const today = new Date()
  const monthYear = today.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
  const fullDate = today.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const rawCity = formData.get('cityInput')?.trim()

    if (!rawCity) return

    // Se l'utente scrive "Roma" senza paese, puntiamo a Roma in Italia
    const normalizedQuery = rawCity.toLowerCase() === 'roma' ? 'Roma,IT' : rawCity
    onSearchCity(normalizedQuery)
    e.currentTarget.reset()
  }

  return (
    <header className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
      <div>
        <h1 className="h4 fw-bold mb-0 text-lowercase">{monthYear}</h1>
        <small className="text-muted-custom">{fullDate}</small>
      </div>

      {/* Form di ricerca senza onChange */}
      <Form onSubmit={handleSubmit} className="search-pill d-flex align-items-center px-3 py-2">
        <button type="submit" className="btn btn-link p-0 me-2 text-reset" aria-label="Cerca città">
          {isLoading ? <Spinner animation="border" size="sm" /> : <FiSearch size={20} />}
        </button>
        <Form.Control
          type="text"
          name="cityInput"
          placeholder={currentCity ? `${currentCity}, ${country}` : 'Cerca città...'}
          className="border-0 bg-transparent shadow-none p-1 search-input"
        />
      </Form>

      {/* Città preferite rapide */}
      <div className="d-flex flex-wrap align-items-center gap-2">
        {FAVORITE_CITIES.map((fav) => {
          const isActive =
            selectedCity?.toLowerCase() === fav.query.toLowerCase() ||
            selectedCity?.toLowerCase() === fav.label.toLowerCase()
          return (
            <button
              key={fav.label}
              type="button"
              onClick={() => onSearchCity(fav.query)}
              className={`city-pill ${isActive ? 'active' : ''}`}
            >
              {fav.label}
            </button>
          )
        })}
      </div>

      {/* Controlli °C/°F e Tema */}
      <div className="d-flex align-items-center gap-2">
        <div className="control-pill d-flex align-items-center p-1">
          <button
            type="button"
            onClick={() => onChangeUnit('metric')}
            className={`unit-btn ${unit === 'metric' ? 'active' : ''}`}
          >
            °C
          </button>
          <button
            type="button"
            onClick={() => onChangeUnit('imperial')}
            className={`unit-btn ${unit === 'imperial' ? 'active' : ''}`}
          >
            °F
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="theme-btn"
          aria-label="Cambia tema"
        >
          {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
      </div>
    </header>
  )
}

export default SearchBar