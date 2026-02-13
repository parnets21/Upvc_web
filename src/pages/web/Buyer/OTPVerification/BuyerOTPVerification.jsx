import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_BASE } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import './BuyerOTPVerification.css';

const BuyerOTPVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginBuyer } = useAuth();
  
  const { mobileNumber, token, autootp } = location.state || {};
  const [otp, setOtp] = useState(['', '', '', '']); // 4-digit OTP like mobile app
  const [displayOtp, setDisplayOtp] = useState(autootp || ''); // OTP to display on screen
  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [inputKey, setInputKey] = useState(0);
  const isVerifyingRef = useRef(false); // Prevent multiple verification calls
  const otpStartTimeRef = useRef(Date.now()); // Track when OTP was sent (5 minutes expiration)
  const otpExpirationTimerRef = useRef(null); // Timer for OTP expiration
  const isVerifiedRef = useRef(false); // Track if OTP was successfully verified

  // Check if mobileNumber and token exist
  useEffect(() => {
    if (!mobileNumber || !token) {
      toast.error('Invalid session. Please login again.');
      navigate('/buyer/login');
    }
  }, [mobileNumber, token, navigate]);

  // OTP expiration timer (5 minutes)
  useEffect(() => {
    // Don't start timer if already verified
    if (isVerifiedRef.current) return;

    const checkOtpExpiration = () => {
      // Don't check if already verified
      if (isVerifiedRef.current) {
        if (otpExpirationTimerRef.current) {
          clearInterval(otpExpirationTimerRef.current);
        }
        return;
      }

      const elapsedTime = Date.now() - otpStartTimeRef.current;
      const expirationTime = 5 * 60 * 1000; // 5 minutes in milliseconds
      
      if (elapsedTime >= expirationTime) {
        // Clear timer before showing error
        if (otpExpirationTimerRef.current) {
          clearInterval(otpExpirationTimerRef.current);
        }
        toast.error('OTP has expired. Please request a new one.');
        navigate('/buyer/login');
        return;
      }
    };

    // Check expiration every second
    otpExpirationTimerRef.current = setInterval(checkOtpExpiration, 1000);

    return () => {
      if (otpExpirationTimerRef.current) {
        clearInterval(otpExpirationTimerRef.current);
      }
    };
  }, [navigate]);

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
      const nextInput = document.getElementById(`buyer-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`buyer-otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerify = useCallback(async (submittedOtp = otp.join('')) => {
    if (submittedOtp.length !== 4) {
      toast.error('Please enter a 4-digit OTP');
      return;
    }

    // Don't verify if already verified
    if (isVerifiedRef.current) {
      return;
    }

    // Check if OTP has expired
    const elapsedTime = Date.now() - otpStartTimeRef.current;
    const expirationTime = 5 * 60 * 1000; // 5 minutes in milliseconds
    if (elapsedTime >= expirationTime) {
      // Clear timer before showing error
      if (otpExpirationTimerRef.current) {
        clearInterval(otpExpirationTimerRef.current);
        otpExpirationTimerRef.current = null;
      }
      toast.error('OTP has expired. Please request a new one.');
      navigate('/buyer/login');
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
        `${API_BASE}/api/auth/verify-otp`,
        {
          mobileNumber,
          otp: submittedOtp,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Verification response:', response.data);

      if (response.status === 200 && response.data.token) {
        // Mark as verified and clear expiration timer
        isVerifiedRef.current = true;
        if (otpExpirationTimerRef.current) {
          clearInterval(otpExpirationTimerRef.current);
          otpExpirationTimerRef.current = null;
        }
        
        toast.success('OTP verified successfully!');
        loginBuyer(response.data.token);
        // Navigate to dashboard (matching mobile app)
        navigate('/buyer/dashboard');
      } else {
        toast.error(response.data.message || 'OTP verification failed');
        setOtp(['', '', '', '']);
        setInputKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('Verification error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      
      // Check if error is due to expired OTP
      if (errorMessage.toLowerCase().includes('expired')) {
        // Clear timer before showing error
        if (otpExpirationTimerRef.current) {
          clearInterval(otpExpirationTimerRef.current);
          otpExpirationTimerRef.current = null;
        }
        toast.error('OTP has expired. Please request a new one.');
        setTimeout(() => {
          navigate('/buyer/login');
        }, 2000);
      } else {
        toast.error(errorMessage);
      }
      
      // Clear OTP on error
      setOtp(['', '', '', '']);
      setInputKey(prev => prev + 1);
    } finally {
      setIsLoading(false);
      isVerifyingRef.current = false;
    }
  }, [otp, mobileNumber, token, isLoading, loginBuyer, navigate]);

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

      // Reset OTP expiration timer and verification flag
      otpStartTimeRef.current = Date.now();
      isVerifiedRef.current = false;

      // Clear OTP input
      setOtp(['', '', '', '']);
      setInputKey(prev => prev + 1);
      setCanResend(false);
      setCountdown(30);
      
      // Update displayed OTP
      if (response.data.otp) {
        setDisplayOtp(response.data.otp);
      }
      
      toast.success(`New OTP sent! OTP: ${response.data.otp}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formattedPhone = mobileNumber ? `+91 ******${mobileNumber.slice(-3)}` : '';

  return (
    <div className="buyer-otp-verification-container">
      {isLoading && (
        <div className="buyer-otp-loader">
          <div className="buyer-otp-spinner"></div>
        </div>
      )}
      
      <div className={`buyer-otp-verification-content ${isLoading ? 'blurred' : ''}`}>
        {displayOtp && (
          <div className="buyer-otp-display">
            <p className="buyer-otp-display-label">Your OTP Code:</p>
            <div className="buyer-otp-display-code">{displayOtp}</div>
          </div>
        )}
        <h2 className="buyer-otp-title">Verification code</h2>
        <p className="buyer-otp-subtitle">
          Enter the 4-digit code sent to {formattedPhone}
        </p>

        <div className="buyer-otp-inputs" key={inputKey}>
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`buyer-otp-${index}`}
              type="text"
              className={`buyer-otp-input ${digit ? 'filled' : ''}`}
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
          className={`buyer-otp-verify ${isLoading ? 'disabled' : ''}`}
          onClick={() => handleVerify()}
          disabled={isLoading || otp.join('').length !== 4}
        >
          {isLoading ? 'Verifying...' : 'Verify OTP'}
        </button>

        <button
          className={`buyer-otp-resend ${!canResend ? 'disabled' : ''}`}
          onClick={resendOtp}
          disabled={!canResend || isLoading}
        >
          {canResend ? 'Resend OTP' : `Resend in ${countdown}s`}
        </button>
      </div>
    </div>
  );
};

export default BuyerOTPVerification;


