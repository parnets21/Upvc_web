import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_BASE } from '../../../config/api';
import { useAuth } from '../../../context/AuthContext';
import './BuyerOTP.css';

const BuyerOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginBuyer } = useAuth();
  
  const { mobileNumber, userName, token, autootp } = location.state || {};
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!mobileNumber || !token) {
      navigate('/buyer/login');
    }
  }, [mobileNumber, token, navigate]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter complete OTP');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE}/api/auth/verify-otp`,
        {
          mobileNumber,
          otp: otpString,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        toast.success('OTP verified successfully!');
        loginBuyer(token);
        navigate('/buyer/dashboard');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      
      // Check if error is due to expired OTP
      if (errorMessage.toLowerCase().includes('expired')) {
        toast.error('OTP has expired. Please request a new one.');
        setTimeout(() => {
          navigate('/buyer/login');
        }, 2000);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="buyer-otp-container">
      <div className="buyer-otp-content">
        <h2 className="buyer-otp-title">Enter OTP</h2>
        <p className="buyer-otp-subtitle">
          We've sent a verification code to {mobileNumber}
        </p>

        <div className="buyer-otp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              className="buyer-otp-input"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
            />
          ))}
        </div>

        <button
          className="buyer-otp-button"
          onClick={handleVerify}
          disabled={isLoading || otp.join('').length !== 6}
        >
          {isLoading ? 'Verifying...' : 'Verify OTP'}
        </button>
      </div>
    </div>
  );
};

export default BuyerOTP;


