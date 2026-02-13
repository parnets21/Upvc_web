import React, { useEffect } from 'react';

const PaginationControls = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  totalItems,
  loading = false,
  className = '',
  storageKey = 'admin-items-per-page', // Key for session storage
  showItemCount = true, // Whether to show the item count display
  itemLabel = 'items' // Label for the items (e.g., 'items', 'sub-options', 'users')
}) => {
  // Handle items per page change with session persistence
  const handleItemsPerPageChange = (newValue) => {
    const value = newValue === 'all' ? 'all' : parseInt(newValue);
    
    // Save to session storage for persistence
    try {
      sessionStorage.setItem(storageKey, newValue);
    } catch (error) {
      console.warn('Failed to save items per page preference:', error);
    }
    
    // Call the parent handler
    if (onItemsPerPageChange) {
      onItemsPerPageChange(value);
    }
  };

  // Load saved preference on component mount
  useEffect(() => {
    if (onItemsPerPageChange) {
      try {
        const savedValue = sessionStorage.getItem(storageKey);
        if (savedValue && savedValue !== itemsPerPage.toString()) {
          const value = savedValue === 'all' ? 'all' : parseInt(savedValue);
          // Only apply if it's a valid value
          if (savedValue === 'all' || [12, 24, 48].includes(value)) {
            onItemsPerPageChange(value);
          }
        }
      } catch (error) {
        console.warn('Failed to load items per page preference:', error);
      }
    }
  }, []); // Only run on mount

  // Calculate the range of items being displayed
  const getItemRangeDisplay = () => {
    if (loading) {
      return "Loading...";
    }
    
    if (totalItems === 0) {
      return `No ${itemLabel} found`;
    }
    
    if (itemsPerPage === 'all' || itemsPerPage >= totalItems) {
      return `Showing all ${totalItems} ${itemLabel}`;
    }
    
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    
    return `Showing ${startItem} to ${endItem} of ${totalItems} ${itemLabel}`;
  };

  // Generate page numbers to display (max 5 pages visible)
  const generatePageNumbers = () => {
    const maxVisiblePages = 5;
    const pages = [];
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is less than or equal to max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Smart pagination logic
      if (currentPage <= 3) {
        // Show first 5 pages
        for (let i = 1; i <= maxVisiblePages; i++) {
          pages.push(i);
        }
      } else if (currentPage >= totalPages - 2) {
        // Show last 5 pages
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Show current page in the middle
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    
    return pages;
  };

  const pageNumbers = generatePageNumbers();

  // Handle page navigation
  const handlePreviousPage = () => {
    if (currentPage > 1 && !loading) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages && !loading) {
      onPageChange(currentPage + 1);
    }
  };

  const handlePageClick = (pageNum) => {
    if (pageNum !== currentPage && !loading) {
      onPageChange(pageNum);
    }
  };

  // Don't render if there's only one page or no items
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between mt-4 space-y-2 sm:space-y-0 ${className}`}>
      {/* Item count display */}
      {showItemCount && (
        <div className="text-sm text-gray-700 font-medium">
          {getItemRangeDisplay()}
        </div>
      )}

      {/* Pagination controls */}
      <div className="flex items-center space-x-2">
        {/* Previous button */}
        <button
          disabled={currentPage === 1 || loading}
          onClick={handlePreviousPage}
          className={`px-4 py-2 rounded transition-colors ${
            currentPage === 1 || loading
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-gray-800 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500'
          }`}
          aria-label="Go to previous page"
        >
          Previous
        </button>

        {/* Page numbers */}
        <div className="flex items-center space-x-1">
          {/* Show first page and ellipsis if needed */}
          {pageNumbers[0] > 1 && (
            <>
              <button
                onClick={() => handlePageClick(1)}
                className={`px-3 py-2 rounded transition-colors ${
                  currentPage === 1
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }`}
                disabled={loading}
                aria-label="Go to page 1"
              >
                1
              </button>
              {pageNumbers[0] > 2 && (
                <span className="px-2 py-2 text-gray-500">...</span>
              )}
            </>
          )}

          {/* Main page numbers */}
          {pageNumbers.map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => handlePageClick(pageNum)}
              className={`px-3 py-2 rounded transition-colors ${
                currentPage === pageNum
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }`}
              disabled={loading}
              aria-label={`Go to page ${pageNum}`}
              aria-current={currentPage === pageNum ? 'page' : undefined}
            >
              {pageNum}
            </button>
          ))}

          {/* Show last page and ellipsis if needed */}
          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="px-2 py-2 text-gray-500">...</span>
              )}
              <button
                onClick={() => handlePageClick(totalPages)}
                className={`px-3 py-2 rounded transition-colors ${
                  currentPage === totalPages
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }`}
                disabled={loading}
                aria-label={`Go to page ${totalPages}`}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>

        {/* Next button */}
        <button
          disabled={currentPage >= totalPages || loading}
          onClick={handleNextPage}
          className={`px-4 py-2 rounded transition-colors ${
            currentPage >= totalPages || loading
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-gray-800 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500'
          }`}
          aria-label="Go to next page"
        >
          Next
        </button>
      </div>

      {/* Items per page selector */}
      {onItemsPerPageChange && (
        <div className="flex items-center space-x-2 text-sm">
          <label htmlFor="items-per-page" className="text-gray-700">
            Items per page:
          </label>
          <select
            id="items-per-page"
            value={itemsPerPage}
            onChange={(e) => handleItemsPerPageChange(e.target.value)}
            disabled={loading}
            className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value={12}>12</option>
            <option value={24}>24</option>
            <option value={48}>48</option>
            <option value="all">All</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default PaginationControls;