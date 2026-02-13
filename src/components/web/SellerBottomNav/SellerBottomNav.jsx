import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MdDashboard, MdAccountCircle, MdAssignment, MdInsights } from 'react-icons/md';
import './SellerBottomNav.css';

const SellerBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    {
      path: '/seller/leads',
      label: 'Leads',
      icon: MdAssignment,
    },
    {
      path: '/seller/dashboard',
      label: 'Home',
      icon: MdDashboard,
    },
    {
      path: '/seller/insights',
      label: 'Insights',
      icon: MdInsights,
    },
    {
      path: '/seller/account',
      label: 'Account',
      icon: MdAccountCircle,
    },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`seller-bottom-nav ${mounted ? 'mounted' : ''}`}>
      <div className={`seller-bottom-nav-container ${mounted ? 'mounted' : ''}`}>
        {navItems.map((item, index) => {
          const active = isActive(item.path);
          const IconComponent = item.icon;
          return (
            <button
              key={item.path}
              className={`seller-nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              style={{ '--delay': `${index * 0.05}s` }}
            >
              <div className="seller-nav-icon-wrapper">
                <IconComponent 
                  className={`seller-nav-icon ${active ? 'active' : ''}`}
                  size={24}
                />
                {active && <span className="seller-nav-indicator"></span>}
              </div>
              <span className={`seller-nav-label ${active ? 'active' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default SellerBottomNav;
