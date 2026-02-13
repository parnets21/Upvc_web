import { useState, useEffect } from 'react';
import { homepageService } from '../../services/admin/homepageService';
import { API_CONFIG } from '../../services/admin/config';

const Homepage = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showKeyMomentModal, setShowKeyMomentModal] = useState(false);
  const [editingKeyMoment, setEditingKeyMoment] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    videoUrl: null,
    sponsorLogo: null,
  });
  const [keyMomentData, setKeyMomentData] = useState({
    title: '',
    time: '',
    thumbnail: null,
  });
  
  // Progress bar states
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [keyMomentUploadProgress, setKeyMomentUploadProgress] = useState(0);
  const [isKeyMomentUploading, setIsKeyMomentUploading] = useState(false);
  
  // Toaster state
  const [toaster, setToaster] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchContent();
  }, []);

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

  const fetchContent = async () => {
    try {
      setLoading(true);
      const response = await homepageService.getContent();
      console.log('Homepage API Response:', response);
      console.log('Response.data:', response?.data);
      
      // Backend returns { success: true, data: content }
      let contentData = null;
      if (response && response.data) {
        if (response.data.data) {
          contentData = response.data.data;
          console.log('Found content in response.data.data');
        } else if (response.data.success && response.data.data) {
          contentData = response.data.data;
          console.log('Found content in response.data.data (with success)');
        } else {
          contentData = response.data;
          console.log('Using response.data directly');
        }
      }
      
      console.log('Final content data:', contentData);
      setContent(contentData);
    } catch (error) {
      console.error('Error fetching homepage content:', error);
      console.error('Error response:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    
    // Add text fields
    if (formData.title) formDataToSend.append('title', formData.title);
    if (formData.subtitle) formDataToSend.append('subtitle', formData.subtitle);
    
    // Add file fields
    if (formData.videoUrl) formDataToSend.append('videoUrl', formData.videoUrl);
    if (formData.sponsorLogo) formDataToSend.append('sponsorLogo', formData.sponsorLogo);

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      if (content) {
        await homepageService.updateWithProgress(formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
        showToaster('Homepage updated successfully!', 'success');
      } else {
        await homepageService.createWithProgress(formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
        showToaster('Homepage created successfully!', 'success');
      }
      
      setShowModal(false);
      setFormData({ title: '', subtitle: '', videoUrl: null, sponsorLogo: null });
      setUploadProgress(0);
      setIsUploading(false);
      fetchContent();
    } catch (error) {
      console.error('Error saving homepage:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        'Failed to save homepage';
      showToaster(`Error saving homepage: ${errorMessage}`, 'error');
      setUploadProgress(0);
      setIsUploading(false);
    }
  };

const handleKeyMomentSubmit = async (e) => {
  e.preventDefault();

  // convert HH:MM:SS or MM:SS → MM.SS
  let t = (keyMomentData.time || '').trim();
  if (!t) return alert('Time is required');

  if (t.includes(':')) {
    const parts = t.split(':');
    if (parts.length === 3) t = `${parts[1].padStart(2,'0')}.${parts[2].padStart(2,'0')}`;
    else if (parts.length === 2) t = `${parts[0].padStart(2,'0')}.${parts[1].padStart(2,'0')}`;
  }
  if (!/^\d{2}\.\d{2}$/.test(t)) {
    return alert('Time must be MM.SS (e.g., 05.30) or HH:MM:SS');
  }

  if (!editingKeyMoment && !keyMomentData.thumbnail) {
    return alert('Thumbnail is required for new key moments');
  }

  const formDataToSend = new FormData();
  formDataToSend.append('title', keyMomentData.title);
  formDataToSend.append('timestamp', t); // <-- REQUIRED by backend
  if (keyMomentData.thumbnail) formDataToSend.append('thumbnail', keyMomentData.thumbnail);

  // Optional: debug what is being sent
  for (const [k, v] of formDataToSend.entries()) {
    console.log('KM FORM', k, v && v.name ? v.name : v);
  }

  try {
    setIsKeyMomentUploading(true);
    setKeyMomentUploadProgress(0);
    
    if (editingKeyMoment) {
      await homepageService.updateKeyMomentWithProgress(editingKeyMoment._id, formDataToSend, (progress) => {
        setKeyMomentUploadProgress(progress);
      });
      showToaster('Key moment updated successfully!', 'success');
    } else {
      await homepageService.addKeyMomentWithProgress(formDataToSend, (progress) => {
        setKeyMomentUploadProgress(progress);
      });
      showToaster('Key moment added successfully!', 'success');
    }
    
    setShowKeyMomentModal(false);
    setEditingKeyMoment(null);
    setKeyMomentData({ title: '', time: '', thumbnail: null });
    setKeyMomentUploadProgress(0);
    setIsKeyMomentUploading(false);
    fetchContent();
  } catch (error) {
    console.error('Error saving key moment:', error);
    const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Error saving key moment';
    showToaster(`Error saving key moment: ${errorMessage}`, 'error');
    setKeyMomentUploadProgress(0);
    setIsKeyMomentUploading(false);
  }
};

  const handleDeleteKeyMoment = async (momentId) => {
    if (window.confirm('Are you sure you want to delete this key moment?')) {
      try {
        await homepageService.deleteKeyMoment(momentId);
        fetchContent();
      } catch (error) {
        console.error('Error deleting key moment:', error);
        alert('Error deleting key moment');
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
        <h1 className="text-3xl font-bold text-gray-800">Homepage</h1>
        <div className="space-x-4">
          <button
            onClick={() => setShowKeyMomentModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Add Key Moment
          </button>
          <button
            onClick={() => {
              // Pre-fill form with existing content if updating
              if (content) {
                setFormData({
                  title: content.title || '',
                  subtitle: content.subtitle || '',
                  videoUrl: null,
                  sponsorLogo: null,
                });
              } else {
                setFormData({ title: '', subtitle: '', videoUrl: null, sponsorLogo: null });
              }
              setShowModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {content ? 'Update Homepage' : 'Create Homepage'}
          </button>
        </div>
      </div>

      {content && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Main Content</h2>
          {content.title && (
            <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
          )}
          {content.subtitle && (
            <p className="text-gray-600 mb-4">{content.subtitle}</p>
          )}
          {content.videoUrl && (
            <div className="mb-4">
              <video
                src={`${API_CONFIG.UPLOAD_BASE_URL}/${content.videoUrl}`}
                className="w-full h-96 object-cover rounded"
                controls
                onError={(e) => {
                  console.error('Video failed to load:', `${API_CONFIG.UPLOAD_BASE_URL}/${content.videoUrl}`);
                  e.target.style.display = 'none';
                }}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          )}
          {content.sponsorLogo && (
            <div className="mb-4">
              <p className="text-sm font-medium mb-2">Sponsor Logo:</p>
              <img
                src={`${API_CONFIG.UPLOAD_BASE_URL}/${content.sponsorLogo}`}
                alt="Sponsor Logo"
                className="w-32 h-32 object-contain border rounded"
                onError={(e) => {
                  console.error('Sponsor logo failed to load:', `${API_CONFIG.UPLOAD_BASE_URL}/${content.sponsorLogo}`);
                  e.target.style.display = 'none';
                }}
              />
              {content.sponsorText && (
                <p className="text-sm text-gray-600 mt-2">Sponsor: {content.sponsorText}</p>
              )}
            </div>
          )}
          {!content.videoUrl && !content.sponsorLogo && (
            <p className="text-gray-500">No content available</p>
          )}
        </div>
      )}

      {!content && !loading && (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <p className="text-gray-600 text-lg mb-4">No homepage content found.</p>
          <p className="text-gray-500 text-sm">Click "Create Homepage" to add content.</p>
        </div>
      )}

    {content?.keyMoments && content.keyMoments.length > 0 && (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-2xl font-semibold mb-4">Key Moments</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {content.keyMoments.map((moment) => (
        <div key={moment._id} className="border rounded-lg p-4">
          {(moment.thumbnailUrl || moment.thumbnail) && (
            <img
              src={`${API_CONFIG.UPLOAD_BASE_URL}${(moment.thumbnailUrl || moment.thumbnail).startsWith('/') ? '' : '/'}${moment.thumbnailUrl || moment.thumbnail}`}
              alt={moment.title}
              className="w-full h-32 object-cover rounded mb-2"
            />
          )}
          <h3 className="font-semibold">{moment.title}</h3>
          <p className="text-sm text-gray-600">
            Time: {moment.timestamp || moment.time || 'N/A'}
          </p>
          <div className="flex justify-end space-x-2 mt-2">
            <button
              onClick={() => {
                setEditingKeyMoment(moment);
                const ts = moment.timestamp || moment.time || '';
                const displayTime = ts.includes('.') ? ts.replace('.', ':') : ts;
                setKeyMomentData({
                  title: moment.title || '',
                  time: displayTime,
                  thumbnail: null,
                });
                setShowKeyMomentModal(true);
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              Edit
            </button>
            <button
              onClick={() => handleDeleteKeyMoment(moment._id)}
              className="text-red-600 hover:text-red-800"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {content ? 'Update Homepage' : 'Create Homepage'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Homepage Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  placeholder="Enter homepage title"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Homepage Subtitle *</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  placeholder="Enter homepage subtitle"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Video</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
                {content?.videoUrl && (
                  <p className="text-xs text-gray-500 mt-1">Current: {content.videoUrl.split('/').pop()}</p>
                )}
                {formData.videoUrl && (
                  <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                    <p className="text-xs text-green-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                      <span className="font-medium">Ready to upload:</span>
                      <span className="ml-1 truncate">{formData.videoUrl.name}</span>
                      <span className="ml-2 text-green-700 font-semibold">({formatFileSize(formData.videoUrl.size)})</span>
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sponsor Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, sponsorLogo: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isUploading}
                />
                {content?.sponsorLogo && (
                  <p className="text-xs text-gray-500 mt-1">Current: {content.sponsorLogo.split('/').pop()}</p>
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
                    setFormData({ title: '', subtitle: '', videoUrl: null, sponsorLogo: null });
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
                  {isUploading ? 'Uploading...' : (content ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showKeyMomentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {editingKeyMoment ? 'Edit Key Moment' : 'Add Key Moment'}
            </h2>
            <form onSubmit={handleKeyMomentSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={keyMomentData.title}
                  onChange={(e) => setKeyMomentData({ ...keyMomentData, title: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  disabled={isKeyMomentUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time</label>
                <input
                  type="text"
                  value={keyMomentData.time}
                  onChange={(e) => setKeyMomentData({ ...keyMomentData, time: e.target.value })}
                  required
                  className="w-full border rounded p-2"
                  placeholder="e.g., 00:05:30"
                  disabled={isKeyMomentUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Thumbnail</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setKeyMomentData({ ...keyMomentData, thumbnail: e.target.files[0] })}
                  className="w-full border rounded p-2"
                  disabled={isKeyMomentUploading}
                />
                {keyMomentData.thumbnail && (
                  <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                    <p className="text-xs text-green-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                      <span className="font-medium">Ready to upload:</span>
                      <span className="ml-1 truncate">{keyMomentData.thumbnail.name}</span>
                      <span className="ml-2 text-green-700 font-semibold">({formatFileSize(keyMomentData.thumbnail.size)})</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Key Moment Upload Progress Bar */}
              {isKeyMomentUploading && (
                <div className="border-t pt-4 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-4 rounded-lg border border-blue-200">
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-blue-800 flex items-center">
                        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                        Uploading thumbnail...
                      </span>
                      <span className="text-sm font-bold text-white bg-blue-600 px-3 py-1 rounded-full shadow-sm">
                        {Math.round(keyMomentUploadProgress)}%
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-3 shadow-inner">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300 ease-out shadow-sm relative overflow-hidden"
                        style={{ width: keyMomentUploadProgress + '%' }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-blue-700 flex items-center">
                    <span className="mr-1">⚠️</span>
                    Please wait while your thumbnail is being uploaded. Do not close this window.
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowKeyMomentModal(false);
                    setEditingKeyMoment(null);
                    setKeyMomentData({ title: '', time: '', thumbnail: null });
                    setKeyMomentUploadProgress(0);
                    setIsKeyMomentUploading(false);
                  }}
                  className="px-4 py-2 border rounded hover:bg-gray-100"
                  disabled={isKeyMomentUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  disabled={isKeyMomentUploading}
                >
                  {isKeyMomentUploading ? 'Uploading...' : (editingKeyMoment ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Homepage;

