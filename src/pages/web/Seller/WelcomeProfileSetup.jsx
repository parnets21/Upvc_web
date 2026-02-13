import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../../config/api';
import { useAuth } from '../../../context/web/AuthContext';
import './WelcomeProfileSetup.css';

const INDIAN_CITIES = [
  { label: 'Mumbai', value: 'Mumbai' },
  { label: 'Delhi', value: 'Delhi' },
  { label: 'Bangalore', value: 'Bangalore' },
  { label: 'Hyderabad', value: 'Hyderabad' },
  { label: 'Ahmedabad', value: 'Ahmedabad' },
  { label: 'Chennai', value: 'Chennai' },
  { label: 'Kolkata', value: 'Kolkata' },
  { label: 'Surat', value: 'Surat' },
  { label: 'Pune', value: 'Pune' },
  { label: 'Jaipur', value: 'Jaipur' },
  { label: 'Lucknow', value: 'Lucknow' },
  { label: 'Kanpur', value: 'Kanpur' },
  { label: 'Nagpur', value: 'Nagpur' },
  { label: 'Indore', value: 'Indore' },
  { label: 'Thane', value: 'Thane' },
  { label: 'Bhopal', value: 'Bhopal' },
  { label: 'Visakhapatnam', value: 'Visakhapatnam' },
  { label: 'Pimpri-Chinchwad', value: 'Pimpri-Chinchwad' },
  { label: 'Patna', value: 'Patna' },
  { label: 'Vadodara', value: 'Vadodara' },
  { label: 'Ghaziabad', value: 'Ghaziabad' },
  { label: 'Ludhiana', value: 'Ludhiana' },
  { label: 'Agra', value: 'Agra' },
  { label: 'Nashik', value: 'Nashik' },
  { label: 'Faridabad', value: 'Faridabad' },
];

const WelcomeProfileSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginSeller } = useAuth();
  const { mobileNumber, message } = location.state || {};

  // Redirect if mobileNumber is not provided
  useEffect(() => {
    if (!mobileNumber) {
      navigate('/seller/login');
    }
  }, [mobileNumber, navigate]);

  const [formData, setFormData] = useState({
    companyName: '',
    address: '',
    city: '',
    yearsInBusiness: '',
    pinCode: '',
    email: '',
    website: '',
    gstNumber: '',
    contactPerson: '',
    contactNumber: '',
    brandOfProfileUsed: '',
    gstCertificate: null,
    visitingCard: null,
    businessProfileVideo: null,
  });
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [brands, setBrands] = useState([]);

  // Fetch all brands on mount
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/brands/all`);
        setBrands(response.data.brands || []);
      } catch (error) {
        console.error('Error fetching brands:', error);
      }
    };
    fetchBrands();
  }, []);

  // Don't render if mobileNumber is missing
  if (!mobileNumber) {
    return null;
  }

  const handleChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (field, event) => {
    const file = event.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [field]: file
      }));
    }
  };

  const validateForm = () => {
    const requiredFields = [
      'companyName', 'address', 'city', 'yearsInBusiness', 'pinCode',
      'email', 'gstNumber', 'contactPerson', 'contactNumber', 'brandOfProfileUsed'
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        const fieldName = field.replace(/([A-Z])/g, ' $1').toLowerCase();
        return `Please fill ${fieldName}`;
      }
    }

    // Check for GST certificate
    if (!formData.gstCertificate) {
      return 'GST Certificate upload is mandatory';
    }

    if (formData.contactNumber.length !== 10) {
      return 'Please enter a valid 10-digit phone number';
    }

    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      return 'Invalid email address';
    }

    if (!/^[0-9]{6}$/.test(formData.pinCode)) {
      return 'Invalid 6-digit PIN code';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      alert(validationError);
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Add phoneNumber from location state
      formDataToSend.append('phoneNumber', mobileNumber);
      
      // Add all text fields
      formDataToSend.append('companyName', formData.companyName);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('city', formData.city);
      formDataToSend.append('yearsInBusiness', formData.yearsInBusiness);
      formDataToSend.append('pinCode', formData.pinCode);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('website', formData.website || '');
      formDataToSend.append('gstNumber', formData.gstNumber);
      formDataToSend.append('contactPerson', formData.contactPerson);
      formDataToSend.append('contactNumber', formData.contactNumber);
      formDataToSend.append('brandOfProfileUsed', formData.brandOfProfileUsed);

      // Add files
      if (formData.gstCertificate) {
        formDataToSend.append('gstCertificate', formData.gstCertificate);
      }
      if (formData.visitingCard) {
        formDataToSend.append('visitingCard', formData.visitingCard);
      }
      if (formData.businessProfileVideo) {
        formDataToSend.append('businessProfileVideo', formData.businessProfileVideo);
      }

      const response = await axios.post(
        `${API_BASE}/api/sellers/register`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress({ overall: percentCompleted });
          },
        }
      );

      if (response.data.success) {
        // Login seller with the token received
        loginSeller(response.data.token);
        
        // Check seller status after registration
        const sellerStatus = response.data.seller?.status || 'pending';
        
        if (sellerStatus === 'pending') {
          // New registration - seller status is pending, show PendingApproval screen
          navigate('/seller/pending-approval');
        } else if (sellerStatus === 'approved') {
          // If somehow approved immediately, go to dashboard
          navigate('/seller/dashboard');
        } else {
          // Default to PendingApproval for any other status
          navigate('/seller/pending-approval');
        }
      } else {
        alert(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to register. Please try again.';
      alert(errorMessage);
    } finally {
      setLoading(false);
      setUploadProgress({});
    }
  };

  return (
    <div className="welcome-profile-setup-container">
      <div className="welcome-profile-setup-content">
        <div className="welcome-profile-setup-header">
          <img src="/logo.png" alt="Logo" className="welcome-logo" />
          <h1 className="welcome-title">Welcome Profile Setup</h1>
          {message && <p className="welcome-message">{message}</p>}
        </div>

        <form onSubmit={handleSubmit} className="welcome-form">
          {/* Business Information */}
          <div className="form-section">
            <h2 className="section-title">BUSINESS INFORMATION</h2>
            
            <div className="form-group">
              <label className="form-label">Company Name*</label>
              <input
                type="text"
                className="form-input"
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address*</label>
              <textarea
                className="form-textarea"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">City*</label>
              <select
                className="form-select"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                required
              >
                <option value="">Select your city...</option>
                {INDIAN_CITIES.map(city => (
                  <option key={city.value} value={city.value}>{city.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">PIN Code*</label>
              <input
                type="text"
                className="form-input"
                value={formData.pinCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  handleChange('pinCode', value);
                }}
                placeholder="6-digit"
                maxLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Years in Business*</label>
              <input
                type="number"
                className="form-input"
                value={formData.yearsInBusiness}
                onChange={(e) => handleChange('yearsInBusiness', e.target.value)}
                min="0"
                required
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="form-section">
            <h2 className="section-title">CONTACT INFORMATION</h2>
            
            <div className="form-group">
              <label className="form-label">Email*</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Website</label>
              <input
                type="url"
                className="form-input"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label">GST Number*</label>
              <input
                type="text"
                className="form-input"
                value={formData.gstNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 15);
                  handleChange('gstNumber', value);
                }}
                maxLength={15}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Person*</label>
              <input
                type="text"
                className="form-input"
                value={formData.contactPerson}
                onChange={(e) => handleChange('contactPerson', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Number*</label>
              <input
                type="tel"
                className="form-input"
                value={formData.contactNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  handleChange('contactNumber', value);
                }}
                placeholder="10-digit"
                maxLength={10}
                required
              />
            </div>
          </div>

          {/* Document Uploads */}
          <div className="form-section">
            <h2 className="section-title">DOCUMENTS</h2>
            
            <div className="form-group">
              <label className="form-label">GST Certificate*</label>
              <div className="file-upload-wrapper">
                <input
                  type="file"
                  id="gstCertificate"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('gstCertificate', e)}
                  className="file-input"
                  required
                />
                <label htmlFor="gstCertificate" className="file-upload-label">
                  {formData.gstCertificate ? formData.gstCertificate.name : 'Choose File (PDF/Image)'}
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Visiting Card</label>
              <div className="file-upload-wrapper">
                <input
                  type="file"
                  id="visitingCard"
                  accept=".jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('visitingCard', e)}
                  className="file-input"
                />
                <label htmlFor="visitingCard" className="file-upload-label">
                  {formData.visitingCard ? formData.visitingCard.name : 'Choose File (Image)'}
                </label>
              </div>
            </div>
          </div>

          {/* Business Profile Video */}
          <div className="form-section">
            <h2 className="section-title">BUSINESS PROFILE VIDEO</h2>
            
            <div className="form-group">
              <label className="form-label">Business Profile Video</label>
              <div className="file-upload-wrapper">
                <input
                  type="file"
                  id="businessProfileVideo"
                  accept="video/*"
                  onChange={(e) => handleFileChange('businessProfileVideo', e)}
                  className="file-input"
                />
                <label htmlFor="businessProfileVideo" className="file-upload-label">
                  {formData.businessProfileVideo ? formData.businessProfileVideo.name : 'Choose Video File'}
                </label>
              </div>
              {!formData.businessProfileVideo && (
                <p className="video-hint">Upload a 60-second video to get lead priority!</p>
              )}
            </div>
          </div>

          {/* Brand Selection */}
          <div className="form-section">
            <div className="form-group">
              <label className="form-label">Brand of Profile Used*</label>
              <select
                className="form-select"
                value={formData.brandOfProfileUsed}
                onChange={(e) => handleChange('brandOfProfileUsed', e.target.value)}
                required
              >
                <option value="">Select a brand...</option>
                {brands.map((brand) => (
                  <option key={brand._id} value={brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            {uploadProgress.overall && (
              <div className="upload-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress.overall}%` }}
                  />
                </div>
                <p className="progress-text">Uploading... {uploadProgress.overall}%</p>
              </div>
            )}
            
            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'PROCESSING...' : 'COMPLETE REGISTRATION'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WelcomeProfileSetup;
