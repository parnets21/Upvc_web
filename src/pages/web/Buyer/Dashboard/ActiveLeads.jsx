import { useState, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { MdExpandMore, MdExpandLess, MdPhone, MdChat, MdLocationOn, MdBusiness, MdBuild, MdPeople, MdPictureAsPdf, MdPlayCircleFilled, MdVideocamOff, MdErrorOutline } from 'react-icons/md';
import axios from 'axios';
import { buildUrl } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import AppText from '../../../../components/web/AppText';
import './ActiveLeads.css';

const ActiveLeads = () => {
  const { buyerToken } = useAuth();
  const [leadsData, setLeadsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedLead, setExpandedLead] = useState(null); 
  const [activeSellerIndex, setActiveSellerIndex] = useState({});
  const [activeVideo, setActiveVideo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [videoErrors, setVideoErrors] = useState({});
  const [videoLoading, setVideoLoading] = useState({});
  const [loadedVideos, setLoadedVideos] = useState(new Set());
  const playerRefs = useRef({});

  useEffect(() => {
    if (buyerToken) {
      fetchLeads();
    }
  }, [buyerToken]);

  const fetchLeads = async () => {
    try {
      if (!buyerToken) {
        return;
      }
      const response = await axios.get(buildUrl('api/buyer/leads'), {
        headers: {
          Authorization: `Bearer ${buyerToken}`,
        },
      });

      if (response.data.success) {
        setLeadsData(response.data.leads);
        setVideoErrors({});
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setVideoErrors({});
    setActiveVideo(null);
    setVideoLoading({});
    setLoadedVideos(new Set());
    fetchLeads();
  };

  const toggleLead = (leadId) => {
    if (expandedLead === leadId) {
      setExpandedLead(null);
      setActiveVideo(null);
    } else {
      setExpandedLead(leadId);
      if (!activeSellerIndex[leadId]) {
        setActiveSellerIndex(prev => ({ ...prev, [leadId]: 0 }));
      }
    }
  };

  const handleVideoPress = (videoId) => {
    if (!loadedVideos.has(videoId)) {
      setLoadedVideos(prev => new Set(prev).add(videoId));
      return;
    }
    if (activeVideo === videoId) {
      setActiveVideo(null);
    } else {
      setActiveVideo(videoId);
    }
  };

  const getVideoUrl = (url) => {
    if (!url) return null;
    let normalizedUrl = url.trim().replace(/\\/g, '/');
    if (normalizedUrl.startsWith('http://') || normalizedUrl.startsWith('https://')) {
      return normalizedUrl;
    }
    return buildUrl(normalizedUrl);
  };

  const getVisitingCardUrl = (url) => {
    if (!url) return null;
    let normalizedUrl = url.trim().replace(/\\/g, '/');
    if (normalizedUrl.startsWith('http://') || normalizedUrl.startsWith('https://')) {
      return normalizedUrl;
    }
    return buildUrl(normalizedUrl);
  };

  const handleCall = (phoneNumber) => {
    window.open(`tel:${phoneNumber}`, '_self');
  };

  const handleWhatsApp = (whatsappNumber) => {
    window.open(`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`, '_blank');
  };

  const openPDF = (url) => {
    if (url) {
      window.open(url, '_blank');
    }
  };

  const calculateTotalSqFt = (quotes) => {
    let total = 0;
    quotes.forEach((quote) => {
      if (quote.size) {
        const match = quote.size.match(/(\d+(?:\.\d+)?)ft\s*x\s*(\d+(?:\.\d+)?)ft/i);
        if (match) {
          const width = parseFloat(match[1]);
          const height = parseFloat(match[2]);
          total += (width * height) * (quote.quantity || 1);
        }
      }
    });
    return total;
  };

  const calculateSqFt = (size) => {
    if (!size) return '';
    const match = size.match(/(\d+(?:\.\d+)?)ft\s*x\s*(\d+(?:\.\d+)?)ft/i);
    if (match) {
      const width = parseFloat(match[1]);
      const height = parseFloat(match[2]);
      return (width * height) + ' sq ft';
    }
    return size;
  };

  const renderSellerItem = (seller, leadId, index) => {
    const videoId = `${leadId}-${seller.id}`;
    const isVideoActive = activeVideo === videoId;
    const videoUrl = getVideoUrl(seller.video);
    const hasVideoError = videoErrors[videoId];
    const isLoading = videoLoading[videoId];
    const isVideoLoaded = loadedVideos.has(videoId);
    const shouldLoadVideo = isVideoLoaded && expandedLead === leadId && videoUrl && !hasVideoError;
    const visitingCardUrl = getVisitingCardUrl(seller.visitingCard);

    return (
      <div key={seller.id} className="seller-card">
        <div className="seller-header">
          <AppText weight="Inter" className="brand-name">
            {seller.brandName}
          </AppText>
        </div>

        {videoUrl ? (
          <div className="video-container" onClick={() => handleVideoPress(videoId)}>
            {shouldLoadVideo && !hasVideoError ? (
              <>
                <ReactPlayer
                  ref={ref => (playerRefs.current[videoId] = ref)}
                  url={videoUrl}
                  playing={isVideoActive}
                  controls
                  width="100%"
                  height="100%"
                  onError={() => setVideoErrors(prev => ({ ...prev, [videoId]: true }))}
                  onReady={() => {
                    setVideoLoading(prev => ({ ...prev, [videoId]: false }));
                    setLoadedVideos(prev => new Set(prev).add(videoId));
                  }}
                  onBuffer={() => setVideoLoading(prev => ({ ...prev, [videoId]: true }))}
                />
                {isLoading && (
                  <div className="video-loading-overlay">
                    <div className="spinner"></div>
                    <AppText weight="Inter" className="video-loading-text">
                      Loading video...
                    </AppText>
                  </div>
                )}
              </>
            ) : hasVideoError ? (
              <div className="video-error-container">
                <MdErrorOutline size={50} color="#ff4444" />
                <AppText weight="Inter" className="video-error-text">
                  Video unavailable
                </AppText>
              </div>
            ) : (
              <div className="video-placeholder-container">
                <MdPlayCircleFilled size={60} color="rgba(255,255,255,0.8)" />
                <AppText weight="Inter" className="video-placeholder-text">
                  Tap to load video
                </AppText>
              </div>
            )}
          </div>
        ) : (
          <div className="no-video-container">
            <MdVideocamOff size={60} color="#ccc" />
            <AppText weight="Inter" className="no-video-text">
              No video available
            </AppText>
          </div>
        )}

        <div className="seller-details">
          <DetailRow icon={<MdPeople />} text={seller.name} />
          <button className="detail-row" onClick={() => handleCall(seller.contactNo)}>
            <MdPhone size={18} color="#555" />
            <AppText weight="Inter" className="detail-text">
              {seller.contactNo}
            </AppText>
          </button>
          <button className="detail-row" onClick={() => handleWhatsApp(seller.whatsapp)}>
            <MdChat size={18} color="#555" />
            <AppText weight="Inter" className="detail-text">
              {seller.whatsapp}
            </AppText>
          </button>
          <DetailRow icon={<MdLocationOn />} text={seller.address} />
          <DetailRow icon={<MdBusiness />} text={`${seller.yearsInBusiness} years in business`} />
          <DetailRow icon={<MdBuild />} text={`Capacity: ${seller.manuCap}`} />
          <DetailRow icon={<MdPeople />} text={`Team: ${seller.teamSize}`} />

          <div className="quotes-container">
            <AppText weight="Inter" className="section-title">
              Your Selections
            </AppText>
            <AppText weight="Inter" className="quote-detail total">
              <strong>Total: {calculateTotalSqFt(seller.quotes)} sq ft</strong>
            </AppText>
            {seller.quotes.map((quote, idx) => (
              <div key={idx} className="quote-item">
                <AppText weight="Inter" className="quote-title">
                  {quote.productTitle} ({quote.color})
                </AppText>
                <AppText weight="Inter" className="quote-detail">
                  Size: {calculateSqFt(quote.size)} | Qty: {quote.quantity}
                </AppText>
              </div>
            ))}
          </div>
        </div>

        <div className="pdf-card">
          <MdPictureAsPdf size={40} color="#fff" />
          <AppText weight="Inter" className="pdf-title">
            {visitingCardUrl ? 'View Visiting Card' : 'Dummy Visiting Card'}
          </AppText>
          <button className="open-button" onClick={() => openPDF(visitingCardUrl)}>
            <AppText weight="Inter" className="open-button-text">
              Open PDF
            </AppText>
          </button>
        </div>
      </div>
    );
  };

  const DetailRow = ({ icon, text }) => (
    <div className="detail-row">
      {icon}
      <AppText weight="Inter" className="detail-text">
        {text}
      </AppText>
    </div>
  );

  const renderLeadCard = (lead) => {
    const currentIndex = activeSellerIndex[lead.id] || 0;
    const hasMultipleSellers = lead.sellers && lead.sellers.length > 1;

    return (
      <div key={lead.id} className="lead-card">
        <button
          className="lead-header-button"
          onClick={() => toggleLead(lead.id)}
        >
          <div className="lead-header">
            <div className="lead-header-content">
              <AppText weight="Inter" className="lead-date">
                {lead.date}
              </AppText>
              <AppText weight="Inter" className="lead-project">
                {lead.projectName}
              </AppText>
              <AppText weight="Inter" className="lead-address">
                {lead.projectAddress}
              </AppText>
              <div className="project-meta">
                <AppText weight="Inter" className="meta-text">
                  Stage: {lead.projectStage}
                </AppText>
                <AppText weight="Inter" className="meta-text">
                  Timeline: {lead.projectTimeline}
                </AppText>
              </div>
              <AppText weight="Inter" className="lead-category">
                {lead.category}
              </AppText>
            </div>
            {expandedLead === lead.id ? (
              <MdExpandLess size={24} color="#000" />
            ) : (
              <MdExpandMore size={24} color="#000" />
            )}
          </div>
        </button>

        {expandedLead === lead.id && (
          <div className="sellers-container">
            {lead.sellers && lead.sellers.length === 0 ? (
              <div className="no-sellers">
                <AppText weight="Inter" className="no-sellers-text">
                  No seller responses yet. Please check back later!
                </AppText>
                <div className="quotes-container">
                  <AppText weight="Inter" className="section-title">
                    Your Selections
                  </AppText>
                  <AppText weight="Inter" className="quote-detail total">
                    <strong>Total: {calculateTotalSqFt(lead.quotes)} sq ft</strong>
                  </AppText>
                  {lead.quotes?.map((quote, idx) => (
                    <div key={idx} className="quote-item">
                      <AppText weight="Inter" className="quote-title">
                        {quote.productTitle} ({quote.color})
                      </AppText>
                      <AppText weight="Inter" className="quote-detail">
                        Size: {calculateSqFt(quote.size)} | Qty: {quote.quantity}
                      </AppText>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {hasMultipleSellers && (
                  <div className="seller-dots">
                    {lead.sellers.map((_, idx) => (
                      <button
                        key={idx}
                        className={`dot ${idx === currentIndex ? 'active' : ''}`}
                        onClick={() => setActiveSellerIndex(prev => ({ ...prev, [lead.id]: idx }))}
                      />
                    ))}
                  </div>
                )}
                <div className="sellers-carousel">
                  {lead.sellers && lead.sellers.length > 0 && (
                    <div className="seller-item-wrapper">
                      {renderSellerItem(lead.sellers[currentIndex], lead.id, currentIndex)}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="active-leads-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  return (
    <div className="active-leads-container">
      <div className="active-leads-header">
        <img src="/logo.png" alt="Logo" className="active-leads-logo" />
      </div>
      <div className="active-leads-content">
        {leadsData.length > 0 ? (
          <div className="leads-list">
            {leadsData.map(renderLeadCard)}
          </div>
        ) : (
          <div className="empty-container">
            <AppText weight="Inter" className="empty-text">
              No leads found
            </AppText>
          </div>
        )}
      </div>
      <BuyerBottomNav />
    </div>
  );
};

export default ActiveLeads;
