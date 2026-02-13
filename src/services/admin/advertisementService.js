import api from './api';

export const advertisementService = {
  getAll: () => api.get('/advertisements'),
  getByType: (type) => api.get(`/advertisements/${type}`),
  create: (formData) => api.post('/advertisements', formData),
  update: (id, formData) => api.put(`/advertisements/${id}`, formData),
  delete: (id) => api.delete(`/advertisements/${id}`),
  toggleLike: (id) => api.post(`/advertisements/${id}/like`),
  
  // New methods with progress tracking
  createWithProgress: (formData, onProgress) => {
    return api.post('/advertisements', formData, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateWithProgress: (id, formData, onProgress) => {
    return api.put(`/advertisements/${id}`, formData, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
};



