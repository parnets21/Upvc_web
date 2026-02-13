import api from './api';

export const buyerService = {
  // Get all buyers with pagination and search
  getAllBuyers: (params = {}) => api.get('/admin/buyers', { params }),
  
  // Get buyer by ID
  getBuyerById: (id) => api.get(`/admin/buyers/${id}`),
  
  // Update buyer
  updateBuyer: (id, data) => api.put(`/admin/buyers/${id}`, data),
  
  // Delete buyer
  deleteBuyer: (id) => api.delete(`/admin/buyers/${id}`)
};