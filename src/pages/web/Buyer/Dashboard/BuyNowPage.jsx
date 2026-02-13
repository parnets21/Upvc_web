import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNotificationsNone, MdArrowBack, MdArrowForward, MdCheckCircle, MdHome, MdWindow, MdSend } from 'react-icons/md';
import ReactPlayer from 'react-player';
import axios from 'axios';
import { toast } from 'react-toastify';
import { buildUrl, API_BASE } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import TopTabBar from '../../../../components/web/TopTabBar/TopTabBar';
import AppText from '../../../../components/web/AppText';
import './BuyerDashboard.css';
import './BuyNowPage.css';

const BuyNowPage = () => {
  const { buyerToken } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [windowDesigns, setWindowDesigns] = useState([]);
  const [selectedDesign, setSelectedDesign] = useState(null);
  const [currentDesignIndex, setCurrentDesignIndex] = useState(0);
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [error, setError] = useState(null);

  const [quoteData, setQuoteData] = useState({
    color: '',
    location: '',
    height: '',
    width: '',
    quantity: '',
    remarks: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(buildUrl('api/options'));
      
      const formattedData = response.data.map(item => ({
        id: item._id,
        name: item.title.toUpperCase(),
        count: item.subOptions.length,
        designs: item.subOptions.map(subItem => ({
          id: subItem._id,
          title: subItem.title,
          video: subItem.videoUrl,
          features: subItem.features || [],
        })),
      }));
      
      setWindowDesigns(formattedData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching window designs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNotification = () => {
    navigate('/buyer/notifications');
  };

  const handleDesignSelection = (design) => {
    if (selectedDesign && selectedDesign.id === design.id) {
      setSelectedDesign(null);
      setCurrentDesignIndex(0);
    } else {
      setSelectedDesign(design);
      setCurrentDesignIndex(0);
    }
  };

  const handleNext = () => {
    if (selectedDesign && currentDesignIndex < selectedDesign.designs.length - 1) {
      setCurrentDesignIndex(currentDesignIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentDesignIndex > 0) {
      setCurrentDesignIndex(currentDesignIndex - 1);
    }
  };

  const handleAddQuote = () => {
    if (!buyerToken) {
      alert('Please login to add quotes');
      navigate('/buyer/login');
      return;
    }

    if (!selectedDesign) {
      alert('Please select a window design first');
      return;
    }

    setShowQuoteForm(true);
  };

  const handleSubmitQuote = async () => {
    if (!quoteData.color || !quoteData.location || !quoteData.height || !quoteData.width || !quoteData.quantity) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const currentDesign = selectedDesign.designs[currentDesignIndex];
      
      const response = await axios.post(
        buildUrl('api/quotes'),
        {
          productType: selectedDesign.name, // Category name as productType
          product: currentDesign.id, // Design ID (subOption ID)
          color: quoteData.color,
          installationLocation: quoteData.location, // Map location to installationLocation
          height: parseFloat(quoteData.height), // Convert to number
          width: parseFloat(quoteData.width), // Convert to number
          quantity: parseInt(quoteData.quantity), // Convert to number
          remark: quoteData.remarks || '', // Map remarks to remark
        },
        {
          headers: {
            Authorization: `Bearer ${buyerToken}`,
          },
        }
      );

      if (response.data.success) {
        toast.success('Quote added successfully!');
        setShowQuoteForm(false);
        setQuoteData({
          color: '',
          location: '',
          height: '',
          width: '',
          quantity: '',
          remarks: '',
        });
      } else {
        toast.error(response.data.message || 'Failed to add quote');
      }
    } catch (err) {
      console.error('Error adding quote:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to add quote. Please try again.';
      toast.error(errorMessage);
    }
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
      const finalUrl = `${API_BASE}/${withoutLeadingSlash}`;
      console.log('resolveMediaUrl - Path has uploads/, Final URL:', finalUrl);
      return finalUrl;
    }
    
    // Otherwise, add 'uploads/' prefix (backend stores paths like "advertisements/file.mp4")
    const finalUrl = `${API_BASE}/uploads/${withoutLeadingSlash}`;
    console.log('resolveMediaUrl - Added uploads/ prefix, Final URL:', finalUrl);
    return finalUrl;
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
          <AppText className="error-text">Error: {error}</AppText>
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

      <div className="buyer-dashboard-content buy-now-content">
        <div className="buy-now-header">
          <div className="buy-now-icon-wrapper">
            <MdHome className="buy-now-icon" />
          </div>
          <AppText weight="Inter" className="buy-now-title">
            SELECT WINDOW DESIGN
          </AppText>
          <div className="buy-now-divider"></div>
          <AppText weight="Inter" className="buy-now-subtitle">
            Choose from our premium window designs and request a quote
          </AppText>
        </div>

        <div className="window-designs-list">
          {windowDesigns.map((category) => (
            <div key={category.id} className="design-category">
              <button
                className={`category-header ${selectedDesign?.id === category.id ? 'active' : ''}`}
                onClick={() => handleDesignSelection(category)}
              >
                <div className="category-icon-wrapper">
                  <MdWindow className="category-icon" />
                </div>
                <div className="category-info">
                  <AppText weight="Inter" className="category-name">
                    {category.name}
                  </AppText>
                  <div className="category-count-wrapper">
                    <AppText weight="Inter" className="category-count">
                      {category.count} {category.count === 1 ? 'Design' : 'Designs'}
                    </AppText>
                  </div>
                </div>
                <div className="expand-icon-wrapper">
                  <span className="expand-icon">
                    {selectedDesign?.id === category.id ? '−' : '+'}
                  </span>
                </div>
              </button>

              {selectedDesign?.id === category.id && (
                <div className="designs-container">
                  <div className="design-navigation">
                    <button
                      className="nav-button"
                      onClick={handlePrev}
                      disabled={currentDesignIndex === 0}
                    >
                      <MdArrowBack size={24} />
                    </button>
                    <AppText weight="Inter" className="design-counter">
                      {currentDesignIndex + 1} / {selectedDesign.designs.length}
                    </AppText>
                    <button
                      className="nav-button"
                      onClick={handleNext}
                      disabled={currentDesignIndex === selectedDesign.designs.length - 1}
                    >
                      <MdArrowForward size={24} />
                    </button>
                  </div>

                  {selectedDesign.designs[currentDesignIndex] && (
                    <div className="design-card">
                      <div className="design-title-wrapper">
                        <div className="design-title-decoration"></div>
                        <AppText weight="Inter" className="design-title">
                          {selectedDesign.designs[currentDesignIndex].title}
                        </AppText>
                        <div className="design-title-decoration"></div>
                      </div>

                      {selectedDesign.designs[currentDesignIndex].video && (
                        <div className="design-video-container">
                          <ReactPlayer
                            url={resolveMediaUrl(selectedDesign.designs[currentDesignIndex].video)}
                            controls
                            playing={false}
                            width="100%"
                            height="100%"
                            onError={(e) => {
                              const videoUrl = resolveMediaUrl(selectedDesign.designs[currentDesignIndex].video);
                              console.error('\n❌ === BuyNowPage Video Load Error ===');
                              console.error('Design Title:', selectedDesign.designs[currentDesignIndex].title);
                              console.error('Design Index:', currentDesignIndex);
                              console.error('Category:', selectedDesign.name);
                              console.error('Original Video Path:', selectedDesign.designs[currentDesignIndex].video);
                              console.error('Resolved URL:', videoUrl);
                              console.error('API Base URL:', API_BASE);
                              console.error('Error Event:', e);
                              console.error('Error Type:', e?.type);
                              console.error('Error Target:', e?.target);
                              console.error('\n💡 Troubleshooting:');
                              console.error('1. Check if file exists at:', videoUrl);
                              console.error('2. Verify file permissions on server');
                              console.error('3. Check server CORS settings for video files');
                              console.error('4. Test URL directly in browser:', videoUrl);
                              console.error('========================================\n');
                            }}
                            onReady={() => {
                              console.log('✅ BuyNowPage video ready:', {
                                title: selectedDesign.designs[currentDesignIndex].title,
                                originalPath: selectedDesign.designs[currentDesignIndex].video,
                                resolvedUrl: resolveMediaUrl(selectedDesign.designs[currentDesignIndex].video)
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
                        </div>
                      )}

                      {selectedDesign.designs[currentDesignIndex].features?.length > 0 && (
                        <div className="design-features">
                          <div className="features-header">
                            <AppText weight="Inter" className="features-title">
                              Key Features
                            </AppText>
                            <div className="features-badge">
                              {selectedDesign.designs[currentDesignIndex].features.length}
                            </div>
                          </div>
                          <div className="features-grid">
                            {selectedDesign.designs[currentDesignIndex].features.map((feature, idx) => (
                              <div key={idx} className="feature-item">
                                <div className="feature-icon-wrapper">
                                  <MdCheckCircle className="feature-icon" />
                                </div>
                                <AppText weight="Inter" className="feature-text">
                                  {feature}
                                </AppText>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <button className="add-quote-button" onClick={handleAddQuote}>
                        <AppText weight="Inter" className="add-quote-text">
                          ADD TO QUOTE
                        </AppText>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showQuoteForm && (
        <div className="quote-modal-overlay" onClick={() => setShowQuoteForm(false)}>
          <div className="quote-modal" onClick={(e) => e.stopPropagation()}>
            <div className="quote-modal-header">
              <AppText weight="Inter" className="quote-modal-title">
                Request Quote
              </AppText>
              <button className="close-button" onClick={() => setShowQuoteForm(false)}>
                ×
              </button>
            </div>

            <div className="quote-form">
              <div className="form-group">
                <label>Color *</label>
                <select
                  value={quoteData.color}
                  onChange={(e) => setQuoteData({ ...quoteData, color: e.target.value })}
                >
                  <option value="">Select Color</option>
                  <option value="White">White</option>
                  <option value="Black">Black</option>
                  <option value="Wooden Brown">Wooden Brown</option>
                  <option value="Silver Grey">Silver Grey</option>
                  <option value="Golden Oak">Golden Oak</option>
                </select>
              </div>

              <div className="form-group">
                <label>Location *</label>
                <select
                  value={quoteData.location}
                  onChange={(e) => setQuoteData({ ...quoteData, location: e.target.value })}
                >
                  <option value="">Select Location</option>
                  <option value="Balcony">Balcony</option>
                  <option value="Living Room">Living Room</option>
                  <option value="Bedroom">Bedroom</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Bathroom">Bathroom</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Height (ft) *</label>
                  <input
                    type="number"
                    value={quoteData.height}
                    onChange={(e) => setQuoteData({ ...quoteData, height: e.target.value })}
                    placeholder="e.g. 5"
                  />
                </div>

                <div className="form-group">
                  <label>Width (ft) *</label>
                  <input
                    type="number"
                    value={quoteData.width}
                    onChange={(e) => setQuoteData({ ...quoteData, width: e.target.value })}
                    placeholder="e.g. 4"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  value={quoteData.quantity}
                  onChange={(e) => setQuoteData({ ...quoteData, quantity: e.target.value })}
                  placeholder="e.g. 2"
                />
              </div>

              <div className="form-group">
                <label>Remarks</label>
                <textarea
                  value={quoteData.remarks}
                  onChange={(e) => setQuoteData({ ...quoteData, remarks: e.target.value })}
                  placeholder="Any additional information..."
                  rows="3"
                />
              </div>

              <button className="submit-quote-button" onClick={handleSubmitQuote}>
                <AppText weight="Inter" className="submit-quote-text">
                  SUBMIT QUOTE
                </AppText>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Quote Request Button */}
      {buyerToken && (
        <div style={{ 
          position: 'fixed', 
          bottom: '100px', 
          right: '20px', 
          zIndex: 1000 
        }}>
          <button
            onClick={() => navigate('/buyer/quote-request')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 24px',
              backgroundColor: '#000',
              color: '#fff',
              border: 'none',
              borderRadius: '50px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#333'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#000'}
          >
            <MdSend size={20} />
            <span>Submit Quote Request</span>
          </button>
        </div>
      )}

      <BuyerBottomNav />
    </div>
  );
};

export default BuyNowPage;
