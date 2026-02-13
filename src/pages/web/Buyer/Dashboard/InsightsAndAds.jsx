import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { MdArrowForward, MdInsights, MdClose, MdShoppingCart } from 'react-icons/md';
import axios from 'axios';
import { buildUrl } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import TopTabBar from '../../../../components/web/TopTabBar/TopTabBar';
import AppText from '../../../../components/web/AppText';
import './InsightsAndAds.css';

const InsightsAndAds = () => {
  const { buyerToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [subCategories, setSubCategories] = useState([]);
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [videoPlayStates, setVideoPlayStates] = useState({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [addedQuotes, setAddedQuotes] = useState([]);
  const [quotes, setQuotes] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const isInsights = location.pathname === '/buyer/insights';
      if (isInsights) {
        // Fetch buyer advertisements for INSIGHTS tab
        console.log('=== Fetching Buyer Advertisements ===');
        console.log('API Base URL:', buildUrl(''));
        console.log('Full API URL:', buildUrl('api/buyer/advertisements'));
        const adsResponse = await axios.get(buildUrl('api/buyer/advertisements'));
        console.log('Buyer Ads Response:', adsResponse);
        console.log('Buyer Ads Data:', adsResponse?.data);
        
        let ads = [];
        if (adsResponse?.data) {
          if (Array.isArray(adsResponse.data)) {
            ads = adsResponse.data;
          } else if (adsResponse.data.ads && Array.isArray(adsResponse.data.ads)) {
            ads = adsResponse.data.ads;
          } else if (adsResponse.data.data && Array.isArray(adsResponse.data.data)) {
            ads = adsResponse.data.data;
          }
        }
        
        console.log('Total buyer ads found:', ads.length);
        console.log('Ads:', ads);
        
        // Log URL construction for debugging
        ads.forEach((ad, index) => {
          console.log(`Ad ${index + 1} URL Construction:`, {
            id: ad._id,
            title: ad.title,
            type: ad.type,
            originalMediaUrl: ad.mediaUrl,
            resolvedMediaUrl: resolveMediaUrl(ad.mediaUrl),
            originalThumbnailUrl: ad.thumbnailUrl,
            resolvedThumbnailUrl: ad.thumbnailUrl ? resolveMediaUrl(ad.thumbnailUrl) : null
          });
        });
        
        setAdvertisements(ads);
      } else {
        // Fetch subcategories for BUY NOW tab
        const subCategoryResponse = await axios.get(buildUrl('api/subcategories'));
        setSubCategories(subCategoryResponse?.data || []);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const resolveMediaUrl = (url) => {
    if (!url) {
      console.warn('resolveMediaUrl: No URL provided');
      return null;
    }
    
    // Clean the path
    const cleaned = String(url).trim().replace(/\\/g, '/');
    console.log('resolveMediaUrl - Input:', url);
    console.log('resolveMediaUrl - Cleaned:', cleaned);
    
    // If it's already a full URL, return it
    if (/^https?:\/\//i.test(cleaned)) {
      console.log('resolveMediaUrl - Already full URL:', cleaned);
      return cleaned;
    }
    
    // Remove leading slash if present
    const withoutLeadingSlash = cleaned.startsWith('/') ? cleaned.substring(1) : cleaned;
    console.log('resolveMediaUrl - Without leading slash:', withoutLeadingSlash);
    
    // If path already includes 'uploads/', use it directly
    if (withoutLeadingSlash.startsWith('uploads/')) {
      const finalUrl = buildUrl(withoutLeadingSlash);
      console.log('resolveMediaUrl - Path has uploads/, Final URL:', finalUrl);
      return finalUrl;
    }
    
    // Otherwise, add 'uploads/' prefix (backend stores paths like "advertisements/file.mp4")
    const finalUrl = buildUrl(`uploads/${withoutLeadingSlash}`);
    console.log('resolveMediaUrl - Added uploads/ prefix, Final URL:', finalUrl);
    return finalUrl;
  };

  const handleCategorySelect = async (subCategory) => {
    if (!buyerToken) {
      alert('Please login to continue');
      return;
    }

    try {
      // Fetch quotes to show in collections
      const quotesResponse = await axios.get(buildUrl('api/quotes'), {
        headers: {
          Authorization: `Bearer ${buyerToken}`,
        },
      });
      
      if (quotesResponse.data.success) {
        const quotesList = quotesResponse.data.quotes || [];
        const activeQuotes = quotesList.filter(q => !q.isGenerated);
        setQuotes(activeQuotes);
        setAddedQuotes(activeQuotes);
        
        // MOBILE APP LOGIC: Automatically navigate based on quotes
        const hasPendingQuotes = activeQuotes.length > 0;
        
        if (hasPendingQuotes) {
          // Has quotes - go to Quote Request
          navigate('/buyer/quote-request', {
            state: { selectedCategory: subCategory }
          });
        } else {
          // No quotes - go to Buy Now to add products
          navigate('/buyer/buy-now', {
            state: { selectedCategory: subCategory }
          });
        }
      }
    } catch (err) {
      console.error('Error selecting category:', err);
      // If error fetching quotes, go to Buy Now as fallback
      navigate('/buyer/buy-now', {
        state: { selectedCategory: subCategory }
      });
    }
  };

  const handleAddMore = () => {
    setShowCategoryModal(false);
    navigate('/buyer/buy-now', {
      state: { selectedCategory: selectedCategory },
    });
  };

  const handleCancel = () => {
    setShowCategoryModal(false);
    setSelectedCategory(null);
  };

  const handleAdd = () => {
    // Add category to collection (navigate to buy-now to add products)
    setShowCategoryModal(false);
    navigate('/buyer/buy-now', {
      state: { selectedCategory: selectedCategory },
    });
  };

  const handleGenerateLead = () => {
    setShowCategoryModal(false);
    navigate('/buyer/quote-request', {
      state: { selectedCategory: selectedCategory },
    });
  };

  const handleVideoPlay = (subCategoryId) => {
    setVideoPlayStates(prev => ({
      ...prev,
      [subCategoryId]: !prev[subCategoryId],
    }));
  };

  if (loading) {
    return (
      <div className="insights-ads-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  if (error) {
    return (
      <div className="insights-ads-container">
        <div className="error-container">
          <AppText className="error-text">
            Error loading data: {error}
          </AppText>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  return (
    <div className="insights-ads-container">
      <div className="insights-ads-header">
        <img src="/logo.png" alt="Logo" className="insights-logo" />
      </div>
      <TopTabBar />
      <div className="insights-ads-content">
        {location.pathname === '/buyer/insights' ? (
          // INSIGHTS Tab - Show Advertisements
          <>
            <div className="header-section">
              <div className="insights-header-icon-wrapper">
                <MdInsights className="insights-header-icon" />
              </div>
              <AppText weight="Inter" className="header-text">
                INSIGHTS & ADVERTISEMENTS
              </AppText>
              <div className="insights-header-divider"></div>
              <AppText weight="Inter" className="sub-header-text">
                Explore our latest advertisements and insights about uPVC windows.
                Discover new products, trends, and special offers.
              </AppText>
            </div>

            <div className="categories-list">
              {advertisements.map((ad) => (
                <div key={ad._id} className="category-card">
                  <div className="card-header">
                    <div className="title-container">
                      <div className="category-title-wrapper">
                        <div className="category-title-line left"></div>
                        <AppText weight="Inter" className="category-title">
                          {ad.title}
                        </AppText>
                        <div className="category-title-line right"></div>
                      </div>
                    </div>
                  </div>
                  <AppText weight="Inter" className="category-description">
                    {ad.description}
                  </AppText>
                  <div className="video-container">
                    {ad.mediaUrl ? (
                      ad.type === 'video' ? (
                        <ReactPlayer
                          url={resolveMediaUrl(ad.mediaUrl)}
                          controls
                          playing={videoPlayStates[ad._id] || false}
                          width="100%"
                          height="100%"
                          onPlay={() => handleVideoPlay(ad._id)}
                          onPause={() => handleVideoPlay(ad._id)}
                          onError={(e) => {
                            console.error('=== Advertisement Video Load Error ===');
                            console.error('Ad ID:', ad._id);
                            console.error('Ad Title:', ad.title);
                            console.error('Original Path:', ad.mediaUrl);
                            console.error('Resolved URL:', resolveMediaUrl(ad.mediaUrl));
                            console.error('Error:', e);
                            console.error('=====================================');
                          }}
                          onReady={() => {
                            console.log('✓ Advertisement video ready:', {
                              id: ad._id,
                              title: ad.title,
                              url: resolveMediaUrl(ad.mediaUrl)
                            });
                          }}
                          config={{
                            file: {
                              attributes: {
                                controlsList: 'nodownload',
                                preload: 'metadata'
                              }
                            }
                          }}
                        />
                      ) : (
                        <img
                          src={resolveMediaUrl(ad.mediaUrl)}
                          alt={ad.title}
                          className="ad-image"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            console.error('Image failed to load:', {
                              originalUrl: ad.mediaUrl,
                              resolvedUrl: resolveMediaUrl(ad.mediaUrl)
                            });
                            e.target.style.display = 'none';
                          }}
                        />
                      )
                    ) : (
                      <div className="no-video">
                        <p>No media available</p>
                      </div>
                    )}
                    <div className="video-overlay"></div>
                  </div>
                  {ad.sponsorText && (
                    <div className="sponsor-container">
                      <div className="sponsor-content">
                        {ad.sponsorLogo ? (
                          <img
                            src={resolveMediaUrl(ad.sponsorLogo)}
                            alt="Sponsor"
                            className="sponsor-logo"
                          />
                        ) : (
                          <img src="/logo.png" alt="Logo" className="sponsor-logo" />
                        )}
                        <AppText weight="Inter" className="sponsor-text">
                          SPONSORED BY {ad.sponsorText.toUpperCase()}
                        </AppText>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          // BUY NOW Tab - Show Categories
          <>
            <div className="header-section">
              <AppText weight="Inter" className="header-text">
                SELECT YOUR PREFERRED CATEGORY
              </AppText>
              <AppText weight="Inter" className="sub-header-text">
                We've categorized uPVC windows into 3 tiers to match your style &
                requirements. Please select one category to explore the premium
                brands we offer.
              </AppText>
            </div>

            <div className="categories-list">
              {subCategories.map((subCategory) => (
                <div key={subCategory._id} className="category-card">
                  <div className="card-header">
                    <div className="title-container">
                      <div className="category-title-wrapper">
                        <div className="category-title-line left"></div>
                        <AppText weight="Inter" className="category-title">
                          {subCategory.name}
                        </AppText>
                        <div className="category-title-line right"></div>
                      </div>
                    </div>
                    <button
                      className="select-button"
                      onClick={() => handleCategorySelect(subCategory)}
                    >
                      <AppText weight="Inter" className="select-button-text">
                        SELECT
                      </AppText>
                      <MdArrowForward size={18} color="#fff" />
                    </button>
                  </div>
                  <AppText weight="Inter" className="category-description">
                    {subCategory.description}
                  </AppText>
                  <div className="video-container">
                    {subCategory.videoUrl ? (
                      <ReactPlayer
                        url={resolveMediaUrl(subCategory.videoUrl)}
                        controls
                        playing={videoPlayStates[subCategory._id] || false}
                        width="100%"
                        height="100%"
                        onPlay={() => handleVideoPlay(subCategory._id)}
                        onPause={() => handleVideoPlay(subCategory._id)}
                        onError={(e) => {
                          console.error('=== Subcategory Video Load Error ===');
                          console.error('Subcategory ID:', subCategory._id);
                          console.error('Subcategory Name:', subCategory.name);
                          console.error('Original Path:', subCategory.videoUrl);
                          console.error('Resolved URL:', resolveMediaUrl(subCategory.videoUrl));
                          console.error('Error:', e);
                          console.error('====================================');
                        }}
                        onReady={() => {
                          console.log('✓ Subcategory video ready:', {
                            id: subCategory._id,
                            name: subCategory.name,
                            url: resolveMediaUrl(subCategory.videoUrl)
                          });
                        }}
                        config={{
                          file: {
                            attributes: {
                              controlsList: 'nodownload',
                              preload: 'metadata'
                            }
                          }
                        }}
                      />
                    ) : (
                      <div className="no-video">
                        <p>No video available</p>
                      </div>
                    )}
                    <div className="video-overlay"></div>
                  </div>
                  <div className="sponsor-container">
                    <div className="sponsor-content">
                      {subCategory.sponsorLogo ? (
                        <img
                          src={resolveMediaUrl(subCategory.sponsorLogo)}
                          alt="Sponsor"
                          className="sponsor-logo"
                        />
                      ) : (
                        <img src="/logo.png" alt="Logo" className="sponsor-logo" />
                      )}
                      <AppText weight="Inter" className="sponsor-text">
                        SPONSORED BY{' '}
                        {subCategory?.sponsorText?.toUpperCase() || 'ELITE CREST'}
                      </AppText>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Category Selection Modal */}
      {showCategoryModal && selectedCategory && (
        <div className="category-modal-overlay" onClick={handleCancel}>
          <div className="category-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="category-modal-header">
              <AppText weight="Bold" className="category-modal-title">
                {selectedCategory.name}
              </AppText>
              <button className="category-modal-close" onClick={handleCancel}>
                <MdClose size={24} />
              </button>
            </div>

            {/* Your Collections Section */}
            <div className="collections-section">
              <AppText weight="SemiBold" className="collections-title">
                YOUR COLLECTIONS
              </AppText>
              {addedQuotes.length > 0 ? (
                <div className="collections-list">
                  {addedQuotes.map((quote, index) => (
                    <div key={quote._id || index} className="collection-item">
                      <div className="collection-item-info">
                        <AppText weight="Inter" className="collection-item-name">
                          {quote.product?.title || `Quote ${index + 1}`}
                        </AppText>
                        <AppText className="collection-item-details">
                          {quote.color} • {quote.installationLocation} • {quote.sqft || (quote.height * quote.width)} sqft
                        </AppText>
                      </div>
                      <div className="collection-item-badge">
                        <AppText weight="SemiBold" className="collection-item-quantity">
                          {quote.quantity}x
                        </AppText>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="collections-empty">
                  <MdShoppingCart size={40} color="#ccc" />
                  <AppText className="collections-empty-text">
                    No items in your collection yet
                  </AppText>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="category-modal-actions">
              <div className="category-modal-buttons-row">
                <button className="category-modal-button cancel-button" onClick={handleCancel}>
                  <AppText weight="SemiBold" className="category-modal-button-text">
                    CANCEL
                  </AppText>
                </button>
                <button className="category-modal-button add-button" onClick={handleAdd}>
                  <AppText weight="SemiBold" className="category-modal-button-text">
                    ADD
                  </AppText>
                </button>
              </div>
              <button className="category-modal-button add-more-button" onClick={handleAddMore}>
                <AppText weight="SemiBold" className="category-modal-button-text">
                  ADD MORE
                </AppText>
              </button>
            </div>

            {/* Generate Lead Button */}
            {addedQuotes.length > 0 && (
              <div className="generate-lead-section">
                <button className="generate-lead-button" onClick={handleGenerateLead}>
                  <AppText weight="Bold" className="generate-lead-button-text">
                    GENERATE LEAD
                  </AppText>
                  <MdArrowForward size={20} color="#fff" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <BuyerBottomNav />
    </div>
  );
};

export default InsightsAndAds;
