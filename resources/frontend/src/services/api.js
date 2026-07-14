import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  getUser: () => api.get('/user'),
};

// PRDs
export const prdApi = {
  list: (search = '') => api.get('/prds', { params: { search } }),
  create: () => api.post('/prds'),
  get: (id) => api.get(`/prds/${id}`),
  delete: (id) => api.delete(`/prds/${id}`),

  // Flow
  saveInput: (id, data) => api.post(`/prds/${id}/input`, data),
  generateQuestions: (id) => api.post(`/prds/${id}/generate-questions`),
  answerQuestions: (id, answers) => api.post(`/prds/${id}/answer-questions`, { answers }),
  generateStructure: (id) => api.post(`/prds/${id}/generate-structure`),
  updateStructure: (id, structureData) => api.put(`/prds/${id}/structure`, { structure_data: structureData }),
  approveStructure: (id) => api.post(`/prds/${id}/approve-structure`),
  generatePrd: (id) => api.post(`/prds/${id}/generate-prd`),
  updatePrdContent: (id, content) => api.put(`/prds/${id}/prd-content`, { content_markdown: content }),
  regeneratePrd: (id) => api.post(`/prds/${id}/regenerate-prd`),
  generateTasks: (id) => api.post(`/prds/${id}/generate-tasks`),
  getStatus: (id) => api.get(`/prds/${id}/status`),
  getVersion: (id, versionNumber) => api.get(`/prds/${id}/versions/${versionNumber}`),
};

// Billing & Vouchers
export const billingApi = {
  getPricing: () => api.get('/pricing'),
  getSubscription: () => api.get('/subscriptions/me'),
  checkout: (planId) => api.post('/subscriptions/checkout', { plan_id: planId }),
  cancel: () => api.post('/subscriptions/cancel'),
  redeemVoucher: (code) => api.post('/vouchers/redeem', { code }),
};

export default api;
