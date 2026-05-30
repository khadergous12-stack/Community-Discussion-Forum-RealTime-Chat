// client/src/services/api.js - Centralized API calls
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Discussions ────────────────────────────────────────
export const discussionAPI = {
  getAll: (params = {}) => api.get('/discussions', { params }),
  getById: (id) => api.get(`/discussions/${id}`),
  create: (data) => api.post('/discussions', data),
  update: (id, data) => api.put(`/discussions/${id}`, data),
  delete: (id) => api.delete(`/discussions/${id}`),
  vote: (id, voteType) => api.post(`/discussions/${id}/vote`, { voteType }),
};

// ─── Comments ───────────────────────────────────────────
export const commentAPI = {
  getByDiscussion: (discussionId, params = {}) =>
    api.get(`/comments/${discussionId}`, { params }),
  add: (data) => api.post('/comments', data),
  update: (id, content) => api.put(`/comments/${id}`, { content }),
  delete: (id) => api.delete(`/comments/${id}`),
  vote: (id, voteType) => api.post(`/comments/${id}/vote`, { voteType }),
};

// ─── Messages ───────────────────────────────────────────
export const messageAPI = {
  getByRoom: (room, params = {}) => api.get(`/messages/${room}`, { params }),
  save: (data) => api.post('/messages', data),
};

// ─── Notifications ──────────────────────────────────────
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markAllRead: () => api.put('/notifications/read-all'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
};

// ─── Users ──────────────────────────────────────────────
export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  getOnline: () => api.get('/users/online'),
};

export default api;
