import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

const ALL_SPEAKERS = [
  {
    id: 1,
    number: '01',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Keynote · Reveal Soon',
    sessionHint: 'Opening Keynote on Deep-Tech & Venture Building',
    featured: true,
  },
  {
    id: 2,
    number: '02',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Venture Capital · Reveal Soon',
    sessionHint: 'Fireside Chat on Early-Stage Fundraising & Scale',
    featured: true,
  },
  {
    id: 3,
    number: '03',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Product & AI · Reveal Soon',
    sessionHint: 'Building Category-Defining AI Products from Campus',
    featured: true,
  },
  {
    id: 4,
    number: '04',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Growth & Media · Reveal Soon',
    sessionHint: 'Zero-to-One Distribution & Founder Storytelling',
    featured: true,
  },
  {
    id: 5,
    number: '05',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Reveal soon',
    sessionHint: 'Founder Panel · Consumer Brands & D2C Playbook',
    featured: false,
  },
  {
    id: 6,
    number: '06',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Reveal soon',
    sessionHint: 'Fintech & Digital Infrastructure Keynote',
    featured: false,
  },
  {
    id: 7,
    number: '07',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Reveal soon',
    sessionHint: 'Hardware, Climate & Frontier Engineering',
    featured: false,
  },
  {
    id: 8,
    number: '08',
    name: 'TBA',
    subtitle: 'To Be Announced',
    track: 'Reveal soon',
    sessionHint: 'Closing Fireside · From Idea to IPO',
    featured: false,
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
              SPEAKERS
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

        {/* Full Responsive Staggered Grid (2 cols mobile, 4 cols desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7 items-start">
          {ALL_SPEAKERS.map((speaker, index) => {
            const isEvenColumn = index % 2 === 1;
            const floatClass = isEvenColumn ? 'esummit-all-float-even' : 'esummit-all-float-odd';
            const phaseDelay = `${-(index * 0.65).toFixed(2)}s`;

            return (
              <div
                key={speaker.id}
                className={`esummit-all-float-wrapper ${isEvenColumn ? 'mt-6 sm:mt-8 lg:mt-10' : ''}`}
              >
                <div className={floatClass} style={{ animationDelay: phaseDelay }}>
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

                      {/* Geometric Silhouette SVG */}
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
                    SPEAKER {selectedSpeaker.number} · TBA
                  </span>
                  <h3
                    id="all-speaker-modal-title"
                    className="mt-1 font-display font-extrabold text-2xl sm:text-3xl uppercase text-[#0E2044]"
                  >
                    To Be Announced
                  </h3>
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

              <div className="mt-4 p-4 rounded-xl bg-[#FAF2F3] border border-[#0E2044]/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C0202A]">
                  {selectedSpeaker.track}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0E2044]">
                  {selectedSpeaker.sessionHint}
                </p>
                <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">
                  Stay tuned—this speaker profile for E-Summit &apos;27 will be revealed shortly.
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
