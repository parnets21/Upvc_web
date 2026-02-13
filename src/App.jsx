import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Admin imports
import { AuthProvider as AdminAuthProvider } from './context/admin/AuthContext';
import AdminProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/Layout';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Categories from './pages/admin/Categories';
import SubCategories from './pages/admin/SubCategories';
import Brands from './pages/admin/Brands';
import Options from './pages/admin/Options';
import SubOptions from './pages/admin/SubOptions';
import Pricing from './pages/admin/Pricing';
import SellerAdvertisements from './pages/admin/SellerAdvertisements';
import BuyerAdvertisements from './pages/admin/BuyerAdvertisements';
import Homepage from './pages/admin/Homepage';
import WhiteVsColors from './pages/admin/WhiteVsColors';
import Sellers from './pages/admin/Sellers';
import Buyers from './pages/admin/Buyers';
import Leads from './pages/admin/Leads';
import Feedback from './pages/admin/Feedback';

// Web imports
import { AuthProvider as WebAuthProvider, useAuth } from './context/web/AuthContext';
import SplashScreen from './components/web/SplashScreen/SplashScreen';
import UserTypeSelection from './components/web/UserTypeSelection/UserTypeSelection';
import Loading from './components/web/Loading/Loading';

// Lazy load web screens
const BuyerLogin = lazy(() => import('./pages/web/Buyer/Login/BuyerLogin'));
const BuyerOnboarding = lazy(() => import('./pages/web/Buyer/Onboarding/BuyerOnboarding'));
const BuyerOTPVerification = lazy(() => import('./pages/web/Buyer/OTPVerification/BuyerOTPVerification'));
const BuyerDashboard = lazy(() => import('./pages/web/Buyer/Dashboard/BuyerDashboard'));
const PricesPage = lazy(() => import('./pages/web/Buyer/Dashboard/PricesPage'));
const BuyNowPage = lazy(() => import('./pages/web/Buyer/Dashboard/BuyNowPage'));
const WhiteVsColorsPage = lazy(() => import('./pages/web/Buyer/Dashboard/WhiteVsColorsPage'));
const ActiveLeads = lazy(() => import('./pages/web/Buyer/Dashboard/ActiveLeads'));
const InsightsAndAds = lazy(() => import('./pages/web/Buyer/Dashboard/InsightsAndAds'));
const BuyerAccountPage = lazy(() => import('./pages/web/Buyer/Dashboard/BuyerAccountPage'));
const TermsAndConditionsPage = lazy(() => import('./pages/web/Buyer/Dashboard/TermsAndConditionsPage'));
const AboutUsPage = lazy(() => import('./pages/web/Buyer/Dashboard/AboutUsPage'));
const QuoteRequestPage = lazy(() => import('./pages/web/Buyer/Dashboard/QuoteRequestPage'));
const SellerLogin = lazy(() => import('./pages/web/Seller/SellerLogin'));
const SellerOTPVerification = lazy(() => import('./pages/web/Seller/SellerOTPVerification'));
const WelcomeProfileSetup = lazy(() => import('./pages/web/Seller/WelcomeProfileSetup'));
const PendingApproval = lazy(() => import('./pages/web/Seller/PendingApproval'));
const SellerDashboard = lazy(() => import('./pages/web/Seller/SellerDashboard'));
const SellerLeads = lazy(() => import('./pages/web/Seller/SellerLeads'));
const SellerInsights = lazy(() => import('./pages/web/Seller/SellerInsights'));
const SellerAccountPage = lazy(() => import('./pages/web/Seller/SellerAccountPage'));

import './App.css';

// Web Protected Route Component
const WebProtectedRoute = ({ children, requireAuth = true }) => {
  const { buyerToken, sellerToken, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (requireAuth && !buyerToken && !sellerToken) {
    return <Navigate to="/user-type-selection" replace />;
  }

  return children;
};

// Admin Routes Component
function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route
          path="/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Categories />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/subcategories"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <SubCategories />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/brands"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Brands />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/options"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Options />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/sub-options"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <SubOptions />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/pricing"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Pricing />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/advertisements"
          element={<Navigate to="/admin/advertisements/seller" replace />}
        />
        <Route
          path="/advertisements/seller"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <SellerAdvertisements />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/advertisements/buyer"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <BuyerAdvertisements />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/homepage"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Homepage />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/white-vs-colors"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <WhiteVsColors />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/sellers"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Sellers />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/buyers"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Buyers />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/leads"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Leads />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/feedback"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Feedback />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
}

// Web Routes Component
function WebRoutes() {
  return (
    <WebAuthProvider>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/user-type-selection" element={<UserTypeSelection />} />
          <Route path="/buyer/login" element={<BuyerLogin />} />
          <Route path="/buyer/onboarding" element={<BuyerOnboarding />} />
          <Route path="/buyer/otp-verification" element={<BuyerOTPVerification />} />
          <Route
            path="/buyer/dashboard"
            element={
              <WebProtectedRoute requireAuth={false}>
                <BuyerDashboard />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/active-leads"
            element={
              <WebProtectedRoute>
                <ActiveLeads />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/insights"
            element={
              <WebProtectedRoute requireAuth={false}>
                <InsightsAndAds />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/account"
            element={
              <WebProtectedRoute>
                <BuyerAccountPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/terms-and-conditions"
            element={
              <WebProtectedRoute requireAuth={false}>
                <TermsAndConditionsPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/about-us"
            element={
              <WebProtectedRoute requireAuth={false}>
                <AboutUsPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/prices"
            element={
              <WebProtectedRoute requireAuth={false}>
                <PricesPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/buy-now"
            element={
              <WebProtectedRoute requireAuth={false}>
                <BuyNowPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/white-vs-colors"
            element={
              <WebProtectedRoute requireAuth={false}>
                <WhiteVsColorsPage />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/buyer/quote-request"
            element={
              <WebProtectedRoute requireAuth={false}>
                <QuoteRequestPage />
              </WebProtectedRoute>
            }
          />
          <Route path="/seller/login" element={<SellerLogin />} />
          <Route path="/seller/otp-verification" element={<SellerOTPVerification />} />
          <Route path="/seller/welcome-setup" element={<WelcomeProfileSetup />} />
          <Route path="/seller/pending-approval" element={<PendingApproval />} />
          <Route
            path="/seller/dashboard"
            element={
              <WebProtectedRoute>
                <SellerDashboard />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/seller/leads"
            element={
              <WebProtectedRoute>
                <SellerLeads />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/seller/insights"
            element={
              <WebProtectedRoute>
                <SellerInsights />
              </WebProtectedRoute>
            }
          />
          <Route
            path="/seller/account"
            element={
              <WebProtectedRoute>
                <SellerAccountPage />
              </WebProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </WebAuthProvider>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Admin routes under /admin prefix */}
        <Route path="/admin/*" element={<AdminRoutes />} />
        
        {/* Web routes at root level */}
        <Route path="/*" element={<WebRoutes />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
