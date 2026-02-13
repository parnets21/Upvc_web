import { useState, useEffect } from 'react';
import axios from 'axios';
import ReactPlayer from 'react-player';
import { MdFavorite, MdFavoriteBorder, MdShare, MdVolumeOff, MdVolumeUp } from 'react-icons/md';
import { useAuth } from '../../../context/web/AuthContext';
import { buildUrl, API_BASE } from '../../../config/api';
import AppText from '../../../components/web/AppText';
import SellerBottomNav from '../../../components/web/SellerBottomNav/SellerBottomNav';
import './MarketInsights.css';

const MarketInsights = () => {
  const { sellerToken } = useAuth();
  const [activeTab, setActiveTab] = useState('featured');
  const [ads, setAds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState(null);
  const [videoStates, setVideoStates] = useState({});

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      if (!sellerToken) {
        console.log('No seller token found');
        alert('Please Login');
        setIsLoading(false);
        setRefreshing(false);
        return;
      }

      let url = `${API_BASE}/api/advertisements`;
      if (activeTab !== 'featured') {
        url = `${API_BASE}/api/advertisements/${activeTab}`;
      }

      console.log('Fetching ads from:', url);

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      console.log('Ads response:', response.data);

      const sellerResponse = await axios.get(`${API_BASE}/api/sellers`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      console.log('Seller response:', sellerResponse.data);

      setUserId(sellerResponse.data.seller._id);
      setAds(response.data.ads || []);
    } catch (error) {
      console.error('Error fetching ads:', error);
      console.error('Error response:', error.response?.data);
      alert(`Failed to fetch advertisements: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const toggleLike = async (adId) => {
    try {
      const response = await axios.post(
        `${API_BASE}/api/advertisements/${adId}/like`,
        { userId },
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
          },
        }
      );

      setAds(ads.map(ad =>
        ad._id === adId
          ? {
            ...ad,
            likes: response.data.likes,
            likedBy: response.data.isLiked
              ? [...ad.likedBy, userId]
              : ad.likedBy.filter(id => id !== userId)
          }
          : ad
      ));
    } catch (error) {
      alert('Failed to like the post');
      console.error('Error toggling like:', error);
    }
  };

  const handleShare = async (item) => {
    try {
      const mediaUrl = item.mediaUrl ? buildUrl(`uploads/${item.mediaUrl}`) : '';
      const shareText = `${item.title}\n\n${item.description}${mediaUrl ? `\n\nCheck this out: ${mediaUrl}` : ''}`;

      if (navigator.share) {
        await navigator.share({
          title: item.title,
          text: shareText,
          url: mediaUrl,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(shareText);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing ad:', error);
      if (error.name !== 'AbortError') {
        alert('Failed to share the post');
      }
    }
  };

  const toggleMute = (videoId) => {
    setVideoStates(prev => ({
      ...prev,
      [videoId]: {
        ...prev[videoId],
        isMuted: !prev[videoId]?.isMuted
      }
    }));
  };

  const renderItem = (item) => (
    <div key={item._id} className="post-container">
      <div className="post-header">
        <AppText weight='Inter' className="post-title">{item.title}</AppText>
      </div>

      {item.type === 'video' ? (
        <div className="video-container">
          <ReactPlayer
            url={buildUrl(`uploads/${item.mediaUrl}`)}
            className="video-player"
            width="100%"
            height="100%"
            controls={true}
            muted={videoStates[item._id]?.isMuted ?? false}
            playing={false}
            light={item.thumbnailUrl ? buildUrl(`uploads/${item.thumbnailUrl}`) : false}
            config={{
              file: {
                attributes: {
                  controlsList: 'nodownload'
                }
              }
            }}
          />
          <button 
            className="mute-button" 
            onClick={() => toggleMute(item._id)}
          >
            {videoStates[item._id]?.isMuted ? (
              <MdVolumeOff size={20} color="#fff" />
            ) : (
              <MdVolumeUp size={20} color="#fff" />
            )}
          </button>
        </div>
      ) : item.type === 'image' ? (
        <img
          src={buildUrl(`uploads/${item.mediaUrl}`)}
          alt={item.title}
          className="post-image"
        />
      ) : (
        <div className="post-image empty-media">
          <AppText weight='Inter' className="empty-text">No media available</AppText>
        </div>
      )}

      <AppText weight='Inter' className="post-description">{item.description}</AppText>

      <div className="post-footer">
        <button
          className="action-button"
          onClick={() => toggleLike(item._id)}
        >
          {item.likedBy?.includes(userId) ? (
            <MdFavorite size={24} color="red" />
          ) : (
            <MdFavoriteBorder size={24} color="black" />
          )}
          <AppText weight='Inter' className="action-text">{item.likes}</AppText>
        </button>

        <button
          className="action-button"
          onClick={() => handleShare(item)}
        >
          <MdShare size={22} color="black" />
          <AppText weight='Inter' className="action-text">Share</AppText>
        </button>
      </div>
    </div>
  );

  if (isLoading && !refreshing) {
    return (
      <div className="market-insights-container">
        <div className="insights-loading">
          <div className="spinner"></div>
          <AppText>Loading...</AppText>
        </div>
        <SellerBottomNav />
      </div>
    );
  }

  return (
    <div className="market-insights-container">
      <div className="insights-content">
        <img
          src="/logo.png"
          alt="Logo"
          className="insights-logo"
        />

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'featured' ? 'active' : ''}`}
            onClick={() => setActiveTab('featured')}
          >
            <AppText weight='SemiBold' className={`tab-text ${activeTab === 'featured' ? 'active' : ''}`}>
              FEATURED
            </AppText>
          </button>

          <button
            className={`tab ${activeTab === 'latest' ? 'active' : ''}`}
            onClick={() => setActiveTab('latest')}
          >
            <AppText weight='SemiBold' className={`tab-text ${activeTab === 'latest' ? 'active' : ''}`}>
              LATEST
            </AppText>
          </button>

          <button
            className={`tab ${activeTab === 'trending' ? 'active' : ''}`}
            onClick={() => setActiveTab('trending')}
          >
            <AppText weight='SemiBold' className={`tab-text ${activeTab === 'trending' ? 'active' : ''}`}>
              TRENDING
            </AppText>
          </button>
        </div>

        <div className="list-content">
          {refreshing && (
            <div className="refresh-indicator">
              <div className="spinner small"></div>
            </div>
          )}
          
          {ads.length > 0 ? (
            ads.map(item => renderItem(item))
          ) : (
            <div className="empty-container">
              <AppText weight='Inter' className="empty-text">
                {refreshing ? 'Refreshing...' : 'No advertisements found'}
              </AppText>
            </div>
          )}
        </div>

        {!isLoading && (
          <button className="refresh-button" onClick={onRefresh} disabled={refreshing}>
            <AppText weight='Inter'>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </AppText>
          </button>
        )}
      </div>

      <SellerBottomNav />
    </div>
  );
};

export default MarketInsights;
