import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNotificationsNone, MdCompareArrows } from 'react-icons/md';
import axios from 'axios';
import { buildUrl } from '../../../../config/api';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import TopTabBar from '../../../../components/web/TopTabBar/TopTabBar';
import AppText from '../../../../components/web/AppText';
import './BuyerDashboard.css';
import './WhiteVsColorsPage.css';

const WhiteVsColorsPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [video, setVideo] = useState(null);
  const [comparisons, setComparisons] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [videoResponse, comparisonResponse] = await Promise.all([
        axios.get(buildUrl('api/color/video')),
        axios.get(buildUrl('api/color/comparisons')),
      ]);

      console.log('White vs Colors Video Response:', videoResponse.data);
      console.log('White vs Colors Comparison Response:', comparisonResponse.data);

      if (videoResponse.data && videoResponse.data.length > 0) {
        const videoData = videoResponse.data[0];
        console.log('Video Data:', videoData);
        setVideo(videoData);
      }
      setComparisons(comparisonResponse.data || []);
    } catch (err) {
      console.error('Error fetching White vs Color Data:', err);
      setError('Failed to load data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleNotification = () => {
    navigate('/buyer/notifications');
  };

  const renderComparisonRow = (type) => {
    const item = comparisons.find((d) => d.type === type);
    if (!item) return null;

    return (
      <div key={type} className="comparison-row-container">
        <AppText weight="Inter" className="comparison-category">
          {type}
        </AppText>
        <div className="comparison-row">
          <div className="comparison-cell">
            <AppText weight="Inter" className="comparison-text">
              {item.white}
            </AppText>
          </div>
          <div className="comparison-cell">
            <AppText weight="Inter" className="comparison-text">
              {item.lam}
            </AppText>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="buyer-dashboard-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  if (error) {
    return (
      <div className="buyer-dashboard-container">
        <div className="error-container">
          <AppText className="error-text">{error}</AppText>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  return (
    <div className="buyer-dashboard-container">
      <div className="buyer-dashboard-header">
        <div className="header-spacer"></div>
        <img src="/logo.png" alt="Logo" className="dashboard-logo" />
        <button
          className="notification-button"
          onClick={handleNotification}
          aria-label="Notifications"
        >
          <MdNotificationsNone size={24} color="#000" />
        </button>
      </div>

      <TopTabBar />

      <div className="buyer-dashboard-content white-vs-colors-content">
        <div className="white-vs-colors-header">
          <div className="white-vs-colors-icon-wrapper">
            <MdCompareArrows className="white-vs-colors-icon" />
          </div>
          <AppText weight="Inter" className="page-title">
            WHITE vs COLORED WINDOWS
          </AppText>
          <div className="white-vs-colors-divider"></div>
          <AppText weight="Inter" className="page-subtitle">
            Compare the differences between white and colored uPVC windows
          </AppText>
        </div>

        {video && (video.videoUrl || video.src) && (
          <div className="white-vs-colors-video-container">
            <video
              src={buildUrl(video.videoUrl || video.src)}
              controls
              width="100%"
              height="100%"
              style={{ maxHeight: '400px', objectFit: 'contain' }}
              onError={(e) => {
                console.error('=== White vs Colors Video Error ===');
                console.error('Video object:', video);
                console.error('Video URL field:', video.videoUrl);
                console.error('Video src field:', video.src);
                console.error('Resolved URL:', buildUrl(video.videoUrl || video.src));
                console.error('Error:', e);
              }}
              onLoadedData={() => {
                console.log('✓ White vs Colors video ready:', buildUrl(video.videoUrl || video.src));
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {video && video.sponsorLogo && (
          <div className="white-vs-colors-sponsor">
            <div className="sponsor-divider"></div>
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
              {video.sponsorText && (
                <AppText weight="Inter" className="sponsor-text">
                  {video.sponsorText.toUpperCase()}
                </AppText>
              )}
            </div>
            <div className="sponsor-divider"></div>
          </div>
        )}

        <div className="comparisons-container">
          <div className="table-header">
            <AppText weight="Inter" className="table-header-text left">
              WHITE
            </AppText>
            <AppText weight="Inter" className="table-header-text right">
              LAMINATED
            </AppText>
          </div>
          {comparisons.map((comparison) => renderComparisonRow(comparison.type))}
        </div>

        <div className="white-vs-colors-buy-now">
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

      <BuyerBottomNav />
    </div>
  );
};

export default WhiteVsColorsPage;
