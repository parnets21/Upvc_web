import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../../../config/api';
import { useAuth } from '../../../context/web/AuthContext';
import './SellerOTPVerification.css';

const SellerOTPVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginSeller } = useAuth();
  
  const { mobileNumber, otp: initialOtp } = location.state || {};
  const [otp, setOtp] = useState(['', '', '', '']); // 4-digit OTP like mobile app
  const [displayOtp, setDisplayOtp] = useState(initialOtp || ''); // OTP to display on screen
  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [inputKey, setInputKey] = useState(0);
  const isVerifyingRef = useRef(false); // Prevent multiple verification calls

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleOtpChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`seller-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`seller-otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerify = useCallback(async (submittedOtp = otp.join('')) => {
    if (submittedOtp.length !== 4) {
      alert('Please enter a 4-digit OTP');
      return;
    }

    // Prevent multiple calls
    if (isVerifyingRef.current || isLoading) {
      return;
    }

    isVerifyingRef.current = true;
    setIsLoading(true);
    
    try {
      console.log('Verifying OTP:', submittedOtp, 'for phone:', mobileNumber);
      const response = await axios.post(
        `${API_BASE}/api/sellers/verify-otp`,
        {
          phoneNumber: mobileNumber,
          otp: submittedOtp
        }
      );

      console.log('Verification response:', response.data);

      if (response.data.success) {
        // Check if it's a new user (no token provided)
        if (response.data.isNewUser) {
          // New seller - navigate to profile setup (no token yet, will get token after registration)
          navigate('/seller/welcome-setup', { 
            state: { 
              mobileNumber,
              message: response.data.message || 'OTP verified successfully. Please complete registration.'
            } 
          });
        } else if (response.data.token) {
          // Existing seller - login and route based on status
          loginSeller(response.data.token);
          
          const sellerStatus = response.data.status || response.data.seller?.status;
          if (sellerStatus === 'pending') {
            navigate('/seller/pending-approval');
          } else if (sellerStatus === 'approved') {
            navigate('/seller/dashboard');
          } else if (sellerStatus === 'rejected') {
            alert(response.data.seller?.rejectionReason || 'Your account has been rejected. Please contact support.');
            navigate('/seller/pending-approval');
          } else {
            navigate('/seller/dashboard');
          }
        } else {
          // Success but no token and not new user - should not happen, but handle gracefully
          alert(response.data.message || 'OTP verified successfully');
          navigate('/seller/welcome-setup', { state: { mobileNumber } });
        }
      } else {
        alert(response.data.message || 'OTP verification failed');
        setOtp(['', '', '', '']);
        setInputKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('Verification error:', error);
      const errorMessage = error.response?.data?.message || 'OTP verification failed';
      alert(`Error: ${errorMessage}`);
      // Clear OTP on error
      setOtp(['', '', '', '']);
      setInputKey(prev => prev + 1);
    } finally {
      setIsLoading(false);
      isVerifyingRef.current = false;
    }
  }, [otp, mobileNumber, isLoading, loginSeller, navigate]);

  // Auto-verify when all 4 digits are entered (matching mobile app)
  useEffect(() => {
    const otpString = otp.join('');
    if (otpString.length === 4 && !isLoading && !isVerifyingRef.current) {
      handleVerify(otpString);
    }
  }, [otp, handleVerify, isLoading]);

  const resendOtp = async () => {
    if (!canResend) return;

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${API_BASE}/api/sellers/send-otp`,
        { phoneNumber: mobileNumber }
      );

      // Clear OTP input
      setOtp(['', '', '', '']);
      setInputKey(prev => prev + 1);
      setCanResend(false);
      setCountdown(30);
      
      // Update displayed OTP
      if (response.data.otp) {
        setDisplayOtp(response.data.otp);
      }
      
      alert(`New OTP sent! OTP: ${response.data.otp}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to resend OTP';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formattedPhone = mobileNumber ? `+91 ******${mobileNumber.slice(-3)}` : '';

  return (
    <div className="seller-otp-verification-container">
      {isLoading && (
        <div className="seller-otp-loader">
          <div className="seller-otp-spinner"></div>
        </div>
      )}
      
      <div className={`seller-otp-verification-content ${isLoading ? 'blurred' : ''}`}>
        {displayOtp && (
          <div className="seller-otp-display">
            <p className="seller-otp-display-label">Your OTP Code:</p>
            <div className="seller-otp-display-code">{displayOtp}</div>
          </div>
        )}
        <h2 className="seller-otp-title">Verification code</h2>
        <p className="seller-otp-subtitle">
          Enter the 4-digit code sent to
        </p>
        <p className="seller-otp-phone">{formattedPhone}</p>

        <div className="seller-otp-inputs" key={inputKey}>
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`seller-otp-${index}`}
              type="text"
              className={`seller-otp-input ${digit ? 'filled' : ''}`}
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={isLoading}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <button
          className="seller-otp-clear"
          onClick={() => {
            setOtp(['', '', '', '']);
            setInputKey(prev => prev + 1);
            document.getElementById('seller-otp-0')?.focus();
          }}
          disabled={isLoading}
        >
          Clear OTP
        </button>

        <button
          className={`seller-otp-verify ${isLoading ? 'disabled' : ''}`}
          onClick={() => handleVerify()}
          disabled={isLoading || otp.join('').length !== 4}
        >
          {isLoading ? 'Verifying...' : 'Verify OTP'}
        </button>

        <button
          className={`seller-otp-resend ${!canResend ? 'disabled' : ''}`}
          onClick={resendOtp}
          disabled={!canResend || isLoading}
        >
          {canResend ? 'Resend OTP' : `Resend in ${countdown}s`}
        </button>
      </div>
    </div>
  );
};

export default SellerOTPVerification;


