import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../../config/api';

const AuthContext = createContext();

// Custom hook for accessing auth context
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export const AuthProvider = ({ children }) => {
  const [buyerToken, setBuyerToken] = useState(localStorage.getItem('buyerToken') || null);
  const [sellerToken, setSellerToken] = useState(localStorage.getItem('sellerToken') || null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing tokens on mount
    const token = localStorage.getItem('buyerToken') || localStorage.getItem('sellerToken');
    if (token) {
      if (localStorage.getItem('buyerToken')) {
        setUserType('buyer');
      } else {
        setUserType('seller');
      }
    }
    setLoading(false);
  }, []);

  const loginBuyer = (token) => {
    localStorage.setItem('buyerToken', token);
    setBuyerToken(token);
    setUserType('buyer');
  };

  const loginSeller = (token) => {
    localStorage.setItem('sellerToken', token);
    setSellerToken(token);
    setUserType('seller');
  };

  const logout = () => {
    localStorage.removeItem('buyerToken');
    localStorage.removeItem('sellerToken');
    setBuyerToken(null);
    setSellerToken(null);
    setUserType(null);
  };

  const value = {
    buyerToken,
    sellerToken,
    userType,
    loading,
    loginBuyer,
    loginSeller,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};



export { useAuth };
