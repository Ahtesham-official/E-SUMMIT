import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  LayoutGrid,
  MapPin,
  Mic,
  Presentation,
  Trophy,
  Users,
  X,
} from 'lucide-react';

const SUMMIT_STATS = [
  { value: '1500+', label: 'Attendees' },
  { value: '30+', label: 'Speakers' },
  { value: '14', label: 'Events' },
];

const SUMMIT_EVENTS = [
  {
    id: 1,
    numberLabel: '01',
    title: 'The Ten Minute Deal (TTMD)',
    trackLabel: 'Pitching Event',
    trackId: 'pitching',
    description:
      'Pitch to venture capitalists and get a chance to raise funds for your startup.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Auditorium · Main Stage',
    format: '10-Min Live VC Pitch + Q&A',
    audience: 'Early-stage student & alumni founders',
    highlights: [
      'Direct pitch evaluation in front of active angel investors and VC associates',
      'Live term-sheet feedback on unit economics, market sizing, and traction',
      'Fast-track mentorship and incubation follow-ups for top-scoring decks',
    ],
    iconType: 'presentation',
  },
  {
    id: 2,
    numberLabel: '02',
    title: 'The Incubator Summit',
    trackLabel: 'Pitching Event',
    trackId: 'pitching',
    description:
      'Get evaluated by incubation centre experts and unlock support for your venture.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Innovation Cell · Seminar Hall A',
    format: 'Venture Readiness Review',
    audience: 'Pre-seed teams & campus builders',
    highlights: [
      'Structured review with university and regional incubation directors',
      'Guidance on prototype grants, workspace access, and IP filing support',
      'Actionable milestone roadmap to move from MVP to pilot launch',
    ],
    iconType: 'presentation',
  },
  {
    id: 3,
    numberLabel: '03',
    title: 'Demo Day',
    trackLabel: 'Pitching Event',
    trackId: 'pitching',
    description:
      'Present your idea to industry mentors and receive feedback and guidance.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Auditorium · Demo Floor',
    format: 'Live Product Walkthrough',
    audience: 'Product builders & student teams',
    highlights: [
      'Hands-on product demonstrations evaluated by product leaders and founders',
      'Real-time UX, architecture, and go-to-market critique',
      'Visibility across E-Summit partner networks and campus media',
    ],
    iconType: 'presentation',
  },
  {
    id: 4,
    numberLabel: '04',
    title: 'Startup Expo',
    trackLabel: 'Networking Event',
    trackId: 'networking',
    description: 'Showcase early ideas and prototypes in the college lobby.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Main Atrium & College Lobby',
    format: 'Open Exhibition Stalls',
    audience: 'All E-Summit attendees, founders & visitors',
    highlights: [
      'Dedicated exhibition booths for student ventures and hardware prototypes',
      'Continuous footfall from 1,500+ attendees, speakers, and visiting founders',
      'On-the-spot user testing, waitlist signups, and peer discovery',
    ],
    iconType: 'users',
  },
  {
    id: 5,
    numberLabel: '05',
    title: 'Internships Fair',
    trackLabel: 'Networking Event',
    trackId: 'networking',
    description:
      'Explore opportunities and connect with startups looking for team members.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Placement & Exhibition Wing',
    format: 'Startup Hiring & Portfolio Booths',
    audience: 'Developers, designers, analysts & marketers',
    highlights: [
      'Meet hiring startups offering engineering, design, growth, and ops roles',
      'Direct resume reviews and rapid screening conversations on campus',
      'Opportunities for winter/summer internships and founding-team roles',
    ],
    iconType: 'users',
  },
  {
    id: 6,
    numberLabel: '06',
    title: 'Guest Speaker Session',
    trackLabel: 'Speaker Session',
    trackId: 'speaker',
    description:
      'Insights and experiences from industry leaders and visionaries.',
    dateLabel: '21st Jan 2027',
    venue: 'TCET Main Auditorium',
    format: 'Keynote & Fireside Q&A',
    audience: 'Open to all summit pass holders',
    highlights: [
      'Candid founder journeys covering early pivots, fundraising, and scale',
      'Open floor audience Q&A with seasoned operators and executives',
      'Practical frameworks students can apply immediately to their ventures',
    ],
    iconType: 'mic',
  },
  {
    id: 7,
    numberLabel: '07',
    title: 'Panel Discussion',
    trackLabel: 'Speaker Session',
    trackId: 'speaker',
    description:
      'Industry experts discuss key trends, challenges and opportunities.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Main Auditorium',
    format: 'Moderated Multi-Speaker Panel',
    audience: 'Open to all summit pass holders',
    highlights: [
      'Cross-industry perspectives on AI, fintech, D2C, and deep-tech trends',
      'Moderated debate on building resilient teams in competitive markets',
      'Interactive audience polling and live closing takeaways',
    ],
    iconType: 'mic',
  },
  {
    id: 8,
    numberLabel: '08',
    title: 'Startup Youth Conclave',
    trackLabel: 'Speaker Session',
    trackId: 'speaker',
    description:
      "E-summit's flagship conclave for young dreamers, builders and changemakers.",
    dateLabel: '22nd Jan 2027',
    venue: 'TCET Main Auditorium',
    format: 'Flagship Youth Conclave',
    audience: 'Student founders, creators & campus leaders',
    highlights: [
      'Spotlights high-impact young founders who started inside college ecosystems',
      'Actionable playbooks on balancing academics with shipping real products',
      'Community networking session connecting campus chapters across Mumbai',
    ],
    iconType: 'mic',
  },
  {
    id: 9,
    numberLabel: '09',
    title: 'Founders Meet',
    trackLabel: 'Networking Event',
    trackId: 'networking',
    description:
      'Connect, interact and collaborate with successful founders and entrepreneurs.',
    dateLabel: '21st Jan 2027',
    venue: 'TCET Executive Lounge · Block B',
    format: 'Curated Roundtable & Mixer',
    audience: 'Active student founders & visiting entrepreneurs',
    highlights: [
      'Small-group roundtables with startup founders and ecosystem operators',
      'Peer problem-solving on distribution, co-founder dynamics, and early revenue',
      'Long-term mentor connections extending beyond the two-day summit',
    ],
    iconType: 'users',
  },
  {
    id: 10,
    numberLabel: '10',
    title: 'IPL Auction',
    trackLabel: 'Competition',
    trackId: 'competition',
    description:
      'A fun, strategic bidding challenge that brings out your business decision-making and team strategy.',
    dateLabel: '21st Jan 2027',
    venue: 'TCET Seminar Hall B',
    format: 'Team Strategy & Live Auction',
    audience: 'Teams of 2–4 participants',
    highlights: [
      'High-energy live auction testing budget allocation and valuation instincts',
      'Dynamic squad-building rules under tight purse and role constraints',
      'Prizes and recognition for the sharpest analytical franchise team',
    ],
    iconType: 'trophy',
  },
  {
    id: 11,
    numberLabel: '11',
    title: 'The Boardroom - Strategic Debate Competition',
    trackLabel: 'Competition',
    trackId: 'competition',
    description:
      'A high-stakes debate competition to test your leadership, strategy and problem-solving skills.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Conference Room · 3rd Floor',
    format: 'Case Simulation & Executive Debate',
    audience: 'Strategists, speakers & aspiring leaders',
    highlights: [
      'Simulated C-suite crisis scenarios with shifting market constraints',
      'Evaluated on structured argumentation, commercial logic, and poise',
      'Multi-round elimination leading to the Grand Boardroom Finale',
    ],
    iconType: 'trophy',
  },
  {
    id: 12,
    numberLabel: '12',
    title: 'Pitching Competitions',
    trackLabel: 'Competition & Pitching',
    trackId: 'competition',
    description:
      'Present your startup idea, validate it with experts and compete for recognition and opportunities.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Auditorium & Jury Hall',
    format: 'Competitive Deck Pitch',
    audience: 'Teams with validated ideas or MVPs',
    highlights: [
      'Compete against top collegiate teams across problem clarity and execution',
      'Jury scoring across innovation, scalability, and revenue viability',
      'Cash prizes, incubation credits, and spotlight recognition at Valedictory',
    ],
    iconType: 'trophy',
  },
  {
    id: 13,
    numberLabel: '13',
    title: 'Networking Sessions',
    trackLabel: 'Networking Event',
    trackId: 'networking',
    description:
      'Build meaningful connections with peers, mentors, investors and industry professionals.',
    dateLabel: '21st & 22nd Jan 2027',
    venue: 'TCET Campus Courtyard & Atrium',
    format: 'Structured Speed-Networking',
    audience: 'All summit attendees',
    highlights: [
      'Facilitated founder-to-builder introductions across tech and business tracks',
      'Meet co-founders, domain mentors, and fellow E-Cell delegates',
      'Dedicated breakouts between keynote and pitching blocks',
    ],
    iconType: 'users',
  },
  {
    id: 14,
    numberLabel: '14',
    title: 'Valedictory',
    trackLabel: 'Closing Ceremony',
    trackId: 'ceremony',
    description:
      "A grand closing ceremony celebrating innovation, participation and the best contributions of E-Summit '27.",
    dateLabel: '22nd Jan 2027',
    venue: 'TCET Main Auditorium',
    format: 'Awards & Closing Address',
    audience: 'All participants, winners, speakers & organizing team',
    highlights: [
      'Felicitation of winners across all 14 tracks and flagship competitions',
      'Closing keynote reflections from summit partners and TCET leadership',
      'Official wrap-up and commemorative showcase of E-Summit 2027',
    ],
    iconType: 'award',
  },
];

const TRACK_FILTERS = [
  { id: 'all', label: 'All Events', count: SUMMIT_EVENTS.length },
  {
    id: 'competition',
    label: 'Competitions',
    count: SUMMIT_EVENTS.filter((e) => e.trackId === 'competition').length,
  },
  {
    id: 'pitching',
    label: 'Pitching Events',
    count: SUMMIT_EVENTS.filter((e) => e.trackId === 'pitching').length,
  },
  {
    id: 'speaker',
    label: 'Speaker Sessions',
    count: SUMMIT_EVENTS.filter((e) => e.trackId === 'speaker').length,
  },
  {
    id: 'networking',
    label: 'Networking Events',
    count: SUMMIT_EVENTS.filter((e) => e.trackId === 'networking').length,
  },
  {
    id: 'ceremony',
    label: 'Closing Ceremony',
    count: SUMMIT_EVENTS.filter((e) => e.trackId === 'ceremony').length,
  },
];

function EventIcon({ type, className }) {
  switch (type) {
    case 'presentation':
      return <Presentation className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'mic':
      return <Mic className={className} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'award':
      return <Award className={className} aria-hidden="true" />;
    default:
      return <Presentation className={className} aria-hidden="true" />;
  }
}

function MarqueeEventCard({ event, variant, onSelect }) {
  const isNavy = variant === 'navy';

  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className={[
        'group relative overflow-hidden flex flex-col justify-between text-left rounded-2xl w-[310px] sm:w-[348px] shrink-0 p-6 sm:p-7 min-h-[272px] transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A] cursor-pointer hover:-translate-y-2 hover:scale-[1.025] hover:z-20',
        isNavy
          ? 'bg-[#0E2044] text-white border border-[#193266] hover:border-[#E12D39] shadow-[0_14px_34px_-16px_rgba(14,32,68,0.45)] hover:shadow-[0_24px_48px_-14px_rgba(14,32,68,0.65)]'
          : 'bg-white text-[#0E2044] border border-[#0E2044]/12 hover:border-[#E12D39] shadow-[0_10px_28px_-16px_rgba(14,32,68,0.14)] hover:shadow-[0_22px_44px_-14px_rgba(192,32,42,0.22)]',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#E12D39] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out"
      />

      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl sm:text-[42px] font-extrabold leading-none tracking-tight text-[#E12D39] tabular-nums transition-transform duration-200 group-hover:scale-105">
              {event.numberLabel}
            </span>
            <span
              className={[
                'text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200',
                isNavy
                  ? 'text-slate-300 group-hover:text-white'
                  : 'text-slate-500 group-hover:text-[#0E2044]',
              ].join(' ')}
            >
              {event.trackLabel}
            </span>
          </div>

          <div
            className={[
              'w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6',
              isNavy
                ? 'border-white/15 bg-white/5 text-white/85 group-hover:bg-[#E12D39] group-hover:border-[#E12D39] group-hover:text-white'
                : 'border-[#0E2044]/10 bg-[#F8F6F7] text-[#0E2044]/80 group-hover:bg-[#E12D39] group-hover:border-[#E12D39] group-hover:text-white',
            ].join(' ')}
          >
            <EventIcon type={event.iconType} className="w-[18px] h-[18px]" />
          </div>
        </div>

        <h3
          className={[
            'mt-4 font-display text-2xl sm:text-[26px] font-extrabold uppercase leading-[1.08] tracking-tight transition-colors duration-200',
            isNavy ? 'text-white' : 'text-[#0E2044] group-hover:text-[#C0202A]',
          ].join(' ')}
        >
          {event.title}
        </h3>

        <p
          className={[
            'mt-3 text-sm leading-relaxed line-clamp-3',
            isNavy ? 'text-slate-300' : 'text-slate-600',
          ].join(' ')}
        >
          {event.description}
        </p>
      </div>

      <div
        className={[
          'mt-6 pt-4 border-t flex items-center justify-between gap-3 text-xs font-medium',
          isNavy
            ? 'border-white/10 text-slate-300'
            : 'border-[#0E2044]/10 text-slate-600',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <Calendar
            className="w-3.5 h-3.5 text-[#E12D39] shrink-0"
            aria-hidden="true"
          />
          <span className="tabular-nums">{event.dateLabel}</span>
        </span>

        <span
          className={[
            'inline-flex items-center gap-1 whitespace-nowrap font-semibold transition-colors duration-200 group-hover:text-[#E12D39]',
            isNavy ? 'text-white/90' : 'text-[#0E2044]',
          ].join(' ')}
        >
          Details
          <ArrowUpRight
            className="w-3.5 h-3.5 text-[#E12D39] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </button>
  );
}

const WhatToExpect = () => {
  const [activeTrack, setActiveTrack] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    if (!selectedEvent) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent]);

  const filteredEvents = useMemo(() => {
    if (activeTrack === 'all') return SUMMIT_EVENTS;
    return SUMMIT_EVENTS.filter((event) => event.trackId === activeTrack);
  }, [activeTrack]);

  const { rowOne, rowTwo } = useMemo(() => {
    if (filteredEvents.length >= 8) {
      const mid = Math.ceil(filteredEvents.length / 2);
      return {
        rowOne: filteredEvents.slice(0, mid),
        rowTwo: filteredEvents.slice(mid),
      };
    }
    return {
      rowOne: filteredEvents,
      rowTwo: [],
    };
  }, [filteredEvents]);

  const rowOneGroup = useMemo(() => {
    let repeats = Math.max(1, Math.ceil(6 / rowOne.length));
    if ((rowOne.length * repeats) % 2 !== 0) {
      repeats += 1;
    }
    return Array.from({ length: repeats }, (_, copyIdx) =>
      rowOne.map((ev) => ({ ev, key: `r1-${copyIdx}-${ev.id}` })),
    ).flat();
  }, [rowOne]);

  const rowTwoGroup = useMemo(() => {
    if (rowTwo.length === 0) return [];
    let repeats = Math.max(1, Math.ceil(6 / rowTwo.length));
    if ((rowTwo.length * repeats) % 2 !== 0) {
      repeats += 1;
    }
    return Array.from({ length: repeats }, (_, copyIdx) =>
      rowTwo.map((ev) => ({ ev, key: `r2-${copyIdx}-${ev.id}` })),
    ).flat();
  }, [rowTwo]);

  return (
    <section
      id="what-to-expect"
      aria-labelledby="what-to-expect-heading"
      className="relative z-20 w-full overflow-hidden py-16 sm:py-20 bg-[#F8F6F7]"
      style={{
        borderRadius: '2.5rem 2.5rem 2.5rem 2.5rem',
        boxShadow:
          '0 -16px 40px rgba(14,32,68,0.16), 0 -3px 10px rgba(14,32,68,0.09), 0 16px 40px rgba(14,32,68,0.16), 0 3px 10px rgba(14,32,68,0.09)',
      }}
    >
      <style>{`
        @keyframes esummitMarqueeLeft {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes esummitMarqueeRight {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .esummit-marquee-left {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: esummitMarqueeLeft var(--marquee-duration, 44s) linear infinite;
        }
        .esummit-marquee-right {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: esummitMarqueeRight var(--marquee-duration, 48s) linear infinite;
        }
        .esummit-marquee-group {
          display: flex;
          flex-shrink: 0;
          gap: 1.25rem;
          padding-right: 1.25rem;
        }
        .esummit-marquee-edge-fade {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 5%, #000 95%, transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 5%, #000 95%, transparent 100%);
        }
        @keyframes esummitOrbitCw {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes esummitOrbitCcw {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        .esummit-orbit-cw-slow {
          transform-origin: center;
          will-change: transform;
          animation: esummitOrbitCw 28s linear infinite;
        }
        .esummit-orbit-ccw-medium {
          transform-origin: center;
          will-change: transform;
          animation: esummitOrbitCcw 20s linear infinite;
        }
        .esummit-orbit-cw-fast {
          transform-origin: center;
          will-change: transform;
          animation: esummitOrbitCw 14s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .esummit-marquee-left,
          .esummit-marquee-right {
            animation: none;
            width: auto;
            flex-wrap: wrap;
            justify-content: center;
          }
          .esummit-orbit-cw-slow,
          .esummit-orbit-ccw-medium,
          .esummit-orbit-cw-fast {
            animation: none;
          }
        }
      `}</style>

      {/* Top-Right Concentric Orbitals with Moving Dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-24 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] text-[#C0202A]/15"
      >
        <svg viewBox="0 0 420 420" className="absolute inset-0 w-full h-full" fill="none">
          <circle cx="210" cy="210" r="190" stroke="currentColor" strokeWidth="1.5" />
          <circle
            cx="210"
            cy="210"
            r="138"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
          <circle cx="210" cy="210" r="82" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="210" cy="210" r="30" fill="#C0202A" fillOpacity="0.16" />
        </svg>

        <svg
          viewBox="0 0 420 420"
          className="absolute inset-0 w-full h-full esummit-orbit-cw-slow"
          fill="none"
        >
          <circle cx="210" cy="20" r="10" fill="#C0202A" fillOpacity="0.14" />
          <circle cx="210" cy="20" r="5.5" fill="#C0202A" fillOpacity="0.5" />
        </svg>

        <svg
          viewBox="0 0 420 420"
          className="absolute inset-0 w-full h-full esummit-orbit-ccw-medium"
          fill="none"
        >
          <circle cx="210" cy="72" r="11" fill="#C0202A" fillOpacity="0.16" />
          <circle cx="210" cy="72" r="6" fill="#C0202A" fillOpacity="0.58" />
        </svg>

        <svg
          viewBox="0 0 420 420"
          className="absolute inset-0 w-full h-full esummit-orbit-cw-fast"
          fill="none"
        >
          <circle cx="210" cy="128" r="8" fill="#C0202A" fillOpacity="0.14" />
          <circle cx="210" cy="128" r="4.5" fill="#C0202A" fillOpacity="0.5" />
        </svg>
      </div>

      {/* Bottom-Left Concentric Orbitals with Moving Dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] text-[#C0202A]/14"
      >
        <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full" fill="none">
          <circle cx="160" cy="160" r="145" stroke="currentColor" strokeWidth="1.5" />
          <circle
            cx="160"
            cy="160"
            r="98"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <circle cx="160" cy="160" r="56" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="160" cy="160" r="24" fill="#C0202A" fillOpacity="0.16" />
        </svg>

        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 w-full h-full esummit-orbit-ccw-medium"
          fill="none"
        >
          <circle cx="160" cy="15" r="9" fill="#C0202A" fillOpacity="0.16" />
          <circle cx="160" cy="15" r="5" fill="#C0202A" fillOpacity="0.55" />
        </svg>

        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 w-full h-full esummit-orbit-cw-slow"
          fill="none"
        >
          <circle cx="160" cy="62" r="9" fill="#C0202A" fillOpacity="0.16" />
          <circle cx="160" cy="62" r="5" fill="#C0202A" fillOpacity="0.52" />
        </svg>

        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 w-full h-full esummit-orbit-cw-fast"
          fill="none"
        >
          <circle cx="160" cy="104" r="7" fill="#C0202A" fillOpacity="0.14" />
          <circle cx="160" cy="104" r="4" fill="#C0202A" fillOpacity="0.48" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#C0202A]">
              <span className="w-8 h-[2px] bg-[#C0202A]" aria-hidden="true" />
              <span>02. What to Expect</span>
            </div>

            <h2
              id="what-to-expect-heading"
              className="mt-3 font-display text-5xl sm:text-6xl lg:text-[68px] font-extrabold uppercase leading-[0.94] tracking-tight text-[#0E2044] text-balance"
            >
              What to <span className="text-[#C0202A]">Expect</span>
            </h2>

            <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              14 flagship experiences spanning high-stakes VC pitch sessions,
              business competitions, founder keynotes, and campus networking at
              TCET Mumbai.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#0E2044] text-white rounded-2xl px-6 py-5 grid grid-cols-3 divide-x divide-white/15 shadow-[0_18px_40px_-20px_rgba(14,32,68,0.5)]">
              {SUMMIT_STATS.map((stat) => (
                <div key={stat.label} className="px-3 first:pl-0 last:pr-0 text-center">
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#E12D39] leading-none tabular-nums">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] text-slate-300">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter E-Summit events by track"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {TRACK_FILTERS.map((track) => {
              const isActive = activeTrack === track.id;
              return (
                <button
                  key={track.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTrack(track.id)}
                  className={[
                    'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]',
                    isActive
                      ? 'bg-[#0E2044] text-white'
                      : 'bg-white text-[#0E2044] border border-[#0E2044]/12 hover:border-[#0E2044]/35',
                  ].join(' ')}
                >
                  <span>{track.label}</span>
                  <span
                    className={[
                      'text-xs font-mono tabular-nums',
                      isActive ? 'text-[#E12D39]' : 'text-slate-400',
                    ].join(' ')}
                  >
                    {track.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center shrink-0">
            <Link
              to="/events"
              state={{ initialTrack: activeTrack }}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#C0202A] hover:bg-[#a61922] transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2044]"
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>View all events</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-6 sm:mt-8 esummit-marquee-edge-fade space-y-2">
        <div className="overflow-hidden py-4">
          <div
            className="esummit-marquee-left"
            style={{
              '--marquee-duration': `${Math.max(32, rowOneGroup.length * 4.5)}s`,
            }}
          >
            <div className="esummit-marquee-group">
              {rowOneGroup.map(({ ev, key }, idx) => (
                <MarqueeEventCard
                  key={`a-${key}`}
                  event={ev}
                  variant={idx % 2 === 0 ? 'navy' : 'light'}
                  onSelect={setSelectedEvent}
                />
              ))}
            </div>
            <div className="esummit-marquee-group" aria-hidden="true">
              {rowOneGroup.map(({ ev, key }, idx) => (
                <MarqueeEventCard
                  key={`b-${key}`}
                  event={ev}
                  variant={idx % 2 === 0 ? 'navy' : 'light'}
                  onSelect={setSelectedEvent}
                />
              ))}
            </div>
          </div>
        </div>

        {rowTwoGroup.length > 0 && (
          <div className="overflow-hidden py-4">
            <div
              className="esummit-marquee-right"
              style={{
                '--marquee-duration': `${Math.max(36, rowTwoGroup.length * 4.8)}s`,
              }}
            >
              <div className="esummit-marquee-group">
                {rowTwoGroup.map(({ ev, key }, idx) => (
                  <MarqueeEventCard
                    key={`a-${key}`}
                    event={ev}
                    variant={idx % 2 === 0 ? 'light' : 'navy'}
                    onSelect={setSelectedEvent}
                  />
                ))}
              </div>
              <div className="esummit-marquee-group" aria-hidden="true">
                {rowTwoGroup.map(({ ev, key }, idx) => (
                  <MarqueeEventCard
                    key={`b-${key}`}
                    event={ev}
                    variant={idx % 2 === 0 ? 'light' : 'navy'}
                    onSelect={setSelectedEvent}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 md:px-12 mt-8">
        <div className="pt-6 border-t border-[#0E2044]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-slate-600">
            Showing{' '}
            <span className="font-semibold text-[#0E2044] tabular-nums">
              {filteredEvents.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#0E2044] tabular-nums">14</span>{' '}
            confirmed track events for E-Summit &apos;27 at TCET Mumbai. Click any
            card to view full details.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/events"
              state={{ initialTrack: activeTrack }}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0E2044] bg-white border border-[#0E2044]/15 hover:border-[#0E2044]/40 transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]"
            >
              <span>View all 14 events</span>
              <ArrowRight className="w-4 h-4 text-[#C0202A]" aria-hidden="true" />
            </Link>

            <Link
              to="/tickets"
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0E2044] hover:bg-[#162C5C] transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]"
            >
              <span>Book your summit pass</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="what-to-expect-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E2044]/65 backdrop-blur-xs"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full max-w-xl bg-white text-[#0E2044] rounded-2xl border border-[#0E2044]/12 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0E2044] text-white px-6 py-6 sm:px-8 sm:py-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-extrabold text-[#E12D39] leading-none tabular-nums">
                    {selectedEvent.numberLabel}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
                    {selectedEvent.trackLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close event details"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E12D39]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3
                id="what-to-expect-modal-title"
                className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight tracking-tight"
              >
                {selectedEvent.title}
              </h3>

              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                {selectedEvent.description}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#0E2044]/10 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="w-4 h-4 text-[#C0202A] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Schedule
                    </div>
                    <div className="font-medium text-[#0E2044] tabular-nums">
                      {selectedEvent.dateLabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#C0202A] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Campus Venue
                    </div>
                    <div className="font-medium text-[#0E2044]">
                      {selectedEvent.venue}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <Users
                    className="w-4 h-4 text-[#C0202A] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Format &amp; Eligibility
                    </div>
                    <div className="font-medium text-[#0E2044]">
                      {selectedEvent.format} · {selectedEvent.audience}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  What Happens Here
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {selectedEvent.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <Check
                        className="w-4 h-4 text-[#C0202A] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0E2044] border border-[#0E2044]/15 hover:border-[#0E2044]/40 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <Link
                  to="/tickets"
                  onClick={() => setSelectedEvent(null)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#C0202A] hover:bg-[#a61922] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Book Summit Pass</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default WhatToExpect;
