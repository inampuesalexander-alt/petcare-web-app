import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
});

// Interceptor de Axios para capturar y formatear los errores del Back-end
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_CANCELED') return Promise.reject(error);

    if (error.response?.data) {
      const { message, details } = error.response.data;
      const extra = details
        ? ' (' + Object.values(details).join(' ') + ')'
        : '';
      return Promise.reject(new Error((message || 'Error en el servidor.') + extra));
    }

    return Promise.reject(
      new Error('No se pudo conectar con el servidor de PetCare. Intenta de nuevo en unos segundos.')
    );
  }
);

export const petcareApi = {
  registro: (data) => api.post('/auth/registro', data),
  login: (data) => api.post('/auth/login', data),
  getMascotas: (usuarioId, signal) => api.get('/mascotas', { params: { usuarioId }, signal }),
  crearMascota: (data) => api.post('/mascotas', data),
  eliminarMascota: (id) => api.delete(`/mascotas/${id}`),
  getReservas: (usuarioId, signal) => api.get('/reservas', { params: { usuarioId }, signal }),
  getReservaById: (id, signal) => api.get(`/reservas/${id}`, { signal }),
  crearReserva: (data) => api.post('/reservas', data),
  cambiarEstadoReserva: (id, estado) => api.patch(`/reservas/${id}`, { estado })
};

export default api;
