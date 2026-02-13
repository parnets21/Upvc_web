import { useState, useEffect } from 'react';
import { subOptionService } from '../../services/admin/subOptionService';
import { optionService } from '../../services/admin/optionService';
import { API_CONFIG } from '../../services/admin/config';
import { calculatePagination, validatePaginationParams, debounce } from '../../utils/pagination';
import PaginationControls from '../../components/admin/PaginationControls';

const SubOptions = () => {
  const [subOptions, setSubOptions] = useState([]);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubOption, setEditingSubOption] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    optionId: '',
    description: '',
    videoUrl: '',
  });
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Pagination state management
  const [paginationState, setPaginationState] = useState({
    currentPage: 1,
    itemsPerPage: 12,
    totalItems: 0,
    totalPages: 0,
    loading: false,
    error: null
  });

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Pagination state update handlers
  const updatePaginationState = (updates) => {
    setPaginationState(prev => ({ ...prev, ...updates }));
  };

  const handlePageChange = (newPage) => {
    if (newPage !== paginationState.currentPage && !paginationState.loading) {
      updatePaginationState({ currentPage: newPage });
    }
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    const itemsPerPage = newItemsPerPage === 'all' ? 'all' : parseInt(newItemsPerPage);
    updatePaginationState({ 
      itemsPerPage, 
      currentPage: 1 // Reset to first page when changing items per page
    });
  };

  const handleSearchChange = (newSearchQuery) => {
    setSearchQuery(newSearchQuery);
    updatePaginationState({ 
      currentPage: 1 // Reset to first page when searching
    });
  };

  const handleSortChange = (newSortBy, newSortOrder = 'desc') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    updatePaginationState({ 
      currentPage: 1 // Reset to first page when sorting
    });
  };

  const setLoadingState = (isLoading) => {
    setLoading(isLoading);
    updatePaginationState({ loading: isLoading });
  };

  const setErrorState = (error) => {
    updatePaginationState({ error });
  };

  // Debounced search function
  const debouncedSearch = debounce((query) => {
    handleSearchChange(query);
  }, 300);

  const handleSearchInputChange = (e) => {
    const query = e.target.value;
    debouncedSearch(query);
  };

  useEffect(() => {
    fetchData();
  }, [paginationState.currentPage, paginationState.itemsPerPage, searchQuery, sortBy, sortOrder]);

  // Check if video URL is valid (not a placeholder)
  const isValidVideoUrl = (url) => {
    if (!url) return false;
    const normalized = String(url).trim().toLowerCase();
    
    // List of placeholder/invalid URLs to filter out
    const placeholderPatterns = [
      'yourvideo.com',
      'example.com',
      'demo.mp4',
      'placeholder',
      'test.mp4',
      'sample.mp4',
      'http://example.com',
      'https://example.com',
      'http://yourvideo.com',
      'https://yourvideo.com'
    ];
    
    // Check if URL contains any placeholder pattern
    return !placeholderPatterns.some(pattern => normalized.includes(pattern));
  };

  // Normalize video URL: if absolute, use as-is; if relative, prepend base URL
  const normalizeVideoUrl = (url) => {
    if (!url) return null;
    // Normalize backslashes to forward slashes
    const normalized = String(url).trim().replace(/\\/g, '/');
    // If it's already an absolute URL, return as-is
    if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
      return normalized;
    }
    // Otherwise, construct the full URL
    const path = normalized.startsWith('/') ? normalized : `/${normalized}`;
    return `${API_CONFIG.UPLOAD_BASE_URL}${path}`;
  };

  // Debug: Log video URLs
  useEffect(() => {
    if (subOptions.length > 0) {
      subOptions.forEach(sub => {
        if (sub.videoUrl) {
          console.log('Sub-option video:', {
            name: sub.name,
            originalUrl: sub.videoUrl,
            normalizedUrl: normalizeVideoUrl(sub.videoUrl)
          });
        }
      });
    }
  }, [subOptions]);

  // Handle successful edit with pagination context
  const handleEditSuccess = async () => {
    try {
      // For edits, we need to check if the item might have moved due to sort order changes
      // For example, if sorting by name and the name was changed, or by updated date
      
      if (sortBy === 'updatedAt') {
        // If sorting by updated date, the edited item will move based on sort order
        if (sortOrder === 'desc') {
          // Newest first - edited item moves to page 1
          if (paginationState.currentPage !== 1) {
            updatePaginationState({ currentPage: 1 });
            return; // useEffect will trigger fetchData
          }
        }
        // For oldest first (asc), item stays in place since updatedAt doesn't affect old position significantly
      }
      
      // For name sorting or other cases, refresh current page to show updated item
      // The item might move within the page or to another page, but we'll show current page
      await fetchData();
      
    } catch (error) {
      console.error('Error handling edit success:', error);
      // Fallback: just refresh current page
      await fetchData();
    }
  };

  // Handle successful creation with pagination context
  const handleCreateSuccess = async () => {
    try {
      // First, get the total count to determine if we need to navigate to a different page
      const countResponse = await subOptionService.getAll({
        search: searchQuery,
        sortBy: sortBy,
        sortOrder: sortOrder,
        limit: 1, // Just get count, not actual data
        page: 1
      });

      let newTotalItems;
      if (countResponse.data && typeof countResponse.data === 'object' && countResponse.data.pagination) {
        newTotalItems = countResponse.data.pagination.totalItems;
      } else {
        // Fallback: increment current total by 1
        newTotalItems = paginationState.totalItems + 1;
      }

      // Calculate where the new item might appear based on current sort order
      let targetPage = paginationState.currentPage;
      
      // If sorting by creation date (newest first), new item will be on page 1
      if (sortBy === 'createdAt' && sortOrder === 'desc') {
        targetPage = 1;
      }
      // If sorting by creation date (oldest first), new item will be on last page
      else if (sortBy === 'createdAt' && sortOrder === 'asc') {
        const newTotalPages = paginationState.itemsPerPage === 'all' 
          ? 1 
          : Math.ceil(newTotalItems / paginationState.itemsPerPage);
        targetPage = newTotalPages;
      }
      // For other sorting (name, updated date), stay on current page and refresh
      // The new item might not be visible, but that's expected behavior

      // Navigate to target page if different from current
      if (targetPage !== paginationState.currentPage) {
        updatePaginationState({ currentPage: targetPage });
        // fetchData will be called automatically via useEffect
      } else {
        // Refresh current page
        await fetchData();
      }
    } catch (error) {
      console.error('Error handling create success:', error);
      // Fallback: just refresh current page
      await fetchData();
    }
  };

  const fetchData = async () => {
    try {
      setLoadingState(true);
      setErrorState(null);

      // Validate and prepare pagination parameters
      const paginationParams = validatePaginationParams({
        page: paginationState.currentPage,
        limit: paginationState.itemsPerPage,
        search: searchQuery,
        sortBy: sortBy,
        sortOrder: sortOrder
      });

      // Fetch sub-options with pagination parameters
      const [subOptionsRes, optionsRes] = await Promise.all([
        subOptionService.getAll(paginationParams),
        optionService.getAll(),
      ]);

      // Handle paginated response
      let subOptionsData, paginationMetadata;
      
      if (subOptionsRes.data && typeof subOptionsRes.data === 'object' && subOptionsRes.data.pagination) {
        // New paginated response format
        subOptionsData = subOptionsRes.data.data || [];
        paginationMetadata = subOptionsRes.data.pagination;
      } else {
        // Fallback for old response format (backward compatibility)
        subOptionsData = Array.isArray(subOptionsRes.data) 
          ? subOptionsRes.data 
          : Array.isArray(subOptionsRes.data?.options) 
          ? subOptionsRes.data.options 
          : [];
        
        // Calculate pagination metadata for non-paginated responses
        const totalItems = subOptionsData.length;
        paginationMetadata = calculatePagination(
          paginationState.currentPage, 
          totalItems, 
          paginationState.itemsPerPage
        );
        
        // Apply client-side pagination for backward compatibility
        if (paginationState.itemsPerPage !== 'all') {
          const startIndex = (paginationState.currentPage - 1) * paginationState.itemsPerPage;
          const endIndex = startIndex + paginationState.itemsPerPage;
          subOptionsData = subOptionsData.slice(startIndex, endIndex);
        }
      }

      // Normalize sub-options data
      const normalizedSubs = subOptionsData.map((s) => ({
        ...s,
        name: s.name || s.title || '',
        optionId: s.option?._id || s.option || '',
        description: s.description || (Array.isArray(s.features) ? s.features.join(', ') : s.features || ''),
        videoUrl: s.videoUrl || '',
      }));

      setSubOptions(normalizedSubs);

      // Update pagination state with metadata
      updatePaginationState({
        totalItems: paginationMetadata.totalItems || paginationMetadata.totalPages * paginationState.itemsPerPage || normalizedSubs.length,
        totalPages: paginationMetadata.totalPages || Math.ceil((paginationMetadata.totalItems || normalizedSubs.length) / paginationState.itemsPerPage),
        currentPage: paginationMetadata.currentPage || paginationState.currentPage
      });

      // Handle options data (unchanged)
      const rawOptions = Array.isArray(optionsRes.data) ? optionsRes.data : [];
      const normalizedOptions = rawOptions.map((o) => ({ ...o, name: o.name || o.title || '' }));
      setOptions(normalizedOptions);

    } catch (error) {
      console.error('Error fetching data:', error);
      setErrorState(error.message || 'Failed to fetch data');
      
      // Reset data on error
      setSubOptions([]);
      updatePaginationState({
        totalItems: 0,
        totalPages: 0,
        currentPage: 1
      });
    } finally {
      setLoadingState(false);
    }
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        alert('Please select a valid video file');
        e.target.value = '';
        return;
      }
      // Validate file size (max 200MB)
      if (file.size > 200 * 1024 * 1024) {
        alert('Video file size must be less than 200MB');
        e.target.value = '';
        return;
      }
      setVideoFile(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setVideoPreview(previewUrl);
      // Clear videoUrl when file is selected
      setFormData({ ...formData, videoUrl: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.name.trim()) {
      alert('Name is required');
      return;
    }
    if (!formData.optionId) {
      alert('Option is required');
      return;
    }
    
    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Use FormData if video file is selected, otherwise use JSON
      if (videoFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('option', formData.optionId);
        formDataToSend.append('title', formData.name.trim());
        formDataToSend.append('features', formData.description || '');
        formDataToSend.append('video', videoFile);
        
        console.log('Sending FormData:', {
          option: formData.optionId,
          title: formData.name.trim(),
          features: formData.description || '',
          videoFile: videoFile.name,
          videoSize: videoFile.size
        });
        
        if (editingSubOption) {
          await subOptionService.updateWithFileProgress(editingSubOption._id, formDataToSend, (progress) => {
            setUploadProgress(progress);
          });
        } else {
          await subOptionService.createWithFileProgress(formDataToSend, (progress) => {
            setUploadProgress(progress);
          });
        }
      } else {
        const payload = {
          option: formData.optionId,
          title: formData.name.trim(),
          features: formData.description || '',
          videoUrl: formData.videoUrl || '',
        };
        console.log('Sending JSON payload:', payload);
        
        if (editingSubOption) {
          await subOptionService.updateWithProgress(editingSubOption._id, payload, (progress) => {
            setUploadProgress(progress);
          });
        } else {
          await subOptionService.createWithProgress(payload, (progress) => {
            setUploadProgress(progress);
          });
        }
      }
      
      setShowModal(false);
      setEditingSubOption(null);
      setFormData({ name: '', optionId: '', description: '', videoUrl: '' });
      setVideoFile(null);
      setVideoPreview(null);
      setUploadProgress(0);
      setIsUploading(false);
      
      // Handle pagination context after successful creation
      if (!editingSubOption) {
        // For new items, handle pagination context appropriately
        await handleCreateSuccess();
      } else {
        // For edits, handle pagination context for updated item
        await handleEditSuccess();
      }
    } catch (error) {
      console.error('Error saving sub-option:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Unknown error';
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: errorMessage
      });
      alert(`Error saving sub-option: ${errorMessage}`);
      setUploadProgress(0);
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sub-option?')) {
      try {
        await subOptionService.delete(id);
        
        // Handle pagination context after deletion
        await handleDeleteSuccess();
      } catch (error) {
        console.error('Error deleting sub-option:', error);
        setErrorState('Error deleting sub-option');
        alert('Error deleting sub-option');
      }
    }
  };

  // Handle successful deletion with pagination context
  const handleDeleteSuccess = async () => {
    try {
      const itemsOnCurrentPage = subOptions.length;
      const newTotalItems = paginationState.totalItems - 1;
      
      // If this is the last item on the current page and we're not on page 1
      if (itemsOnCurrentPage === 1 && paginationState.currentPage > 1) {
        // Calculate if the previous page exists
        const newTotalPages = paginationState.itemsPerPage === 'all' 
          ? 1 
          : Math.ceil(newTotalItems / paginationState.itemsPerPage);
        
        // Navigate to previous page if current page will be empty
        const targetPage = Math.min(paginationState.currentPage - 1, newTotalPages);
        updatePaginationState({ currentPage: targetPage });
        // fetchData will be called automatically via useEffect
      } else {
        // Refresh current page - there are still items on this page
        await fetchData();
      }
    } catch (error) {
      console.error('Error handling delete success:', error);
      // Fallback: just refresh current page
      await fetchData();
    }
  };

  if (loading && paginationState.currentPage === 1) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Sub Options</h1>
        <button
          onClick={() => {
            setEditingSubOption(null);
            setFormData({ name: '', optionId: '', description: '', videoUrl: '' });
            setVideoFile(null);
            if (videoPreview && videoPreview.startsWith('blob:')) {
              URL.revokeObjectURL(videoPreview);
            }
            setVideoPreview(null);
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Add Sub Option
        </button>
      </div>

      {/* Search and Filter Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 max-w-md">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Sub Options
          </label>
          <input
            id="search"
            type="text"
            placeholder="Search by name or description..."
            onChange={handleSearchInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div className="flex gap-2">
          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value, sortOrder)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="createdAt">Created Date</option>
              <option value="title">Name</option>
              <option value="updatedAt">Updated Date</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700 mb-2">
              Order
            </label>
            <select
              id="sortOrder"
              value={sortOrder}
              onChange={(e) => handleSortChange(sortBy, e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {paginationState.error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <p>Error: {paginationState.error}</p>
          <button 
            onClick={() => {
              setErrorState(null);
              fetchData();
            }}
            className="mt-2 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading indicator for page transitions */}
      {paginationState.loading && paginationState.currentPage > 1 && (
        <div className="mb-4 text-center text-gray-600">
          Loading page {paginationState.currentPage}...
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subOptions.map((subOption) => (
          <div key={subOption._id} className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-xl font-semibold mb-2">{subOption.name}</h3>
            {subOption.videoUrl && isValidVideoUrl(subOption.videoUrl) && (
              <div className="mb-3 w-full h-40 rounded-lg overflow-hidden bg-black">
                <video
                  src={normalizeVideoUrl(subOption.videoUrl)}
                  controls
                  controlsList="nodownload"
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    console.error('Video failed to load:', {
                      originalUrl: subOption.videoUrl,
                      normalizedUrl: normalizeVideoUrl(subOption.videoUrl),
                      error: e
                    });
                    // Show error message instead of hiding
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'text-white text-center p-2 text-xs';
                    errorDiv.textContent = 'Video unavailable';
                    e.target.parentElement.appendChild(errorDiv);
                    e.target.style.display = 'none';
                  }}
                  onLoadStart={() => {
                    console.log('Video loading:', normalizeVideoUrl(subOption.videoUrl));
                  }}
                  onCanPlay={() => {
                    console.log('Video can play:', normalizeVideoUrl(subOption.videoUrl));
                  }}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}
            <p className="text-sm text-gray-600 mb-2">{subOption.description}</p>
            <p className="text-xs text-gray-500 mb-4">
              Option: {options.find(o => o._id === (subOption.option?._id || subOption.optionId))?.name || 'N/A'}
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setEditingSubOption(subOption);
                  setFormData({
                    name: subOption.name || subOption.title || '',
                    optionId: subOption.option?._id || subOption.optionId || '',
                    description: subOption.description || (Array.isArray(subOption.features) ? subOption.features.join(', ') : subOption.features || ''),
                    videoUrl: subOption.videoUrl || '',
                  });
                  setVideoFile(null);
                  setVideoPreview(subOption.videoUrl ? normalizeVideoUrl(subOption.videoUrl) : null);
                  setShowModal(true);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(subOption._id)}
                className="text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* No results message */}
      {!paginationState.loading && subOptions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500 text-lg">
            {searchQuery ? `No sub-options found matching "${searchQuery}"` : 'No sub-options found'}
          </p>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                handleSearchChange('');
              }}
              className="mt-2 text-blue-600 hover:text-blue-800"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      <PaginationControls
        currentPage={paginationState.currentPage}
        totalPages={paginationState.totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={paginationState.itemsPerPage}
        onItemsPerPageChange={handleItemsPerPageChange}
        totalItems={paginationState.totalItems}
        loading={paginationState.loading}
        className="mt-6"
        storageKey="sub-options-items-per-page"
        itemLabel="sub-options"
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md my-auto max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingSubOption ? 'Edit Sub Option' : 'Add Sub Option'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Option</label>
                <select
                  value={formData.optionId}
                  onChange={(e) => setFormData({ ...formData, optionId: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                >
                  <option value="">Select Option</option>
                  {options.map((option) => (
                    <option key={option._id} value={option._id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border rounded p-2"
                  rows="3"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Video</label>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Upload Video File</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoFileChange}
                      className="w-full border rounded p-2 text-sm"
                      disabled={isUploading}
                    />
                    <p className="text-xs text-gray-500 mt-1">Max size: 200MB</p>
                  </div>
                  <div className="text-center text-gray-500 text-sm">OR</div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Video URL</label>
                    <input
                      type="url"
                      value={formData.videoUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, videoUrl: e.target.value });
                        // Clear video file when URL is entered
                        if (e.target.value) {
                          setVideoFile(null);
                          if (videoPreview && videoPreview.startsWith('blob:')) {
                            URL.revokeObjectURL(videoPreview);
                          }
                          setVideoPreview(null);
                        }
                      }}
                      placeholder="https://example.com/video.mp4"
                      className="w-full border rounded p-2"
                      disabled={!!videoFile || isUploading}
                    />
                  </div>
                </div>
                {/* Video Preview */}
                {(videoPreview || (formData.videoUrl && isValidVideoUrl(formData.videoUrl))) && (
                  <div className="mt-3 w-full h-40 rounded-lg overflow-hidden bg-black">
                    <video
                      src={videoPreview || normalizeVideoUrl(formData.videoUrl)}
                      controls
                      controlsList="nodownload"
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        console.error('Video preview failed to load:', videoPreview || normalizeVideoUrl(formData.videoUrl));
                        e.target.style.display = 'none';
                      }}
                    >
                      Your browser does not support the video tag.
                    </video>
                    {editingSubOption && formData.videoUrl && !videoFile && (
                      <p className="text-xs text-gray-600 mt-1 text-center">Current video</p>
                    )}
                  </div>
                )}
                {videoFile && (
                  <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                    <p className="text-xs text-green-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                      <span className="font-medium">Ready to upload:</span>
                      <span className="ml-1 truncate">{videoFile.name}</span>
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Size: {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
              </div>
              {/* Upload Progress Bar */}
              {isUploading && (
                <div className="border-t pt-4 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-4 rounded-lg border border-blue-200">
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-blue-800 flex items-center">
                        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                        Uploading files...
                      </span>
                      <span className="text-sm font-bold text-white bg-blue-600 px-3 py-1 rounded-full shadow-sm">
                        {Math.round(uploadProgress)}%
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-3 shadow-inner">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300 ease-out shadow-sm relative overflow-hidden"
                        style={{ width: uploadProgress + '%' }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-blue-700 flex items-center">
                    <span className="mr-1">⚠️</span>
                    Please wait while your files are being uploaded. Do not close this window.
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingSubOption(null);
                    setFormData({ name: '', optionId: '', description: '', videoUrl: '' });
                    setVideoFile(null);
                    if (videoPreview && videoPreview.startsWith('blob:')) {
                      URL.revokeObjectURL(videoPreview);
                    }
                    setVideoPreview(null);
                    setUploadProgress(0);
                    setIsUploading(false);
                  }}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                  disabled={isUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading...' : (editingSubOption ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SubOptions;

