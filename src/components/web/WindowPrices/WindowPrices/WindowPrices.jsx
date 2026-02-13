import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import axios from 'axios';
import { buildUrl } from '../../config/api';
import AppText from '../AppText';
import './WindowPrices.css';

const WindowPrices = () => {
  const [loading, setLoading] = useState(true);
  const [homepageData, setHomepageData] = useState(null);
  const [activeMoment, setActiveMoment] = useState(null);
  const [videoError, setVideoError] = useState(false);
  const playerRef = useRef(null);
  const navigate = useNavigate();
  const hasFetched = useRef(false);

  useEffect(() => {
    // Prevent duplicate API calls
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchHomepageData();
    }
  }, []);

  const fetchHomepageData = async () => {
    try {
      const response = await axios.get(buildUrl('api/homepage'));
      // Handle both success with data and success with null data
      if (response.data.success) {
        setHomepageData(response.data.data);
      } else {
        setHomepageData(null);
      }
    } catch (error) {
      // Only log non-404 errors, as 404 is now handled gracefully by backend
      if (error.response?.status !== 404) {
        console.error('Error fetching homepage data:', error);
      }
      setHomepageData(null);
      setVideoError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleMomentPress = (timestamp) => {
    if (playerRef.current) {
      const [minutes, seconds] = timestamp.split('.').map(Number);
      const seekTime = minutes * 60 + seconds;
      playerRef.current.seekTo(seekTime);
      setActiveMoment(timestamp);
    }
  };

  const formatTimestamp = (timestamp) => {
    const [minutes, seconds] = timestamp.split('.');
    return `${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="window-prices-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!homepageData) {
    return (
      <div className="window-prices-error">
        <p>Failed to load data</p>
      </div>
    );
  }

  return (
    <div className="window-prices-container">
      <div className="window-prices-description">
        <AppText weight="Inter" className="description-title">
          {homepageData.title}
        </AppText>
        <AppText weight="Inter" className="description-text">
          {homepageData.subtitle}
        </AppText>
      </div>

      {homepageData?.sponsorLogo && (
        <div className="window-prices-sponsor">
          <div className="sponsor-content">
            <img
              src={buildUrl(homepageData.sponsorLogo)}
              alt="Sponsor"
              className="sponsor-logo"
            />
            {homepageData.sponsorText && (
              <AppText weight="Inter" className="sponsor-text">
                SPONSORED BY {homepageData.sponsorText.toUpperCase()}
              </AppText>
            )}
          </div>
        </div>
      )}

      <div className="window-prices-video-container">
        {!videoError && homepageData.videoUrl ? (
          <ReactPlayer
            ref={playerRef}
            url={buildUrl(homepageData.videoUrl)}
            controls
            playing={false}
            width="100%"
            height="100%"
            onError={() => setVideoError(true)}
          />
        ) : (
          <div className="video-fallback">
            <p>Video unavailable</p>
          </div>
        )}
      </div>

      {homepageData?.keyMoments && homepageData?.keyMoments?.length > 0 && (
        <div className="window-prices-carousel">
          <AppText weight="Inter" className="carousel-title">
            KEY VIDEO MOMENTS
          </AppText>
          <div className="carousel-list">
            {homepageData.keyMoments.map((item) => (
              <div
                key={item._id}
                className={`carousel-item ${
                  activeMoment === item.timestamp ? 'active' : ''
                }`}
                onClick={() => handleMomentPress(item.timestamp)}
              >
                <div className="carousel-content">
                  <img
                    src={buildUrl(item.thumbnail)}
                    alt={item.title}
                    className="carousel-thumbnail"
                  />
                  <div className="carousel-text-container">
                    <AppText weight="Inter" className="carousel-text">
                      {item.title}
                    </AppText>
                    <AppText weight="Inter" className="carousel-timestamp">
                      {formatTimestamp(item.timestamp)}
                    </AppText>
                  </div>
                  <div className="carousel-play-icon">
                    <span className="play-icon">
                      {activeMoment === item.timestamp ? '▶' : '▶'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="window-prices-buy-now">
        <button
          className="buy-now-button"
          onClick={() => navigate('/buyer/buy-now')}
        >
          <AppText weight="Inter" className="buy-now-text">
            BUY NOW
          </AppText>
        </button>
      </div>
    </div>
  );
};

export default WindowPrices;


