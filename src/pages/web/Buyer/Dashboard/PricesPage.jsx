import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNotificationsNone, MdCheckCircle, MdTrendingUp, MdShield, MdStar, MdAttachMoney } from 'react-icons/md';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import TopTabBar from '../../../../components/web/TopTabBar/TopTabBar';
import WindowPrices from '../../../../components/web/WindowPrices/WindowPrices';
import AppText from '../../../../components/web/AppText';
import './BuyerDashboard.css';
import './PricesPage.css';

const comparisonData = [
  {
    category: 'Profile Quality',
    economy: 'Basic profiles, thinner walls (2–2.3 mm)',
    mid: 'Standard profiles, medium wall thickness (2.5 mm)',
    premium: 'High-grade profiles, thick walls (2.8 mm+), multi-chamber'
  },
  {
    category: 'Steel Reinforcement',
    economy: 'Minimal or absent (often 1 mm or less)',
    mid: 'Moderate reinforcement (1.2–1.8 mm)',
    premium: 'Strong reinforcement (1.5–2 mm galvanized steel)'
  },
  {
    category: 'Durability',
    economy: 'Prone to bending, discoloration, cracks over time',
    mid: 'Good durability, average lifespan',
    premium: 'Extremely durable, retains shape & finish for decades'
  },
  {
    category: 'Hardware Quality',
    economy: 'Low-cost hinges, locks, & handles',
    mid: 'Branded basic hardware',
    premium: 'Imported / premium hardware (multi point locking, anti-rust)'
  },
  {
    category: 'Sound Insulation',
    economy: 'Low (basic single glazing, limited sealing)',
    mid: 'Moderate (better seals, option double glazing)',
    premium: 'Excellent (multi-chamber design + double/triple glazing)'
  },
  {
    category: 'Thermal Insulation',
    economy: 'Poor insulation, limited energy savings',
    mid: 'Decent insulation, noticeable comfort',
    premium: 'High insulation, major energy savings on cooling/heating'
  },
  {
    category: 'Weather Resistance',
    economy: 'Limited, mostly white',
    mid: 'Performs well in moderate weather',
    premium: 'Designed for extreme weather conditions (UV resistant, storm proof)'
  },
  {
    category: 'Aesthetic Options',
    economy: 'Limited colors, mostly white',
    mid: 'Some laminated color/wood finish',
    premium: 'Wide range of laminated and designer finishes'
  },
  {
    category: 'Warranty',
    economy: '3–5 years',
    mid: '7-10 years',
    premium: '15–20+ years'
  },
  {
    category: 'Cost',
    economy: 'Lowest initial cost but frequent replacements',
    mid: 'Balanced pricing & value',
    premium: 'Higher upfront cost but lowest long-term cost'
  },
  {
    category: 'Ideal For',
    economy: 'Budget-conscious buyers, rental homes, short-term use',
    mid: 'Middle-class homes, small offices, standard apartments',
    premium: 'Premium homes, villas, high-rise luxury apartments/complexes',
  },
];

const PricesPage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('Economy');

  const handleNotification = () => {
    navigate('/buyer/notifications');
  };

  const renderComparisonRow = (item) => {
    let content = '';
    switch (selectedCategory) {
      case 'Economy':
        content = item.economy;
        break;
      case 'Mid-Range':
        content = item.mid;
        break;
      case 'Premium':
        content = item.premium;
        break;
    }

    const getCategoryIcon = (category) => {
      if (category.includes('Quality') || category.includes('Durability')) return <MdShield />;
      if (category.includes('Warranty')) return <MdCheckCircle />;
      if (category.includes('Cost') || category.includes('Ideal')) return <MdTrendingUp />;
      return <MdStar />;
    };

    return (
      <div key={item.category} className="price-comparison-row">
        <div className="price-row-header">
          <div className="price-row-icon">
            {getCategoryIcon(item.category)}
          </div>
          <AppText weight="Inter" className="price-comparison-category">
            {item.category}
          </AppText>
        </div>
        <AppText weight="Inter" className="price-comparison-content">
          {content}
        </AppText>
      </div>
    );
  };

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
        <WindowPrices />

        <div className="price-comparison-section">
          <div className="price-comparison-header">
            <div className="price-header-icon-wrapper">
              <MdAttachMoney className="price-header-icon" />
            </div>
            <AppText weight="Inter" className="price-comparison-title">
              COMPARISON OF UPVC WINDOWS
            </AppText>
            <div className="price-title-divider"></div>
            <AppText weight="Inter" className="price-comparison-subtitle">
              When you are investing in uPVC windows & doors the price can vary based on several important factors- here's what goes into it
            </AppText>
          </div>

          <div className="price-category-selector">
            <button
              className={`price-category-button ${selectedCategory === 'Economy' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('Economy')}
            >
              <AppText weight="Inter" className="price-category-text">
                ECONOMY
              </AppText>
            </button>
            <button
              className={`price-category-button ${selectedCategory === 'Mid-Range' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('Mid-Range')}
            >
              <AppText weight="Inter" className="price-category-text">
                MID-RANGE
              </AppText>
            </button>
            <button
              className={`price-category-button ${selectedCategory === 'Premium' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('Premium')}
            >
              <AppText weight="Inter" className="price-category-text">
                PREMIUM
              </AppText>
            </button>
          </div>

          <div className="price-comparison-content-container">
            {comparisonData.map(item => renderComparisonRow(item))}
          </div>
        </div>

        <div className="prices-buy-now-container">
          <button
            className="buy-now-button"
            onClick={() => navigate('/buyer/buy-now')}
          >
            <AppText weight="Inter" className="buy-now-text">
              BUY NOW
            </AppText>
          </button>
        </div>
      </div>

      <BuyerBottomNav />
    </div>
  );
};

export default PricesPage;
