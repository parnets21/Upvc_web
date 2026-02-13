import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../../config/api';
import { useAuth } from '../../../context/web/AuthContext';
import './SellerLogin.css';

const SellerLogin = () => {
  const navigate = useNavigate();
  const { loginSeller } = useAuth();
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleProceed = async () => {
    if (mobileNumber.length !== 10) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/api/sellers/send-otp`,
        { phoneNumber: mobileNumber }
      );

      // Navigate to OTP verification screen (matching mobile app flow)
      navigate('/seller/otp-verification', {
        state: { mobileNumber, otp: response.data.otp }
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to send OTP. Please try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="seller-login-container">
      <div className="seller-login-content">
        <div className="seller-login-title-container">
          <img src="/logo.png" alt="UPVC Logo" className="seller-login-logo" />
        </div>

        <div className="seller-login-form">
          <div className="seller-login-input-group">
            <label className="seller-login-label">Mobile Number</label>
            <div className="seller-login-phone-input">
              <span className="seller-login-country-code">+91</span>
              <input
                type="tel"
                className="seller-login-input seller-login-phone-number"
                placeholder="Enter 10-digit mobile number"
                value={mobileNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setMobileNumber(value);
                }}
                maxLength={10}
              />
            </div>
          </div>

          <button
            className="seller-login-button"
            onClick={handleProceed}
            disabled={loading || mobileNumber.length !== 10}
          >
            {loading ? 'Sending OTP...' : 'Get OTP'}
          </button>

          {/* Skip button removed - sellers must login properly (matching mobile app) */}
        </div>
      </div>
    </div>
  );
};

export default SellerLogin;

