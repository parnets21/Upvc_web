import api from './api';

export const subOptionService = {
  getAll: (params = {}) => {
    // Support both old API calls (no params) and new paginated calls
    // Maintain backward compatibility with existing calls
    if (Object.keys(params).length === 0) {
      return api.get('/sub-options');
    }
    
    // Build query parameters for pagination with validation
    const queryParams = new URLSearchParams();
    
    // Page parameter (default to 1 if provided but invalid)
    if (params.page !== undefined) {
      const page = parseInt(params.page, 10);
      if (page > 0) {
        queryParams.set('page', page.toString());
      }
    }
    
    // Limit parameter with validation for allowed values
    if (params.limit !== undefined) {
      if (params.limit === 'all' || params.limit === 'All') {
        queryParams.set('limit', 'all');
      } else {
        const limit = parseInt(params.limit, 10);
        if (limit > 0) {
          queryParams.set('limit', limit.toString());
        }
      }
    }
    
    // Search parameter (trim whitespace)
    if (params.search !== undefined && params.search.trim()) {
      queryParams.set('search', params.search.trim());
    }
    
    // Sort by parameter
    if (params.sortBy !== undefined && params.sortBy.trim()) {
      queryParams.set('sortBy', params.sortBy.trim());
    }
    
    // Sort order parameter (validate asc/desc)
    if (params.sortOrder !== undefined) {
      const sortOrder = params.sortOrder.toLowerCase();
      if (sortOrder === 'asc' || sortOrder === 'desc') {
        queryParams.set('sortOrder', sortOrder);
      }
    }
    
    // Filter by option ID if provided
    if (params.optionId !== undefined && params.optionId.trim()) {
      queryParams.set('optionId', params.optionId.trim());
    }
    
    const queryString = queryParams.toString();
    const url = queryString ? `/sub-options?${queryString}` : '/sub-options';
    
    return api.get(url);
  },
  create: (data) => api.post('/sub-options', data),
  createWithFile: (formData) => api.post('/sub-options', formData),
  update: (id, data) => api.patch(`/sub-options/${id}`, data),
  updateWithFile: (id, formData) => api.patch(`/sub-options/${id}`, formData),
  delete: (id) => api.delete(`/sub-options/${id}`),

  // New methods with progress tracking
  createWithProgress: (data, onProgress) => {
    return api.post('/sub-options', data, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  createWithFileProgress: (formData, onProgress) => {
    return api.post('/sub-options', formData, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateWithProgress: (id, data, onProgress) => {
    return api.patch(`/sub-options/${id}`, data, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },
  
  updateWithFileProgress: (id, formData, onProgress) => {
    return api.patch(`/sub-options/${id}`, formData, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    });
  },

  // Search functionality that works with pagination
  search: (searchQuery, paginationParams = {}) => {
    const params = {
      ...paginationParams,
      search: searchQuery
    };
    return subOptionService.getAll(params);
  },

  // Filter by specific option ID with pagination support
  getByOptionId: (optionId, paginationParams = {}) => {
    const params = {
      ...paginationParams,
      optionId: optionId
    };
    return subOptionService.getAll(params);
  },

  // Get sorted results with pagination
  getSorted: (sortBy, sortOrder = 'asc', paginationParams = {}) => {
    const params = {
      ...paginationParams,
      sortBy: sortBy,
      sortOrder: sortOrder
    };
    return subOptionService.getAll(params);
  },

  // Combined search and filter functionality
  searchAndFilter: (searchQuery, filters = {}, paginationParams = {}) => {
    const params = {
      ...paginationParams,
      search: searchQuery,
      ...filters
    };
    return subOptionService.getAll(params);
  },

  // Get available sorting fields
  getSortingOptions: () => {
    return [
      { value: 'name', label: 'Name' },
      { value: 'createdAt', label: 'Created Date' },
      { value: 'updatedAt', label: 'Updated Date' },
      { value: 'optionId', label: 'Option' }
    ];
  },

  // Get available items per page options
  getItemsPerPageOptions: () => {
    return [
      { value: 12, label: '12 per page' },
      { value: 24, label: '24 per page' },
      { value: 48, label: '48 per page' },
      { value: 'all', label: 'Show all' }
    ];
  }
};




