import api from './api';

export const homepageService = {
  getContent: () => api.get('/homepage'),
  create: (formData) => api.post('/homepage', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (formData) => api.put('/homepage', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  addKeyMoment: (formData) => api.post('/homepage/key-moments', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateKeyMoment: (momentId, formData) => api.put(`/homepage/key-moments/${momentId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteKeyMoment: (momentId) => api.delete(`/homepage/key-moments/${momentId}`),
  
  // New methods with progress tracking
  createWithProgress: (formData, onProgress) => {
    return api.post('/homepage', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateWithProgress: (formData, onProgress) => {
    return api.put('/homepage', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  addKeyMomentWithProgress: (formData, onProgress) => {
    return api.post('/homepage/key-moments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateKeyMomentWithProgress: (momentId, formData, onProgress) => {
    return api.put(`/homepage/key-moments/${momentId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
};







