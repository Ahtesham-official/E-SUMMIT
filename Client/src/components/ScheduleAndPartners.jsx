import React from 'react';

const ScheduleAndPartners = ({ onRegisterClick }) => {
  const schedule = [
    { time: '10:00 AM', event: 'OPENING CEREMONY' },
    { time: '11:30 AM', event: 'FOUNDER TALK' },
    { time: '12:30 PM', event: 'WORKSHOPS' },
    { time: '02:00 PM', event: 'STARTUP EXPO' },
    { time: '03:30 PM', event: 'FOUNDER TALK' },
    { time: '05:00 PM', event: 'NETWORKING NIGHT' },
  ];

  return (
    <section id="schedule" className="w-full bg-[#E8DDDC] flex flex-col justify-center px-6 sm:px-10 md:px-16 py-16 md:py-24 border-t border-gray-200">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
        {/* Left Side - Schedule */}
        <div>
          <p className="text-xs sm:text-sm font-semibold tracking-widest text-gray-400 mb-2">04 / SCHEDULE</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0E2044] mb-6 md:mb-8">EVENT SCHEDULE</h2>
          <div className="space-y-4 md:space-y-6 mb-6 md:mb-8">
            {schedule.map((item, index) => (
              <div key={index} className="flex gap-4 md:gap-8 items-center border-b border-gray-300/50 pb-3 md:pb-4">
                <div className="text-red-600 font-bold w-20 md:w-24 text-sm md:text-base shrink-0">{item.time}</div>
                <div className="text-[#0E2044] font-bold tracking-wide text-sm md:text-base">{item.event}</div>
              </div>
            ))}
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
