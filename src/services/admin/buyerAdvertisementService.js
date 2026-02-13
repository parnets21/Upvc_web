import api from './api';

export const buyerAdvertisementService = {
  getAll: () => api.get('/buyer/advertisements'),
  getByType: (type) => api.get(`/buyer/advertisements/${type}`),
  create: (formData) => api.post('/buyer/advertisements', formData),
  update: (id, formData) => api.put(`/buyer/advertisements/${id}`, formData),
  delete: (id) => api.delete(`/buyer/advertisements/${id}`),
  toggleLike: (id) => api.post(`/buyer/advertisements/${id}/like`),
};


