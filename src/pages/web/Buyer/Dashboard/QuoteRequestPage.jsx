import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdArrowBack, MdCheckCircle, MdLocationOn, MdPhone, MdEmail, MdBusiness, MdCalendarToday, MdSchedule } from 'react-icons/md';
import axios from 'axios';
import { toast } from 'react-toastify';
import { buildUrl } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import AppText from '../../../../components/web/AppText';
import './QuoteRequestPage.css';

const QuoteRequestPage = () => {
  const { buyerToken } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    whatsapp: '',
    email: '',
    projectName: '',
    projectAddress: '',
    projectArea: '',
    pincode: '',
    gmapLocation: '',
    projectStage: '',
    timeline: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      let activeQuotes = []; // Declare outside the if block
      
      // Fetch quotes
      const quotesResponse = await axios.get(buildUrl('api/quotes'), {
        headers: {
          Authorization: `Bearer ${buyerToken}`,
        },
      });

      if (quotesResponse.data.success) {
        const quotesList = quotesResponse.data.quotes || [];
        // Filter out already generated quotes
        activeQuotes = quotesList.filter(q => !q.isGenerated);
        setQuotes(activeQuotes);

        if (activeQuotes.length === 0) {
          toast.error('Please add products to your cart first');
          setTimeout(() => navigate('/buyer/buy-now'), 2000);
          return;
        }

        // Calculate total sqft
        const totalSqft = activeQuotes.reduce((sum, q) => {
          const sqft = q.sqft || (q.height * q.width);
          return sum + (sqft * q.quantity);
        }, 0);

        // Set default total sqft in form
        setFormData(prev => ({ ...prev, totalSqft: totalSqft.toFixed(2) }));
      }

      // Fetch categories
      const categoriesResponse = await axios.get(buildUrl('api/categories'));
      if (categoriesResponse.data) {
        setCategories(categoriesResponse.data);
        // Auto-select first category if available and we have active quotes
        if (categoriesResponse.data.length > 0 && activeQuotes.length > 0) {
          const firstCategory = categoriesResponse.data[0];
          setSelectedCategory(firstCategory);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const requiredFields = [
      'name', 'contact', 'email', 'projectName', 
      'projectAddress', 'projectArea', 'pincode', 
      'projectStage', 'timeline'
    ];

    for (const field of requiredFields) {
      if (!formData[field] || formData[field].trim() === '') {
        toast.error(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} field`);
        return false;
      }
    }

    if (quotes.length === 0) {
      toast.error('Please add at least one product to your quote');
      return false;
    }

    if (!selectedCategory) {
      toast.error('Please select a category');
      return false;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }

    // Validate phone
    if (formData.contact.length !== 10) {
      toast.error('Please enter a valid 10-digit contact number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!buyerToken) {
      toast.error('Please login to submit your request');
      navigate('/buyer/login');
      return;
    }

    try {
      setSubmitting(true);

      // Calculate total sqft from quotes
      const totalSqft = quotes.reduce((sum, q) => {
        const sqft = q.sqft || (q.height * q.width);
        return sum + (sqft * q.quantity);
      }, 0);

      const leadData = {
        quotes: quotes.map(q => ({
          productType: q.productType,
          product: q.product?._id || q.product,
          color: q.color,
          installationLocation: q.installationLocation,
          height: q.height,
          width: q.width,
          quantity: q.quantity,
          remark: q.remark || '',
          sqft: q.sqft || (q.height * q.width),
          isGenerated: true,
          _id: q._id
        })),
        contactInfo: {
          name: formData.name,
          contactNumber: formData.contact,
          whatsappNumber: formData.whatsapp || formData.contact,
          email: formData.email,
        },
        projectInfo: {
          name: formData.projectName,
          address: formData.projectAddress,
          area: formData.projectArea,
          pincode: formData.pincode,
          googleMapLink: formData.gmapLocation,
          stage: formData.projectStage,
          timeline: formData.timeline,
        },
        categoryId: selectedCategory._id,
      };

      console.log('=== Submitting Lead ===');
      console.log('Lead Data:', JSON.stringify(leadData, null, 2));
      console.log('API Endpoint:', buildUrl('api/seller/lead'));
      
      const response = await axios.post(
        buildUrl('api/seller/lead'),
        leadData,
        {
          headers: {
            Authorization: `Bearer ${buyerToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Lead Creation Response:', response.data);

      if (response.data.success) {
        console.log('✅ Lead created successfully!');
        console.log('Lead ID:', response.data.lead?._id);
        console.log('Lead Status:', response.data.lead?.status);
        console.log('Available Slots:', response.data.lead?.availableSlots);
        
        setIsSubmitted(true);
        toast.success('Lead submitted successfully!');
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/buyer/active-leads');
        }, 2000);
      }
    } catch (error) {
      console.error('Error creating lead:', error);
      toast.error(
        error.response?.data?.message || 
        'Failed to submit lead. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="quote-request-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <AppText>Loading...</AppText>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="quote-request-container">
        <div className="success-container">
          <MdCheckCircle size={80} color="#22c55e" />
          <AppText weight="Bold" className="success-title">
            Lead Submitted Successfully!
          </AppText>
          <AppText className="success-message">
            Your request has been submitted. Sellers will contact you soon.
          </AppText>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  const totalSqft = quotes.reduce((sum, q) => {
    const sqft = q.sqft || (q.height * q.width);
    return sum + (sqft * q.quantity);
  }, 0);

  return (
    <div className="quote-request-container">
      <div className="quote-request-header">
        <button onClick={() => navigate(-1)} className="back-button">
          <MdArrowBack size={24} />
        </button>
        <AppText weight="Bold" className="page-title">
          Submit Quote Request
        </AppText>
      </div>

      <div className="quote-request-content">
        {/* Quotes Summary */}
        <div className="quotes-summary-card">
          <AppText weight="Bold" className="section-title">
            Your Selected Products ({quotes.length})
          </AppText>
          <div className="quotes-list">
            {quotes.map((quote, index) => (
              <div key={index} className="quote-item">
                <AppText className="quote-product">
                  {quote.product?.title || quote.productType}
                </AppText>
                <div className="quote-details">
                  <AppText className="quote-detail">
                    Color: {quote.color} | Size: {quote.width}ft × {quote.height}ft | Qty: {quote.quantity}
                  </AppText>
                  <AppText className="quote-sqft">
                    {(quote.sqft || (quote.height * quote.width)) * quote.quantity} sq ft
                  </AppText>
                </div>
              </div>
            ))}
          </div>
          <div className="total-sqft">
            <AppText weight="Bold">Total Area: {totalSqft.toFixed(2)} sq ft</AppText>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="quote-request-form">
          {/* Contact Information */}
          <div className="form-section">
            <AppText weight="Bold" className="section-title">
              Contact Information
            </AppText>
            
            <div className="form-group">
              <label>
                <MdPhone size={18} /> Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label>
                <MdPhone size={18} /> Contact Number *
              </label>
              <input
                type="tel"
                value={formData.contact}
                onChange={(e) => handleInputChange('contact', e.target.value)}
                placeholder="10-digit mobile number"
                maxLength="10"
                required
              />
            </div>

            <div className="form-group">
              <label>
                <MdPhone size={18} /> WhatsApp Number
              </label>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                placeholder="10-digit WhatsApp number (optional)"
                maxLength="10"
              />
            </div>

            <div className="form-group">
              <label>
                <MdEmail size={18} /> Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="your.email@example.com"
                required
              />
            </div>
          </div>

          {/* Project Information */}
          <div className="form-section">
            <AppText weight="Bold" className="section-title">
              Project Information
            </AppText>

            <div className="form-group">
              <label>
                <MdBusiness size={18} /> Project Name *
              </label>
              <input
                type="text"
                value={formData.projectName}
                onChange={(e) => handleInputChange('projectName', e.target.value)}
                placeholder="e.g., My Dream Home"
                required
              />
            </div>

            <div className="form-group">
              <label>
                <MdLocationOn size={18} /> Project Address *
              </label>
              <textarea
                value={formData.projectAddress}
                onChange={(e) => handleInputChange('projectAddress', e.target.value)}
                placeholder="Complete address of your project"
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  <MdLocationOn size={18} /> Area *
                </label>
                <input
                  type="text"
                  value={formData.projectArea}
                  onChange={(e) => handleInputChange('projectArea', e.target.value)}
                  placeholder="e.g., Whitefield"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <MdLocationOn size={18} /> Pincode *
                </label>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) => handleInputChange('pincode', e.target.value)}
                  placeholder="6-digit pincode"
                  maxLength="6"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <MdLocationOn size={18} /> Google Map Link
              </label>
              <input
                type="url"
                value={formData.gmapLocation}
                onChange={(e) => handleInputChange('gmapLocation', e.target.value)}
                placeholder="https://maps.google.com/..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  <MdCalendarToday size={18} /> Project Stage *
                </label>
                <select
                  value={formData.projectStage}
                  onChange={(e) => handleInputChange('projectStage', e.target.value)}
                  required
                >
                  <option value="">Select stage</option>
                  <option value="planning">Planning</option>
                  <option value="under construction">Under Construction</option>
                  <option value="ready to move">Ready to Move</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <MdSchedule size={18} /> Timeline *
                </label>
                <select
                  value={formData.timeline}
                  onChange={(e) => handleInputChange('timeline', e.target.value)}
                  required
                >
                  <option value="">Select timeline</option>
                  <option value="0-30 days">0-30 days</option>
                  <option value="31-60 days">31-60 days</option>
                  <option value="above 60 days">Above 60 days</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>
                <MdBusiness size={18} /> Category *
              </label>
              <select
                value={selectedCategory?._id || ''}
                onChange={(e) => {
                  const category = categories.find(c => c._id === e.target.value);
                  setSelectedCategory(category);
                }}
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Quote Request'}
          </button>
        </form>
      </div>

      <BuyerBottomNav />
    </div>
  );
};

export default QuoteRequestPage;

