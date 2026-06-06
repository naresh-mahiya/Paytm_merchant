import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// Dashboard
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

// Transactions
export const transactionsAPI = {
  list: (params?: any) => api.get('/transactions', { params }),
  analytics: () => api.get('/transactions/analytics'),
};

// Chat
export const chatAPI = {
  sendMessage: (data: { message: string; language: string; sessionId?: string }) =>
    api.post('/chat/message', data),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

// Voice
export const voiceAPI = {
  query: (formData: FormData) => api.post('/voice/query', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  tts: (data: { text: string; language: string }) => api.post('/voice/tts', data),
};

// Invoice OCR
export const invoiceAPI = {
  upload: (formData: FormData) => api.post('/invoice/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  list: () => api.get('/invoice'),
};

// Khata Book
export const khataAPI = {
  list: () => api.get('/khata'),
  upload: (formData: FormData) => api.post('/khata/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  add: (data: any) => api.post('/khata', data),
  markPaid: (id: string) => api.put(`/khata/${id}/paid`),
};

// Inventory
export const inventoryAPI = {
  list: () => api.get('/inventory'),
  add: (data: any) => api.post('/inventory', data),
  update: (id: string, data: any) => api.put(`/inventory/${id}`, data),
  delete: (id: string) => api.delete(`/inventory/${id}`),
};

// Forecast
export const forecastAPI = {
  get: (days?: number) => api.get('/forecast', { params: { days } }),
};

// Health Score
export const healthScoreAPI = {
  get: () => api.get('/health-score'),
};

// Loan
export const loanAPI = {
  eligibility: () => api.get('/loan/eligibility'),
};

// Reports
export const reportsAPI = {
  weekly: () => api.get('/reports/weekly', { responseType: 'blob' }),
};

// Notifications
export const notificationsAPI = {
  list: () => api.get('/notifications'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// Merchant
export const merchantAPI = {
  profile: () => api.get('/merchant/profile'),
  update: (data: any) => api.put('/merchant/profile', data),
  updateLanguage: (language: string) => api.put('/merchant/language', { language }),
};

// Paytm Integration
export const paytmAPI = {
  qr: () => api.get('/paytm/qr'),
  summary: () => api.get('/paytm/summary'),
};
