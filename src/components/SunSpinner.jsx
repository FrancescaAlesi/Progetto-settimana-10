import { FiSun } from 'react-icons/fi';

const SunSpinner = ({ size = 44, text = 'Caricamento meteo...' }) => {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5"
      role="status"
    >
      <FiSun size={size} className="sun-spinner-icon text-warning mb-2" />
      <small className="text-muted-custom">{text}</small>
    </div>
  );
};

export default SunSpinner;