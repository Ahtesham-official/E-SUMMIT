import React from 'react';
const ScheduleAndPartners = ({ onRegisterClick }) => {

  return (


    <section id="schedule" className="w-full bg-[#E8DDDC] flex flex-col justify-center px-6 sm:px-10 md:px-16 py-16 md:py-24 border-t border-gray-200">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">

        {/* Left Side - Schedule & Partners */}
        <div className="space-y-12 md:space-y-16">

          {/* Partners */}
          <div id="partners">
            <p className="text-xs sm:text-sm font-semibold tracking-widest text-gray-400 mb-2">05 / PARTNERS</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0E2044] mb-6 md:mb-8">OUR PARTNERS</h2>

            <div className="grid grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8 items-center">
              <div className="flex justify-center"><span className="text-lg md:text-2xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
              <div className="flex justify-center"><span className="text-lg md:text-2xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
              <div className="flex justify-center"><span className="text-lg md:text-2xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
              <div className="flex justify-center"><span className="text-sm md:text-xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
              <div className="flex justify-center"><span className="text-lg md:text-2xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
              <div className="flex justify-center"><span className="text-sm md:text-xl font-bold text-[#0E2044] opacity-60">TBA</span></div>
            </div>

            <button className="w-full border border-gray-400 text-[#0E2044] font-bold py-3 md:py-4 rounded text-sm md:text-base hover:bg-white/50 transition-colors">
              BECOME A PARTNER -&gt;
            </button>
          </div>
          <button className="w-full border border-gray-400 text-[#0E2044] font-bold py-3 md:py-4 rounded text-sm md:text-base hover:bg-white/50 transition-colors">
            VIEW FULL SCHEDULE -&gt;
          </button>
        </div>

        {/* Right Side - CTA Card */}
        <div className="bg-gradient-to-br from-[#d6c4c3] to-[#E0B09D] p-8 sm:p-10 md:p-12 rounded-xl shadow-inner relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none text-9xl">🌊</div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0E2044] mb-4 relative z-10 leading-tight">
            READY TO BUILD<br />WHAT&apos;S NEXT?
          </h2>
          <button
            onClick={onRegisterClick}
            className="mt-4 md:mt-6 bg-red-600 text-white px-6 md:px-8 py-3 rounded text-sm font-semibold hover:bg-red-700 transition-colors relative z-10 shadow-lg"
          >
            REGISTER NOW -&gt;
          </button>
        </div>
      </div>
    </section>
  );
};

export default ScheduleAndPartners;
