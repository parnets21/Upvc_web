import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../../../config/api';
import './BuyerLogin.css';

const BuyerLogin = () => {
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleProceed = async () => {
    if (mobileNumber.length !== 10) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE}/api/auth/login`,
        {
          mobileNumber,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      // Navigate to OTP verification screen (matching mobile app flow)
      navigate('/buyer/otp-verification', {
        state: { 
          mobileNumber, 
          token: response.data.token,
          autootp: response.data.otp 
        }
      });
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    navigate('/buyer/dashboard');
  };

  return (
    <div className="buyer-login-container">
      <div className="buyer-login-content">
        <div className="buyer-login-title-container">
          <img src="/logo.png" alt="UPVC Logo" className="buyer-login-logo" />
        </div>

        <div className="buyer-login-form">
          <div className="buyer-login-input-group">
            <label className="buyer-login-label">Mobile Number</label>
            <div className="buyer-login-phone-input">
              <span className="buyer-login-country-code">+91</span>
              <input
                type="tel"
                className="buyer-login-input buyer-login-phone-number"
                placeholder="Enter mobile number"
                value={mobileNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setMobileNumber(value);
                }}
                maxLength={10}
              />
            </div>
          </div>

          {mobileNumber.length === 10 && (
            <button
              className="buyer-login-button"
              onClick={handleProceed}
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Get OTP'}
            </button>
          )}

          <button
            className="buyer-login-skip-button"
            onClick={handleSkip}
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuyerLogin;

