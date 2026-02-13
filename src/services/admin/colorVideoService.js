import api from './api';

export const colorVideoService = {
  getAllVideos: () => api.get('/color/video'),
  getVideoById: (id) => api.get(`/color/video/${id}`),
  createVideo: (formData) => api.post('/color/video', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateVideo: (id, formData) => api.put(`/color/video/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteVideo: (id) => api.delete(`/color/video/${id}`),
  
  // New methods with progress tracking
  createVideoWithProgress: (formData, onProgress) => {
    return api.post('/color/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateVideoWithProgress: (id, formData, onProgress) => {
    return api.put(`/color/video/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
};

