import api from './api';

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  
  getUsers: (page = 1) => api.get('/admin/users', { params: { page } }),
  updateUserStatus: (id, status) => api.put(`/admin/users/${id}/status`, { status }),
  resetUserPassword: (id) => api.post(`/admin/users/${id}/reset-password`),
  
  getLogs: (page = 1, filters = {}) => api.get('/admin/logs', { params: { page, ...filters } }),
  
  getPrds: (page = 1) => api.get('/admin/prds', { params: { page } }),
  
  getProviders: () => api.get('/admin/providers'),
  createProvider: (data) => api.post('/admin/providers', data),
  updateProvider: (id, data) => api.put(`/admin/providers/${id}`, data),
  deleteProvider: (id) => api.delete(`/admin/providers/${id}`),
  toggleProviderActive: (id) => api.put(`/admin/providers/${id}/toggle`),
  setProviderDefault: (id) => api.put(`/admin/providers/${id}/default`),
  
  getCredits: (page = 1) => api.get('/admin/credits', { params: { page } }),
  getCreditTransactions: (page = 1) => api.get('/admin/credits/transactions', { params: { page } }),
  adjustCredits: (data) => api.post('/admin/credits/adjust', data),
  
  getFeatures: () => api.get('/admin/settings/features'),
  toggleFeature: (id) => api.put(`/admin/settings/features/${id}`),

  getVouchers: () => api.get('/admin/vouchers'),
  createVoucher: (data) => api.post('/admin/vouchers', data),
  updateVoucherStatus: (id, status) => api.patch(`/admin/vouchers/${id}`, { status }),
  getVoucherRedemptions: (id) => api.get(`/admin/vouchers/${id}/redemptions`),
};
