import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  MapPin,
  Mic,
  Presentation,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';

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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day1'],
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
    days: ['day1', 'day2'],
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
    days: ['day2'],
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
    days: ['day1'],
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
    days: ['day1'],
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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day1', 'day2'],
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
    days: ['day2'],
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

const DAY_FILTERS = [
  { id: 'all', label: 'All Days' },
  { id: 'day1', label: '21 Jan · Day 1' },
  { id: 'day2', label: '22 Jan · Day 2' },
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

const EventsPage = () => {
  const location = useLocation();
  const initialTrack = location.state?.initialTrack || 'all';

  const [selectedTrack, setSelectedTrack] = useState(initialTrack);
  const [selectedDay, setSelectedDay] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!selectedEvent) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent]);

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return SUMMIT_EVENTS.filter((event) => {
      if (selectedTrack !== 'all' && event.trackId !== selectedTrack) {
        return false;
      }
      if (selectedDay !== 'all' && !event.days.includes(selectedDay)) {
        return false;
      }
      if (normalizedQuery) {
        const haystack =
          `${event.numberLabel} ${event.title} ${event.trackLabel} ${event.description} ${event.venue} ${event.format}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [selectedTrack, selectedDay, query]);

  const resetFilters = () => {
    setSelectedTrack('all');
    setSelectedDay('all');
    setQuery('');
  };

  return (
    <section
      aria-labelledby="all-events-heading"
      className="relative z-10 w-full min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-8 md:px-12"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 border-b border-[#0E2044]/12">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E2044] hover:text-[#C0202A] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <h1
              id="all-events-heading"
              className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-[#0E2044] text-balance"
            >
              All E-Summit &apos;27 <span className="text-[#C0202A]">Events</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base text-slate-700 max-w-2xl">
              Browse the complete 14-event lineup across 21st &amp; 22nd January
              2027 at TCET Mumbai. Select any event card to view venue, format,
              and track highlights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-sm font-medium text-slate-700 tabular-nums">
              Showing{' '}
              <strong className="text-[#0E2044]">{filteredEvents.length}</strong>{' '}
              of 14 events
            </span>
            <Link
              to="/tickets"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0E2044] hover:bg-[#162C5C] transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]"
            >
              <span>Book your summit pass</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-7 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, tracks, or venues..."
                aria-label="Search events"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#0E2044]/15 text-sm text-[#0E2044] placeholder:text-slate-400 focus:outline-none focus:border-[#0E2044]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0E2044] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter by summit day"
              className="inline-flex items-center p-1 bg-white border border-[#0E2044]/15 rounded-xl self-start lg:self-auto"
            >
              {DAY_FILTERS.map((day) => {
                const active = selectedDay === day.id;
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setSelectedDay(day.id)}
                    className={[
                      'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer',
                      active
                        ? 'bg-[#0E2044] text-white'
                        : 'text-slate-600 hover:text-[#0E2044]',
                    ].join(' ')}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter all events by track"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {TRACK_FILTERS.map((track) => {
              const isActive = selectedTrack === track.id;
              return (
                <button
                  key={track.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setSelectedTrack(track.id)}
                  className={[
                    'px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A]',
                    isActive
                      ? 'bg-[#C0202A] text-white'
                      : 'bg-white text-[#0E2044] border border-[#0E2044]/12 hover:border-[#0E2044]/35',
                  ].join(' ')}
                >
                  <span>{track.label}</span>
                  <span
                    className={[
                      'text-xs font-mono tabular-nums',
                      isActive ? 'text-white/90' : 'text-slate-400',
                    ].join(' ')}
                  >
                    {track.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredEvents.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEvents.map((event, idx) => {
              const isNavy = idx % 3 === 0;
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  className={[
                    'group relative overflow-hidden flex flex-col justify-between text-left rounded-2xl w-full p-6 sm:p-7 min-h-[268px] transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C0202A] cursor-pointer hover:-translate-y-2 hover:scale-[1.02] hover:z-20',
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

                    <h2
                      className={[
                        'mt-4 font-display text-2xl sm:text-[26px] font-extrabold uppercase leading-[1.08] tracking-tight transition-colors duration-200',
                        isNavy ? 'text-white' : 'text-[#0E2044] group-hover:text-[#C0202A]',
                      ].join(' ')}
                    >
                      {event.title}
                    </h2>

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
            })}
          </div>
        ) : (
          <div className="mt-10 bg-white border border-[#0E2044]/10 rounded-2xl p-10 text-center">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0E2044]">
              No matching events found
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Try adjusting your track selection, day filter, or search term.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0E2044] hover:bg-[#162C5C] transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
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

              <h2
                id="event-modal-title"
                className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight tracking-tight"
              >
                {selectedEvent.title}
              </h2>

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
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  What Happens Here
                </h3>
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

export default EventsPage;
