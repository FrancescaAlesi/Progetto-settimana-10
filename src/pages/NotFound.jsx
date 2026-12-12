import { Container, Alert } from 'react-bootstrap';
import { Link } from 'react-router';

const NotFound = () => {
  return (
    <Container className="py-5">
      <Alert variant="danger" className="rounded-4 border-0 p-4">
        <p className="mb-3">Pagina non trovata.</p>
        <Link to="/" className="alert-link fw-normal text-decoration-underline">
          Torna al meteo
        </Link>
      </Alert>
    </Container>
  );
};

export default NotFound;