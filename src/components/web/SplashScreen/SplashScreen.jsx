import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/web/AuthContext';
import axios from 'axios';
import { API_BASE } from '../../../config/api';
// Using public folder for logo
const logo = '/logo.png';
import './SplashScreen.css';

const SplashScreen = () => {
  const navigate = useNavigate();
  const { buyerToken, sellerToken, loginBuyer, loginSeller, logout } = useAuth();

  useEffect(() => {
    const checkAuth = async () => {
      if (sellerToken) {
        try {
          const response = await axios.get(`${API_BASE}/api/sellers`, {
            headers: {
              Authorization: `Bearer ${sellerToken}`,
            },
          });

          if (response.data.success && response.data.seller) {
            const sellerStatus = response.data.seller.status;
            if (sellerStatus === 'approved') {
              navigate('/seller/dashboard');
            } else {
              navigate('/seller/pending-approval');
            }
          } else {
            logout();
            navigate('/user-type-selection');
          }
        } catch (error) {
          console.error('Error checking seller status:', error);
          logout();
          navigate('/user-type-selection');
        }
      } else if (buyerToken) {
        navigate('/buyer/dashboard');
      } else {
        navigate('/user-type-selection');
      }
    };

    // Add a small delay for splash effect
    const timer = setTimeout(() => {
      checkAuth();
    }, 2000);

    return () => clearTimeout(timer);
  }, [buyerToken, sellerToken, navigate, logout]);

  return (
    <div className="splash-screen">
      <div className="splash-container">
        <img src={logo} alt="UPVC Logo" className="splash-logo" />
        <p className="splash-tagline">Your Window to Better Deals</p>
        <div className="splash-loader"></div>
      </div>
    </div>
  );
};

export default SplashScreen;

