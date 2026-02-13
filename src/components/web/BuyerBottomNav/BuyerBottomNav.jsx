import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MdHome, MdAccountCircle, MdHistory } from 'react-icons/md';
import { FaThLarge } from 'react-icons/fa';
import './BuyerBottomNav.css';

const BuyerBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    setMounted(true);
  }, []);

  const navItems = [
    {
      path: '/buyer/dashboard',
      label: 'Home',
      icon: MdHome,
    },
    {
      path: '/buyer/insights',
      label: 'Category',
      icon: FaThLarge,
    },
    {
      path: '/buyer/active-leads',
      label: 'History',
      icon: MdHistory,
    },
    {
      path: '/buyer/account',
      label: 'Account',
      icon: MdAccountCircle,
    },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`buyer-bottom-nav ${mounted ? 'mounted' : ''}`}>
      <div className={`buyer-bottom-nav-container ${mounted ? 'mounted' : ''}`}>
        {navItems.map((item, index) => {
          const active = isActive(item.path);
          const IconComponent = item.icon;
          return (
            <button
              key={item.path}
              className={`buyer-nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              style={{ '--delay': `${index * 0.05}s` }}
            >
              <div className="buyer-nav-icon-wrapper">
                <IconComponent 
                  className={`buyer-nav-icon ${active ? 'active' : ''}`}
                  size={24}
                />
                {active && <span className="buyer-nav-indicator"></span>}
              </div>
              <span className={`buyer-nav-label ${active ? 'active' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BuyerBottomNav;
