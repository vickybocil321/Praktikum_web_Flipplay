// Satu-satunya tempat konfigurasi base URL API
// Port 5500 = server statis lokal (backend terpisah di :8000); selain itu API satu domain.
const API_BASE_URL = window.location.port === '5500' ? 'http://127.0.0.1:8000/api' : '/api';
