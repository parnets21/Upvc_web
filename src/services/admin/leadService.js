import api from './api';

export const leadService = {
  // Basic lead operations
  getAll: (params = {}) => api.get('/seller/lead', { params }),
  getById: (id) => api.get(`/seller/lead/${id}`),
  updateStatus: (data) => api.put('/seller/lead/status', data),
  calculatePrice: (data) => api.post('/seller/lead/calculate-price', data),
  
  // Enhanced methods for detailed lead management
  getLeadDetails: (id) => api.get(`/seller/lead/${id}/details`),
  getLeadPurchases: (id) => api.get(`/seller/lead/${id}/purchases`),
  getLeadInvoices: (id) => api.get(`/seller/lead/${id}/invoices`),
  getExpiredLeads: (params = {}) => api.get('/seller/lead/expired', { params }),
  getCities: () => api.get('/seller/lead/cities'),
  getLeadsByCity: (city, params = {}) => api.get(`/seller/lead/city/${city}`, { params }),
  extendLeadExpiry: (id, data) => api.put(`/seller/lead/${id}/extend`, data),
  
  // Comprehensive admin methods for detailed lead analysis
  getAllLeadsAdmin: (params = {}) => api.get('/admin/leads/comprehensive', { params }),
  getLeadAnalytics: () => api.get('/admin/leads/analytics'),
  getBrandAnalytics: () => api.get('/admin/leads/brand-analytics'),
  getCityAnalytics: () => api.get('/admin/leads/city-analytics'),
  getExpiredLeadsAdmin: (params = {}) => api.get('/admin/leads/expired', { params }),
  getLeadTimeline: (id) => api.get(`/admin/leads/${id}/timeline`),
  getSellersByCity: (city) => api.get(`/admin/leads/sellers-by-city/${city}`),
  
  // Enhanced lead details with purchase history
  getComprehensiveLeadDetails: (id) => api.get(`/admin/leads/${id}/comprehensive`),
  getLeadPurchaseHistory: (id) => api.get(`/admin/leads/${id}/purchase-history`),
  getLeadVisibilityStatus: (id) => api.get(`/admin/leads/${id}/visibility-status`),
  
  // City and brand analysis
  getCityWiseAnalysis: () => api.get('/admin/leads/city-wise-analysis'),
  getBrandLimitAnalysis: () => api.get('/admin/leads/brand-limit-analysis'),
  getLeadDistributionAnalysis: () => api.get('/admin/leads/distribution-analysis'),
};
 
 



