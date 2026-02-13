import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPlayCircle, MdVideoLibrary } from 'react-icons/md';
import axios from 'axios';
import { buildUrl } from '../../../config/api';
import AppText from '../AppText';
import './WindowPrices.css';

const WindowPrices = () => {
  const [loading, setLoading] = useState(true);
  const [pricingVideos, setPricingVideos] = useState([]);
  const [videoError, setVideoError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPricingData();
  }, []);

  const fetchPricingData = async () => {
    try {
      const response = await axios.get(buildUrl('api/pricing/video'));
      console.log('Pricing API Response:', response.data);
      
      // Handle different response structures
      let videos = [];
      if (Array.isArray(response.data)) {
        videos = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        videos = response.data.data;
      } else if (response.data?.videos && Array.isArray(response.data.videos)) {
        videos = response.data.videos;
      }
      
      console.log('Parsed videos:', videos);
      setPricingVideos(videos);
    } catch (error) {
      console.error('Error fetching pricing data:', error);
      setVideoError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="window-prices-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (videoError || pricingVideos.length === 0) {
    return (
      <div className="window-prices-error">
        <p>No pricing videos available</p>
      </div>
    );
  }

  return (
    <div className="window-prices-container">
      <div className="window-prices-header">
        <div className="pricing-header-icon-wrapper">
          <MdVideoLibrary className="pricing-header-icon" />
        </div>
        <AppText weight="Inter" className="header-title">
          PRICING VIDEOS
        </AppText>
        <div className="pricing-header-divider"></div>
        <AppText weight="Inter" className="header-subtitle">
          Explore our pricing information and video guides
        </AppText>
      </div>

      <div className="pricing-videos-grid">
        {pricingVideos.map((video) => (
          <div key={video._id} className="pricing-video-card">
            <div className="video-card-header">
              <AppText weight="Inter" className="video-title">
                {video.title}
              </AppText>
              {video.subtitle && (
                <AppText weight="Inter" className="video-subtitle">
                  {video.subtitle}
                </AppText>
              )}
            </div>

            {video.video && (
              <div className="window-prices-video-container">
                <video
                  src={buildUrl(video.video)}
                  controls
                  className="pricing-video"
                  onError={(e) => {
                    console.error('Video failed to load:', video.video);
                    e.target.style.display = 'none';
                  }}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}

            {video.sponsorLogo && (
              <div className="window-prices-sponsor">
                <div className="sponsor-content">
                  <img
                    src={buildUrl(video.sponsorLogo)}
                    alt="Sponsor"
                    className="sponsor-logo"
                    onError={(e) => {
                      console.error('Sponsor logo failed to load');
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WindowPrices;


