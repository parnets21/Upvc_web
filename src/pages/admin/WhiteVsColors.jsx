import { useState, useEffect } from 'react';
import { colorVideoService } from '../../services/admin/colorVideoService';
import { API_CONFIG } from '../../services/admin/config';

const WhiteVsColors = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    color: null, // Video file field name as per backend route
    sponsorLogo: null,
    sponsorText: '',
  });
  
  // Progress bar states
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // Toaster state
  const [toaster, setToaster] = useState({ show: false, message: '', type: 'success' });

  const showToaster = (message, type = 'success') => {
    setToaster({ show: true, message, type });
    setTimeout(() => {
      setToaster({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Helper function to construct video URL
  const getVideoUrl = (videoPath) => {
    if (!videoPath) return null;
    
    // Remove leading slash if present to avoid double slashes
    const cleanPath = videoPath.startsWith('/') ? videoPath : `/${videoPath}`;
    
    // Ensure UPLOAD_BASE_URL doesn't end with / and path starts with /
    const baseUrl = API_CONFIG.UPLOAD_BASE_URL.endsWith('/') 
      ? API_CONFIG.UPLOAD_BASE_URL.slice(0, -1) 
      : API_CONFIG.UPLOAD_BASE_URL;
    
    return `${baseUrl}${cleanPath}`;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await colorVideoService.getAllVideos();
      const videosData = response.data || [];
      console.log('Fetched White vs Colors videos:', videosData);
      setVideos(videosData);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error fetching videos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    
    if (!editingItem && !formData.color) {
      alert('Please select a video file to upload.');
      return;
    }
    
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    if (formData.sponsorText) {
      formDataToSend.append('sponsorText', formData.sponsorText);
    }
    if (formData.color) {
      formDataToSend.append('color', formData.color);
    }
    if (formData.sponsorLogo) {
      formDataToSend.append('sponsorLogo', formData.sponsorLogo);
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      if (editingItem) {
        await colorVideoService.updateVideoWithProgress(editingItem._id, formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
        showToaster('White vs Colors video updated successfully!', 'success');
      } else {
        await colorVideoService.createVideoWithProgress(formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
        showToaster('White vs Colors video created successfully!', 'success');
      }
      
      setShowModal(false);
      setEditingItem(null);
      setFormData({
        title: '',
        description: '',
        color: null,
        sponsorLogo: null,
        sponsorText: '',
      });
      setUploadProgress(0);
      setIsUploading(false);
      fetchData();
    } catch (error) {
      console.error('Error saving video:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        'Failed to save video';
      showToaster(`Error saving video: ${errorMessage}`, 'error');
      setUploadProgress(0);
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      try {
        await colorVideoService.deleteVideo(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting video:', error);
        alert('Error deleting video');
      }
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      {/* Toaster Notification */}
      {toaster.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transition-all duration-300 ${
          toaster.type === 'success' 
            ? 'bg-green-600 text-white' 
            : 'bg-red-600 text-white'
        }`}>
          <div className="flex items-center">
            <span className="mr-2">
              {toaster.type === 'success' ? '✅' : '❌'}
            </span>
            <span className="font-medium">{toaster.message}</span>
            <button
              onClick={() => setToaster({ show: false, message: '', type: 'success' })}
              className="ml-4 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">White vs Colors Video</h1>
        <button
          onClick={() => {
            setEditingItem(null);
            setFormData({
              title: '',
              description: '',
              color: null,
              sponsorLogo: null,
              sponsorText: '',
            });
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Add Video
        </button>
      </div>

      {videos.length === 0 && !loading && (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <p className="text-gray-600 text-lg mb-4">No video found.</p>
          <p className="text-gray-500 text-sm">Click "Add Video" to upload a video.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((item) => (
          <div key={item._id} className="bg-white rounded-lg shadow-md p-4">
            {item.src && (
              <video
                src={getVideoUrl(item.src)}
                className="w-full h-48 object-cover rounded mb-4"
                controls
                onError={(e) => {
                  console.error('Video failed to load:', {
                    originalPath: item.src,
                    constructedUrl: getVideoUrl(item.src),
                    error: e
                  });
                  e.target.style.display = 'none';
                }}
                onLoadStart={() => {
                  console.log('Video loading:', getVideoUrl(item.src));
                }}
              >
                Your browser does not support the video tag.
              </video>
            )}
            <h3 className="text-xl font-semibold mb-2">
              {item.title}
            </h3>
            {item.description && (
              <p className="text-sm text-gray-600 mb-2">{item.description}</p>
            )}
            {item.sponsorText && (
              <p className="text-xs text-gray-500 mb-2">Sponsor: {item.sponsorText}</p>
            )}
            {item.sponsorLogo && (
              <div className="mb-2">
                <img
                  src={getVideoUrl(item.sponsorLogo)}
                  alt="Sponsor Logo"
                  className="w-16 h-16 object-contain border rounded"
                  onError={(e) => {
                    console.error('Sponsor logo failed to load:', getVideoUrl(item.sponsorLogo));
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setEditingItem(item);
                  setFormData({
                    title: item.title || '',
                    description: item.description || '',
                    color: null,
                    sponsorLogo: null,
                    sponsorText: item.sponsorText || '',
                  });
                  setShowModal(true);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item._id)}
                className="text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingItem ? 'Edit' : 'Add'} White vs Colors Video
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  placeholder="Enter video title"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  rows="3"
                  placeholder="Enter video description"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Video *</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setFormData({ ...formData, color: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  required={!editingItem}
                  disabled={isUploading}
                />
                {editingItem && (
                  <p className="text-xs text-gray-500 mt-1">Leave empty to keep current video</p>
                )}
                {formData.color && (
                  <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                    <p className="text-xs text-green-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                      <span className="font-medium">Ready to upload:</span>
                      <span className="ml-1 truncate">{formData.color.name}</span>
                      <span className="ml-2 text-green-700 font-semibold">({formatFileSize(formData.color.size)})</span>
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sponsor Text</label>
                <input
                  type="text"
                  value={formData.sponsorText}
                  onChange={(e) => setFormData({ ...formData, sponsorText: e.target.value })}
                  className="w-full border rounded p-2"
                  placeholder="Enter sponsor text (optional)"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sponsor Logo</label>
                {editingItem && editingItem.sponsorLogo && (
                  <div className="mb-2">
                    <p className="text-xs text-gray-600 mb-1">Current Logo:</p>
                    <img
                      src={getVideoUrl(editingItem.sponsorLogo)}
                      alt="Current"
                      className="w-24 h-24 object-cover border rounded"
                      onError={(e) => {
                        console.error('Sponsor logo failed to load:', getVideoUrl(editingItem.sponsorLogo));
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, sponsorLogo: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
                {editingItem && (
                  <p className="text-xs text-gray-500 mt-1">Leave empty to keep current logo</p>
                )}
                {formData.sponsorLogo && (
                  <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                    <p className="text-xs text-green-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                      <span className="font-medium">Ready to upload:</span>
                      <span className="ml-1 truncate">{formData.sponsorLogo.name}</span>
                      <span className="ml-2 text-green-700 font-semibold">({formatFileSize(formData.sponsorLogo.size)})</span>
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
                    setEditingItem(null);
                    setFormData({
                      title: '',
                      description: '',
                      color: null,
                      sponsorLogo: null,
                      sponsorText: '',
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
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading...' : (editingItem ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhiteVsColors;

