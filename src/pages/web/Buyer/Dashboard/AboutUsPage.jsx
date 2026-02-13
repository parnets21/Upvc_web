import React from "react";
import { useNavigate } from "react-router-dom";
import { MdArrowBack, MdInfo } from "react-icons/md";
import BuyerBottomNav from "../../../../components/web/BuyerBottomNav/BuyerBottomNav";
import TopTabBar from "../../../../components/web/TopTabBar/TopTabBar";
import AppText from "../../../../components/web/AppText";

const AboutUsPage = () => {
  const navigate = useNavigate();

  const sections = [
    "About Us",
    "What We Do",
    "Why We Built It",
    "Our Commitment",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">

      {/* HEADER */}
      <header className="flex items-center justify-between px-6 py-5 border-b bg-white shadow-sm">
        <div>
          <AppText className="text-xl font-bold text-black">
            About Us
          </AppText>

          {/* FIXED CLEAN SUBTITLE — NO JHAT UI */}
          <AppText className="text-sm text-gray-500 tracking-wide mt-1">
            Everything about UPVC Connect
          </AppText>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <MdArrowBack size={22} />
        </button>
      </header>

      <TopTabBar />

      {/* LAYOUT */}
      <div className="flex flex-1 overflow-hidden">

        {/* SIDEBAR */}
        <aside className="hidden lg:block w-72 border-r bg-white">
          <div className="p-6">
            <AppText className="text-sm font-bold tracking-wide text-black">
              CONTENTS
            </AppText>

            <ul className="mt-5 space-y-2">
              {sections.map((s, i) => (
                <li key={s}>
                  <button
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] transition ${
                      i === 0
                        ? "bg-black text-white shadow-sm"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <span className="h-6 w-6 flex items-center justify-center rounded-full border border-gray-300 text-xs font-semibold">
                      {i + 1}
                    </span>
                    <span>{s}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto bg-white">
          <div className="max-w-4xl mx-auto px-6 py-10">

            {/* TOP ICON + TITLE */}
            <div className="text-center mb-10">
              <MdInfo size={48} className="mx-auto text-gray-900" />

              <AppText className="text-3xl font-extrabold tracking-tight mt-3">
                UPVC CONNECT
              </AppText>

              <div className="w-20 h-1 bg-black mx-auto mt-3 rounded-full" />
            </div>

            {/* SECTION CARDS */}
            <div className="space-y-12">

              <Section
                title="About Us"
                text={`UPVC CONNECT is India's first dedicated lead-generation and decision-support platform exclusively for UPVC windows and doors.

We are on a mission to simplify one of the most confusing parts of home building and renovation—choosing the right windows, the right brand, and the right fabricator.`}
              />

              <Section
                title="What We Do"
                text={`UPVC CONNECT guides buyers through every step—right from understanding the basics to selecting reliable fabricators.

Our platform offers:
🟩 Personalized recommendations
🟩 Transparent comparisons
🟩 Verified sellers
🟩 Smart lead matching
🟩 Expert decision support`}
              />

              <Section
                title="Why We Built It"
                text={`UPVC windows are a long-term investment. Most customers lack unbiased information.

We built this platform so buyers can make smarter, faster, and more confident decisions.`}
              />

              <Section
                title="Our Commitment"
                text={`We are committed to:
✔ Genuine information
✔ Verified & quality-driven fabricators
✔ Smooth and transparent process
✔ Stress-free buying experience`}
              />
            </div>

            <div className="h-28" />
          </div>
        </main>
      </div>

      <BuyerBottomNav />
    </div>
  );
};

export default AboutUsPage;

/* CLEAN SECTION CARD */
const Section = ({ title, text }) => (
  <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
    <AppText className="text-xl font-bold text-black mb-4">{title}</AppText>
    <AppText className="text-[15px] leading-7 whitespace-pre-line text-gray-700">
      {text}
    </AppText>
  </div>
);
