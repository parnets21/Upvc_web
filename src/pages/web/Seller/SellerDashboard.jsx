import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdCloudUpload, MdPlayArrow, MdVolumeOff, MdVolumeUp, MdBusiness } from 'react-icons/md';
import { useAuth } from '../../../context/web/AuthContext';
import { buildUrl, API_BASE } from '../../../config/api';
import AppText from '../../../components/web/AppText';
import SellerBottomNav from '../../../components/web/SellerBottomNav/SellerBottomNav';
import './SellerDashboard.css';

const SellerDashboard = () => {
  const { sellerToken, logout } = useAuth();
  const navigate = useNavigate();
  const [hasVideo, setHasVideo] = useState(false);
  const [videoUri, setVideoUri] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    checkExistingVideo();
  }, []);

  const checkExistingVideo = async () => {
    try {
      setIsLoading(true);
      if (!sellerToken) {
        setIsLoading(false);
        return;
      }

      const response = await axios.get(`${API_BASE}/api/sellers`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      if (response.data.success && response.data.seller) {
        const sellerStatus = response.data.seller.status;
        if (sellerStatus !== 'approved') {
          console.log('Seller status is not approved:', sellerStatus);
          navigate('/seller/pending-approval');
          return;
        }

        if (response.data.seller.businessProfileVideo) {
          setHasVideo(true);
          setVideoUri(buildUrl(response.data.seller.businessProfileVideo));
        } else {
          setHasVideo(false);
          setVideoUri(null);
        }
      }
    } catch (error) {
      console.error('Error checking existing video:', error);
      setHasVideo(false);
      setVideoUri(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleUpload(file);
    }
  };

  const handleUpload = async (file) => {
    try {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file');
        return;
      }

      // Validate file size (200MB max)
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > 200) {
        toast.error(`Video file is ${fileSizeMB.toFixed(2)}MB. Maximum allowed size is 200MB.`);
        return;
      }

      // Validate duration (45 seconds max)
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      video.onloadedmetadata = async function() {
        window.URL.revokeObjectURL(video.src);
        
        if (video.duration > 45) {
          toast.error('Video must be 45 seconds or less');
          return;
        }

        // Proceed with upload
        await uploadVideo(file);
      };

      video.src = URL.createObjectURL(file);
    } catch (error) {
      console.error('Error in handleUpload:', error);
      toast.error('Failed to process video');
    }
  };

  const uploadVideo = async (file) => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      if (!sellerToken) {
        toast.error('Please login');
        setIsUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append('businessProfileVideo', file);

      const response = await axios.post(
        `${API_BASE}/api/sellers/business-video`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      if (response.data.success) {
        setHasVideo(true);
        setVideoUri(buildUrl(response.data.videoUrl));
        toast.success('Video uploaded successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to upload video');
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error(error.response?.data?.message || 'Failed to upload video');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  if (isLoading) {
    return (
      <div className="seller-dashboard-container">
        <div className="seller-loading">
          <div className="spinner"></div>
          <AppText>Loading...</AppText>
        </div>
      </div>
    );
  }

  return (
    <div className="seller-dashboard-container">
      <div className="seller-dashboard-header">
        <img src="/logo.png" alt="Logo" className="seller-logo" />
        <button className="seller-logout-button" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="seller-dashboard-content">
        <div className="seller-welcome-section">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="p-3 rounded-lg bg-black/5">
              <MdBusiness size={32} className="text-black" />
            </div>
            <AppText weight="Inter" className="text-2xl font-bold text-black">
              Welcome to Your Business Profile
            </AppText>
          </div>
          <div className="text-center">
            <AppText weight="Inter" className="text-sm text-gray-600">
              {hasVideo
                ? 'Your business profile video is live! You can update it anytime.'
                : 'Upload a video to showcase your business to potential buyers'}
            </AppText>
          </div>
        </div>

        <div className="seller-video-section">
          {hasVideo && videoUri ? (
            <div className="seller-video-container">
              <div className="seller-video-player">
                <ReactPlayer
                  url={videoUri}
                  controls
                  playing={isPlaying}
                  muted={isMuted}
                  width="100%"
                  height="100%"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                />
              </div>
              <div className="seller-video-controls">
                <button className="seller-control-button" onClick={toggleMute}>
                  {isMuted ? <MdVolumeOff size={24} /> : <MdVolumeUp size={24} />}
                </button>
                <button className="seller-control-button" onClick={() => setIsPlaying(!isPlaying)}>
                  <MdPlayArrow size={24} />
                </button>
              </div>
            </div>
          ) : (
            <div className="seller-upload-placeholder">
              <MdCloudUpload size={64} color="#ccc" />
              <AppText weight="Inter" className="seller-upload-text">
                No video uploaded yet
              </AppText>
            </div>
          )}
        </div>

        <div className="seller-upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          
          <button
            className="seller-upload-button"
            onClick={handleUploadClick}
            disabled={isUploading}
          >
            <MdCloudUpload size={24} />
            <AppText weight="Inter" className="seller-upload-button-text">
              {isUploading
                ? `Uploading... ${uploadProgress}%`
                : hasVideo
                ? 'Reupload Video'
                : 'Upload Video'}
            </AppText>
          </button>

          {isUploading && (
            <div className="seller-progress-bar">
              <div
                className="seller-progress-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      </div>

      <SellerBottomNav />
    </div>
  );
};

export default SellerDashboard;
