import React from "react";
import { useNavigate } from "react-router-dom";
import { MdArrowBack, MdDescription } from "react-icons/md";
import BuyerBottomNav from "../../../../components/web/BuyerBottomNav/BuyerBottomNav";
import TopTabBar from "../../../../components/web/TopTabBar/TopTabBar";
import AppText from "../../../../components/web/AppText";

/**
 * Reference screenshot included from the uploaded file path:
 * '/mnt/data/f80578f1-88a1-436b-9ed6-710a8188566f.png'
 *
 * This component uses Tailwind classes only. Background is white,
 * all text is black, and headings use bold font as requested.
 */

const TermsAndConditionsPage = () => {
  const navigate = useNavigate();

  const sections = [
    "Introduction",
    "Eligibility and Account",
    "Services & Payments",
    "Usage Rules",
    "Prohibited Activities",
    "Disclaimer & Limitation",
    "Termination",
    "Contact Information",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      {/* Top header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
        <div>
          <AppText weight="Inter" className="text-lg font-bold text-black">
            Terms and Conditions
          </AppText>
        </div>

        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="p-2 rounded hover:bg-gray-100"
        >
          <MdArrowBack size={20} />
        </button>
      </header>

      <TopTabBar />

      {/* Main layout: sidebar + content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:block w-72 border-r border-gray-100 bg-white">
          <div className="p-6">
            <AppText weight="Inter" className="text-sm font-semibold text-black">
              Contents
            </AppText>

            <ul className="mt-4 space-y-3">
              {sections.map((s, i) => (
                <li key={s}>
                  {/* Active style on first item to mimic reference (soft accent) */}
                  <button
                    className={`w-full text-left px-3 py-2 rounded-md text-sm ${
                      i === 0
                        ? "bg-green-50 text-black font-medium" // subtle highlight for active
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="inline-flex items-center justify-start gap-3">
                      <span className="inline-block w-6 h-6 rounded-full bg-green-50 text-green-700 flex items-center justify-center text-xs font-semibold">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="max-w-5xl mx-auto p-6">
            {/* Page header */}
            <div className="text-center mb-6">
              <MdDescription className="mx-auto text-4xl" />
              <AppText weight="Inter" className="text-2xl font-bold text-black mt-3">
                TERMS AND CONDITIONS
              </AppText>

              <div className="w-16 h-1 bg-black mx-auto mt-4" />
            </div>

            {/* Important notice block */}
            <div className="border-l-4 border-yellow-400 bg-yellow-50 p-4 rounded-sm mb-6">
              <AppText weight="Inter" className="text-sm text-black leading-6">
                <span className="font-semibold">Important:</span> By accessing or using our Site, you agree to be
                bound by these Terms and our Privacy Policy. If you do not agree, please do not use the Site.
              </AppText>
            </div>

            {/* Content sections */}
            <div className="space-y-6">
              {/* Introduction */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Introduction:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`UPVC Connect ("the App") is a digital platform for generating leads of buyers interested in UPVC windows and doors and connecting them with verified fabricators in India.`}
                </AppText>
              </div>

              {/* Eligibility and Account */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Eligibility and Account:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• Users must be 18+ years old.
• All registration information must be accurate.
• Users are responsible for maintaining account security.`}
                </AppText>
              </div>

              {/* Services & Payments */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Services & Payments:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• Fabricators may be charged per lead or through subscription models.
• Pricing and lead cost details are visible inside the app.
• Payments are processed using Google Play's billing system.`}
                </AppText>
              </div>

              {/* Usage Rules */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Usage Rules:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• Leads are sold strictly for business purposes.
• Reproduction or resale of purchased leads is strictly prohibited.
• The App does not guarantee buyer authenticity or business conversion.`}
                </AppText>
              </div>

              {/* Prohibited Activities */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Prohibited Activities:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• Illegal, fraudulent, or misleading activities are not allowed.
• Submitting false details or impersonation is prohibited.
• Sharing or misuse of lead data outside the app is strictly forbidden.`}
                </AppText>
              </div>

              {/* Disclaimer & Limitation */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Disclaimer & Limitation:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• UPVC Connect acts only as an intermediary platform.
• The App does not guarantee project outcomes or product quality.`}
                </AppText>
              </div>

              {/* Termination */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Termination:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`• Accounts violating app rules or Indian laws may be terminated at any time.`}
                </AppText>
              </div>

              {/* Contact Information */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="text-xl font-bold text-black mb-2">Contact Information:</div>
                <AppText
                  weight="Inter"
                  className="text-[15px] leading-7 text-gray-700 whitespace-pre-line"
                >
                  {`For any queries, contact:
suren@upvcconnect.com`}
                </AppText>
              </div>
            </div>

            {/* Bottom spacing */}
            <div className="h-8" />
          </div>
        </main>
      </div>

      <BuyerBottomNav />
    </div>
  );
};

export default TermsAndConditionsPage;
