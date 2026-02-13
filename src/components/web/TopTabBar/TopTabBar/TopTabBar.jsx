import { useNavigate, useLocation } from 'react-router-dom';
import './TopTabBar.css';

const TopTabBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { label: 'PRICES', screen: '/buyer/prices' },
    { label: 'BUY NOW', screen: '/buyer/buy-now' },
    { label: 'WHITE vs COLORS', screen: '/buyer/white-vs-colors' },
    { label: 'INSIGHTS', screen: '/buyer/insights' },
  ];

  const isActive = (screen) => {
    return location.pathname === screen;
  };

  const handleTabClick = (screen) => {
    navigate(screen);
  };

  return (
    <nav className="top-tab-bar" role="tablist" aria-label="Main navigation tabs">
      {tabs.map((tab, index) => {
        const active = isActive(tab.screen);
        return (
          <button
            key={index}
            role="tab"
            aria-selected={active}
            aria-controls={`tabpanel-${index}`}
            className={`top-tab-button ${active ? 'active' : ''}`}
            onClick={() => handleTabClick(tab.screen)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTabClick(tab.screen);
              }
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
};

export default TopTabBar;


