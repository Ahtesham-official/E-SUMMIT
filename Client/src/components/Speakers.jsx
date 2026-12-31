import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';

const FEATURED_SPEAKERS = [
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
];

const Speakers = () => {
  const [selectedSpeaker, setSelectedSpeaker] = useState(null);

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
      id="speakers"
      aria-labelledby="our-speakers-heading"
      className="relative z-10 w-full px-5 sm:px-10 md:px-16 py-16 md:py-24"
    >
      <style>{`
        @keyframes esummitSpeakerFloatA {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -10px, 0); }
        }
        @keyframes esummitSpeakerFloatB {
          0%, 100% { transform: translate3d(0, 4px, 0); }
          50% { transform: translate3d(0, -7px, 0); }
        }
        .esummit-float-odd {
          animation: esummitSpeakerFloatA 4.6s ease-in-out infinite;
          will-change: transform;
        }
        .esummit-float-even {
          animation: esummitSpeakerFloatB 5.2s ease-in-out infinite;
          will-change: transform;
        }
        .esummit-float-wrapper:hover .esummit-float-odd,
        .esummit-float-wrapper:hover .esummit-float-even,
        .esummit-float-wrapper:focus-within .esummit-float-odd,
        .esummit-float-wrapper:focus-within .esummit-float-even {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .esummit-float-odd,
          .esummit-float-even {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center gap-3.5">
            <span className="h-[2.5px] w-8 bg-[#C0202A] shrink-0" aria-hidden="true" />
            <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#C0202A] tabular-nums">
              03 / SPEAKERS
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <h2
              id="our-speakers-heading"
              className="font-display text-[48px] sm:text-[64px] md:text-[74px] font-bold uppercase leading-[0.98] tracking-[-0.01em]"
            >
              <span className="text-[#0E2044]">OUR </span>
              <span className="text-[#C0202A]">SPEAKER/INVESTOR/MENTOR</span>
            </h2>

            <Link
              to="/speakers"
              className="group inline-flex items-center gap-1.5 pb-1 border-b-2 border-[#C0202A] text-sm sm:text-base font-semibold text-[#0E2044] whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#C0202A]"
            >
              <span>View all</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Responsive Staggered Grid (2 cols mobile, 4 cols desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7 items-start">
          {FEATURED_SPEAKERS.map((speaker, index) => {
            const isEvenColumn = index % 2 === 1;
            const floatClass = isEvenColumn ? 'esummit-float-even' : 'esummit-float-odd';
            const phaseDelay = `${-(index * 0.65).toFixed(2)}s`;

            return (
              <div
                key={speaker.id}
                className={`esummit-float-wrapper ${isEvenColumn ? 'mt-6 sm:mt-8 lg:mt-10' : ''}`}
              >
                <div className={floatClass} style={{ animationDelay: phaseDelay }}>
                  <button
                    type="button"
                    onClick={() => setSelectedSpeaker(speaker)}
                    aria-label={`Speaker ${speaker.number}, ${speaker.name}, ${speaker.subtitle}`}
                    className="group relative w-full text-left rounded-2xl overflow-hidden bg-[#0E2044] shadow-[0_14px_34px_-12px_rgba(14,32,68,0.22)] transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.015] hover:shadow-[0_26px_48px_-12px_rgba(14,32,68,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0202A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E8DDDC] cursor-pointer"
                  >
                    {/* Portrait Silhouette Area */}
                    <div className="relative aspect-[4/3.65] w-full overflow-hidden bg-gradient-to-b from-[#DFD0D2] via-[#C5BFC2] to-[#ACADB2]">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      {/* Index Badge */}
                      <span className="absolute top-3 left-3 sm:top-3.5 sm:left-3.5 z-10 inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#C0202A] group-hover:bg-[#a61922] font-display font-bold text-sm sm:text-base tracking-wide tabular-nums text-white shadow-sm transition-colors duration-300">
                        {speaker.number}
                      </span>

                      {/* Speaker Photo */}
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
                            fill="#E6E5E8"
                            className="transition-colors duration-300 group-hover:fill-[#F4F3F6]"
                          />
                          <path
                            d="M36 185C36 142 64.6 108 100 108C135.4 108 164 142 164 185H36Z"
                            fill="#E6E5E8"
                            className="transition-colors duration-300 group-hover:fill-[#F4F3F6]"
                          />
                        </svg>
                      )}
                    </div>

                    {/* Crimson Accent Divider */}
                    <div className="h-[3px] w-full bg-[#C0202A]" />

                    {/* Navy Info Footer */}
                    <div className="px-3.5 py-3.5 sm:px-5 sm:py-4 bg-[#0E2044] transition-colors duration-300 group-hover:bg-[#142956]">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display font-extrabold text-lg sm:text-xl tracking-wide uppercase text-white">
                          {speaker.name}
                        </h3>
                        <span className="text-[11px] font-medium text-slate-300 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                          Details →
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-slate-200 leading-snug">
                        {speaker.subtitle}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs font-medium text-[#F15A66] leading-snug truncate">
                        {speaker.track}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Caption & Primary Explore CTA */}
        <div className="mt-12 sm:mt-16 flex flex-col items-center text-center">
          <p className="text-xs sm:text-sm font-medium text-[#363A4E]">
            Displaying featured speakers for E-Summit &apos;27
          </p>

          <Link
            to="/speakers"
            className="group mt-4 w-full max-w-md sm:max-w-lg px-6 py-4 rounded-xl bg-[#0E2044] text-white flex items-center justify-between gap-4 shadow-[0_14px_30px_-10px_rgba(14,32,68,0.4)] transition-all duration-300 ease-out hover:bg-[#162c5c] hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-10px_rgba(14,32,68,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0202A] focus-visible:ring-offset-4"
          >
            <span className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase whitespace-nowrap">
              EXPLORE ALL SPEAKERS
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
          aria-labelledby="speaker-modal-title"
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
                    SPEAKER {selectedSpeaker.number}
                  </span>
                  <h3
                    id="speaker-modal-title"
                    className="mt-1 font-display font-extrabold text-2xl sm:text-3xl uppercase text-[#0E2044]"
                  >
                    {selectedSpeaker.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#363A4E]">
                    {selectedSpeaker.subtitle}
                  </p>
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
                    className="h-full w-auto max-w-full object-contain object-cover mt-1"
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
                  {selectedSpeaker.bio}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Link
                  to="/speakers"
                  onClick={() => setSelectedSpeaker(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#0E2044]/20 text-center text-xs sm:text-sm font-semibold text-[#0E2044] hover:bg-gray-50 transition-colors"
                >
                  View All Speakers
                </Link>
                <Link
                  to="/tickets"
                  onClick={() => setSelectedSpeaker(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0E2044] text-center text-xs sm:text-sm font-semibold text-white hover:bg-[#162c5c] transition-colors"
                >
                  Get Passes
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Speakers;
