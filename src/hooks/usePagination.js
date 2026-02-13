/**
 * Custom hook for pagination state management
 * Provides state and handlers for pagination functionality
 */

import { useState, useCallback, useEffect } from 'react';
import { calculatePagination, validatePaginationParams, debounce } from '../utils/pagination';

/**
 * Custom hook for managing pagination state
 * @param {Object} options - Configuration options
 * @returns {Object} Pagination state and handlers
 */
export const usePagination = (options = {}) => {
  const {
    initialPage = 1,
    initialLimit = 12,
    initialSearch = '',
    initialSortBy = 'createdAt',
    initialSortOrder = 'desc',
    searchDebounceMs = 300,
    onStateChange = null
  } = options;

  // Core pagination state
  const [state, setState] = useState({
    currentPage: initialPage,
    itemsPerPage: initialLimit,
    totalItems: 0,
    totalPages: 0,
    search: initialSearch,
    sortBy: initialSortBy,
    sortOrder: initialSortOrder,
    loading: false,
    error: null
  });

  // Derived pagination metadata
  const pagination = calculatePagination(
    state.currentPage,
    state.totalItems,
    state.itemsPerPage
  );

  // Update total items and recalculate pagination
  const setTotalItems = useCallback((total) => {
    setState(prevState => {
      const newState = { ...prevState, totalItems: total };
      const newPagination = calculatePagination(
        newState.currentPage,
        total,
        newState.itemsPerPage
      );
      
      // Adjust current page if it's beyond the new total pages
      if (newState.currentPage > newPagination.totalPages && newPagination.totalPages > 0) {
        newState.currentPage = newPagination.totalPages;
      }
      
      return newState;
    });
  }, []);

  // Navigate to specific page
  const goToPage = useCallback((page) => {
    setState(prevState => {
      const validatedParams = validatePaginationParams({ page });
      const newPagination = calculatePagination(
        validatedParams.page,
        prevState.totalItems,
        prevState.itemsPerPage
      );
      
      return {
        ...prevState,
        currentPage: newPagination.currentPage
      };
    });
  }, []);

  // Navigate to next page
  const goToNextPage = useCallback(() => {
    setState(prevState => {
      if (prevState.currentPage < pagination.totalPages) {
        return {
          ...prevState,
          currentPage: prevState.currentPage + 1
        };
      }
      return prevState;
    });
  }, [pagination.totalPages]);

  // Navigate to previous page
  const goToPrevPage = useCallback(() => {
    setState(prevState => {
      if (prevState.currentPage > 1) {
        return {
          ...prevState,
          currentPage: prevState.currentPage - 1
        };
      }
      return prevState;
    });
  }, []);

  // Change items per page
  const setItemsPerPage = useCallback((limit) => {
    setState(prevState => {
      const validatedParams = validatePaginationParams({ limit });
      const newPagination = calculatePagination(
        1, // Reset to first page when changing items per page
        prevState.totalItems,
        validatedParams.limit
      );
      
      return {
        ...prevState,
        currentPage: 1,
        itemsPerPage: validatedParams.limit
      };
    });
  }, []);

  // Set search query (with debouncing)
  const setSearchQuery = useCallback(
    debounce((query) => {
      setState(prevState => {
        const validatedParams = validatePaginationParams({ search: query });
        return {
          ...prevState,
          search: validatedParams.search,
          currentPage: 1 // Reset to first page when searching
        };
      });
    }, searchDebounceMs),
    [searchDebounceMs]
  );

  // Set search query immediately (for controlled inputs)
  const setSearchQueryImmediate = useCallback((query) => {
    setState(prevState => {
      const validatedParams = validatePaginationParams({ search: query });
      return {
        ...prevState,
        search: validatedParams.search,
        currentPage: 1
      };
    });
  }, []);

  // Set sort parameters
  const setSorting = useCallback((sortBy, sortOrder = 'desc') => {
    setState(prevState => {
      const validatedParams = validatePaginationParams({ sortBy, sortOrder });
      return {
        ...prevState,
        sortBy: validatedParams.sortBy,
        sortOrder: validatedParams.sortOrder,
        currentPage: 1 // Reset to first page when changing sort
      };
    });
  }, []);

  // Set loading state
  const setLoading = useCallback((loading) => {
    setState(prevState => ({
      ...prevState,
      loading: Boolean(loading)
    }));
  }, []);

  // Set error state
  const setError = useCallback((error) => {
    setState(prevState => ({
      ...prevState,
      error: error || null
    }));
  }, []);

  // Reset pagination to initial state
  const reset = useCallback(() => {
    setState({
      currentPage: initialPage,
      itemsPerPage: initialLimit,
      totalItems: 0,
      totalPages: 0,
      search: initialSearch,
      sortBy: initialSortBy,
      sortOrder: initialSortOrder,
      loading: false,
      error: null
    });
  }, [initialPage, initialLimit, initialSearch, initialSortBy, initialSortOrder]);

  // Get current query parameters for API calls
  const getQueryParams = useCallback(() => {
    return validatePaginationParams({
      page: state.currentPage,
      limit: state.itemsPerPage,
      search: state.search,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder
    });
  }, [state]);

  // Update multiple state properties at once
  const updateState = useCallback((updates) => {
    setState(prevState => {
      const validatedUpdates = validatePaginationParams(updates);
      return {
        ...prevState,
        ...validatedUpdates
      };
    });
  }, []);

  // Call onStateChange callback when state changes
  useEffect(() => {
    if (onStateChange && typeof onStateChange === 'function') {
      onStateChange(state, pagination);
    }
  }, [state, pagination, onStateChange]);

  return {
    // State
    ...state,
    pagination,
    
    // Actions
    setTotalItems,
    goToPage,
    goToNextPage,
    goToPrevPage,
    setItemsPerPage,
    setSearchQuery,
    setSearchQueryImmediate,
    setSorting,
    setLoading,
    setError,
    reset,
    updateState,
    
    // Utilities
    getQueryParams,
    
    // Computed properties
    hasData: state.totalItems > 0,
    isEmpty: state.totalItems === 0 && !state.loading,
    isFirstPage: pagination.isFirstPage,
    isLastPage: pagination.isLastPage,
    canGoNext: pagination.hasNextPage,
    canGoPrev: pagination.hasPrevPage
  };
};

/**
 * Hook for managing pagination with URL synchronization
 * @param {Object} options - Configuration options
 * @returns {Object} Pagination state and handlers with URL sync
 */
export const usePaginationWithURL = (options = {}) => {
  const { updateURL = true, ...paginationOptions } = options;
  
  const pagination = usePagination(paginationOptions);
  
  // Sync state with URL parameters
  useEffect(() => {
    if (updateURL && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlState = {
        page: parseInt(params.get('page')) || pagination.currentPage,
        limit: params.get('limit') === 'all' ? 'all' : parseInt(params.get('limit')) || pagination.itemsPerPage,
        search: params.get('search') || pagination.search,
        sortBy: params.get('sortBy') || pagination.sortBy,
        sortOrder: params.get('sortOrder') || pagination.sortOrder
      };
      
      // Update pagination state if URL params are different
      if (
        urlState.page !== pagination.currentPage ||
        urlState.limit !== pagination.itemsPerPage ||
        urlState.search !== pagination.search ||
        urlState.sortBy !== pagination.sortBy ||
        urlState.sortOrder !== pagination.sortOrder
      ) {
        pagination.updateState(urlState);
      }
    }
  }, []); // Only run on mount

  // Update URL when pagination state changes
  useEffect(() => {
    if (updateURL && typeof window !== 'undefined') {
      const params = new URLSearchParams();
      
      if (pagination.currentPage > 1) {
        params.set('page', pagination.currentPage.toString());
      }
      if (pagination.itemsPerPage !== 12) {
        params.set('limit', pagination.itemsPerPage.toString());
      }
      if (pagination.search) {
        params.set('search', pagination.search);
      }
      if (pagination.sortBy !== 'createdAt') {
        params.set('sortBy', pagination.sortBy);
      }
      if (pagination.sortOrder !== 'desc') {
        params.set('sortOrder', pagination.sortOrder);
      }
      
      const newURL = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
      window.history.replaceState({}, '', newURL);
    }
  }, [
    pagination.currentPage,
    pagination.itemsPerPage,
    pagination.search,
    pagination.sortBy,
    pagination.sortOrder,
    updateURL
  ]);
  
  return pagination;
};

export default usePagination;