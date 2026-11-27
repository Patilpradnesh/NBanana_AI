import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create an axios instance with cookies enabled
const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true
});

export const authService = {
  async register(name, email, password) {
    const { data } = await api.post('/auth/register', { name, email, password });
    return data.data; // Restructured backend returns `{ success: true, data: { user, token } }`
  },

  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    return data.data;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data.data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },

  async updateProfile(name) {
    const { data } = await api.put('/auth/profile', { name });
    return data.data;
  }
};

export default authService;
export { api };
