import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdEdit,
  MdCheck,
  MdStar,
  MdStarBorder,
  MdEmail,
  MdLocationOn,
  MdChevronRight,
  MdSwapHoriz,
  MdExitToApp,
  MdAccountCircle,
  MdPerson,
  MdInfo,
  MdLanguage,
  MdClose,
  MdDescription,
} from 'react-icons/md';
import axios from 'axios';
import { buildUrl } from '../../../../config/api';
import { useAuth } from '../../../../context/web/AuthContext';
import BuyerBottomNav from '../../../../components/web/BuyerBottomNav/BuyerBottomNav';
import AppText from '../../../../components/web/AppText';

/**
 * Premium Tailwind version of BuyerAccountPage
 * - No external CSS
 * - Uses the uploaded reference image: /mnt/data/f80578f1-88a1-436b-9ed6-710a8188566f.png
 * - White background, black text, bold headings (as requested)
 */

const BuyerAccountPage = () => {
  const { buyerToken, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showAboutUsModal, setShowAboutUsModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  useEffect(() => {
    if (buyerToken) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyerToken]);

  const fetchData = async () => {
    if (!buyerToken) return;
    try {
      setLoading(true);
      const userResponse = await axios.get(buildUrl('api/buyer'), {
        headers: {
          Authorization: `Bearer ${buyerToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (userResponse.data) {
        setUserData(userResponse.data?.user);
        setName(userResponse.data?.user?.name || '');
        setPhone(userResponse.data?.user?.mobileNumber || '');
      }
    } catch (err) {
      setError(err.message || 'Failed to load');
      console.error('Error fetching User data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleUpdateProfile = async () => {
    try {
      if (!buyerToken) return;
      setLoading(true);

      const response = await axios.patch(
        buildUrl('api/buyer/update'),
        { name, mobileNumber: phone },
        {
          headers: {
            Authorization: `Bearer ${buyerToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setUserData(response?.data || userData);
      setEditing(false);
      alert('Profile updated successfully');
    } catch (err) {
      console.error('Update error:', err);
      alert(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    try {
      if (!buyerToken) {
        alert('Please login to submit feedback');
        return;
      }

      const submitName = (name || userData?.name || '').trim();
      const submitPhone = (phone || userData?.mobileNumber || '').trim();
      const submitText = (feedback || '').trim();
      const submitStars = rating;

      if (!submitName) {
        alert('Name required. Please enter your name.');
        return;
      }
      if (!/^\d{10}$/.test(submitPhone)) {
        alert('Invalid phone. Enter a valid 10-digit phone number.');
        return;
      }
      if (!submitText) {
        alert('Feedback required. Please write your feedback.');
        return;
      }
      if (submitStars <= 0) {
        alert('Rating required. Please select a rating.');
        return;
      }

      setLoading(true);

      await axios.post(
        buildUrl('api/feedback'),
        {
          name: submitName,
          phone: submitPhone,
          text: submitText,
          stars: submitStars,
        },
        {
          headers: {
            Authorization: `Bearer ${buyerToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      alert('Thank you! Your feedback has been submitted');
      setRating(0);
      setFeedback('');
    } catch (err) {
      console.error('Feedback error:', err);
      alert('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPress = () => {
    window.open('mailto:suren@upvcconnect.com', '_blank');
  };

  const handleWebsitePress = () => {
    window.open('https://www.upvcconnect.com', '_blank');
  };

  const handleLogout = async () => {
    if (!buyerToken) {
      navigate('/buyer/login');
      return;
    }
    try {
      logout();
      navigate('/user-type-selection');
      alert('Logged out successfully');
    } catch (err) {
      console.error('Logout error:', err);
      alert('Failed to logout');
    }
  };

  const handleSwitchUserType = async () => {
    try {
      logout();
      navigate('/user-type-selection');
      alert('Switched Mode. Please select your user type.');
    } catch (err) {
      console.error('Switch user type error:', err);
      alert('Failed to switch user type');
    }
  };

  if (loading && !refreshing) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent" />
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full text-center">
            <AppText weight="Inter" className="text-lg font-bold text-black mb-3">
              Error loading account
            </AppText>
            <AppText className="text-sm text-gray-700">{error}</AppText>
            <div className="mt-6">
              <button
                onClick={onRefresh}
                className="px-4 py-2 bg-black text-white rounded-md shadow"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
        <BuyerBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      {/* Gradient header with small reference thumbnail */}
      <header className="bg-gradient-to-r from-white to-white/80 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            
          <div>
            <AppText weight="Inter" className="text-base font-bold text-black">
              {userData?.name ? `Welcome back, ${userData.name}` : 'Welcome back'}
            </AppText>
          </div>

          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/buyer/cart')}
              className="px-3 py-2 rounded-md hover:bg-gray-50"
              aria-label="Cart"
            >
              <MdChevronRight size={22} />
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-3 py-2 rounded-md hover:bg-gray-50"
              aria-label="Go back"
            >
              <MdExitToApp size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="max-w-6xl mx-auto px-6 py-8 pb-32 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Profile card */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl text-gray-600">
                  <MdAccountCircle size={48} />
                </div>
                <div className="flex-1">
                  <AppText weight="Inter" className="text-lg font-bold text-black">
                    {userData?.name || 'Guest User'}
                  </AppText>
                  <AppText className="text-sm text-gray-600">{userData?.mobileNumber || '—'}</AppText>
                </div>
                <div>
                  <button
                    onClick={() => setEditing((s) => !s)}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-black text-white rounded-md hover:opacity-95"
                    aria-label={editing ? 'Save profile' : 'Edit profile'}
                  >
                    {editing ? <MdCheck size={18} /> : <MdEdit size={18} />}
                    <span className="text-sm">{editing ? 'Save' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {/* Quick stats */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="text-center">
                  <AppText className="text-xs text-gray-500">Leads</AppText>
                  <AppText className="text-sm font-bold text-black">—</AppText>
                </div>
                <div className="text-center">
                  <AppText className="text-xs text-gray-500">Verified</AppText>
                  <AppText className="text-sm font-bold text-black">Yes</AppText>
                </div>
                <div className="text-center">
                  <AppText className="text-xs text-gray-500">Since</AppText>
                  <AppText className="text-sm font-bold text-black">{userData?.createdAt ? new Date(userData.createdAt).getFullYear() : '—'}</AppText>
                </div>
              </div>

              {/* Editable profile fields */}
              <div className="mt-6 space-y-4">
                <label className="block text-sm text-gray-700">
                  <AppText className="text-xs text-gray-500">Full name</AppText>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!editing}
                    placeholder="Enter your name"
                    className={`mt-2 block w-full rounded-lg border px-3 py-2 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/10 ${
                      editing ? 'border-gray-200 bg-white' : 'border-transparent bg-gray-50'
                    }`}
                  />
                </label>

                <label className="block text-sm text-gray-700">
                  <AppText className="text-xs text-gray-500">Phone</AppText>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={!editing}
                    placeholder="10-digit phone"
                    className={`mt-2 block w-full rounded-lg border px-3 py-2 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/10 ${
                      editing ? 'border-gray-200 bg-white' : 'border-transparent bg-gray-50'
                    }`}
                  />
                </label>

                {editing && (
                  <div className="flex gap-3">
                    <button
                      onClick={handleUpdateProfile}
                      className="flex-1 px-4 py-2 bg-black text-white rounded-md shadow"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setEditing(false);
                        // restore original
                        setName(userData?.name || '');
                        setPhone(userData?.mobileNumber || '');
                      }}
                      className="px-4 py-2 border border-gray-200 rounded-md"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Contact quick actions */}
            <div className="mt-6 space-y-4">
  <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
    
    {/* Title */}
    <div className="flex items-center justify-between">
      <AppText className="text-sm font-bold text-black">Contact</AppText>
    </div>

    {/* Contact List */}
    <div className="mt-4 space-y-3">

      {/* Email */}
      <button
        onClick={handleEmailPress}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50"
      >
        <div className="p-2 rounded-md bg-gray-100">
          <MdEmail size={20} />
        </div>

        <div className="flex-1 text-left">
          <AppText className="text-sm font-medium text-black">suren@upvcconnect.com</AppText>
        
        </div>

        <MdChevronRight />
      </button>

      {/* Website */}
      <button
        onClick={handleWebsitePress}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50"
      >
        <div className="p-2 rounded-md bg-gray-100">
          <MdLanguage size={20} />
        </div>

        <div className="flex-1 text-left">
          <AppText className="text-sm font-medium text-black">www.upvcconnect.com</AppText>
        
        </div>

        <MdChevronRight />
      </button>

      {/* Address */}
      <div className="w-full flex items-center gap-3 px-3 py-2 rounded-md">
        <div className="p-2 rounded-md bg-gray-100">
          <MdLocationOn size={20} />
        </div>

        <div className="flex-1 text-left">
          <AppText className="text-sm font-medium text-black">
            14, 1st Main Road, Bank Avenue, Kalyan Nagar, Bangalore - 560043
          </AppText>
          
        </div>
      </div>

    </div>
  </div>

  {/* Switch / Logout */}
  <div className="flex gap-3">
    <button
      onClick={handleSwitchUserType}
      className="flex-1 px-4 py-2 border border-gray-200 rounded-md flex items-center justify-center gap-2 hover:bg-gray-50"
    >
      <MdSwapHoriz />
      <span className="text-sm font-medium">Switch to Seller</span>
    </button>

    <button
      onClick={handleLogout}
      className="px-4 py-2 bg-black text-white rounded-md flex items-center gap-2"
    >
      <MdExitToApp />
      <span className="text-sm font-medium">{buyerToken ? 'Logout' : 'Login'}</span>
    </button>
  </div>
</div>

          </div>

          {/* Right column: Feedback, Terms, About */}
          <div className="lg:col-span-2 space-y-6">
            {/* Feedback Card */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <MdInfo size={24} />
                  </div>
                  <div>
                    <AppText className="text-lg font-bold text-black">Give Feedback</AppText>
                 
                  </div>
                </div>
                <div className="text-sm text-gray-500">Help us improve</div>
              </div>

              <div className="mt-6">
                <AppText className="text-sm text-gray-700">On a scale of 1 - 5 how would you rate us?</AppText>

                <div className="mt-4 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1"
                      aria-label={`Rate ${star}`}
                    >
                      {star <= (hoverRating || rating) ? (
                        <MdStar size={36} color="#FBBF24" />
                      ) : (
                        <MdStarBorder size={36} color="#D1D5DB" />
                      )}
                    </button>
                  ))}
                </div>

                <AppText className="mt-4 text-xs font-medium text-gray-700">PLEASE SHARE YOUR INPUTS IF YOU THINK WE NEED TO DO SOMETHING BETTER</AppText>

                <textarea
                  className="mt-3 w-full min-h-[130px] rounded-lg border border-gray-200 px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/10"
                  rows="5"
                  maxLength={500}
                  placeholder="Your valuable feedback here..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />

                <div className="mt-2 flex items-center justify-between">
                  <AppText className="text-xs text-gray-500">{feedback.length}/500 characters</AppText>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setFeedback('');
                        setRating(0);
                      }}
                      className="px-3 py-2 border border-gray-200 rounded-md text-sm"
                    >
                      Clear
                    </button>

                    <button
                      onClick={handleSubmitFeedback}
                      disabled={rating === 0 || loading}
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        rating === 0 || loading ? 'bg-gray-200 text-gray-500' : 'bg-black text-white'
                      }`}
                    >
                      {loading ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms Card */}
            <div className="flex gap-4">
  
  {/* Left - Terms & Conditions */}
  <div className="flex-1 bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
    <div className="flex items-center justify-between">
      <AppText className="text-lg font-bold text-black">Terms & Conditions</AppText>
    </div>

    <div className="mt-6 flex items-center gap-3">
      <button
        onClick={() => setShowTermsModal(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md"
      >
        View Full Terms
        <MdChevronRight />
      </button>
    </div>
  </div>

  {/* Right - About Us */}
  <div className="flex-1 bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
    <div className="flex items-center justify-between">
      <AppText className="text-lg font-bold text-black">About Us</AppText>
    </div>

    <div className="mt-6">
      <button
        onClick={() => setShowAboutUsModal(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md"
      >
        View Full About Us
        <MdChevronRight />
      </button>
    </div>
  </div>

</div>

          </div>
        </div>
      </main>

      {/* About Us Modal */}
      {showAboutUsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <AppText className="text-2xl font-bold text-black">About Us</AppText>
              </div>
              <button
                onClick={() => setShowAboutUsModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-8">
              <div className="max-w-3xl mx-auto space-y-8">
                {/* Top Icon + Title */}
                <div className="text-center">
                  <MdInfo size={48} className="mx-auto text-gray-900 mb-3" />
                  <AppText className="text-3xl font-extrabold tracking-tight text-black">
                    UPVC CONNECT
                  </AppText>
                  <div className="w-20 h-1 bg-black mx-auto mt-3 rounded-full" />
                </div>

                {/* About Us Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">About Us:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC CONNECT is India's first dedicated lead-generation and decision-support platform exclusively for UPVC windows and doors.

We are on a mission to simplify one of the most confusing parts of home building and renovation—choosing the right windows, the right brand, and the right fabricator.

Millions of homeowners struggle with:
• Confusing technical jargon
• Inconsistent pricing from sellers
• Difficulty comparing profiles, hardware & glass
• Finding verified and trustworthy UPVC window fabricators

We built this app to solve all of it.`}
                  </AppText>
                </div>

                {/* What We Do Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">What We Do:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC CONNECT hand-holds buyers through every step of the UPVC window purchasing journey—right from understanding the basics to selecting the most reliable fabricators near them.

Our platform offers:
• Personalized recommendations based on your project needs
• Transparent comparisons of UPVC profiles, glass options & hardware
• Verified fabricators & trusted sellers across India
• Smart lead-matching to connect you with the right professionals
• Expert guidance to help you make confident decisions`}
                  </AppText>
                </div>

                {/* Why We Built It Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Why We Built It:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC windows are a long-term investment. Yet, most customers do not have access to unbiased information or reliable sellers. The result? Wrong choices, overspending, or poor installation.

Our team, with years of experience in the UPVC and building materials industry, created this app so buyers can make the right decision—quickly, confidently, and without confusion.`}
                  </AppText>
                </div>

                {/* Our Commitment Section */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Our Commitment:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`We are committed to:
• Offering genuine, unbiased information
• Connecting you only with verified, quality-driven fabricators
• Ensuring a smooth and transparent buying process
• Making the UPVC window experience stress-free for every homeowner

Whether you are building a new home or upgrading your existing one, UPVC CONNECT ensures you choose windows that last for decades.`}
                  </AppText>
                </div>

                {/* Extra spacing at bottom for better scrolling */}
                <div className="h-8" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Terms and Conditions Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <AppText className="text-2xl font-bold text-black">Terms and Conditions</AppText>
              </div>
              <button
                onClick={() => setShowTermsModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                aria-label="Close modal"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-8">
              <div className="max-w-3xl mx-auto space-y-6">
                {/* Top Icon + Title */}
                <div className="text-center">
                  <MdDescription size={48} className="mx-auto text-gray-900 mb-3" />
                  <AppText className="text-3xl font-extrabold tracking-tight text-black">
                    TERMS AND CONDITIONS
                  </AppText>
                  <div className="w-20 h-1 bg-black mx-auto mt-3 rounded-full" />
                </div>

                {/* Important notice block */}
                <div className="border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded-sm">
                  <AppText className="text-sm text-black leading-6">
                    <span className="font-semibold">Important:</span> By accessing or using our Site, you agree to be
                    bound by these Terms and our Privacy Policy. If you do not agree, please do not use the Site.
                  </AppText>
                </div>

                {/* Introduction */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Introduction:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`UPVC Connect ("the App") is a digital platform for generating leads of buyers interested in UPVC windows and doors and connecting them with verified fabricators in India.`}
                  </AppText>
                </div>

                {/* Eligibility and Account */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Eligibility and Account:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Users must be 18+ years old.
• All registration information must be accurate.
• Users are responsible for maintaining account security.`}
                  </AppText>
                </div>

                {/* Services & Payments */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Services & Payments:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Fabricators may be charged per lead or through subscription models.
• Pricing and lead cost details are visible inside the app.
• Payments are processed using Google Play's billing system.`}
                  </AppText>
                </div>

                {/* Usage Rules */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Usage Rules:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Leads are sold strictly for business purposes.
• Reproduction or resale of purchased leads is strictly prohibited.
• The App does not guarantee buyer authenticity or business conversion.`}
                  </AppText>
                </div>

                {/* Prohibited Activities */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Prohibited Activities:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Illegal, fraudulent, or misleading activities are not allowed.
• Submitting false details or impersonation is prohibited.
• Sharing or misuse of lead data outside the app is strictly forbidden.`}
                  </AppText>
                </div>

                {/* Disclaimer & Limitation */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Disclaimer & Limitation:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• UPVC Connect acts only as an intermediary platform.
• The App does not guarantee project outcomes or product quality.`}
                  </AppText>
                </div>

                {/* Termination */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Termination:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`• Accounts violating app rules or Indian laws may be terminated at any time.`}
                  </AppText>
                </div>

                {/* Contact Information */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <div className="text-xl font-bold text-black mb-2">Contact Information:</div>
                  <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
                    {`For any queries, contact:
suren@upvcconnect.com`}
                  </AppText>
                </div>

                {/* Extra spacing at bottom for better scrolling */}
                <div className="h-8" />
              </div>
            </div>
          </div>
        </div>
      )}

      <BuyerBottomNav />
    </div>
  );
};

export default BuyerAccountPage;
