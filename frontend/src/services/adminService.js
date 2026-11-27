import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true
});

export const adminService = {
  async getAllUsers() {
    const { data } = await api.get('/admin/users');
    return data.data;
  },

  async getUserById(userId) {
    const { data } = await api.get(`/admin/users/${userId}`);
    return data.data;
  },

  async updateUserRole(userId, role) {
    const { data } = await api.put(`/admin/users/${userId}/role`, { role });
    return data.data;
  },

  async getUsageStats() {
    const { data } = await api.get('/admin/users/stats');
    return data.data;
  },

  async deleteUser(userId) {
    const { data } = await api.delete(`/admin/users/${userId}`);
    return data.data;
  }
};

export const aiService = {
  async getProviders() {
    const { data } = await api.get('/ai/providers');
    return data.data;
  },

  async getModels() {
    const { data } = await api.get('/ai/models');
    return data.data;
  },

  async testProvider(provider, apiKey) {
    const { data } = await api.post('/ai/test-provider', { provider, apiKey });
    return data.data;
  }
};

export const settingsService = {
  async getApiKeys() {
    const { data } = await api.get('/settings/api-keys');
    return data.data;
  },

  async saveApiKey(provider, apiKey) {
    const { data } = await api.post('/settings/api-keys', { provider, apiKey });
    return data.data;
  },

  async deleteApiKey(provider) {
    const { data } = await api.delete(`/settings/api-keys/${provider}`);
    return data.data;
  },

  async testApiKey(provider, apiKey) {
    const { data } = await api.post('/settings/test-api-key', { provider, apiKey });
    return data.data;
  }
};

export default { adminService, aiService, settingsService };