import { useLocation, useNavigate } from 'react-router-dom';
import { 
  MdPerson, MdPhone, MdChat, MdEmail, MdBusiness, MdLocationOn, 
  MdMap, MdSchedule, MdStraighten, MdFormatListNumbered, MdShare, 
  MdPrint, MdCloudDownload 
} from 'react-icons/md';
import AppText from '../../../components/web/AppText';
import SellerBottomNav from '../../../components/web/SellerBottomNav/SellerBottomNav';
import './ContactBuyer.css';

const ContactBuyer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lead } = location.state || {};

  if (!lead || !lead.rawData) {
    return (
      <div className="contact-buyer-container">
        <div className="error-message">
          <AppText weight="SemiBold">No lead data available</AppText>
          <button onClick={() => navigate('/seller/leads')} className="back-button">
            Go Back to Leads
          </button>
        </div>
        <SellerBottomNav />
      </div>
    );
  }

  // Extract buyer details from the lead data
  const buyerDetails = {
    personal: {
      fullName: lead.rawData.contactInfo.name,
      contactNumber: lead.rawData.contactInfo.contactNumber,
      whatsappNumber: lead.rawData.contactInfo.whatsappNumber,
      email: lead.rawData.contactInfo.email,
    },
    project: {
      name: lead.rawData.projectInfo.name,
      address: lead.rawData.projectInfo.address,
      pinCode: lead.rawData.projectInfo.pincode,
      stage: lead.rawData.projectInfo.stage,
      timeline: lead.rawData.projectInfo.timeline,
      totalSqFt: `${lead.rawData.totalSqft} sq ft`,
      category: lead.rawData.category?.name || 'Window',
      googleMapLink: lead.rawData.projectInfo.googleMapLink,
    },
  };

  // Format quotes as selected items
  const selectedItems = lead.rawData.quotes.map((quote, index) => ({
    id: index + 1,
    design: quote.product.title,
    color: quote.color,
    size: `${quote.width}ft x ${quote.height}ft`,
    where: quote.installationLocation.replace(/_/g, ' '),
    qty: quote.quantity,
    total: `${quote.sqft} sq ft`,
    sqft: quote.sqft,
    remarks: quote.remark || 'No remarks',
  }));

  // Calculate totals
  const totalSqFt = lead.rawData.totalSqft;
  const totalQuantity = lead.rawData.totalQuantity;

  const makePhoneCall = (phoneNumber) => {
    window.location.href = `tel:${phoneNumber}`;
  };

  const openWhatsApp = (whatsappNumber) => {
    const cleanedNumber = whatsappNumber.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanedNumber}`, '_blank');
  };

  const openMap = () => {
    const mapUrl = buyerDetails.project.googleMapLink || 
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(buyerDetails.project.address)}`;
    window.open(mapUrl, '_blank');
  };

  const handleShare = async () => {
    const shareText = `Buyer Details:\n\nName: ${buyerDetails.personal.fullName}\nProject: ${buyerDetails.project.name}\nLocation: ${buyerDetails.project.address}\nArea: ${buyerDetails.project.totalSqFt}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Buyer Details',
          text: shareText,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      alert('Details copied to clipboard!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    alert('PDF download feature coming soon');
  };

  return (
    <div className="contact-buyer-container">
      <div className="contact-buyer-content">
        {/* Logo Header */}
        <div className="buyer-logo-container">
          <img src="/logo.png" alt="Logo" className="buyer-logo" />
        </div>

        {/* Header */}
        <div className="buyer-header">
          <AppText weight="SemiBold" className="buyer-headline">LEAD UNLOCKED</AppText>
          <AppText weight="Inter" className="buyer-subheader">Full buyer details now available</AppText>
        </div>

        {/* Selected Items */}
        <div className="items-container">
          {selectedItems.map((item) => (
            <div key={item.id} className="item-card">
              <div className="serial-badge">
                <AppText weight="SemiBold" className="serial-text">{item.id}</AppText>
              </div>
              
              <div className="item-grid">
                <div className="item-column">
                  <div className="item-field">
                    <AppText weight="Inter" className="item-label">COLOR</AppText>
                    <AppText weight="SemiBold" className="item-value">{item.color}</AppText>
                  </div>
                  <div className="item-field">
                    <AppText weight="Inter" className="item-label">SIZE</AppText>
                    <AppText weight="SemiBold" className="item-value">
                      {(() => {
                        const [widthStr, heightStr] = item.size.split('x');
                        const width = parseFloat(widthStr);
                        const height = parseFloat(heightStr);
                        return `${(width * height).toFixed(2)} sq ft`;
                      })()}
                    </AppText>
                  </div>
                </div>
                
                <div className="item-column">
                  <div className="item-field">
                    <AppText weight="Inter" className="item-label">LOCATION</AppText>
                    <AppText weight="SemiBold" className="item-value">{item.where}</AppText>
                  </div>
                  <div className="item-field">
                    <AppText weight="Inter" className="item-label">QUANTITY</AppText>
                    <AppText weight="SemiBold" className="item-value">{item.qty}</AppText>
                  </div>
                </div>
              </div>
              
              <div className="item-total">
                <AppText weight="SemiBold" className="total-label">TOTAL</AppText>
                <AppText weight="Bold" className="total-value">
                  {(parseFloat(item.qty) * parseFloat(item.sqft)).toFixed(2)} sq ft
                </AppText>
              </div>
              
              {item.remarks && (
                <div className="item-remarks">
                  <AppText weight="Inter" className="remarks-label">REMARKS</AppText>
                  <AppText weight="Inter" className="remarks-value">{item.remarks}</AppText>
                </div>
              )}
            </div>
          ))}
          
          <div className="summary-card">
            <div className="summary-item">
              <MdStraighten size={20} className="summary-icon" />
              <AppText weight="Inter" className="summary-label">TOTAL SQ FT</AppText>
              <AppText weight="Bold" className="summary-value">{totalSqFt}</AppText>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-item">
              <MdFormatListNumbered size={20} className="summary-icon" />
              <AppText weight="Inter" className="summary-label">TOTAL QUANTITY</AppText>
              <AppText weight="Bold" className="summary-value">{totalQuantity}</AppText>
            </div>
          </div>
        </div>

        {/* Buyer Details Card */}
        <div className="details-card">
          {/* Personal Details Section */}
          <div className="card-header">
            <AppText weight="SemiBold" className="section-title">PERSONAL DETAILS</AppText>
          </div>
          
          <div className="detail-row">
            <MdPerson size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Full Name</AppText>
              <AppText weight="SemiBold" className="detail-value">{buyerDetails.personal.fullName}</AppText>
            </div>
          </div>

          <div className="detail-row">
            <MdPhone size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Contact Number</AppText>
              <button 
                className="contact-link" 
                onClick={() => makePhoneCall(buyerDetails.personal.contactNumber)}
              >
                <AppText weight="SemiBold" className="detail-value link">
                  {buyerDetails.personal.contactNumber}
                </AppText>
              </button>
            </div>
          </div>

          <div className="detail-row">
            <MdChat size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">WhatsApp Number</AppText>
              <button 
                className="contact-link" 
                onClick={() => openWhatsApp(buyerDetails.personal.whatsappNumber)}
              >
                <AppText weight="SemiBold" className="detail-value link">
                  {buyerDetails.personal.whatsappNumber}
                </AppText>
              </button>
            </div>
          </div>

          <div className="detail-row">
            <MdEmail size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Email Address</AppText>
              <AppText weight="SemiBold" className="detail-value">{buyerDetails.personal.email}</AppText>
            </div>
          </div>

          {/* Divider */}
          <div className="section-divider" />

          {/* Project Details Section */}
          <AppText weight="SemiBold" className="section-title">PROJECT DETAILS</AppText>
          
          <div className="detail-row">
            <MdBusiness size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Project Name</AppText>
              <AppText weight="SemiBold" className="detail-value">{buyerDetails.project.name}</AppText>
            </div>
          </div>

          <div className="detail-row">
            <MdLocationOn size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Project Address</AppText>
              <AppText weight="SemiBold" className="detail-value address">{buyerDetails.project.address}</AppText>
            </div>
          </div>

          <div className="detail-row">
            <MdMap size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Pin Code</AppText>
              <div className="inline-container">
                <AppText weight="SemiBold" className="detail-value">{buyerDetails.project.pinCode}</AppText>
                <button className="map-link" onClick={openMap}>
                  <AppText weight="SemiBold" className="link-text">View on Map</AppText>
                </button>
              </div>
            </div>
          </div>

          <div className="detail-row">
            <MdSchedule size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Project Stage</AppText>
              <div className="inline-container">
                <AppText weight="SemiBold" className="detail-value">{buyerDetails.project.stage}</AppText>
                <span className="timeline-badge">{buyerDetails.project.timeline}</span>
              </div>
            </div>
          </div>

          <div className="detail-row">
            <MdStraighten size={20} className="detail-icon" />
            <div className="detail-content">
              <AppText weight="Inter" className="detail-label">Total Sq. Feet</AppText>
              <div className="inline-container">
                <AppText weight="SemiBold" className="detail-value">{buyerDetails.project.totalSqFt}</AppText>
                <span className="category-badge">{buyerDetails.project.category}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-row">
          <button className="action-button" onClick={handleShare}>
            <MdShare size={24} />
            <AppText weight="SemiBold" className="action-text">Share</AppText>
          </button>

          <button className="action-button" onClick={handlePrint}>
            <MdPrint size={24} />
            <AppText weight="SemiBold" className="action-text">Print</AppText>
          </button>

          <button className="action-button" onClick={handleDownload}>
            <MdCloudDownload size={24} />
            <AppText weight="SemiBold" className="action-text">Download</AppText>
          </button>
        </div>
      </div>

      <SellerBottomNav />
    </div>
  );
};

export default ContactBuyer;
