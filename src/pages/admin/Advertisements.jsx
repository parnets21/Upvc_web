import { useState, useEffect } from 'react';
import { advertisementService } from '../../services/admin/advertisementService';
import { API_CONFIG } from '../../services/admin/config';

const Advertisements = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'image', // 'image' or 'video' - media type
    isFeatured: false,
    category: 'latest',
    media: null,
    thumbnail: null,
  });

  // Helper function to get proper media URL
  const getMediaUrl = (mediaPath) => {
    if (!mediaPath) return null;
    
    // If it's already an absolute URL, return as is
    if (mediaPath.startsWith('http://') || mediaPath.startsWith('https://')) {
      return mediaPath;
    }
    
    // If it's a relative path, construct the full URL
    const cleanPath = mediaPath.startsWith('/') ? mediaPath.substring(1) : mediaPath;
    
    // If path already includes 'uploads/', don't add it again
    if (cleanPath.startsWith('uploads/')) {
      return `${API_CONFIG.UPLOAD_BASE_URL}/${cleanPath}`;
    }
    
    return `${API_CONFIG.UPLOAD_BASE_URL}/uploads/${cleanPath}`;
  };

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const fetchAdvertisements = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await advertisementService.getAll();
      
      // Log full response for debugging
      console.log('Full API Response:', response);
      console.log('Response.data:', response?.data);
      
      // Backend returns { success: true, ads: [...] }
      // So response.data should be { success: true, ads: [...] }
      let ads = [];
      
      if (response?.data) {
        // Check if response.data is directly an array
        if (Array.isArray(response.data)) {
          ads = response.data;
          console.log('Found ads: Direct array in response.data');
        }
        // Check if response.data has ads property
        else if (response.data.ads && Array.isArray(response.data.ads)) {
          ads = response.data.ads;
          console.log('Found ads: response.data.ads');
        }
        // Fallback: check for nested data
        else if (response.data.data && Array.isArray(response.data.data)) {
          ads = response.data.data;
          console.log('Found ads: response.data.data');
        }
      }
      
      console.log('Final extracted ads:', ads);
      console.log('Number of ads:', ads.length);
      
      if (ads.length === 0 && response?.data) {
        console.warn('⚠️ No ads found! Response structure:', JSON.stringify(response.data, null, 2));
        console.warn('Response keys:', Object.keys(response.data || {}));
      }
      
      setAdvertisements(ads);
    } catch (error) {
      console.error('❌ Error fetching advertisements:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      setError(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch advertisements. Please check your connection and try again.'
      );
      setAdvertisements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Require media on create
    if (!editingAd && !formData.media) {
      alert('Please select a media file (image or video).');
      return;
    }
    
    setSubmitting(true);
    setIsUploading(true);
    setUploadProgress(0);
    
    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('type', formData.type); // 'image' or 'video'
    formDataToSend.append('isFeatured', formData.isFeatured.toString());
    formDataToSend.append('category', formData.category);
    if (formData.category === 'trending') {
      formDataToSend.append('likes', '100');
    }
    if (formData.media) formDataToSend.append('media', formData.media);
    if (formData.thumbnail) formDataToSend.append('thumbnail', formData.thumbnail);

    try {
      if (editingAd) {
        await advertisementService.updateWithProgress(editingAd._id, formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
      } else {
        await advertisementService.createWithProgress(formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
      }
      
      setShowModal(false);
      setEditingAd(null);
      setFormData({
        title: '',
        description: '',
        type: 'image',
        isFeatured: false,
        category: 'latest',
        media: null,
        thumbnail: null,
      });
      setUploadProgress(0);
      setIsUploading(false);
      fetchAdvertisements();
    } catch (error) {
      console.error('Error saving advertisement:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error saving advertisement';
      alert(errorMessage);
      setUploadProgress(0);
      setIsUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this advertisement?')) {
      try {
        await advertisementService.delete(id);
        fetchAdvertisements();
    } catch (error) {
      console.error('Error deleting advertisement:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error deleting advertisement';
      alert(errorMessage);
    }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Seller Advertisements</h1>
        <div className="flex gap-2">
          <a href="/admin/advertisements/seller" className="px-3 py-2 border rounded bg-blue-100 border-blue-500">Seller</a>
          <a href="/admin/advertisements/buyer" className="px-3 py-2 border rounded hover:bg-gray-100">Buyer</a>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Advertisement
          </button>
        </div>
      </div>

      

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
          <button
            onClick={fetchAdvertisements}
            className="mt-2 text-red-700 underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && advertisements.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600 text-lg">No advertisements found.</p>
          <p className="text-gray-500 text-sm mt-2">Click "Add Advertisement" to create your first one.</p>
        </div>
      )}

      {advertisements.length > 0 ? (
        <>
          {/* <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            <strong>✓ Found {advertisements.length} advertisement(s)</strong>
          </div> */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {advertisements.map((ad) => {
              console.log('Rendering ad:', ad);
              return (
                <div key={ad._id} className="bg-white rounded-lg shadow-md p-4 border-2 border-blue-300">
                  {ad.type === 'video' ? (
                    <div className="w-full h-48 rounded mb-4 overflow-hidden bg-black relative">
                      <video
                        src={getMediaUrl(ad.mediaUrl)}
                        className="w-full h-full object-cover"
                        controls
                        poster={ad.thumbnailUrl ? getMediaUrl(ad.thumbnailUrl) : undefined}
                        onError={(e) => {
                          console.error('Video failed to load:', getMediaUrl(ad.mediaUrl));
                          e.target.style.display = 'none';
                        }}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  ) : ad.type === 'image' ? (
                    ad.thumbnailUrl ? (
                      <img
                        src={getMediaUrl(ad.thumbnailUrl)}
                        alt={ad.title}
                        className="w-full h-48 object-cover rounded mb-4"
                        onError={(e) => {
                          console.error('Thumbnail failed to load, trying mediaUrl:', getMediaUrl(ad.thumbnailUrl));
                          if (ad.mediaUrl) {
                            e.target.src = getMediaUrl(ad.mediaUrl);
                          } else {
                            e.target.style.display = 'none';
                          }
                        }}
                      />
                    ) : ad.mediaUrl ? (
                      <img
                        src={getMediaUrl(ad.mediaUrl)}
                        alt={ad.title}
                        className="w-full h-48 object-cover rounded mb-4"
                        onError={(e) => {
                          console.error('Image failed to load:', getMediaUrl(ad.mediaUrl));
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded mb-4 flex items-center justify-center">
                        <span className="text-gray-500">No Media</span>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-48 bg-gray-200 rounded mb-4 flex items-center justify-center">
                      <span className="text-gray-500">No Media Type Specified</span>
                    </div>
                  )}
                  <h3 className="text-xl font-semibold mb-2">{ad.title || 'No Title'}</h3>
                  <p className="text-sm text-gray-600 mb-2">{ad.description || 'No Description'}</p>
                  <div className="flex gap-2 mb-4">
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                      {ad.type || 'image'}
                    </span>
                    {ad.isFeatured && (
                      <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => {
                  setEditingAd(ad);
                  setFormData({
                    title: ad.title,
                    description: ad.description,
                    type: ad.type || 'image',
                    isFeatured: ad.isFeatured || false,
                    category: (ad.isFeatured ? 'featured' : 'latest'),
        media: null,
        thumbnail: null,
                  });
                        setShowModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800 px-3 py-1 border border-blue-600 rounded hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(ad._id)}
                      className="text-red-600 hover:text-red-800 px-3 py-1 border border-red-600 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : null}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingAd ? 'Edit Advertisement' : 'Add Advertisement'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  rows="3"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Media Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full border rounded p-2"
                  required
                  disabled={isUploading}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Ad Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value, isFeatured: e.target.value === 'featured' })}
                  className="w-full border rounded p-2"
                  required
                  disabled={isUploading}
                >
                  <option value="latest">Latest</option>
                  <option value="featured">Featured</option>
                  <option value="trending">Trending</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Featured sets a badge; Trending is shown when likes ≥ 100.</p>
              </div>
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4"
                    disabled={isUploading}
                  />
                  <span className="text-sm font-medium">Featured Advertisement</span>
                </label>
              </div>
              {editingAd && (
                <div className="bg-gray-50 p-3 rounded border">
                  <p className="text-sm font-medium mb-2">Current Media:</p>
                  {editingAd.type === 'video' ? (
                    <div className="w-full h-40 rounded mb-2 overflow-hidden bg-black relative">
                      <video
                        src={getMediaUrl(editingAd.mediaUrl)}
                        className="w-full h-full object-cover"
                        controls
                        poster={editingAd.thumbnailUrl ? getMediaUrl(editingAd.thumbnailUrl) : undefined}
                        onError={(e) => {
                          console.error('Video preview failed to load:', getMediaUrl(editingAd.mediaUrl));
                          e.target.parentElement.innerHTML = '<div class="w-full h-40 flex items-center justify-center text-white">Video preview unavailable</div>';
                        }}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  ) : editingAd.type === 'image' ? (
                    editingAd.thumbnailUrl ? (
                      <img
                        src={getMediaUrl(editingAd.thumbnailUrl)}
                        alt="Current thumbnail"
                        className="w-full h-40 object-cover rounded mb-2"
                        onError={(e) => {
                          console.error('Thumbnail preview failed to load, trying mediaUrl:', getMediaUrl(editingAd.thumbnailUrl));
                          if (editingAd.mediaUrl) {
                            e.target.src = getMediaUrl(editingAd.mediaUrl);
                          } else {
                            e.target.style.display = 'none';
                          }
                        }}
                      />
                    ) : editingAd.mediaUrl ? (
                      <img
                        src={getMediaUrl(editingAd.mediaUrl)}
                        alt="Current media"
                        className="w-full h-40 object-cover rounded mb-2"
                        onError={(e) => {
                          console.error('Image preview failed to load:', getMediaUrl(editingAd.mediaUrl));
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-40 bg-gray-200 rounded mb-2 flex items-center justify-center">
                        <span className="text-gray-500">No media available</span>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-40 bg-gray-200 rounded mb-2 flex items-center justify-center">
                      <span className="text-gray-500">No media type specified</span>
                    </div>
                  )}
                  <p className="text-xs text-gray-600 mt-2">Upload a new file below to replace the current media</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {editingAd ? 'New Media (Video/Image)' : 'Media (Video/Image)'}
                </label>
                <input
                  type="file"
                  accept={formData.type === 'video' ? 'video/*' : 'image/*'}
                  onChange={(e) => setFormData({ ...formData, media: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
                {editingAd && !formData.media && (
                  <p className="text-xs text-gray-500 mt-1">Leave empty to keep current media</p>
                )}
                {formData.media && (
                  <div className="mt-2">
                    {formData.type === 'video' ? (
                      <video
                        src={URL.createObjectURL(formData.media)}
                        className="w-full h-32 object-cover rounded border-2 border-green-200"
                        controls
                      />
                    ) : (
                      <img
                        src={URL.createObjectURL(formData.media)}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded border-2 border-green-200"
                      />
                    )}
                    <div className="bg-green-50 p-2 rounded border border-green-200 mt-1">
                      <p className="text-xs text-green-600 flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        <span className="font-medium">Ready to upload:</span>
                        <span className="ml-1 truncate">{formData.media.name}</span>
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Size: {(formData.media.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {editingAd ? 'New Thumbnail' : 'Thumbnail'}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
                {editingAd && !formData.thumbnail && (
                  <p className="text-xs text-gray-500 mt-1">Leave empty to keep current thumbnail</p>
                )}
                {formData.thumbnail && (
                  <div className="mt-2">
                    <img
                      src={URL.createObjectURL(formData.thumbnail)}
                      alt="Thumbnail Preview"
                      className="w-24 h-24 object-cover rounded border-2 border-green-200"
                    />
                    <div className="bg-green-50 p-2 rounded border border-green-200 mt-1">
                      <p className="text-xs text-green-600 flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        <span className="font-medium">Ready to upload:</span>
                        <span className="ml-1 truncate">{formData.thumbnail.name}</span>
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Size: {(formData.thumbnail.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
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
                    setEditingAd(null);
                    setFormData({
                      title: '',
                      description: '',
                      type: 'image',
                      isFeatured: false,
                      category: 'latest',
                      media: null,
                      thumbnail: null,
                    });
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
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Uploading...
                    </>
                  ) : (
                    editingAd ? 'Update' : 'Create'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Advertisements;

