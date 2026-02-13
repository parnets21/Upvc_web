import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNotificationsNone } from 'react-icons/md';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import TopTabBar from '../../../../components/web/TopTabBar/TopTabBar';
import HomePage from '../../../../components/web/HomePage/HomePage';
import './BuyerDashboard.css';

const BuyerDashboard = () => {
  const { buyerToken, logout } = useAuth();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);

  useEffect(() => {
    const savedLocation = localStorage.getItem('userLocation');
    if (savedLocation) {
      setLocation(savedLocation);
    } else if (buyerToken) {
      setShowLocationPrompt(true);
    }
  }, [buyerToken]);

  const topCities = [
    'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Ahmedabad',
    'Chennai', 'Kolkata', 'Surat', 'Pune', 'Jaipur',
    'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal',
    'Patna', 'Vadodara', 'Ludhiana', 'Agra', 'Nashik',
    'Faridabad', 'Meerut', 'Rajkot', 'Varanasi', 'Amritsar',
  ];

  const handleSelectLocation = (city) => {
    localStorage.setItem('userLocation', city);
    setLocation(city);
    setShowLocationPrompt(false);
    // Show success message (you can use a toast library)
    alert(`${city} has been set as your location.`);
  };

  const handleNotification = () => {
    navigate('/buyer/notifications');
  };

  const LocationPrompt = () => {
    if (!buyerToken) return null;

    return (
      <div className="location-prompt-container">
        <h2 className="location-prompt-title">Choose Your Location</h2>
        <div className="location-cities-wrap">
          {topCities.map((city, index) => (
            <button
              key={index}
              className="location-city-button"
              onClick={() => handleSelectLocation(city)}
            >
              {city}
            </button>
          ))}
        </div>
        <button
          className="location-search-button"
          onClick={() => navigate('/buyer/location-selection')}
        >
          Search Location
        </button>
      </div>
    );
  };

  if (showLocationPrompt && !location) {
    return <LocationPrompt />;
  }

  return (
    <div className="buyer-dashboard-container">
      <div className="buyer-dashboard-header">
        <div className="header-spacer"></div>
        <img src="/logo.png" alt="Logo" className="dashboard-logo" />
        <button
          className="notification-button"
          onClick={handleNotification}
          aria-label="Notifications"
        >
          <MdNotificationsNone size={24} color="#000" />
        </button>
      </div>

      <TopTabBar />

      <div className="buyer-dashboard-content">
        <HomePage />
      </div>

      <BuyerBottomNav />
    </div>
  );
};

export default BuyerDashboard;
