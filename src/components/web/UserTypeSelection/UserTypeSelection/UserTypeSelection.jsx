import { useNavigate } from 'react-router-dom';
import AppText from '../AppText';
import './UserTypeSelection.css';

const UserTypeSelection = () => {
  const navigate = useNavigate();

  const handleBuyerClick = () => {
    navigate('/buyer/login');
  };

  const handleSellerClick = () => {
    navigate('/seller/login');
  };

  return (
    <div className="user-type-container">
      <div className="user-type-overlay">
        <div className="user-type-title-container">
          <img 
            src="/logo.png" 
            alt="UPVC Logo" 
            className="user-type-logo"
          />
          <AppText weight="Inter" className="user-type-subtitle">
            Your Premium Window to Better Deals
          </AppText>
        </div>

        <div className="user-type-button-container">
          <div className="user-type-button-wrapper">
            <button
              className="user-type-button user-type-black-button"
              onClick={handleBuyerClick}
            >
              <span className="user-type-button-icon">🛒</span>
              <AppText weight="Inter" className="user-type-button-text">
                I'm a Buyer
              </AppText>
              <AppText weight="Inter" className="user-type-button-subtext">
                Browse premium UPVC products
              </AppText>
            </button>
          </div>

          <div className="user-type-button-wrapper">
            <button
              className="user-type-button user-type-black-button"
              onClick={handleSellerClick}
            >
              <span className="user-type-button-icon">🏪</span>
              <AppText weight="Inter" className="user-type-button-text">
                I'm a Seller
              </AppText>
              <AppText weight="Inter" className="user-type-button-subtext">
                Connect with real buyers
              </AppText>
            </button>
          </div>
        </div>

        <div className="user-type-footer">
          <AppText weight="Inter" className="user-type-footer-text">
            Trusted by 500+ businesses
          </AppText>
        </div>
      </div>
    </div>
  );
};

export default UserTypeSelection;


