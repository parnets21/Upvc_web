import { useNavigate } from 'react-router-dom';
import './BuyerOnboarding.css';

const BuyerOnboarding = () => {
  const navigate = useNavigate();

  return (
    <div className="buyer-onboarding-container">
      <h1>Buyer Onboarding</h1>
      <p>This screen will be implemented with the same content as the mobile app.</p>
      <button onClick={() => navigate('/buyer/otp-verification')}>
        Continue
      </button>
    </div>
  );
};

export default BuyerOnboarding;


