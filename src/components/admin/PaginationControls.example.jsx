import React, { useState } from 'react';
import PaginationControls from './PaginationControls';

/**
 * Example usage of PaginationControls component
 * This demonstrates how to integrate the pagination controls with your data
 */
const PaginationExample = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [loading, setLoading] = useState(false);
  
  // Mock data - replace with your actual data
  const totalItems = 150;
  const totalPages = itemsPerPage === 'all' ? 1 : Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (newPage) => {
    setLoading(true);
    setCurrentPage(newPage);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      // Here you would typically fetch new data for the page
      console.log(`Fetching page ${newPage} with ${itemsPerPage} items per page`);
    }, 500);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setLoading(true);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      // Here you would typically fetch new data with the new page size
      console.log(`Changed to ${newItemsPerPage} items per page`);
    }, 500);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Pagination Controls Example</h2>
      
      {/* Your content grid/list would go here */}
      <div className="bg-gray-100 p-4 rounded mb-4">
        <p>Your paginated content would be displayed here...</p>
        <p>Current page: {currentPage}</p>
        <p>Items per page: {itemsPerPage}</p>
        <p>Loading: {loading ? 'Yes' : 'No'}</p>
      </div>

      {/* Pagination Controls */}
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={handleItemsPerPageChange}
        totalItems={totalItems}
        loading={loading}
        itemLabel="sub-options" // Customize the label
        storageKey="suboptions-items-per-page" // Unique storage key
      />
    </div>
  );
};

export default PaginationExample;

/**
 * Integration Guide:
 * 
 * 1. Import the PaginationControls component
 * 2. Set up state for currentPage, itemsPerPage, totalItems, totalPages, and loading
 * 3. Implement handlePageChange and handleItemsPerPageChange functions
 * 4. In these handlers, make API calls to fetch paginated data
 * 5. Update your data state with the new results
 * 6. Pass the appropriate props to PaginationControls
 * 
 * Required Props:
 * - currentPage: Current page number (1-based)
 * - totalPages: Total number of pages
 * - onPageChange: Function called when page changes
 * - itemsPerPage: Current items per page setting
 * - totalItems: Total number of items
 * 
 * Optional Props:
 * - onItemsPerPageChange: Function called when items per page changes
 * - loading: Boolean indicating if data is loading
 * - className: Additional CSS classes
 * - storageKey: Key for session storage (default: 'admin-items-per-page')
 * - showItemCount: Whether to show item count (default: true)
 * - itemLabel: Label for items (default: 'items')
 */