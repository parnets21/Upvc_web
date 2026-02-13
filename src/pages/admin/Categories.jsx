import { useState, useEffect } from 'react';
import { categoryService } from '../../services/admin/categoryService';
import { API_CONFIG } from '../../services/admin/config';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    videos: [], 
  });
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const addVideoItem = () => {
    setFormData({
      ...formData,
      videos: [
        ...formData.videos,
        {
          videoFile: null,
          videoUrl: '',
          sponsorLogoFile: null,
          sponsorLogoUrl: '',
          sponsorText: '',
        },
      ],
    });
  };
  const removeVideoItem = (index) => {
    const newVideos = formData.videos.filter((_, i) => i !== index);
    setFormData({ ...formData, videos: newVideos });
  };
  const updateVideoItem = (index, field, value) => {
    setFormData(prevFormData => {
      const newVideos = [...prevFormData.videos];
      newVideos[index] = { ...newVideos[index], [field]: value };
      return { ...prevFormData, videos: newVideos };
    });
  };
  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };
  const handleDragOver = (e) => {
    e.preventDefault(); // Allow drop
  };

  const handleDrop = (dropIndex) => {
    if (draggedIndex === null || draggedIndex === dropIndex) {
      return;
    }

    const newVideos = [...formData.videos];
    const draggedItem = newVideos[draggedIndex];
    
    // Remove dragged item
    newVideos.splice(draggedIndex, 1);
    
    // Insert at new position
    newVideos.splice(dropIndex, 0, draggedItem);
    
    setFormData({ ...formData, videos: newVideos });
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name.trim());
      
      if (formData.description && formData.description.trim()) {
        formDataToSend.append('description', formData.description.trim());
      }

      // Calculate total file size for better UX
      let totalSize = 0;
      let fileCount = 0;

      // Handle videos array - upload files and build videos array
      if (formData.videos && formData.videos.length > 0) {
        // Upload video files and sponsor logo files
        for (let i = 0; i < formData.videos.length; i++) {
          const video = formData.videos[i];
          
          if (video.videoFile) {
            formDataToSend.append(`video_${i}`, video.videoFile);
            totalSize += video.videoFile.size;
            fileCount++;
          } else if (video.videoUrl) {
            formDataToSend.append(`videoUrl_${i}`, video.videoUrl);
          }
          
          if (video.sponsorLogoFile) {
            formDataToSend.append(`sponsorLogo_${i}`, video.sponsorLogoFile);
            totalSize += video.sponsorLogoFile.size;
            fileCount++;
          } else if (video.sponsorLogoUrl) {
            formDataToSend.append(`sponsorLogoUrl_${i}`, video.sponsorLogoUrl);
          }
          
          if (video.sponsorText) {
            formDataToSend.append(`sponsorText_${i}`, video.sponsorText);
          }
          
          // Add order field based on array position
          formDataToSend.append(`order_${i}`, i);
        }
        
        formDataToSend.append('videosCount', formData.videos.length);
      }

      if (editingCategory) {
        await categoryService.updateWithProgress(editingCategory._id, formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
      } else {
        await categoryService.createWithProgress(formDataToSend, (progress) => {
          setUploadProgress(progress);
        });
      }
      
      setShowModal(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', videos: [] });
      setUploadProgress(0);
      setIsUploading(false);
      fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      const errorMessage = 
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        'Failed to save category';
      alert(`Error saving category: ${errorMessage}`);
      setUploadProgress(0);
      setIsUploading(false);
    }
  };
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await categoryService.delete(id);
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Error deleting category');
      }
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Categories</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const videoCount = category.videos?.length || 0;
          const firstVideo = category.videos?.[0];
          
          console.log(`Category card: ${category.name}`);
          console.log('Video count:', videoCount);
          console.log('First video:', firstVideo);
          console.log('First video URL:', firstVideo?.videoUrl);
          console.log('Full video URL:', firstVideo?.videoUrl ? `${API_CONFIG.BASE_URL}/${firstVideo.videoUrl}` : 'No URL');
          
          return (
            <div key={category._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Video Preview Section */}
              {firstVideo?.videoUrl && (
                <div className="relative bg-gray-900 h-48">
                  <video
                    src={`${API_CONFIG.UPLOAD_BASE_URL}/${firstVideo.videoUrl}`}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                    onError={(e) => {
                      console.error('Video error for category', category.name, ':', e);
                      console.error('Video src:', e.target.src);
                    }}
                    onLoadedMetadata={() => {
                      console.log('Video metadata loaded for category:', category.name);
                    }}
                  />
                  {/* Video Count Badge */}
                  {videoCount > 0 && (
                    <div className="absolute top-2 right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                      {videoCount} {videoCount === 1 ? 'Video' : 'Videos'}
                    </div>
                  )}
                </div>
              )}
              
              {/* Category Info Section */}
              <div className="p-4">
                <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                {category.description ? (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {category.description}
                  </p>
                ) : (
                  <p className="text-gray-400 text-sm mb-3 italic">
                    No description
                  </p>
                )}
                
                {/* Video Count Info (when no video preview) */}
                {!firstVideo?.videoUrl && videoCount > 0 && (
                  <div className="mb-3">
                    <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                      {videoCount} {videoCount === 1 ? 'Video' : 'Videos'}
                    </span>
                  </div>
                )}
                
                {/* All Videos List */}
                {videoCount > 1 && (
                  <div className="mb-3 border-t pt-3">
                    <p className="text-xs font-medium text-gray-700 mb-2">All Videos:</p>
                    <div className="space-y-1">
                      {category.videos.map((video, index) => (
                        <div key={video._id || index} className="flex items-center text-xs text-gray-600">
                          <span className="w-5 h-5 flex items-center justify-center bg-gray-200 rounded-full mr-2 text-gray-700 font-medium">
                            {index + 1}
                          </span>
                          <span className="truncate flex-1">
                            {video.sponsorText || `Video ${index + 1}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => {
                      setEditingCategory(category);
                      
                      // Convert category videos to form format
                      const videosForForm = category.videos && category.videos.length > 0
                        ? category.videos.map(v => ({
                            videoFile: null,
                            videoUrl: v.videoUrl || '',
                            sponsorLogoFile: null,
                            sponsorLogoUrl: v.sponsorLogo || '',
                            sponsorText: v.sponsorText || '',
                          }))
                        : [];
                      
                      setFormData({ 
                        name: category.name,
                        description: category.description || '',
                        videos: videosForForm,
                      });
                      setShowModal(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(category._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md my-auto max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingCategory ? 'Edit Category' : 'Add Category'}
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
                  placeholder="Enter category name"
                  disabled={isUploading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border rounded p-2"
                  placeholder="Enter category description (optional)"
                  rows="3"
                  disabled={isUploading}
                />
              </div>

              {/* Videos Section */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium">Videos & Sponsors</label>
                  <button
                    type="button"
                    onClick={addVideoItem}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={isUploading}
                  >
                    + Add Video
                  </button>
                </div>

                {formData.videos.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No videos added yet. Click "Add Video" to add one.</p>
                )}

                {formData.videos.map((video, index) => (
                  <div 
                    key={index} 
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(index)}
                    onDragEnd={handleDragEnd}
                    className={`border rounded p-4 mb-3 bg-gray-50 cursor-move transition-all ${
                      draggedIndex === index ? 'opacity-50 scale-95' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 cursor-grab active:cursor-grabbing">
                          ⋮⋮
                        </span>
                        <h4 className="font-medium text-sm">Video {index + 1}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVideoItem(index)}
                        className="text-red-600 hover:text-red-800 text-sm disabled:text-gray-400 disabled:cursor-not-allowed"
                        disabled={isUploading}
                      >
                        Remove
                      </button>
                    </div>

                    {/* Video Upload */}
                    <div className="mb-3">
                      <label className="block text-xs font-medium mb-1">Video File</label>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            updateVideoItem(index, 'videoFile', file);
                            updateVideoItem(index, 'videoUrl', ''); // Clear URL if file is selected
                          }
                        }}
                        className="w-full border rounded p-2 text-sm"
                        disabled={isUploading}
                      />
                      {video.videoUrl && !video.videoFile && (
                        <div className="mt-2">
                          <video
                            src={`${API_CONFIG.UPLOAD_BASE_URL}/${video.videoUrl}`}
                            className="w-full h-32 object-cover rounded"
                            controls
                          />
                          <p className="text-xs text-gray-600 mt-1">
                            Current: {video.videoUrl.split('/').pop()}
                          </p>
                        </div>
                      )}
                      {video.videoFile && (
                        <div className="mt-2">
                          <video
                            src={URL.createObjectURL(video.videoFile)}
                            className="w-full h-32 object-cover rounded border-2 border-green-200"
                            controls
                          />
                          <p className="text-xs text-green-600 mt-1 flex items-center bg-green-50 p-2 rounded">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                            <span className="font-medium">Ready to upload:</span>
                            <span className="ml-1 truncate">{video.videoFile.name}</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Sponsor Logo Upload */}
                    <div className="mb-3">
                      <label className="block text-xs font-medium mb-1">Sponsor Logo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            updateVideoItem(index, 'sponsorLogoFile', file);
                            updateVideoItem(index, 'sponsorLogoUrl', ''); // Clear URL if file is selected
                          }
                        }}
                        className="w-full border rounded p-2 text-sm"
                        disabled={isUploading}
                      />
                      {video.sponsorLogoUrl && !video.sponsorLogoFile && (
                        <div className="mt-2">
                          <img
                            src={`${API_CONFIG.UPLOAD_BASE_URL}/${video.sponsorLogoUrl}`}
                            alt="Sponsor logo"
                            className="h-12 object-contain"
                          />
                        </div>
                      )}
                      {video.sponsorLogoFile && (
                        <div className="mt-2 bg-green-50 p-2 rounded border border-green-200">
                          <p className="text-xs text-green-600 flex items-center">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                            <span className="font-medium">Ready to upload:</span>
                            <span className="ml-1 truncate">{video.sponsorLogoFile.name}</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Sponsor Text */}
                    <div>
                      <label className="block text-xs font-medium mb-1">Sponsor Text</label>
                      <input
                        type="text"
                        value={video.sponsorText}
                        onChange={(e) => updateVideoItem(index, 'sponsorText', e.target.value)}
                        className="w-full border rounded p-2 text-sm"
                        placeholder="Enter sponsor text (optional)"
                        disabled={isUploading}
                      />
                    </div>
                  </div>
                ))}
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
                    setEditingCategory(null);
                    setFormData({ name: '', description: '', videos: [] });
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
                  {isUploading ? 'Uploading...' : (editingCategory ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
