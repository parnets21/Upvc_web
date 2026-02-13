import { useState, useEffect } from 'react';
import { buyerAdvertisementService } from '../../services/admin/buyerAdvertisementService';
import { API_CONFIG } from '../../services/admin/config';

const BuyerAdvertisements = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'image',
    isFeatured: false,
    category: 'latest',
    sponsorText: '',
    defaultMuted: true,
    media: null,
    thumbnail: null,
    sponsorLogo: null,
  });

  // Helper function to construct media URL
  const getMediaUrl = (mediaPath) => {
    if (!mediaPath) return null;
    
    // If it's already an absolute URL, return as is
    if (mediaPath.startsWith('http://') || mediaPath.startsWith('https://')) {
      return mediaPath;
    }
    
    // Remove leading slash if present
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
      const response = await buyerAdvertisementService.getAll();
      
      console.log('=== Buyer Advertisements API Response ===');
      console.log('Full response:', response);
      console.log('Response.data:', response?.data);
      
      let ads = [];
      if (response?.data) {
        if (Array.isArray(response.data)) {
          ads = response.data;
          console.log('Found ads: Direct array');
        }
        else if (response.data.ads && Array.isArray(response.data.ads)) {
          ads = response.data.ads;
          console.log('Found ads: response.data.ads');
        }
        else if (response.data.data && Array.isArray(response.data.data)) {
          ads = response.data.data;
          console.log('Found ads: response.data.data');
        }
      }
      
      console.log('Total ads found:', ads.length);
      console.log('Ads data:', ads);
      ads.forEach((ad, index) => {
        console.log(`Ad ${index + 1}:`, {
          id: ad._id,
          title: ad.title,
          type: ad.type,
          mediaUrl: ad.mediaUrl,
          thumbnailUrl: ad.thumbnailUrl
        });
      });
      
      setAdvertisements(ads);
    } catch (error) {
      console.error('Error fetching buyer advertisements:', error);
      setError(
        error.response?.data?.message || error.message || 'Failed to fetch advertisements.'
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
    
    // Check file size and warn if large
    if (formData.media && formData.media.size > 50 * 1024 * 1024) { // 50MB
      const sizeMB = (formData.media.size / (1024 * 1024)).toFixed(2);
      if (!window.confirm(`File size is ${sizeMB}MB. Large files may take several minutes to upload. Continue?`)) {
        return;
      }
    }
    
    console.log('Starting upload...', {
      mediaSize: formData.media ? `${(formData.media.size / (1024 * 1024)).toFixed(2)}MB` : 'N/A',
      thumbnailSize: formData.thumbnail ? `${(formData.thumbnail.size / (1024 * 1024)).toFixed(2)}MB` : 'N/A',
      type: formData.type
    });
    
    setSubmitting(true);
    const startTime = Date.now();
    
    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('type', formData.type);
    formDataToSend.append('isFeatured', formData.isFeatured.toString());
    formDataToSend.append('category', formData.category);
    formDataToSend.append('sponsorText', formData.sponsorText);
    formDataToSend.append('defaultMuted', formData.defaultMuted.toString());
    if (formData.category === 'trending') {
      formDataToSend.append('likes', '100');
    }
    if (formData.media) formDataToSend.append('media', formData.media);
    if (formData.thumbnail) formDataToSend.append('thumbnail', formData.thumbnail);
    if (formData.sponsorLogo) formDataToSend.append('sponsorLogo', formData.sponsorLogo);

    try {
      if (editingAd) {
        await buyerAdvertisementService.update(editingAd._id, formDataToSend);
      } else {
        await buyerAdvertisementService.create(formDataToSend);
      }
      
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`Upload completed in ${duration} seconds`);
      
      setShowModal(false);
      setEditingAd(null);
      setFormData({
        title: '',
        description: '',
        type: 'image',
        isFeatured: false,
        category: 'latest',
        sponsorText: '',
        defaultMuted: true,
        media: null,
        thumbnail: null,
        sponsorLogo: null,
      });
      fetchAdvertisements();
    } catch (error) {
      console.error('=== Upload Failed ===');
      console.error('Error:', error);
      console.error('Response:', error.response);
      console.error('Response Data:', error.response?.data);
      console.error('====================');
      
      const errorMessage = error.response?.data?.message || error.message || 'Error saving advertisement';
      const errorCode = error.response?.data?.code;
      
      let displayMessage = errorMessage;
      if (errorCode === 'INVALID_FILE_TYPE') {
        displayMessage = `Invalid file type: ${errorMessage}`;
      } else if (errorCode === 'FILE_UPLOAD_FAILED') {
        displayMessage = 'File upload failed. Please try again.';
      } else if (errorCode === 'DATABASE_ERROR') {
        displayMessage = 'Failed to save advertisement. Please try again.';
      }
      
      alert(displayMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this advertisement?')) {
      try {
        await buyerAdvertisementService.delete(id);
        fetchAdvertisements();
      } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Error deleting advertisement';
        alert(errorMessage);
      }
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Buyer Advertisements ({advertisements.length})</h1>
        <div className="flex gap-2">
          <a href="/admin/advertisements/seller" className="px-3 py-2 border rounded hover:bg-gray-100">Seller</a>
          <a href="/admin/advertisements/buyer" className="px-3 py-2 border rounded bg-blue-100 border-blue-500">Buyer</a>
          <button 
            onClick={() => {
              console.log('Refreshing advertisements...');
              fetchAdvertisements();
            }} 
            className="px-3 py-2 border rounded hover:bg-gray-100"
            title="Refresh list"
          >
            🔄 Refresh
          </button>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Add Advertisement
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
          <button onClick={fetchAdvertisements} className="mt-2 text-red-700 underline hover:text-red-900">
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

      {advertisements.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {advertisements.map((ad) => (
            <div key={ad._id} className="bg-white rounded-lg shadow-md p-4 border-2 border-blue-300">
              {ad.type === 'video' ? (
                <div className="w-full h-48 rounded mb-4 overflow-hidden bg-black relative">
                  <video
                    src={getMediaUrl(ad.mediaUrl)}
                    className="w-full h-full object-cover"
                    controls
                    poster={ad.thumbnailUrl ? getMediaUrl(ad.thumbnailUrl) : undefined}
                    preload="metadata"
                    onError={(e) => {
                      console.error('=== Video Load Error ===');
                      console.error('Advertisement ID:', ad._id);
                      console.error('Title:', ad.title);
                      console.error('Original Path:', ad.mediaUrl);
                      console.error('Constructed URL:', getMediaUrl(ad.mediaUrl));
                      console.error('Error Type:', e.type);
                      console.error('Error Target:', e.target);
                      console.error('Network State:', e.target.networkState);
                      console.error('Ready State:', e.target.readyState);
                      console.error('Error Code:', e.target.error?.code);
                      console.error('Error Message:', e.target.error?.message);
                      console.error('========================');
                      
                      // Replace with error message
                      const errorDiv = document.createElement('div');
                      errorDiv.className = 'w-full h-48 flex flex-col items-center justify-center text-white text-sm bg-red-900 bg-opacity-50';
                      errorDiv.innerHTML = `
                        <div class="text-center p-4">
                          <p class="font-semibold mb-2">⚠️ Video Failed to Load</p>
                          <p class="text-xs opacity-75">Path: ${ad.mediaUrl}</p>
                          <p class="text-xs opacity-75 mt-1">Check browser console for details</p>
                        </div>
                      `;
                      e.target.parentElement.replaceChild(errorDiv, e.target);
                    }}
                    onLoadStart={() => {
                      console.log('Video loading started:', {
                        id: ad._id,
                        title: ad.title,
                        url: getMediaUrl(ad.mediaUrl)
                      });
                    }}
                    onLoadedMetadata={() => {
                      console.log('Video metadata loaded:', {
                        id: ad._id,
                        title: ad.title,
                        duration: document.querySelector(`video[src="${getMediaUrl(ad.mediaUrl)}"]`)?.duration
                      });
                    }}
                    onCanPlay={() => {
                      console.log('Video can play:', ad._id);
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
              {ad.sponsorText && (
                <p className="text-xs text-blue-600 mb-2">
                  <span className="font-semibold">Sponsor:</span> {ad.sponsorText}
                </p>
              )}
              <div className="flex gap-2 mb-4">
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                  {ad.type || 'image'}
                </span>
                {ad.isFeatured && (
                  <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                    Featured
                  </span>
                )}
                {ad.type === 'video' && (
                  <span className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                    {ad.defaultMuted ? 'Muted' : 'Unmuted'}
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
                      sponsorText: ad.sponsorText || '',
                      defaultMuted: ad.defaultMuted !== undefined ? ad.defaultMuted : true,
                      media: null,
                      thumbnail: null,
                      sponsorLogo: null,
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
          ))}
        </div>
      )}

      {submitting && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 max-w-md">
            <svg className="animate-spin h-12 w-12 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-lg font-semibold text-gray-800">
              {editingAd ? 'Updating Advertisement...' : 'Creating Advertisement...'}
            </p>
            <p className="text-sm text-gray-600 text-center">
              Please wait, uploading files...
              {formData.media && (
                <span className="block mt-1 text-xs">
                  File size: {(formData.media.size / (1024 * 1024)).toFixed(2)}MB
                </span>
              )}
            </p>
            <p className="text-xs text-gray-500 text-center">
              Large files may take several minutes. Please don't close this window.
            </p>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">{editingAd ? 'Edit Advertisement' : 'Add Advertisement'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required className="w-full border rounded p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required className="w-full border rounded p-2" rows="3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sponsor Text (Optional)</label>
                <input 
                  type="text" 
                  value={formData.sponsorText} 
                  onChange={(e) => setFormData({ ...formData, sponsorText: e.target.value })} 
                  placeholder="e.g., ACME Corporation" 
                  className="w-full border rounded p-2" 
                />
                <p className="text-xs text-gray-500 mt-1">Text to display in sponsor section</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Media Type</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full border rounded p-2" required>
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
                >
                  <option value="latest">Latest</option>
                  <option value="featured">Featured</option>
                  <option value="trending">Trending</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Featured sets a badge; Trending is shown when likes ≥ 100.</p>
              </div>
              <div>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm font-medium">Featured Advertisement</span>
                </label>
              </div>
              <div>
                <label className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    checked={formData.defaultMuted} 
                    onChange={(e) => setFormData({ ...formData, defaultMuted: e.target.checked })} 
                    className="w-4 h-4" 
                  />
                  <span className="text-sm font-medium">Default Muted (Videos)</span>
                </label>
                <p className="text-xs text-gray-500 mt-1">Videos will start muted by default</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">{editingAd ? 'New Media (Video/Image)' : 'Media (Video/Image)'}</label>
                <input type="file" accept={formData.type === 'video' ? 'video/*' : 'image/*'} onChange={(e) => setFormData({ ...formData, media: e.target.files[0] })} className="w-full border rounded p-2" />
                {editingAd && !formData.media && <p className="text-xs text-gray-500 mt-1">Leave empty to keep current media</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">{editingAd ? 'New Thumbnail' : 'Thumbnail'}</label>
                <input type="file" accept="image/*" onChange={(e) => setFormData({ ...formData, thumbnail: e.target.files[0] })} className="w-full border rounded p-2" />
                {editingAd && !formData.thumbnail && <p className="text-xs text-gray-500 mt-1">Leave empty to keep current thumbnail</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">{editingAd ? 'New Sponsor Logo' : 'Sponsor Logo (Optional)'}</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setFormData({ ...formData, sponsorLogo: e.target.files[0] })} 
                  className="w-full border rounded p-2" 
                />
                <p className="text-xs text-gray-500 mt-1">Logo to display in sponsor section</p>
                {editingAd && !formData.sponsorLogo && <p className="text-xs text-gray-500 mt-1">Leave empty to keep current sponsor logo</p>}
              </div>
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
                      sponsorText: '',
                      defaultMuted: true,
                      media: null, 
                      thumbnail: null,
                      sponsorLogo: null,
                    }); 
                  }} 
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {editingAd ? 'Updating...' : 'Creating...'}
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

export default BuyerAdvertisements;


