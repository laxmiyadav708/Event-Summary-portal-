import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';
const TOKEN_KEY = 'club-mgmt-token';
const USER_KEY = 'club-mgmt-user';

const authStorage = {
  save({ token, user }) {
    if (!token || !user) {
      throw new Error('Invalid auth payload supplied to authStorage.save');
    }
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  load() {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;
    try {
      const parsedUser = JSON.parse(rawUser);
      if (!parsedUser || !parsedUser.role) throw new Error('Invalid user object');
      return { token, user: parsedUser };
    } catch (error) {
      console.error('Failed to parse user from storage', error);
      authStorage.clear();
      return null;
    }
  },
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }
};

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authStorage.clear();
      if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
        window.location.replace('/auth');
      }
    }
    return Promise.reject(error);
  }
);

export const adminApi = {
  login: (payload) => api.post('/admin/login', payload),
  getClub: (clubId) => api.get(`/admin/${clubId}`),
  updateClub: (clubId, payload) => api.put(`/admin/${clubId}`, payload),
  getEvents: (clubId) => api.get(`/admin/${clubId}/events`),
  createEvent: (clubId, formData) =>
    api.post(`/admin/${clubId}/events`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteEvent: (clubId, eventId) => api.delete(`/admin/${clubId}/events/${eventId}`),
  getRequests: (clubId) => api.get(`/admin/${clubId}/requests`),
  updateRequest: (clubId, requestId, action) =>
    api.put(`/admin/${clubId}/requests/${requestId}/${action}`)
};

export const userApi = {
  register: (payload) => api.post('/user/register', payload),
  login: (payload) => api.post('/user/login', payload),
  getProfile: (userId) => api.get(`/user/${userId}`),
  updateProfile: (userId, payload) => api.put(`/user/${userId}`, payload),
  likeEvent: (eventId) => api.post(`/user/events/${eventId}/like`),
  registerEvent: (eventId) => api.post(`/user/events/${eventId}/register`),
  applyClub: (clubId) => api.post(`/user/clubs/${clubId}/apply`),
  getRequests: (userId) => api.get(`/user/${userId}/requests`)
};

export const publicApi = {
  getClubs: () => api.get('/clubs'),
  getClub: (clubId) => api.get(`/clubs/${clubId}`),
  getEvents: (params = {}) => api.get('/events', { params })
};

export { authStorage };
export default api;
