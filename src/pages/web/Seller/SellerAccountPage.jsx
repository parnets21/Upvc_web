import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdEmail, MdLogout, MdSwapHoriz, MdReceipt, MdVisibility, MdClose, MdGetApp, MdPrint, MdShare, MdAccountCircle, MdBusiness, MdExitToApp, MdChevronRight, MdLocationOn, MdLocationCity, MdPin, MdCalendarToday, MdLanguage, MdPerson, MdPhone, MdFactory, MdInfo, MdDescription } from 'react-icons/md';
import { useAuth } from '../../../context/web/AuthContext';
import { API_BASE } from '../../../config/api';
import AppText from '../../../components/web/AppText';
import SellerBottomNav from '../../../components/web/SellerBottomNav/SellerBottomNav';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const SellerAccountPage = () => {
  const { sellerToken, logout } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('details');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sellerInfo, setSellerInfo] = useState({
    company: '',
    address: '',
    city: '',
    pinCode: '',
    email: '',
    gst: '',
    contactPerson: '',
    contactNumber: '',
    brandProfile: '',
    yearsInBusiness: '',
    website: ''
  });
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [invoiceVisible, setInvoiceVisible] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [showAboutUsModal, setShowAboutUsModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const invoiceRef = useRef(null);

  useEffect(() => {
    fetchSellerData();
  }, []);

  const fetchSellerData = async () => {
    try {
      setIsLoading(true);
      if (!sellerToken) {
        return;
      }
      
      const response = await axios.get(`${API_BASE}/api/sellers`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });
      
      if (response.data.success) {
        const seller = response.data.seller;
        setSellerInfo({
          company: seller.companyName || '',
          address: seller.address || '',
          city: seller.city || '',
          pinCode: seller.pinCode || '',
          email: seller.email || '',
          gst: seller.gstNumber || '',
          contactPerson: seller.contactPerson || '',
          contactNumber: seller.phoneNumber || '',
          brandProfile: seller.brandOfProfileUsed || '',
          yearsInBusiness: seller.yearsInBusiness?.toString() || '',
          website: seller.website || ''
        });

        // Format purchase history from leads
        if (seller.leads && seller.leads.length > 0) {
          const formattedPurchases = seller.leads
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(lead => ({
              id: lead._id,
              rawData: lead,
              date: new Date(lead.createdAt).toISOString().split('T')[0],
              customerName: lead.contactInfo.name,
              amount: lead.price,
              details: {
                personal: {
                  fullName: lead.contactInfo.name,
                  contactNumber: lead.contactInfo.contactNumber,
                  whatsappNumber: lead.contactInfo.whatsappNumber,
                  email: lead.contactInfo.email,
                },
                project: {
                  name: lead.projectInfo.name,
                  address: lead.projectInfo.address,
                  pinCode: lead.projectInfo.pincode,
                  stage: lead.projectInfo.stage,
                  timeline: lead.projectInfo.timeline,
                  totalSqFt: `${lead.totalSqft} sq ft`,
                  category: lead.category?.name || 'Not specified',
                },
              }
            }));
          setPurchaseHistory(formattedPurchases);
        }
      }
    } catch (error) {
      console.error('Error fetching seller data:', error);
      toast.error('Failed to fetch seller data');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchSellerData();
  };

  const handleContactAdmin = () => {
    toast.info('To edit your profile information, please contact the admin.\n\nYou can reach out through:\n• Phone: 91 98450 14173\n• Email: suren@upvcconnect.com\n• Address: UPVC Connect, 14, 1st Main, Bank Avenue, Kalyan Nagar, Bangalore -560043\n\nAdmin will update your profile information after verification.', {
      autoClose: 8000,
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/seller/login');
    } catch (error) {
      console.error('Error during logout:', error);
      toast.error('Failed to logout');
    }
  };

  const handleSwitchUserType = () => {
    toast.info('Switching user type will log you out. Please confirm.', {
      autoClose: 3000,
    });
    setTimeout(() => {
      logout();
      navigate('/');
    }, 1000);
  };

  // Helper function to convert number to words
  const convertNumberToWords = (num) => {
    if (num === 0) return 'Zero Rupees Only';
    
    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 
      'Seventeen', 'Eighteen', 'Nineteen'
    ];
    
    const tens = [
      '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];
    
    const convertHundreds = (n) => {
      let result = '';
      
      if (n >= 100) {
        result += ones[Math.floor(n / 100)] + ' Hundred ';
        n %= 100;
      }
      
      if (n >= 20) {
        result += tens[Math.floor(n / 10)] + ' ';
        n %= 10;
      } else if (n >= 10) {
        result += ones[n] + ' ';
        return result;
      }
      
      if (n > 0) {
        result += ones[n] + ' ';
      }
      
      return result;
    };
    
    let result = '';
    let crores = Math.floor(num / 10000000);
    num %= 10000000;
    
    let lakhs = Math.floor(num / 100000);
    num %= 100000;
    
    let thousands = Math.floor(num / 1000);
    num %= 1000;
    
    if (crores > 0) {
      result += convertHundreds(crores) + 'Crore ';
    }
    
    if (lakhs > 0) {
      result += convertHundreds(lakhs) + 'Lakh ';
    }
    
    if (thousands > 0) {
      result += convertHundreds(thousands) + 'Thousand ';
    }
    
    if (num > 0) {
      result += convertHundreds(num);
    }
    
    return result.trim() + ' Rupees Only';
  };

  // Generate unique 4-digit SAC number
  const generateSACNumber = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  // Handle opening invoice modal
  const handleOpenInvoice = (purchase) => {
    setSelectedPurchase(purchase);
    setInvoiceVisible(true);
  };

  // Handle closing invoice modal
  const handleCloseInvoice = () => {
    setInvoiceVisible(false);
    setSelectedPurchase(null);
  };

  // Calculate GST details
  const calculateGSTDetails = (purchase) => {
    if (!purchase) return null;
    
    const totalAmount = purchase.amount || 0;
    const customerPinCode = purchase.details?.project?.pinCode || '';
    const sellerPinCode = sellerInfo.pinCode || '';
    
    const isIntraState = customerPinCode && sellerPinCode && 
                         customerPinCode.substring(0, 2) === sellerPinCode.substring(0, 2);
    
    // Total amount is inclusive of GST (18%)
    const baseAmount = totalAmount / 1.18;
    const totalGST = totalAmount - baseAmount;
    
    if (isIntraState || true) {
      // Intra-state: CGST + SGST @ 9% each
      return {
        type: 'intra',
        baseAmount: baseAmount,
        cgst: totalGST / 2,
        sgst: totalGST / 2,
        totalGST: totalGST,
        total: totalAmount
      };
    } else {
      // Inter-state: IGST @ 18%
      return {
        type: 'inter',
        baseAmount: baseAmount,
        igst: totalGST,
        totalGST: totalGST,
        total: totalAmount
      };
    }
  };

  // Download invoice as PDF
  const downloadInvoicePDF = async () => {
    if (!selectedPurchase || !invoiceRef.current) return;

    try {
      const element = invoiceRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `Invoice_${selectedPurchase.date.replace(/\//g, '-')}_${selectedPurchase.customerName.replace(/\s+/g, '_')}.pdf`;
      pdf.save(fileName);
      
      toast.success('Invoice downloaded successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Please try again.');
    }
  };

  // Print invoice
  const printInvoice = () => {
    if (!selectedPurchase || !invoiceRef.current) return;

    const printWindow = window.open('', '_blank');
    const invoiceContent = invoiceRef.current.innerHTML;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 20px;
              background: #fff;
            }
            @media print {
              body { margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          ${invoiceContent}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Share invoice
  const shareInvoice = async () => {
    if (!selectedPurchase) return;

    try {
      // First download the PDF
      await downloadInvoicePDF();
      
      // Check if Web Share API is available
      if (navigator.share) {
        // For mobile devices with Web Share API
        const fileName = `Invoice_${selectedPurchase.date.replace(/\//g, '-')}_${selectedPurchase.customerName.replace(/\s+/g, '_')}.pdf`;
        await navigator.share({
          title: 'Invoice',
          text: `Invoice for ${selectedPurchase.customerName}`,
          files: [] // Note: File sharing might not work in all browsers
        });
      } else {
        toast.info('Invoice downloaded. You can now share it from your downloads folder.');
      }
    } catch (error) {
      console.error('Error sharing invoice:', error);
      toast.info('Invoice downloaded. You can now share it manually.');
    }
  };

  const hasBusinessInfo = Object.values(sellerInfo).some(val => val !== '');

  const renderPersonalDetails = () => {
    if (!hasBusinessInfo) {
      return <AppText className="no-info-text">No business information available</AppText>;
    }

    return (
      <div className="details-section">
        <AppText weight="SemiBold" className="section-title">BUSINESS INFORMATION</AppText>

        <div className="info-group">
          <AppText className="info-label">Company*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.company || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Address*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.address || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-row">
          <div className="info-group flex-70">
            <AppText className="info-label">City*</AppText>
            <div className="info-value-container">
              <AppText className="info-value">{sellerInfo.city || 'Not set'}</AppText>
            </div>
          </div>
          <div className="info-group flex-30">
            <AppText className="info-label">PIN Code*</AppText>
            <div className="info-value-container">
              <AppText className="info-value">{sellerInfo.pinCode || 'Not set'}</AppText>
            </div>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Years in Business</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.yearsInBusiness || 'Not set'}</AppText>
          </div>
        </div>

        <AppText weight="SemiBold" className="section-title">CONTACT INFORMATION</AppText>

        <div className="info-group">
          <AppText className="info-label">Email*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.email || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Website</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.website || 'Not specified'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">GST Number*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.gst || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Contact Person*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.contactPerson || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Contact Number*</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.contactNumber || 'Not set'}</AppText>
          </div>
        </div>

        <div className="info-group">
          <AppText className="info-label">Brand of Profile Used</AppText>
          <div className="info-value-container">
            <AppText className="info-value">{sellerInfo.brandProfile || 'Not specified'}</AppText>
          </div>
        </div>

        <div className="contact-admin-banner">
          <MdEmail size={20} />
          <AppText className="banner-text">
            Profile editing is restricted. Please contact admin to update your information.
          </AppText>
        </div>

        <button className="contact-admin-button" onClick={handleContactAdmin}>
          <AppText weight="SemiBold">CONTACT ADMIN TO EDIT PROFILE</AppText>
          <MdEmail size={20} />
        </button>
      </div>
    );
  };

  const renderPurchaseHistory = () => (
    <div className="details-section">
      {purchaseHistory.length > 0 ? (
        purchaseHistory.map((purchase) => (
          <div key={purchase.id} className="purchase-card">
            <div className="purchase-header">
              <AppText className="purchase-date">{purchase.date}</AppText>
            </div>
            <AppText weight="SemiBold" className="purchase-customer">{purchase.customerName}</AppText>

            <div className="purchase-details">
              <AppText className="purchase-detail">Project: {purchase.details.project.name}</AppText>
              <AppText className="purchase-detail">Location: {purchase.details.project.address}</AppText>
              <AppText className="purchase-detail">Area: {purchase.details.project.totalSqFt}</AppText>
            </div>

            <button className="invoice-button" onClick={() => handleOpenInvoice(purchase)}>
              <AppText weight="SemiBold">VIEW INVOICE</AppText>
              <MdReceipt size={20} />
            </button>
            
            <button 
              className="details-button"
              onClick={() => navigate('/seller/contact-buyer', { state: { lead: purchase } })}
            >
              <AppText weight="SemiBold">VIEW DETAILS</AppText>
              <MdVisibility size={20} />
            </button>
          </div>
        ))
      ) : (
        <AppText className="no-info-text">No purchase history available</AppText>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent" />
        </div>
        <SellerBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      {/* Header */}
      <header className="bg-gradient-to-r from-white to-white/80 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <AppText weight="Inter" className="text-base font-bold text-black">
                {sellerInfo.company ? `Welcome back, ${sellerInfo.company}` : 'Welcome back'}
              </AppText>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="px-3 py-2 rounded-md hover:bg-gray-50"
              aria-label="Go back"
            >
              <MdExitToApp size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="max-w-6xl mx-auto px-6 py-8 pb-32 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Profile card */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl text-gray-600">
                  <MdBusiness size={48} />
                </div>
                <div className="flex-1">
                  <AppText weight="Inter" className="text-lg font-bold text-black">
                    {sellerInfo.company || 'Business Profile'}
                  </AppText>
                 
                </div>
              </div>

              {/* Quick stats */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="text-center">
                  <AppText className="text-xs font-bold text-black">Leads :</AppText>
                  <AppText className="text-sm text-gray-600">{purchaseHistory.length}</AppText>
                </div>
                <div className="text-center">
                  <AppText className="text-xs font-bold text-black">Verified :</AppText>
                  <AppText className="text-sm text-gray-600">Yes</AppText>
                </div>
                <div className="text-center">
                  <AppText className="text-xs font-bold text-black">Since :</AppText>
                  <AppText className="text-sm text-gray-600">{sellerInfo.yearsInBusiness || '—'}</AppText>
                </div>
              </div>
            </div>

            {/* Terms & About Us Cards */}
            <div className="mt-6 space-y-4">
              {/* Terms & Conditions */}
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <AppText className="text-lg font-bold text-black">Terms & Conditions</AppText>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <button
                    onClick={() => setShowTermsModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md"
                  >
                    View Full Terms
                    <MdChevronRight />
                  </button>
                </div>
              </div>

              {/* About Us */}
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <AppText className="text-lg font-bold text-black">About Us</AppText>
                </div>

                <div className="mt-6">
                  <button
                    onClick={() => setShowAboutUsModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md"
                  >
                    View Full About Us
                    <MdChevronRight />
                  </button>
                </div>
              </div>
            </div>

            {/* Contact quick actions */}
            <div className="mt-6 bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
              {/* Title */}
              <div className="flex items-center justify-between">
                <AppText className="text-sm font-bold text-black">Contact</AppText>
              </div>

              {/* Contact List */}
              <div className="mt-4 space-y-3">
                {/* Email */}
                <button
                  onClick={() => window.open('mailto:suren@upvcconnect.com', '_blank')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  <div className="p-2 rounded-md bg-gray-100">
                    <MdEmail size={20} />
                  </div>

                  <div className="flex-1 text-left">
                    <AppText className="text-sm font-medium text-black">suren@upvcconnect.com</AppText>
                  </div>

                  <MdChevronRight />
                </button>

                {/* Website */}
                <button
                  onClick={() => window.open('https://www.upvcconnect.com', '_blank')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  <div className="p-2 rounded-md bg-gray-100">
                    <MdLanguage size={20} />
                  </div>

                  <div className="flex-1 text-left">
                    <AppText className="text-sm font-medium text-black">www.upvcconnect.com</AppText>
                  </div>

                  <MdChevronRight />
                </button>

                {/* Address */}
                <div className="w-full flex items-center gap-3 px-3 py-2 rounded-md">
                  <div className="p-2 rounded-md bg-gray-100">
                    <MdLocationOn size={20} />
                  </div>

                  <div className="flex-1 text-left">
                    <AppText className="text-sm font-medium text-black">
                      14, 1st Main Road, Bank Avenue, Kalyan Nagar, Bangalore - 560043
                    </AppText>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-6 bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition ${
                    activeTab === 'details'
                      ? 'bg-black text-white'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <AppText className={activeTab === 'details' ? 'text-white' : 'text-gray-700'}>
                    Business Info
                  </AppText>
                </button>
                <button
                  onClick={() => setActiveTab('purchase')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition ${
                    activeTab === 'purchase'
                      ? 'bg-black text-white'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <AppText className={activeTab === 'purchase' ? 'text-white' : 'text-gray-700'}>
                    Purchase History
                  </AppText>
                </button>
              </div>
            </div>

            {/* Switch / Logout */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSwitchUserType}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-md flex items-center justify-center gap-2 hover:bg-gray-50"
              >
                <MdSwapHoriz />
                <span className="text-sm font-medium">Switch to Buyer</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-black text-white rounded-md flex items-center gap-2"
              >
                <MdLogout />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>

          {/* Right column: Content */}
          <div className="lg:col-span-2 space-y-6">
            {refreshing && (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-black border-t-transparent" />
              </div>
            )}
            
            {activeTab === 'details' ? (
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
                {hasBusinessInfo ? (
                  <div className="space-y-6">
                    <div>
  <AppText className="text-lg font-bold text-black mb-4">
    Business Information
  </AppText>

  <div className="space-y-4">

    {/* Company */}
    <div className="flex items-center gap-2">
      <MdBusiness className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Company :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.company || 'Not set'}
      </AppText>
    </div>

    {/* Address */}
    <div className="flex items-center gap-2">
      <MdLocationOn className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Address :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.address || 'Not set'}
      </AppText>
    </div>

    {/* City + PIN */}
    <div className="grid grid-cols-2 gap-4">

      {/* City */}
      <div className="flex items-center gap-2">
        <MdLocationCity className="text-black text-lg" />
        <AppText className="text-sm font-semibold text-black">
          City :
        </AppText>
        <AppText className="text-sm text-gray-700">
          {sellerInfo.city || 'Not set'}
        </AppText>
      </div>

      {/* PIN Code */}
      <div className="flex items-center gap-2">
        <MdPin className="text-black text-lg" />
        <AppText className="text-sm font-semibold text-black">
          PIN Code :
        </AppText>
        <AppText className="text-sm text-gray-700">
          {sellerInfo.pinCode || 'Not set'}
        </AppText>
      </div>

    </div>

    {/* Years in Business */}
    <div className="flex items-center gap-2">
      <MdCalendarToday className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Years in Business :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.yearsInBusiness || 'Not set'}
      </AppText>
    </div>

  </div>
</div>


<div className="border-t border-gray-100 pt-6">
  <AppText className="text-lg font-bold text-black mb-4">
    Contact Information
  </AppText>

  <div className="space-y-4">

    {/* Email */}
    <div className="flex items-center gap-2">
      <MdEmail className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Email :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.email || "Not set"}
      </AppText>
    </div>

    {/* Website */}
    <div className="flex items-center gap-2">
      <MdLanguage className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Website :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.website || "Not specified"}
      </AppText>
    </div>

    {/* GST Number */}
    <div className="flex items-center gap-2">
      <MdReceipt className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        GST Number :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.gst || "Not set"}
      </AppText>
    </div>

    {/* Contact Person */}
    <div className="flex items-center gap-2">
      <MdPerson className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Contact Person :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.contactPerson || "Not set"}
      </AppText>
    </div>

    {/* Contact Number */}
    <div className="flex items-center gap-2">
      <MdPhone className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Contact Number :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.contactNumber || "Not set"}
      </AppText>
    </div>

    {/* Brand of Profile Used */}
    <div className="flex items-center gap-2">
      <MdFactory className="text-black text-lg" />
      <AppText className="text-sm font-semibold text-black">
        Brand of Profile Used :
      </AppText>
      <AppText className="text-sm text-gray-700">
        {sellerInfo.brandProfile || "Not specified"}
      </AppText>
    </div>

  </div>
</div>


                    <div className="border-t border-gray-100 pt-6">
                      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-sm mb-4">
                        <div className="flex items-start gap-3">
                          <MdEmail size={20} className="text-yellow-600 mt-0.5" />
                          <AppText className="text-sm text-gray-700">
                            Profile editing is restricted. Please contact admin to update your information.
                          </AppText>
                        </div>
                      </div>
                      <button
                        onClick={handleContactAdmin}
                        className="w-full px-4 py-3 bg-black text-white rounded-md flex items-center justify-center gap-2 hover:opacity-90"
                      >
                        <MdEmail size={20} />
                        <AppText className="text-sm font-medium">Contact Admin to Edit Profile</AppText>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AppText className="text-gray-500">No business information available</AppText>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
                {purchaseHistory.length > 0 ? (
                  <div className="space-y-4">
                    {purchaseHistory.map((purchase) => (
                      <div key={purchase.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-sm transition">
                        <div className="flex items-center justify-between mb-3">
                          <AppText className="text-xs text-gray-500">{purchase.date}</AppText>
                          <AppText className="text-sm font-bold text-black">₹{purchase.amount || '0'}</AppText>
                        </div>
                        <AppText className="text-base font-bold text-black mb-2">{purchase.customerName}</AppText>
                        <div className="space-y-1 mb-4">
                          <AppText className="text-sm text-gray-600">Project: {purchase.details.project.name}</AppText>
                          <AppText className="text-sm text-gray-600">Location: {purchase.details.project.address}</AppText>
                          <AppText className="text-sm text-gray-600">Area: {purchase.details.project.totalSqFt}</AppText>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleOpenInvoice(purchase)}
                            className="flex-1 px-4 py-2 bg-black text-white rounded-md flex items-center justify-center gap-2 hover:opacity-90"
                          >
                            <MdReceipt size={18} />
                            <AppText className="text-sm font-medium">View Invoice</AppText>
                          </button>
                          <button
                            onClick={() => navigate('/seller/contact-buyer', { state: { lead: purchase } })}
                            className="px-4 py-2 border border-gray-200 rounded-md flex items-center gap-2 hover:bg-gray-50"
                          >
                            <MdVisibility size={18} />
                            <AppText className="text-sm font-medium">Details</AppText>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AppText className="text-gray-500">No purchase history available</AppText>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <SellerBottomNav />

      {/* Invoice Modal */}
      {invoiceVisible && selectedPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4" onClick={handleCloseInvoice}>
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <AppText className="text-2xl font-bold text-black">Invoice</AppText>
              </div>
              <button
                onClick={handleCloseInvoice}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <MdClose size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6" ref={invoiceRef}>
              {selectedPurchase && (() => {
                const gstDetails = calculateGSTDetails(selectedPurchase);
                const amountInWords = convertNumberToWords(Math.round(gstDetails?.total || 0));
                const sacNumber = generateSACNumber();
                const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
                const customerPinCode = selectedPurchase.details?.project?.pinCode || '';
                const sellerPinCode = sellerInfo.pinCode || '';

                return (
                  <div style={{ width: '100%', minHeight: '400px' }}>
                    {/* Invoice Title */}
                    <div className="invoice-title-section">
                      <AppText weight="Bold" className="invoice-title">TAX INVOICE</AppText>
                      <div className="invoice-title-divider"></div>
                    </div>

                    {/* Invoice Meta Information */}
                    <div className="invoice-meta-grid">
                      <div className="invoice-meta-row">
                        <div className="invoice-meta-item">
                          <AppText className="invoice-meta-label">Invoice Number</AppText>
                          <AppText className="invoice-meta-value">{invoiceNumber}</AppText>
                        </div>
                        <div className="invoice-meta-item">
                          <AppText className="invoice-meta-label">Invoice Date</AppText>
                          <AppText className="invoice-meta-value">{selectedPurchase.date}</AppText>
                        </div>
                      </div>
                      <div className="invoice-meta-row">
                        <div className="invoice-meta-item">
                          <AppText className="invoice-meta-label">Place of Supply</AppText>
                          <AppText className="invoice-meta-value">
                            {customerPinCode && customerPinCode.substring(0, 2) === '29' ? 'Karnataka' : 'Other State'}
                          </AppText>
                        </div>
                        <div className="invoice-meta-item">
                          <AppText className="invoice-meta-label">Supply Type</AppText>
                          <AppText className="invoice-meta-value">
                            {gstDetails?.type === 'intra' ? 'Intra-State' : 'Inter-State'}
                          </AppText>
                        </div>
                      </div>
                    </div>

                    {/* Company Details Card */}
                    <div className="invoice-details-card">
                      <div className="invoice-details-row">
                        <div className="invoice-details-column">
                          <AppText className="invoice-details-label">FROM</AppText>
                          <AppText weight="Bold" className="invoice-company-name-bold">UPVC Connect Pvt Ltd</AppText>
                          <AppText className="invoice-details-text">UPVC Connect, 14, 1st Main, Bank Avenue, Kalyan Nagar, Bangalore -560043</AppText>
                          <AppText className="invoice-details-text">GSTIN: 29AKWPS1667B1ZL</AppText>
                          <AppText className="invoice-details-text2">Email: suren@upvcconnect.com</AppText>
                          <AppText className="invoice-details-text2">Phone: 91 98450 14173</AppText>
                        </div>
                        
                        <div className="invoice-divider-line"></div>
                        
                        <div className="invoice-details-column">
                          <AppText className="invoice-details-label">BILL TO</AppText>
                          <AppText weight="Bold" className="invoice-company-name-bold">{sellerInfo.company || 'N/A'}</AppText>
                          <AppText className="invoice-details-text">{sellerInfo.address || 'N/A'}</AppText>
                          <AppText className="invoice-details-text">{sellerInfo.city || 'N/A'} - {sellerInfo.pinCode || 'N/A'}</AppText>
                          <AppText className="invoice-details-text">GSTIN: {sellerInfo.gst || 'N/A'}</AppText>
                        </div>
                      </div>
                    </div>

                    {/* Services Table */}
                    <div className="invoice-details-card invoice-services-table">
                      <div className="invoice-table-header">
                        <AppText className="invoice-table-header-text" style={{ flex: 1 }}>SAC</AppText>
                        <AppText className="invoice-table-header-text" style={{ flex: 1 }}>Qty</AppText>
                        <AppText className="invoice-table-header-text" style={{ flex: 1.5 }}>Rate (₹)</AppText>
                        <AppText className="invoice-table-header-text" style={{ flex: 1.5 }}>Amount (₹)</AppText>
                      </div>
                      
                      <div className="invoice-table-row">
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <AppText className="invoice-table-data">{sacNumber}</AppText>
                        </div>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <AppText className="invoice-table-data">{selectedPurchase.rawData?.totalQuantity || 1}</AppText>
                        </div>
                        <div style={{ flex: 1.5, textAlign: 'right' }}>
                          <AppText className="invoice-table-data">{gstDetails?.baseAmount.toFixed(2) || '0.00'}</AppText>
                        </div>
                        <div style={{ flex: 1.5, textAlign: 'right' }}>
                          <AppText className="invoice-table-data">{gstDetails?.baseAmount.toFixed(2) || '0.00'}</AppText>
                        </div>
                      </div>
                    </div>

                    {/* Totals Section */}
                    <div className="invoice-totals-section">
                      <div className="invoice-totals-container">
                        <div className="invoice-total-line">
                          <AppText className="invoice-total-label">Subtotal</AppText>
                          <AppText className="invoice-total-value">₹{gstDetails?.baseAmount.toFixed(2) || '0.00'}</AppText>
                        </div>
                        
                        {gstDetails?.type === 'intra' ? (
                          <>
                            <div className="invoice-total-line">
                              <AppText className="invoice-total-label">CGST @ 9%</AppText>
                              <AppText className="invoice-total-value">₹{gstDetails?.cgst?.toFixed(2) || '0.00'}</AppText>
                            </div>
                            <div className="invoice-total-line">
                              <AppText className="invoice-total-label">SGST @ 9%</AppText>
                              <AppText className="invoice-total-value">₹{gstDetails?.sgst?.toFixed(2) || '0.00'}</AppText>
                            </div>
                          </>
                        ) : (
                          <div className="invoice-total-line">
                            <AppText className="invoice-total-label">IGST @ 18%</AppText>
                            <AppText className="invoice-total-value">₹{gstDetails?.igst?.toFixed(2) || '0.00'}</AppText>
                          </div>
                        )}
                        
                        <div className="invoice-total-gst-line">
                          <AppText className="invoice-total-gst-label">Total Tax</AppText>
                          <AppText className="invoice-total-gst-value">₹{gstDetails?.totalGST.toFixed(2) || '0.00'}</AppText>
                        </div>
                        
                        <div className="invoice-grand-total-line">
                          <AppText weight="Bold" className="invoice-grand-total-label">Total Amount</AppText>
                          <AppText weight="Bold" className="invoice-grand-total-value">₹{gstDetails?.total.toFixed(2) || '0.00'}</AppText>
                        </div>
                      </div>
                    </div>

                    {/* Amount in Words */}
                    <div className="invoice-amount-words-section">
                      <AppText className="invoice-amount-words-label">Amount in Words:</AppText>
                      <AppText className="invoice-amount-words-value">{amountInWords}</AppText>
                    </div>

                    {/* Payment Terms */}
                    <div className="invoice-terms-section">
                      <AppText weight="Bold" className="invoice-terms-title">Payment Terms & Conditions</AppText>
                      <div className="invoice-terms-list">
                        <AppText className="invoice-terms-item">• Payment due upon receipt of invoice</AppText>
                        <AppText className="invoice-terms-item">• All prices are inclusive of applicable GST</AppText>
                        <AppText className="invoice-terms-item">• Service provided as per agreed terms</AppText>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="invoice-footer">
                      <div className="invoice-footer-divider"></div>
                      <AppText weight="Bold" className="invoice-footer-title">Thank you for choosing UPVC Connect</AppText>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Action Buttons */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={downloadInvoicePDF}
                className="px-4 py-2 border border-gray-200 rounded-md flex items-center gap-2 hover:bg-gray-50"
              >
                <MdGetApp size={20} />
                <AppText className="text-sm">Download</AppText>
              </button>
              <button
                onClick={printInvoice}
                className="px-4 py-2 border border-gray-200 rounded-md flex items-center gap-2 hover:bg-gray-50"
              >
                <MdPrint size={20} />
                <AppText className="text-sm">Print</AppText>
              </button>
              <button
                onClick={shareInvoice}
                className="px-4 py-2 bg-black text-white rounded-md flex items-center gap-2 hover:opacity-90"
              >
                <MdShare size={20} />
                <AppText className="text-sm">Share</AppText>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* About Us Modal */}
      {showAboutUsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <AppText className="text-2xl font-bold text-black">About Us</AppText>
              </div>
              <button
                onClick={() => setShowAboutUsModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-8">
              <div className="max-w-3xl mx-auto space-y-8">
                {/* Top Icon + Title */}
                <div className="text-center">
                  <MdInfo size={48} className="mx-auto text-gray-900 mb-3" />
                  <AppText className="text-3xl font-extrabold tracking-tight text-black">
                    UPVC CONNECT
                  </AppText>
                  <div className="w-20 h-1 bg-black mx-auto mt-3 rounded-full" />
                </div>

                {/* About Us Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">About Us:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC CONNECT is India's first dedicated lead-generation and decision-support platform exclusively for UPVC windows and doors.

We are on a mission to simplify one of the most confusing parts of home building and renovation—choosing the right windows, the right brand, and the right fabricator.

Millions of homeowners struggle with:
• Confusing technical jargon
• Inconsistent pricing from sellers
• Difficulty comparing profiles, hardware & glass
• Finding verified and trustworthy UPVC window fabricators

We built this app to solve all of it.`}
                  </AppText>
                </div>

                {/* What We Do Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">What We Do:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC CONNECT hand-holds buyers through every step of the UPVC window purchasing journey—right from understanding the basics to selecting the most reliable fabricators near them.

Our platform offers:
• Personalized recommendations based on your project needs
• Transparent comparisons of UPVC profiles, glass options & hardware
• Verified fabricators & trusted sellers across India
• Smart lead-matching to connect you with the right professionals
• Expert guidance to help you make confident decisions`}
                  </AppText>
                </div>

                {/* Why We Built It Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Why We Built It:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC windows are a long-term investment. Yet, most customers do not have access to unbiased information or reliable sellers. The result? Wrong choices, overspending, or poor installation.

Our team, with years of experience in the UPVC and building materials industry, created this app so buyers can make the right decision—quickly, confidently, and without confusion.`}
                  </AppText>
                </div>

                {/* Our Commitment Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Our Commitment:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`We are committed to:
• Offering genuine, unbiased information
• Connecting you only with verified, quality-driven fabricators
• Ensuring a smooth and transparent buying process
• Making the UPVC window experience stress-free for every homeowner

Whether you are building a new home or upgrading your existing one, UPVC CONNECT ensures you choose windows that last for decades.`}
                  </AppText>
                </div>

                {/* Extra spacing at bottom for better scrolling */}
                <div className="h-8" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Terms and Conditions Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <AppText className="text-2xl font-bold text-black">Terms and Conditions</AppText>
              </div>
              <button
                onClick={() => setShowTermsModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-8">
              <div className="max-w-3xl mx-auto space-y-6">
                {/* Top Icon + Title */}
                <div className="text-center">
                  <MdDescription size={48} className="mx-auto text-gray-900 mb-3" />
                  <AppText className="text-3xl font-extrabold tracking-tight text-black">
                    TERMS AND CONDITIONS
                  </AppText>
                  <div className="w-20 h-1 bg-black mx-auto mt-3 rounded-full" />
                </div>

                {/* Important notice block */}
                <div className="border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded-sm">
                  <AppText className="text-sm text-black leading-6">
                    <span className="font-semibold">Important:</span> By accessing or using our Site, you agree to be
                    bound by these Terms and our Privacy Policy. If you do not agree, please do not use the Site.
                  </AppText>
                </div>

                {/* Introduction */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Introduction:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC Connect ("the App") is a digital platform for generating leads of buyers interested in UPVC windows and doors and connecting them with verified fabricators in India.`}
                  </AppText>
                </div>

                {/* Eligibility and Account */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Eligibility and Account:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Users must be 18+ years old.
• All registration information must be accurate.
• Users are responsible for maintaining account security.`}
                  </AppText>
                </div>

                {/* Services & Payments */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Services & Payments:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Fabricators may be charged per lead or through subscription models.
• Pricing and lead cost details are visible inside the app.
• Payments are processed using Google Play's billing system.`}
                  </AppText>
                </div>

                {/* Usage Rules */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Usage Rules:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Leads are sold strictly for business purposes.
• Reproduction or resale of purchased leads is strictly prohibited.
• The App does not guarantee buyer authenticity or business conversion.`}
                  </AppText>
                </div>

                {/* Prohibited Activities */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Prohibited Activities:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Illegal, fraudulent, or misleading activities are not allowed.
• Submitting false details or impersonation is prohibited.
• Sharing or misuse of lead data outside the app is strictly forbidden.`}
                  </AppText>
                </div>

                {/* Disclaimer & Limitation */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Disclaimer & Limitation:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• UPVC Connect acts only as an intermediary platform.
• The App does not guarantee project outcomes or product quality.`}
                  </AppText>
                </div>

                {/* Termination */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Termination:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Accounts violating app rules or Indian laws may be terminated at any time.`}
                  </AppText>
                </div>

                {/* Contact Information */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Contact Information:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`For any queries, contact:
suren@upvcconnect.com`}
                  </AppText>
                </div>

                {/* Extra spacing at bottom for better scrolling */}
                <div className="h-8" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerAccountPage;
