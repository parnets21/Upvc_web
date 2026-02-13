import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { MdFilterList, MdLocationOn, MdDateRange, MdClose, MdChevronRight, MdInfoOutline } from 'react-icons/md';
import { useAuth } from '../../../context/web/AuthContext';
import { API_BASE } from '../../../config/api';
import AppText from '../../../components/web/AppText';
import SellerBottomNav from '../../../components/web/SellerBottomNav/SellerBottomNav';
import './SellerLeads.css';

const SellerLeads = () => {
  const { sellerToken } = useAuth();
  const navigate = useNavigate();
  
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showSlotDetails, setShowSlotDetails] = useState(false);
  const [currentLead, setCurrentLead] = useState(null);
  const [showPremiumPopup, setShowPremiumPopup] = useState(false);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [remainingQuota, setRemainingQuota] = useState(0);
  const [useFreeQuota, setUseFreeQuota] = useState(false);
  const [maxSlots, setMaxSlots] = useState(6);

  useEffect(() => {
    fetchLeads();
    fetchQuota();
  }, []);

  const fetchQuota = async () => {
    try {
      if (!sellerToken) return;
      const response = await axios.get(`${API_BASE}/api/seller/lead/quota`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      setRemainingQuota(response.data.remainingQuota);
    } catch (error) {
      console.error('Error fetching quota:', error);
    }
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      console.log('=== Fetching Leads ===');
      const response = await axios.get(`${API_BASE}/api/seller/lead`);
      console.log('API Response:', response.data);
      console.log('Total leads from API:', response.data.leads?.length || 0);

      if (response.data.success) {
        const now = Date.now();
        const fortyEightHoursAgo = now - (48 * 60 * 60 * 1000);
        console.log('Current time:', new Date(now).toISOString());
        console.log('48 hours ago:', new Date(fortyEightHoursAgo).toISOString());
        
        // Log all leads before filtering
        if (response.data.leads && response.data.leads.length > 0) {
          response.data.leads.forEach((lead, index) => {
            const leadCreatedAt = new Date(lead.createdAt).getTime();
            const hoursSinceCreation = (now - leadCreatedAt) / (1000 * 60 * 60);
            const isWithin48Hours = leadCreatedAt >= fortyEightHoursAgo;
            console.log(`Lead ${index + 1}:`, {
              id: lead._id,
              status: lead.status,
              createdAt: lead.createdAt,
              createdAtTimestamp: leadCreatedAt,
              hoursSinceCreation: hoursSinceCreation.toFixed(2),
              isWithin48Hours: isWithin48Hours,
              availableSlots: lead.availableSlots,
              hasAvailableSlots: lead.availableSlots > 0,
              statusMatch: lead.status === 'new' || lead.status === 'in-progress'
            });
          });
        }
        
        // Filter leads: within 48 hours, available slots > 0, and status is 'new' or 'in-progress'
        const filteredLeads = response.data.leads
          .filter(lead => {
            const leadCreatedAt = new Date(lead.createdAt).getTime();
            return leadCreatedAt >= fortyEightHoursAgo;
          })
          .filter(lead => lead.availableSlots > 0)
          .filter(lead => lead.status === 'new' || lead.status === 'in-progress');
        
        console.log('Leads after filtering:', filteredLeads.length);
        
        const formattedLeads = filteredLeads.map(lead => ({
          id: lead._id,
          city: lead.projectInfo.address,
          projectArea: lead?.projectInfo?.area,
          pincode: lead.projectInfo.pincode,
          area: `${lead.totalSqft} sq ft`,
          timeline: lead.projectInfo.timeline,
          price: `₹${Math.round(lead.dynamicSlotPrice || lead.basePricePerSqft * lead.totalSqft)}`,
          date: format(new Date(lead.createdAt), 'yyyy-MM-dd'),
          specs: lead.quotes?.map(q => q.product?.title).join(', ') || 'N/A',
          slotsLeft: lead.availableSlots,
          status: lead.status || 'new',
          slotOccupants: lead?.seller?.map(s => ({
            id: s.sellerId?._id,
            name: s.sellerId?.companyName,
            brand: s.sellerId?.brandOfProfileUsed
          })),
          rawData: lead,
        }));
        setLeads(formattedLeads);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
      alert('Failed to fetch leads');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeads();
  };

  const filteredLeads = selectedDate
    ? leads.filter(lead => lead.date === selectedDate)
    : leads;

  const toggleCalendar = () => setShowCalendar(!showCalendar);
  
  const clearFilter = () => setSelectedDate(null);

  const checkExistingVideo = async () => {
    try {
      if (!sellerToken) return false;
      const response = await axios.get(`${API_BASE}/api/sellers`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      return response.data.success && response.data.seller.businessProfileVideo;
    } catch (error) {
      console.error('Error checking video:', error);
      return false;
    }
  };

  const handleBuyLead = async (lead) => {
    if (!sellerToken) {
      alert('Please login');
      return;
    }

    setCurrentLead(lead);
    setMaxSlots(lead.slotsLeft);

    const hasVideo = await checkExistingVideo();
    if (!hasVideo) {
      setShowPremiumPopup(true);
      return;
    }

    try {
      const quotaCheck = await axios.get(
        `${API_BASE}/api/seller/lead/lead-quota-check/${lead.id}`,
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      if (remainingQuota > 0 && !quotaCheck.data.alreadyUsed) {
        setShowQuotaModal(true);
      } else {
        setShowQuotaModal(true);
      }
    } catch (error) {
      console.error('Error checking quota:', error);
    }
  };

  const handlePurchaseLead = async (slotsToBuy, actualPrice) => {
    try {
      setShowQuotaModal(false);
      if (!sellerToken || !currentLead) return;

      const leadSqft = currentLead.rawData.totalSqft;
      const freeSqftToUse = useFreeQuota
        ? Math.min(50, remainingQuota, leadSqft)
        : 0;

      const payload = {
        leadId: currentLead.rawData._id,
        slotsToBuy,
        useFreeQuota,
        freeSqftToUse,
        price: actualPrice
      };

      const response = await axios.post(
        `${API_BASE}/api/seller/lead/purchase`,
        payload,
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );

      if (response.data.success) {
        setShowSlotModal(false);
        setUseFreeQuota(false);
        await Promise.all([fetchLeads(), fetchQuota()]);
        alert(useFreeQuota
          ? `Used ${freeSqftToUse} sqft from your free quota`
          : 'Lead purchased successfully');
        navigate('/seller/contact-buyer', {
          state: {
            lead: currentLead,
            purchaseDetails: {
              freeSqftUsed: freeSqftToUse,
              amountPaid: response.data.actualPricePaid
            }
          }
        });
      }
    } catch (error) {
      alert(error.response?.data?.message || error.message || 'Purchase failed');
    }
  };

  const renderSlotIndicator = (lead) => {
    const totalSlots = 6;
    const slotsLeft = lead.slotsLeft;
    const slotsTaken = totalSlots - slotsLeft;

    return (
      <div className="slot-container">
        <div className="slot-header">
          <AppText weight="Inter" className="slot-text">
            {slotsLeft} SLOTS LEFT ({slotsTaken}/{totalSlots})
          </AppText>
          {slotsTaken > 0 && (
            <button
              className="view-occupants-button"
              onClick={() => {
                setCurrentLead(lead);
                setShowSlotDetails(true);
              }}
            >
              <AppText weight="Inter" className="view-occupants-text">
                View Occupants
              </AppText>
              <MdChevronRight size={16} />
            </button>
          )}
        </div>
        <div className="slot-bar">
          {[...Array(totalSlots)].map((_, index) => (
            <div
              key={index}
              className={`slot ${index < slotsTaken ? 'slot-empty' : 'slot-filled'}`}
            />
          ))}
        </div>
      </div>
    );
  };

  const CountdownTimer = ({ createdAt }) => {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
      const calculateTimeLeft = () => {
        const expiryTime = new Date(createdAt).getTime() + 48 * 60 * 60 * 1000;
        const difference = expiryTime - new Date().getTime();

        if (difference > 0) {
          return {
            hours: Math.floor(difference / (1000 * 60 * 60)),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60),
          };
        }
        return { hours: 0, minutes: 0, seconds: 0 };
      };

      setTimeLeft(calculateTimeLeft());
      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft());
      }, 1000);

      return () => clearInterval(timer);
    }, [createdAt]);

    const formatTime = (time) => String(time).padStart(2, '0');

    if (timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0) {
      return (
        <div className="expired-container">
          <AppText weight="SemiBold" className="expired-text">Lead Expired</AppText>
        </div>
      );
    }

    return (
      <div className="countdown-container">
        <AppText weight="SemiBold" className="countdown-title">Expires In</AppText>
        <div className="countdown-row">
          <div className="countdown-unit">
            <AppText weight="Bold" className="countdown-time">{formatTime(timeLeft.hours)}</AppText>
            <AppText weight="Medium" className="countdown-label">HRS</AppText>
          </div>
          <AppText weight="Bold" className="countdown-separator">:</AppText>
          <div className="countdown-unit">
            <AppText weight="Bold" className="countdown-time">{formatTime(timeLeft.minutes)}</AppText>
            <AppText weight="Medium" className="countdown-label">MINS</AppText>
          </div>
          <AppText weight="Bold" className="countdown-separator">:</AppText>
          <div className="countdown-unit">
            <AppText weight="Bold" className="countdown-time">{formatTime(timeLeft.seconds)}</AppText>
            <AppText weight="Medium" className="countdown-label">SECS</AppText>
          </div>
        </div>
      </div>
    );
  };

  const QuotaModal = () => {
    if (!currentLead?.rawData) return null;

    const leadSqft = currentLead.rawData.totalSqft || 0;
    const timeline = String(currentLead.rawData.projectInfo.timeline || "").toLowerCase();
    const basePricePerSlot = 599;
    const slotsToBuy = 1;

    let priceMultiplier = 1;
    if (timeline.includes("31-60 days")) {
      priceMultiplier = 0.8330550918;
    } else if (timeline.includes("above 60 days") || timeline.includes("60+ days")) {
      priceMultiplier = 0.6661101836;
    }

    const maxFreeApplicable = Math.min(50, remainingQuota, leadSqft);
    const freeSqftUsed = useFreeQuota ? maxFreeApplicable : 0;
    const freeSqftValue = freeSqftUsed * (basePricePerSlot / leadSqft) * priceMultiplier;
    const firstSlotPrice = basePricePerSlot * priceMultiplier - freeSqftValue;
    const actualPrice = firstSlotPrice;

    return (
      <div className={`modal-overlay ${showQuotaModal ? 'active' : ''}`} onClick={() => setShowQuotaModal(false)}>
        <div className="quota-modal" onClick={(e) => e.stopPropagation()}>
          <AppText weight="SemiBold" className="modal-title">Use Free Quota</AppText>
          
          <div className="quota-summary">
            <div className="quota-row">
              <AppText className="quota-label">Monthly Bonus:</AppText>
              <AppText weight="SemiBold" className="quota-value">200 sqft</AppText>
            </div>
            <div className="quota-row">
              <AppText className="quota-label">Used:</AppText>
              <AppText weight="SemiBold" className="quota-value">{200 - parseInt(remainingQuota)} sqft</AppText>
            </div>
            <div className="quota-divider" />
            <div className="quota-row">
              <AppText className="quota-label">Available:</AppText>
              <AppText weight="Bold" className="quota-value-highlight">{remainingQuota} sqft</AppText>
            </div>
          </div>

          <AppText weight="Inter" className="quota-info">
            A maximum of 50 sqft can be used per transaction.
          </AppText>

          <div className="quota-calculation">
            <div className="quota-row">
              <AppText className="quota-calc-text">Lead Size:</AppText>
              <AppText weight="SemiBold" className="quota-calc-text">{leadSqft} sqft</AppText>
            </div>
            <div className="quota-row">
              <AppText className="quota-calc-text">Free Quota Applicable:</AppText>
              <AppText weight="Bold" className="quota-calc-text">{Math.min(50, remainingQuota, leadSqft)} sqft</AppText>
            </div>
          </div>

          {remainingQuota > 0 && (
            <div className="quota-option">
              <input
                type="checkbox"
                checked={useFreeQuota}
                onChange={(e) => setUseFreeQuota(e.target.checked)}
                className="quota-checkbox"
              />
              <AppText weight="Inter" className="quota-option-text">
                Apply free quota to this purchase
              </AppText>
            </div>
          )}

          <AppText weight="SemiBold" className="total-amount">
            Total payable amount: ₹{Math.round(actualPrice)}
          </AppText>

          <div className="quota-buttons">
            <button
              className="quota-button cancel-button"
              onClick={() => {
                setUseFreeQuota(false);
                setShowQuotaModal(false);
              }}
            >
              <AppText weight="SemiBold">CANCEL</AppText>
            </button>
            <button
              className="quota-button buy-button"
              onClick={() => {
                handlePurchaseLead(1, actualPrice);
                setShowQuotaModal(false);
              }}
            >
              <AppText weight="SemiBold">BUY</AppText>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const PremiumPopup = () => (
    <div className={`modal-overlay ${showPremiumPopup ? 'active' : ''}`} onClick={() => setShowPremiumPopup(false)}>
      <div className="premium-modal" onClick={(e) => e.stopPropagation()}>
        <div className="premium-header">
          <AppText weight="Inter" className="premium-title">Your chance</AppText>
          <AppText weight="Inter" className="premium-subtitle">of cracking the lead increases</AppText>
          <AppText weight="Inter" className="premium-highlight">by 80% when your</AppText>
          <AppText weight="Inter" className="premium-subtitle">customer sees your work and you</AppText>
        </div>
        <div className="premium-buttons">
          <button
            className="premium-button primary-button"
            onClick={() => {
              setShowPremiumPopup(false);
              navigate('/seller/dashboard');
            }}
          >
            <AppText weight="Inter">Upload Video</AppText>
          </button>
          <button
            className="premium-button secondary-button"
            onClick={() => {
              setShowPremiumPopup(false);
              setShowQuotaModal(true);
            }}
          >
            <AppText weight="Inter">Skip for now</AppText>
          </button>
        </div>
      </div>
    </div>
  );

  const SlotOccupantsModal = () => (
    <div className={`modal-overlay ${showSlotDetails ? 'active' : ''}`} onClick={() => setShowSlotDetails(false)}>
      <div className="occupants-modal" onClick={(e) => e.stopPropagation()}>
        <div className="occupants-header">
          <AppText weight="Inter" className="occupants-title">
            Slot Occupants ({currentLead?.slotOccupants?.length || 0}/{currentLead?.rawData?.maxSlots || 6})
          </AppText>
          <button className="close-button" onClick={() => setShowSlotDetails(false)}>
            <MdClose size={24} />
          </button>
        </div>
        <div className="occupants-list">
          {currentLead?.slotOccupants?.map((occupant, index) => (
            <div key={index} className="occupant-card">
              <AppText weight="Inter" className="occupant-brand">
                {occupant.brand || 'Unknown Brand'}
              </AppText>
              <AppText weight="Inter" className="occupant-name">
                {occupant.name || 'Unknown Seller'}
              </AppText>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="seller-leads-container">
        <div className="seller-loading">
          <div className="spinner"></div>
          <AppText>Loading leads...</AppText>
        </div>
        <SellerBottomNav />
      </div>
    );
  }

  return (
    <div className="seller-leads-container">
      <div className="seller-leads-content">
        <div className="leads-header">
          <img src="/logo.png" alt="Logo" className="seller-logo" />
          <div className="header-content">
            <AppText weight="SemiBold" className="header-subtitle">
              Only 6 lucky manufacturers get a chance to buy a 100% authentic and verified lead.
            </AppText>
            <AppText weight="Bold" className="header-subtitle-bold">
              Are you one of them?
            </AppText>
          </div>
        </div>

        <div className="leads-scroll">
          {filteredLeads.length > 0 ? (
            filteredLeads.map(lead => (
              <div key={lead.id} className="lead-card">
                <CountdownTimer createdAt={lead.rawData.createdAt} />
                
                <div className="card-header">
                  <div className="location-tag">
                    <MdLocationOn size={16} />
                    <AppText weight="Inter" className="location-text">
                      {lead.projectArea}
                    </AppText>
                  </div>
                </div>

                <div className="details-grid">
                  <div className="detail-item">
                    <AppText weight="Inter" className="detail-label">PIN CODE</AppText>
                    <AppText weight="SemiBold" className="detail-value">{lead.pincode}</AppText>
                  </div>
                  <div className="detail-item">
                    <AppText weight="Inter" className="detail-label">AREA</AppText>
                    <AppText weight="SemiBold" className="detail-value">{lead.area}</AppText>
                  </div>
                  <div className="detail-item">
                    <AppText weight="Inter" className="detail-label">TIMELINE</AppText>
                    <AppText weight="SemiBold" className="detail-value">{lead.timeline}</AppText>
                  </div>
                  <div className="detail-item">
                    <AppText weight="Inter" className="detail-label">COLOR</AppText>
                    <div className="color-list">
                      {lead.rawData?.quotes?.length > 0 ? (
                        lead.rawData.quotes.map((quote, index) => {
                          const totalSqft = (quote.sqft || 0) * (quote.quantity || 1);
                          return (
                            <AppText key={index} weight="SemiBold" className="detail-value">
                              {quote.color || 'N/A'} - {totalSqft} sqft
                            </AppText>
                          );
                        })
                      ) : (
                        <AppText weight="SemiBold" className="detail-value">N/A</AppText>
                      )}
                    </div>
                  </div>
                </div>

                {renderSlotIndicator(lead)}

                <div className="price-container">
                  <button
                    className="buy-button"
                    onClick={() => handleBuyLead(lead)}
                  >
                    <AppText weight="Inter" className="buy-button-text">BUY LEAD</AppText>
                    <span className="arrow">→</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <MdInfoOutline size={30} />
              <AppText weight="Inter" className="no-results-text">
                No active leads available right now.
              </AppText>
              {selectedDate && (
                <button onClick={clearFilter} className="clear-filter-link">
                  <AppText weight="Inter">(Clear date filter to see all leads)</AppText>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <QuotaModal />
      <PremiumPopup />
      <SlotOccupantsModal />
      <SellerBottomNav />
    </div>
  );
};

export default SellerLeads;
