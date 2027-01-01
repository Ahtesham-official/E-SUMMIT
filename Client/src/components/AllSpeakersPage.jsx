import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

const ALL_SPEAKERS = [
  {
    id: 1,
    number: '01',
    name: 'Dr. Ashutosh Khatawkar',
    subtitle: 'Business Leader & Neuro-Marketing Expert',
    track: 'Panel 01 · Day 01 · 12:00 PM',
    sessionHint: 'Panel Discussion 01 — Business & Neuro-Marketing',
    bio: 'Seasoned business leader and neuro-marketing expert with a track record of driving over ₹11,000 Crore in cumulative revenue across top real estate and infrastructure brands like Lodha Group and Bombay Realty.',
    image: '/Speakers/AshutoshKhatawkar.webp',
    featured: true,
  },
  {
    id: 2,
    number: '02',
    name: 'Mr. Chirag Thakker',
    subtitle: 'Alpha Seed Venture Office',
    track: 'Panel 01 · Day 01 · 12:00 PM',
    sessionHint: 'Panel Discussion 01 — Startup Ecosystem',
    bio: 'Former HR and talent operator turned entrepreneur and early-stage capital facilitator, leading Alpha Seed Venture Office and fostering startup communities in Navi Mumbai and Mumbai.',
    image: '/Speakers/CHIRAGTHAKKER.webp',
    featured: true,
  },
  {
    id: 3,
    number: '03',
    name: 'Mr. Kunal Saraf',
    subtitle: 'Strategic Financial Advisor, VRI Group',
    track: 'Panel 01 · Day 01 · 12:00 PM',
    sessionHint: 'Panel Discussion 01 — Wealth & Investments',
    bio: 'Engineering professional turned strategic financial advisor at VRI Group, guiding businesses, HNIs, and UHNIs on wealth creation and multi-asset investments using deep operational insights.',
    image: '/Speakers/KunalSaraf.webp',
    featured: true,
  },
  {
    id: 4,
    number: '04',
    name: 'Dr. Prasad Ramanathan',
    subtitle: 'CEO (Additional Charge) & CTO, TIH-IoT, IIT Bombay',
    track: 'Panel 02 · Day 02 · 2:00 PM',
    sessionHint: 'Panel Discussion 02 — Startup Ecosystem',
    bio: 'Technology and AI/automation leader with 32+ years of industrial experience, currently serving as CEO (additional charge) / Interim CEO & CTO at TIH-IoT, IIT Bombay.',
    image: '/Speakers/DRPRASAD.webp',
    featured: true,
  },
  {
    id: 5,
    number: '05',
    name: 'Mr. Mridul Toolsidas',
    subtitle: 'Filmmaker & Founder, Reelies',
    track: 'Featured Speaker · E-Summit ’27',
    sessionHint: 'Entrepreneurship, Storytelling & Microdrama',
    bio: 'National Award-winning filmmaker, writer, director (known for Toolsidas Junior), and entrepreneur behind the mobile-first microdrama platform Reelies.',
    image: '/Speakers/MRIDUL.webp',
    featured: true,
  },
  {
    id: 6,
    number: '06',
    name: 'Mr. Nitin Pawar',
    subtitle: 'Entrepreneur (Ex Jio, StarTV, D2h)',
    track: 'Panel 01 · Day 01 · 12:00 PM',
    sessionHint: 'Panel Discussion 01 — Media & OTT Strategy',
    bio: 'Media, entertainment, and OTT strategist—formerly Senior VP of Content Acquisition & Strategy at Jio—now associated with digital financial news and OTT initiatives under Regroup Network.',
    image: '/Speakers/NITINPAWAR.webp',
    featured: true,
  },
  {
    id: 7,
    number: '07',
    name: 'Mr. Awab Fakih',
    subtitle: 'Managing Director, Nexcore Alliance LLP',
    track: 'Panel 02 · Day 02 · 2:00 PM',
    sessionHint: 'Panel Discussion 02 — AI & STEM Innovation',
    bio: 'Managing Director of Nexcore Alliance LLP, MarketIQ Junction, and Student Alliance LLP, leading global AI solutions, digital growth, and STEM innovation across India, the Middle East, and emerging markets.',
    featured: true,
  },
  {
    id: 8,
    number: '08',
    name: 'Mr. Lokesh Dave',
    subtitle: 'RegenAI CLEO · GOEV Hub · ACAP Foundation',
    track: 'Panel 02 · Day 02 · 2:00 PM',
    sessionHint: 'Panel Discussion 02 — Strategy & Growth',
    bio: 'Entrepreneur, business strategist, senior HR consultant, and growth advisor with 20+ years of experience, currently associated with RegenAI CLEO, GOEV Hub, and ACAP Foundation.',
    image: '/Speakers/LokeshDave.webp',
    featured: true,
  },
  {
    id: 9,
    number: '09',
    name: 'Mr. Umesh Rathod',
    subtitle: 'Educator, Mentor & Author',
    track: 'Panel 02 · Day 02 · 2:00 PM',
    sessionHint: 'Panel Discussion 02 — Innovation & Entrepreneurship',
    bio: 'Educator, mentor, author of Startup Chanakya and IP to IPO, and corporate innovation catalyst who has worked with over 2,450 educational institutions to drive entrepreneurship, STEM education, and Industry–Academia–Government collaboration.',
    image: '/Speakers/UMESHRATHOD.webp',
    featured: true,
  },
];

const SCHEDULE_DAYS = [
  {
    day: 'DAY 01',
    date: '21 JANUARY 2027',
    items: [
      { time: '10:00 AM', title: 'Inauguration', detail: 'Thakur Deemed to be University Auditorium' },
      { time: '12:00 PM', title: 'Panel Discussion 01', detail: 'Expert conversation' },
      { time: '1:00–2:00 PM', title: 'Lunch', detail: 'Networking break' },
      { time: '2:00–5:30 PM', title: 'Event sessions', detail: 'Competitions, showcases and summit experiences' },
      { time: '5:30 PM', title: 'High Tea', detail: 'Day 01 concludes' },
    ],
  },
  {
    day: 'DAY 02',
    date: '22 JANUARY 2027',
    items: [
      { time: '9:30 AM–12:30 PM', title: 'Event sessions', detail: 'Competitions, showcases and summit experiences' },
      { time: '12:30–1:30 PM', title: 'Lunch', detail: 'Networking break' },
      { time: '2:00 PM', title: 'Panel Discussion 02', detail: 'Expert conversation' },
      { time: 'Following the panel', title: 'Valedictory', detail: 'Closing ceremony' },
    ],
  },
];

const AllSpeakersPage = () => {
  const navigate = useNavigate();
  const [selectedSpeaker, setSelectedSpeaker] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!selectedSpeaker) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedSpeaker(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSpeaker]);

  return (
    <section
      aria-labelledby="all-speakers-heading"
      className="relative z-10 w-full min-h-screen pt-28 pb-20 px-5 sm:px-10 md:px-16"
    >
      <style>{`
        @keyframes esummitAllSpeakerFloatA {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -10px, 0); }
        }
        @keyframes esummitAllSpeakerFloatB {
          0%, 100% { transform: translate3d(0, 4px, 0); }
          50% { transform: translate3d(0, -7px, 0); }
        }
        .esummit-all-float-odd {
          animation: esummitAllSpeakerFloatA 4.6s ease-in-out infinite;
          will-change: transform;
        }
        .esummit-all-float-even {
          animation: esummitAllSpeakerFloatB 5.2s ease-in-out infinite;
          will-change: transform;
        }
        .esummit-all-float-wrapper:hover .esummit-all-float-odd,
        .esummit-all-float-wrapper:hover .esummit-all-float-even,
        .esummit-all-float-wrapper:focus-within .esummit-all-float-odd,
        .esummit-all-float-wrapper:focus-within .esummit-all-float-even {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .esummit-all-float-odd,
          .esummit-all-float-even {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto w-full">
        {/* Back to home */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="group inline-flex items-center gap-2 mb-6 sm:mb-8 text-sm font-semibold text-[#0E2044] transition-colors duration-200 hover:text-[#C0202A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0202A] focus-visible:ring-offset-4 rounded cursor-pointer"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back to home</span>
        </button>

        {/* Page Heading */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-block w-6 sm:w-8 h-[2px] bg-[#C0202A]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#C0202A]">
              SPEAKER/INVESTOR/MENTOR
            </span>
          </div>

          <h1
            id="all-speakers-heading"
            className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight uppercase leading-none"
          >
            <span className="text-[#0E2044]">ALL </span>
            <span className="text-[#C0202A]">SPEAKERS</span>
          </h1>
        </div>

        {/* Full Responsive Grid (2 cols mobile, 4 cols desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7 items-stretch">
          {ALL_SPEAKERS.map((speaker) => {
            return (
              <div
                key={speaker.id}
                className="esummit-all-float-wrapper h-full"
              >
                <div className="esummit-all-float-odd h-full" style={{ animationDelay: '0s' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedSpeaker(speaker)}
                    aria-label={`Speaker ${speaker.number}, ${speaker.name}, ${speaker.subtitle}`}
                    className="group relative w-full text-left rounded-2xl overflow-hidden bg-[#0E2044] shadow-[0_14px_34px_-12px_rgba(14,32,68,0.22)] transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.015] hover:shadow-[0_26px_48px_-12px_rgba(14,32,68,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0202A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E8DDDC] cursor-pointer"
                  >
                    {/* Portrait Silhouette Area */}
                    <div
                      className={`relative aspect-[4/3.65] w-full overflow-hidden ${
                        speaker.featured
                          ? 'bg-gradient-to-b from-[#DFD0D2] via-[#C5BFC2] to-[#ACADB2]'
                          : 'bg-gradient-to-b from-[#CFCBD1] via-[#B4B2B8] to-[#9B9CA3]'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      {/* Index Badge */}
                      <span
                        className={`absolute top-3 left-3 sm:top-3.5 sm:left-3.5 z-10 inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg font-display font-bold text-sm sm:text-base tracking-wide tabular-nums text-white shadow-sm transition-colors duration-300 ${
                          speaker.featured
                            ? 'bg-[#C0202A] group-hover:bg-[#a61922]'
                            : 'bg-[#7A7E87] group-hover:bg-[#C0202A]'
                        }`}
                      >
                        {speaker.number}
                      </span>

                      {/* Speaker Photo or Geometric Silhouette SVG */}
                      {speaker.image ? (
                        <img
                          src={speaker.image}
                          alt={speaker.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transform transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <svg
                          viewBox="0 0 200 185"
                          fill="none"
                          aria-hidden="true"
                          className="w-full h-full transform transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
                        >
                          <circle
                            cx="100"
                            cy="68"
                            r="26"
                            fill={speaker.featured ? '#E6E5E8' : '#D5D6DA'}
                            className="transition-colors duration-300 group-hover:fill-[#F4F3F6]"
                          />
                          <path
                            d="M36 185C36 142 64.6 108 100 108C135.4 108 164 142 164 185H36Z"
                            fill={speaker.featured ? '#E6E5E8' : '#D5D6DA'}
                            className="transition-colors duration-300 group-hover:fill-[#F4F3F6]"
                          />
                        </svg>
                      )}
                    </div>

                    {/* Accent Divider */}
                    <div
                      className={`h-[3px] w-full transition-colors duration-300 ${
                        speaker.featured
                          ? 'bg-[#C0202A]'
                          : 'bg-[#64748B]/70 group-hover:bg-[#C0202A]'
                      }`}
                    />

                    {/* Navy Info Footer */}
                    <div className="px-3.5 py-3.5 sm:px-5 sm:py-4 bg-[#0E2044] transition-colors duration-300 group-hover:bg-[#142956]">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="font-display font-extrabold text-lg sm:text-xl tracking-wide uppercase text-white">
                          {speaker.name}
                        </h2>
                        <span className="text-[11px] font-medium text-slate-300 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                          Details →
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-slate-200 leading-snug">
                        {speaker.subtitle}
                      </p>
                      <p
                        className={`mt-1 text-[11px] sm:text-xs font-medium leading-snug truncate transition-colors duration-300 ${
                          speaker.featured
                            ? 'text-[#F15A66]'
                            : 'text-slate-400 group-hover:text-[#F15A66]'
                        }`}
                      >
                        {speaker.track}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Event & Speaker Schedule */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {SCHEDULE_DAYS.map((block) => (
            <div
              key={block.day}
              className="rounded-2xl bg-white/75 backdrop-blur-sm border border-[#0E2044]/10 p-6 sm:p-8 shadow-sm"
            >
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#0E2044]/10">
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-wide text-[#C0202A]">
                  {block.day}
                </h3>
                <span className="text-xs font-bold tracking-[0.16em] uppercase text-[#0E2044]">
                  {block.date}
                </span>
              </div>

              <div className="mt-5 space-y-5">
                {block.items.map((item) => (
                  <div key={`${block.day}-${item.time}`} className="relative pl-5 border-l-2 border-[#0E2044]/15">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[6px] top-1 w-2.5 h-2.5 rounded-full bg-[#C0202A]"
                    />
                    <p className="text-xs font-bold tracking-wider uppercase text-[#C0202A]">
                      {item.time}
                    </p>
                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#0E2044]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#363A4E]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Notice & Register CTA */}
        <div className="mt-12 sm:mt-16 flex flex-col items-center text-center">
          <p className="text-xs sm:text-sm font-medium text-[#363A4E]">
            More speakers will be announced soon.
          </p>

          <Link
            to="/tickets"
            className="group mt-4 w-full max-w-md sm:max-w-lg px-6 py-4 rounded-xl bg-[#0E2044] text-white flex items-center justify-between gap-4 shadow-[0_14px_30px_-10px_rgba(14,32,68,0.4)] transition-all duration-300 ease-out hover:bg-[#162c5c] hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-10px_rgba(14,32,68,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0202A] focus-visible:ring-offset-4"
          >
            <span className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase whitespace-nowrap">
              REGISTER NOW
            </span>
            <ArrowRight
              className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      {/* Speaker TBA Info Modal */}
      {selectedSpeaker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-speaker-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E2044]/50 backdrop-blur-xs"
          onClick={() => setSelectedSpeaker(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-[#0E2044]/10"
          >
            <div className="h-1.5 w-full bg-[#C0202A]" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#C0202A] tabular-nums">
                    SPEAKER {selectedSpeaker.number} {selectedSpeaker.name === 'TBA' ? '· TBA' : ''}
                  </span>
                  <h3
                    id="all-speaker-modal-title"
                    className="mt-1 font-display font-extrabold text-2xl sm:text-3xl uppercase text-[#0E2044]"
                  >
                    {selectedSpeaker.name === 'TBA' ? 'To Be Announced' : selectedSpeaker.name}
                  </h3>
                  {selectedSpeaker.name !== 'TBA' && (
                    <p className="mt-0.5 text-xs font-medium text-[#363A4E]">
                      {selectedSpeaker.subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSpeaker(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-lg text-gray-500 hover:text-[#0E2044] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {selectedSpeaker.image && (
                <div className="mt-4 h-52 w-full rounded-xl overflow-hidden bg-[#FAF2F3] border border-[#0E2044]/10 flex items-start justify-center p-2">
                  <img
                    src={selectedSpeaker.image}
                    alt={selectedSpeaker.name}
                    className="h-full w-auto max-w-full object-contain object-top -mt-1"
                  />
                </div>
              )}

              <div className="mt-4 p-4 rounded-xl bg-[#FAF2F3] border border-[#0E2044]/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C0202A]">
                  {selectedSpeaker.track}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0E2044]">
                  {selectedSpeaker.sessionHint}
                </p>
                <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">
                  {selectedSpeaker.bio ||
                    "Stay tuned—this speaker profile for E-Summit '27 will be revealed shortly."}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSpeaker(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#0E2044]/20 text-xs sm:text-sm font-semibold text-[#0E2044] hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <Link
                  to="/tickets"
                  onClick={() => setSelectedSpeaker(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0E2044] text-center text-xs sm:text-sm font-semibold text-white hover:bg-[#162c5c] transition-colors"
                >
                  Register Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AllSpeakersPage;
