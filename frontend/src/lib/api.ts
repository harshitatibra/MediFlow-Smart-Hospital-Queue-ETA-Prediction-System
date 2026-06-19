import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('mediflow_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('mediflow_token');
      localStorage.removeItem('mediflow_user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// API helpers
export const authApi = {
  register: (data: object) => api.post('/auth/register', data),
  login: (data: object) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const hospitalApi = {
  list: () => api.get('/hospitals'),
  search: (params: object) => api.get('/hospitals/search', { params }),
  get: (id: string) => api.get(`/hospitals/${id}`),
  create: (data: object) => api.post('/hospitals', data),
  update: (id: string, data: object) => api.put(`/hospitals/${id}`, data),
};

export const doctorApi = {
  list: () => api.get('/doctors'),
  search: (params: object) => api.get('/doctors/search', { params }),
  get: (id: string) => api.get(`/doctors/${id}`),
  byHospital: (hospitalId: string) => api.get(`/doctors/hospital/${hospitalId}`),
  create: (data: object) => api.post('/doctors', data),
  update: (id: string, data: object) => api.put(`/doctors/${id}`, data),
  delete: (id: string) => api.delete(`/doctors/${id}`),
};

export const appointmentApi = {
  book: (data: object) => api.post('/appointments', data),
  mine: () => api.get('/appointments/my'),
  get: (id: string) => api.get(`/appointments/${id}`),
  cancel: (id: string) => api.patch(`/appointments/${id}/cancel`),
  doctorList: (doctorId: string) => api.get(`/appointments/doctor/${doctorId}`),
};

export const queueApi = {
  live: (doctorId: string) => api.get(`/queues/doctor/${doctorId}`),
  full: (doctorId: string) => api.get(`/queues/doctor/${doctorId}/full`),
  start: (doctorId: string) => api.post(`/queues/doctor/${doctorId}/start`),
  pause: (doctorId: string, paused: boolean) => api.post(`/queues/doctor/${doctorId}/pause`, { paused }),
  next: (doctorId: string) => api.post(`/queues/doctor/${doctorId}/next`),
  complete: (entryId: string) => api.patch(`/queues/entry/${entryId}/complete`),
  skip: (entryId: string) => api.patch(`/queues/entry/${entryId}/skip`),
  delay: (entryId: string, delayMinutes: number) => api.patch(`/queues/entry/${entryId}/delay`, { delayMinutes }),
};

export const analyticsApi = {
  hospital: (hospitalId: string, days?: number) => api.get(`/analytics/hospital/${hospitalId}`, { params: { days } }),
  doctor: (doctorId: string) => api.get(`/analytics/doctor/${doctorId}`),
};

export const mapsApi = {
  travelTime: (origin: string, destination: string, eta?: string) =>
    api.get('/maps/travel-time', { params: { origin, destination, eta } }),
};
