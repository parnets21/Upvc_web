/**
 * Pagination utility functions for admin panel
 * Provides calculation and validation utilities for pagination components
 */

/**
 * Calculate pagination metadata
 * @param {number} currentPage - Current page number (1-based)
 * @param {number} totalItems - Total number of items
 * @param {number} itemsPerPage - Items per page
 * @returns {Object} Pagination metadata
 */
export const calculatePagination = (currentPage, totalItems, itemsPerPage) => {
  // Validate inputs
  const page = Math.max(1, parseInt(currentPage) || 1);
  const total = Math.max(0, parseInt(totalItems) || 0);
  const perPage = itemsPerPage === 'all' ? total : Math.max(1, parseInt(itemsPerPage) || 12);
  
  // Calculate total pages
  const totalPages = perPage === 0 || total === 0 ? 1 : Math.ceil(total / perPage);
  
  // Ensure current page is within valid range
  const validCurrentPage = Math.min(page, totalPages);
  
  // Calculate item range
  const startItem = total === 0 ? 0 : (validCurrentPage - 1) * perPage + 1;
  const endItem = itemsPerPage === 'all' ? total : Math.min(validCurrentPage * perPage, total);
  
  // Calculate offset for API calls
  const offset = (validCurrentPage - 1) * perPage;
  
  return {
    currentPage: validCurrentPage,
    totalPages,
    totalItems: total,
    itemsPerPage: perPage,
    startItem,
    endItem,
    offset,
    hasNextPage: validCurrentPage < totalPages,
    hasPrevPage: validCurrentPage > 1,
    isFirstPage: validCurrentPage === 1,
    isLastPage: validCurrentPage === totalPages
  };
};

/**
 * Generate page numbers array for pagination controls
 * @param {number} currentPage - Current page number
 * @param {number} totalPages - Total number of pages
 * @param {number} maxVisible - Maximum number of page buttons to show
 * @returns {Array} Array of page numbers and ellipsis indicators
 */
export const generatePageNumbers = (currentPage, totalPages, maxVisible = 7) => {
  const pages = [];
  
  if (totalPages <= maxVisible) {
    // Show all pages if total is less than max visible
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);
    
    // Calculate range around current page
    const start = Math.max(2, currentPage - Math.floor((maxVisible - 4) / 2));
    const end = Math.min(totalPages - 1, currentPage + Math.floor((maxVisible - 4) / 2));
    
    // Add ellipsis after first page if needed
    if (start > 2) {
      pages.push('...');
    }
    
    // Add pages around current page
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Add ellipsis before last page if needed
    if (end < totalPages - 1) {
      pages.push('...');
    }
    
    // Always show last page (if more than 1 page)
    if (totalPages > 1) {
      pages.push(totalPages);
    }
  }
  
  return pages;
};

/**
 * Validate pagination parameters
 * @param {Object} params - Pagination parameters
 * @returns {Object} Validated parameters
 */
export const validatePaginationParams = (params) => {
  const {
    page = 1,
    limit = 12,
    search = '',
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = params;
  
  // Validate page number
  const validPage = Math.max(1, parseInt(page) || 1);
  
  // Validate limit
  const validLimit = limit === 'all' ? 'all' : Math.max(1, Math.min(100, parseInt(limit) || 12));
  
  // Validate search query
  const validSearch = typeof search === 'string' ? search.trim() : '';
  
  // Validate sort parameters
  const validSortFields = ['title', 'createdAt', 'updatedAt'];
  const validSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const validSortOrder = ['asc', 'desc'].includes(sortOrder) ? sortOrder : 'desc';
  
  return {
    page: validPage,
    limit: validLimit,
    search: validSearch,
    sortBy: validSortBy,
    sortOrder: validSortOrder
  };
};

/**
 * Calculate items per page options
 * @param {number} totalItems - Total number of items
 * @returns {Array} Array of items per page options
 */
export const getItemsPerPageOptions = (totalItems = 0) => {
  const baseOptions = [
    { value: 12, label: '12 per page' },
    { value: 24, label: '24 per page' },
    { value: 48, label: '48 per page' }
  ];
  
  // Add "All" option if there are items and not too many
  if (totalItems > 0 && totalItems <= 200) {
    baseOptions.push({ value: 'all', label: `All (${totalItems})` });
  }
  
  return baseOptions;
};

/**
 * Format pagination display text
 * @param {Object} pagination - Pagination metadata
 * @returns {string} Formatted display text
 */
export const formatPaginationText = (pagination) => {
  const { startItem, endItem, totalItems } = pagination;
  
  if (totalItems === 0) {
    return 'No items found';
  }
  
  if (startItem === endItem) {
    return `Showing ${startItem} of ${totalItems} items`;
  }
  
  return `Showing ${startItem}-${endItem} of ${totalItems} items`;
};

/**
 * Get next page number
 * @param {number} currentPage - Current page number
 * @param {number} totalPages - Total number of pages
 * @returns {number|null} Next page number or null if no next page
 */
export const getNextPage = (currentPage, totalPages) => {
  return currentPage < totalPages ? currentPage + 1 : null;
};

/**
 * Get previous page number
 * @param {number} currentPage - Current page number
 * @returns {number|null} Previous page number or null if no previous page
 */
export const getPrevPage = (currentPage) => {
  return currentPage > 1 ? currentPage - 1 : null;
};

/**
 * Build URL query string from pagination parameters
 * @param {Object} params - Pagination parameters
 * @returns {string} URL query string
 */
export const buildQueryString = (params) => {
  const validParams = validatePaginationParams(params);
  const queryParams = new URLSearchParams();
  
  Object.entries(validParams).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      queryParams.set(key, value.toString());
    }
  });
  
  return queryParams.toString();
};

/**
 * Parse URL query string to pagination parameters
 * @param {string} queryString - URL query string
 * @returns {Object} Pagination parameters
 */
export const parseQueryString = (queryString) => {
  const params = new URLSearchParams(queryString);
  
  return {
    page: parseInt(params.get('page')) || 1,
    limit: params.get('limit') === 'all' ? 'all' : parseInt(params.get('limit')) || 12,
    search: params.get('search') || '',
    sortBy: params.get('sortBy') || 'createdAt',
    sortOrder: params.get('sortOrder') || 'desc'
  };
};

/**
 * Debounce function for search input
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};