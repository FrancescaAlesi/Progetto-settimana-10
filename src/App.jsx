import { Routes, Route } from 'react-router';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import './styles/app.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/meteo/:cityName" element={<Dashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;