import api from './api';

export const categoryService = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.patch(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
  
  // New methods with progress tracking
  createWithProgress: (data, onProgress) => {
    return api.post('/categories', data, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateWithProgress: (id, data, onProgress) => {
    return api.patch(`/categories/${id}`, data, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
};




