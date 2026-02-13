import api from './api';

export const sellerService = {
  getAll: (params = {}) => api.get('/seller/managment/sellers', { params }),
  getById: (sellerId) => api.get(`/seller/managment/sellers/${sellerId}`),
  getDocuments: (sellerId) => api.get(`/seller/managment/sellers/${sellerId}/documents`),
  getCityStatistics: () => api.get('/seller/managment/sellers/statistics/cities'),
  exportToExcel: (params = {}) => {
    return api.get('/seller/managment/sellers/export', { 
      params,
      responseType: 'blob'
    });
  },
  approve: (sellerId) => api.put(`/seller/managment/sellers/${sellerId}/approve`),
  reject: (sellerId, data) => api.put(`/seller/managment/sellers/${sellerId}/reject`, data),
  toggleStatus: (sellerId) => api.put(`/seller/managment/sellers/${sellerId}/toggle-status`),
  update: (sellerId, data) => api.put(`/seller/managment/sellers/${sellerId}`, data),
  delete: (sellerId) => api.delete(`/seller/managment/sellers/${sellerId}`),
  
  // Document approval/rejection
  approveDocument: (sellerId, documentType) => 
    api.put(`/seller/managment/sellers/${sellerId}/documents/${documentType}/approve`),
  rejectDocument: (sellerId, documentType, data) => 
    api.put(`/seller/managment/sellers/${sellerId}/documents/${documentType}/reject`, data),
};



