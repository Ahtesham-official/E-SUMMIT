import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { tickets as ticketCatalogue } from '../data/tickets';
import {
  ShieldCheck,
  ArrowRight,
  Lock,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import TicketDetailModal from './TicketDetailModal';
import StudentVerificationModal from './StudentVerificationModal';

const PASS_ORDER = [
  'tcet-student-pass',
  'delegate-pass-student',
  'founder-pass-student',
  'inner-circle-pass-student',
  'delegate-pass',
  'founders-pass',
  'inner-circle-pass',
  'vip-pass',
  'exhibitors-pass',
  'open-stage-pass',
  'brand-promotion-pass',
];

const FILTERS = [
  {
    id: 'all',
    label: 'All Passes',
    activeText: '#111834',
    inactiveText: '#1E2642',
    activeBg: 'rgba(148, 154, 172, 0.44)',
    inactiveBg: 'rgba(180, 184, 198, 0.22)',
    activeBorder: 'rgba(72, 79, 102, 0.72)',
    inactiveBorder: 'rgba(120, 126, 145, 0.42)',
    dotColor: '#151B33',
  },
  {
    id: 'student',
    label: 'Student Discounted',
    activeText: '#0A685B',
    inactiveText: '#0C7C6D',
    activeBg: 'rgba(12, 124, 109, 0.22)',
    inactiveBg: 'rgba(12, 124, 109, 0.08)',
    activeBorder: 'rgba(12, 124, 109, 0.75)',
    inactiveBorder: 'rgba(12, 124, 109, 0.35)',
    dotColor: '#0C7C6D',
  },
  {
    id: 'pro',
    label: 'Professional & VIP',
    activeText: '#4D2087',
    inactiveText: '#5B289B',
    activeBg: 'rgba(91, 40, 155, 0.22)',
    inactiveBg: 'rgba(91, 40, 155, 0.08)',
    activeBorder: 'rgba(91, 40, 155, 0.68)',
    inactiveBorder: 'rgba(91, 40, 155, 0.34)',
    dotColor: '#5B289B',
  },
  {
    id: 'pitch',
    label: 'Pitching & Showcase',
    activeText: '#A31B20',
    inactiveText: '#BD2026',
    activeBg: 'rgba(189, 32, 38, 0.22)',
    inactiveBg: 'rgba(189, 32, 38, 0.08)',
    activeBorder: 'rgba(189, 32, 38, 0.7)',
    inactiveBorder: 'rgba(189, 32, 38, 0.35)',
    dotColor: '#BD2026',
  },
];

function getPassTheme(ticket) {
  if (ticket.eligibility?.tcetOnly || ticket.requiresStudentVerification) {
    return { accent: '#0C7C6D', tagFallback: 'STUDENT DISCOUNTED' };
  }
  if (
    ticket.slug.includes('open-stage') ||
    ticket.slug.includes('exhibitor') ||
    ticket.slug.includes('brand-promotion')
  ) {
    return { accent: '#BD2026', tagFallback: 'PITCHING & SHOWCASE' };
  }
  return { accent: '#5B289B', tagFallback: 'PROFESSIONAL' };
}

function lerpRange(value, input, output) {
  if (value <= input[0]) return output[0];
  if (value >= input[input.length - 1]) return output[output.length - 1];
  for (let i = 0; i < input.length - 1; i += 1) {
    const start = input[i];
    const end = input[i + 1];
    if (value >= start && value <= end) {
      const t = (value - start) / (end - start || 1);
      return output[i] + t * (output[i + 1] - output[i]);
    }
  }
  return output[0];
}

const FourPointStar = ({ className = 'w-2.5 h-2.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 1.5C12.7 7.2 16.8 11.3 22.5 12C16.8 12.7 12.7 16.8 12 22.5C11.3 16.8 7.2 12.7 1.5 12C7.2 11.3 11.3 7.2 12 1.5Z" />
  </svg>
);

const LanyardStrap = () => (
  <div className="pointer-events-none select-none flex flex-col items-center" aria-hidden="true">
    {/* Gray Satin Ribbon ("IDEAS · IMPACT · PEOPLE") */}
    <div
      className="relative w-[56px] sm:w-[62px] h-[132px] sm:h-[142px] flex items-center justify-center overflow-hidden shadow-[0_8px_18px_rgba(14,29,59,0.16)] border-x border-[#9BA7B4]/60 rounded-t-sm"
      style={{
        background:
          'linear-gradient(90deg, #A9B5C2 0%, #CFD7E0 18%, #DFE5EC 50%, #C6D0DA 82%, #A2AFBC 100%)',
      }}
    >
      <div className="absolute inset-y-0 left-[3px] w-[1px] bg-white/40" />
      <div className="absolute inset-y-0 right-[3px] w-[1px] bg-[#6B7A8C]/25" />
      <div className="rotate-90 origin-center flex items-center gap-1 sm:gap-1.5 whitespace-nowrap text-[#0E1D3B] font-extrabold tracking-[0.03em] text-[9px] sm:text-[10px] uppercase">
        <FourPointStar className="w-2.5 h-2.5 shrink-0" />
        <span>IDEAS</span>
        <FourPointStar className="w-2.5 h-2.5 shrink-0" />
        <span>IMPACT</span>
        <FourPointStar className="w-2.5 h-2.5 shrink-0" />
        <span>PEOPLE</span>
        <FourPointStar className="w-2.5 h-2.5 shrink-0" />
      </div>
    </div>

    {/* Brushed Metallic Silver Clasp */}
    <div
      className="w-[62px] sm:w-[68px] h-[18px] rounded-[4px] -mt-[1px] relative z-10 shadow-[0_4px_10px_rgba(0,0,0,0.22)] border border-white/50"
      style={{
        background:
          'linear-gradient(90deg, #989CA6 0%, #ECEEF2 28%, #C3C7D1 55%, #F2F4F7 78%, #9EA2AC 100%)',
      }}
    />

    {/* Metal Ring */}
    <div
      className="w-[22px] h-[22px] rounded-full -mt-[6px] relative z-10 border-[4px] border-[#B6BAC4]"
      style={{
        boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.85), 0 2px 5px rgba(0,0,0,0.22)',
      }}
    />

    {/* Metal Hook Prong overlapping the card top slot */}
    <div
      className="w-[12px] h-[24px] rounded-full -mt-[10px] relative z-30 border border-white/60 shadow-[0_3px_6px_rgba(0,0,0,0.25)]"
      style={{
        background: 'linear-gradient(90deg, #8F939D 0%, #F1F3F6 45%, #AEB2BC 100%)',
      }}
    />
  </div>
);

const OrbitalBackdrop = () => (
  <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {/* Top-Left Orbital Ring */}
    <div className="absolute left-[11%] top-[16%] sm:left-[calc(50%-235px)] sm:top-[17%] -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px]">
      <svg viewBox="0 0 180 180" fill="none" className="w-full h-full">
        <circle cx="90" cy="90" r="11" fill="rgba(218, 134, 142, 0.38)" />
        <circle cx="90" cy="90" r="28" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" />
        <circle cx="90" cy="90" r="50" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" strokeDasharray="4 5" />
        <circle cx="90" cy="90" r="74" stroke="rgba(186, 122, 132, 0.28)" strokeWidth="1.1" />
      </svg>
      <div className="absolute inset-0 animate-orbit-slow">
        <span className="absolute left-[164px] top-[90px] w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C86E76]/75" />
      </div>
      <div className="absolute inset-0 animate-orbit-medium">
        <span className="absolute left-[90px] top-[40px] w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7C7C8A]/70 ring-4 ring-[#C3828A]/25" />
      </div>
    </div>

    {/* Middle-Right Orbital Ring */}
    <div className="absolute left-[90%] top-[34%] sm:left-[calc(50%+240px)] sm:top-[32%] -translate-x-1/2 -translate-y-1/2 w-[160px] h-[160px]">
      <svg viewBox="0 0 160 160" fill="none" className="w-full h-full">
        <circle cx="80" cy="80" r="10" fill="rgba(218, 134, 142, 0.38)" />
        <circle cx="80" cy="80" r="26" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" />
        <circle cx="80" cy="80" r="46" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" strokeDasharray="4 5" />
        <circle cx="80" cy="80" r="68" stroke="rgba(186, 122, 132, 0.28)" strokeWidth="1.1" />
      </svg>
      <div className="absolute inset-0 animate-orbit-medium">
        <span className="absolute left-[80px] top-[34px] w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7C7C8A]/70 ring-4 ring-[#C3828A]/25" />
      </div>
      <div className="absolute inset-0 animate-orbit-inner">
        <span className="absolute left-[106px] top-[80px] w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C86E76]/75" />
      </div>
    </div>

    {/* Bottom-Left Orbital Ring */}
    <div className="absolute left-[10%] top-[85%] sm:left-[calc(50%-225px)] sm:top-[83%] -translate-x-1/2 -translate-y-1/2 w-[170px] h-[170px]">
      <svg viewBox="0 0 170 170" fill="none" className="w-full h-full">
        <circle cx="85" cy="85" r="10.5" fill="rgba(218, 134, 142, 0.38)" />
        <circle cx="85" cy="85" r="26" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" />
        <circle cx="85" cy="85" r="48" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" strokeDasharray="4 5" />
        <circle cx="85" cy="85" r="70" stroke="rgba(186, 122, 132, 0.26)" strokeWidth="1.1" />
      </svg>
      <div className="absolute inset-0 animate-orbit-slow">
        <span className="absolute left-[133px] top-[85px] w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C86E76]/75" />
      </div>
    </div>

    {/* Bottom-Right Orbital Ring */}
    <div className="absolute left-[88%] top-[88%] sm:left-[calc(50%+215px)] sm:top-[86%] -translate-x-1/2 -translate-y-1/2 w-[156px] h-[156px]">
      <svg viewBox="0 0 156 156" fill="none" className="w-full h-full">
        <circle cx="78" cy="78" r="10" fill="rgba(218, 134, 142, 0.38)" />
        <circle cx="78" cy="78" r="25" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" />
        <circle cx="78" cy="78" r="45" stroke="rgba(186, 122, 132, 0.38)" strokeWidth="1.1" strokeDasharray="4 5" />
        <circle cx="78" cy="78" r="66" stroke="rgba(186, 122, 132, 0.26)" strokeWidth="1.1" />
      </svg>
      <div className="absolute inset-0 animate-orbit-medium">
        <span className="absolute left-[78px] top-[33px] w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7C7C8A]/70 ring-4 ring-[#C3828A]/25" />
      </div>
    </div>
  </div>
);

const TicketsPage = () => {
  const {
    isSignedIn,
    currentUserEmail,
    isTCETStudent,
    loginWithClerk,
    getClerkToken,
    isLoaded,
  } = useAuth();

  const [eligibilityError, setEligibilityError] = useState('');
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityEmail, setEligibilityEmail] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' | 'student' | 'pro' | 'pitch'
  const [studentEligibility, setStudentEligibility] = useState(null);

  // Modals & purchase state (preserved for TicketDetailModal & StudentVerificationModal)
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const [clerkToken, setClerkToken] = useState(null);

  // Swipeable ID card deck state
  const [activeIndex, setActiveIndex] = useState(0);
  const [renderProgress, setRenderProgress] = useState(0);
  const [stepWidth, setStepWidth] = useState(274);

  const animStateRef = useRef({ current: 0, target: 0, velocity: 0, rafId: null });
  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    dragPx: 0,
    wasDragged: false,
  });

  const fetchEligibility = useCallback(async () => {
    if (!isSignedIn) return null;
    const token = await getClerkToken();
    if (!token) throw new Error('Could not get an authentication token.');

    const res = await apiService.getEligibilityStatus(token);
    if (!res.data?.success) {
      throw new Error(res.data?.message || 'Failed to load student verification status.');
    }

    return { token, email: currentUserEmail, eligibility: res.data };
  }, [currentUserEmail, getClerkToken, isSignedIn]);

  useEffect(() => {
    let cancelled = false;
    fetchEligibility()
      .then((result) => {
        if (!result || cancelled) return;
        setClerkToken(result.token);
        setEligibilityEmail(result.email);
        setStudentEligibility(result.eligibility);
        setEligibilityError('');
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('Student eligibility fetch error:', err.message);
        setStudentEligibility(null);
        setEligibilityError(
          'Unable to load student verification status. Student discounts may require verification.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [fetchEligibility]);

  const retryEligibility = async () => {
    setEligibilityLoading(true);
    try {
      const result = await fetchEligibility();
      if (result) {
        setClerkToken(result.token);
        setEligibilityEmail(result.email);
        setStudentEligibility(result.eligibility);
        setEligibilityError('');
      }
    } catch (err) {
      console.warn('Student eligibility fetch error:', err.message);
      setStudentEligibility(null);
      setEligibilityError(
        'Unable to load student verification status. Student discounts may require verification.'
      );
    } finally {
      setEligibilityLoading(false);
    }
  };

  const tickets = ticketCatalogue
    .filter((ticket) =>
      isTCETStudent ? ticket.eligibility.tcetOnly : !ticket.eligibility.tcetOnly
    )
    .sort((a, b) => {
      const ia = PASS_ORDER.indexOf(a.slug);
      const ib = PASS_ORDER.indexOf(b.slug);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });

  const currentStudentEligibility =
    isSignedIn && eligibilityEmail === currentUserEmail ? studentEligibility : null;
  const currentClerkToken =
    isSignedIn && eligibilityEmail === currentUserEmail ? clerkToken : null;
  const isStudentVerified =
    isTCETStudent ||
    (currentStudentEligibility && currentStudentEligibility.status === 'verified');

  const openVerificationModal = async () => {
    if (!isSignedIn) {
      loginWithClerk();
      return;
    }

    const token = await getClerkToken();
    if (!token) {
      setEligibilityError('Unable to verify your session. Please sign in again and retry.');
      return;
    }

    setClerkToken(token);
    setEligibilityEmail(currentUserEmail);
    setDetailModalOpen(false);
    setVerificationModalOpen(true);
  };

  const handleCardClick = (ticket) => {
    setSelectedTicket(ticket);
    setPurchaseError('');
    setPurchaseSuccess(false);
    setCheckoutUrl('');
    setDetailModalOpen(true);
  };

  const handlePurchase = async (ticket) => {
    if (!isSignedIn) {
      loginWithClerk();
      return;
    }

    setPurchaseLoading(true);
    setPurchaseError('');

    try {
      const token = (await getClerkToken({ skipCache: true })) || (await getClerkToken());
      if (!token) {
        loginWithClerk();
        throw new Error('Your session expired. Please sign in again to complete your booking.');
      }

      const idempotencyKey = `esummit_${currentUserEmail}_${ticket.slug}_${Date.now()}`;

      const res = await apiService.createOrder(token, {
        ticketSlug: ticket.slug,
        idempotencyKey,
      });

      if (res.data?.requiresPaymentGateway && res.data?.checkoutUrl) {
        setCheckoutUrl(res.data.checkoutUrl);
        return;
      }

      if (res.data?.success) {
        setPurchaseSuccess(true);
      } else {
        throw new Error(res.data?.message || 'Booking failed.');
      }
    } catch (err) {
      const msg = err.data?.message || err.message || 'Order execution failed.';
      if (msg.toLowerCase().includes('jwt is expired') || msg.toLowerCase().includes('token')) {
        setPurchaseError('Your session expired. Please sign in again.');
      } else {
        setPurchaseError(msg);
      }
      if (err.data?.requireStudentVerification) {
        setVerificationModalOpen(true);
      }
    } finally {
      setPurchaseLoading(false);
    }
  };

  const handleVerificationSuccess = (record) => {
    setStudentEligibility(record);
    retryEligibility();
  };

  // Filter tickets by category tab
  const filteredTickets = tickets.filter((t) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'student') {
      return t.requiresStudentVerification || t.eligibility.tcetOnly;
    }
    if (selectedCategory === 'pitch') {
      return (
        t.slug.includes('open-stage') ||
        t.slug.includes('exhibitor') ||
        t.slug.includes('brand-promotion')
      );
    }
    if (selectedCategory === 'pro') {
      return (
        !t.requiresStudentVerification &&
        !t.eligibility.tcetOnly &&
        !t.slug.includes('open-stage') &&
        !t.slug.includes('exhibitor') &&
        !t.slug.includes('brand-promotion')
      );
    }
    return true;
  });

  // Responsive card step spacing
  useEffect(() => {
    const updateStep = () => {
      setStepWidth(window.innerWidth >= 640 ? 316 : 274);
    };
    updateStep();
    window.addEventListener('resize', updateStep);
    return () => window.removeEventListener('resize', updateStep);
  }, []);

  // Spring animation loop toward activeIndex
  const startSpringTo = useCallback((target) => {
    const state = animStateRef.current;
    state.target = target;
    if (state.rafId) return;

    let lastTime = performance.now();
    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      if (dragRef.current.active) {
        state.rafId = null;
        return;
      }

      const stiffness = 240;
      const damping = 26;
      const force = (state.target - state.current) * stiffness;
      const accel = force - state.velocity * damping;
      state.velocity += accel * dt;
      state.current += state.velocity * dt;

      if (
        Math.abs(state.target - state.current) < 0.0015 &&
        Math.abs(state.velocity) < 0.005
      ) {
        state.current = state.target;
        state.velocity = 0;
        state.rafId = null;
        setRenderProgress(state.target);
        return;
      }

      setRenderProgress(state.current);
      state.rafId = requestAnimationFrame(step);
    };

    state.rafId = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    startSpringTo(activeIndex);
  }, [activeIndex, startSpringTo]);

  useEffect(() => {
    return () => {
      if (animStateRef.current.rafId) {
        cancelAnimationFrame(animStateRef.current.rafId);
      }
    };
  }, []);

  // Reset carousel index smoothly when category or ticket list changes
  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setActiveIndex(0);
    animStateRef.current.current = 0;
    animStateRef.current.target = 0;
    animStateRef.current.velocity = 0;
    setRenderProgress(0);
  };

  useEffect(() => {
    if (activeIndex >= filteredTickets.length && filteredTickets.length > 0) {
      setActiveIndex(0);
      animStateRef.current.current = 0;
      animStateRef.current.target = 0;
      setRenderProgress(0);
    }
  }, [filteredTickets.length, activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (detailModalOpen || verificationModalOpen) return;
      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight' && activeIndex < filteredTickets.length - 1) {
        setActiveIndex((prev) => Math.min(filteredTickets.length - 1, prev + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filteredTickets.length, detailModalOpen, verificationModalOpen]);

  // Pointer/Touch swipe handlers
  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (animStateRef.current.rafId) {
      cancelAnimationFrame(animStateRef.current.rafId);
      animStateRef.current.rafId = null;
    }
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      dragPx: 0,
      wasDragged: false,
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;

    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.wasDragged = true;
    }

    const now = performance.now();
    const dt = now - drag.lastTime;
    if (dt > 0) {
      drag.velocity = (e.clientX - drag.lastX) / dt;
    }
    drag.lastX = e.clientX;
    drag.lastTime = now;

    let resistedDx = dx;
    if (
      (activeIndex === 0 && dx > 0) ||
      (activeIndex === filteredTickets.length - 1 && dx < 0)
    ) {
      resistedDx = dx * 0.32;
    }

    drag.dragPx = resistedDx;
    const effective = activeIndex - resistedDx / stepWidth;
    animStateRef.current.current = effective;
    setRenderProgress(effective);
  };

  const finishDrag = () => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;

    const dx = drag.dragPx;
    const vel = drag.velocity;
    let nextIndex = activeIndex;

    if (dx < -45 || vel < -0.35) {
      nextIndex = Math.min(filteredTickets.length - 1, activeIndex + 1);
    } else if (dx > 45 || vel > 0.35) {
      nextIndex = Math.max(0, activeIndex - 1);
    }

    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    } else {
      startSpringTo(activeIndex);
    }

    window.setTimeout(() => {
      dragRef.current.wasDragged = false;
    }, 60);
  };

  const activeFilterConfig = FILTERS.find((f) => f.id === selectedCategory) || FILTERS[0];

  return (
    <div
      className="relative min-h-screen text-[#131014] font-sans pt-24 sm:pt-28 pb-16 overflow-x-hidden"
      style={{
        background:
          'radial-gradient(circle at 12% 14%, rgba(252,239,241,0.85) 0%, transparent 45%), radial-gradient(circle at 86% 24%, rgba(247,228,231,0.85) 0%, transparent 48%), linear-gradient(160deg, rgba(251,242,244,0.88) 0%, rgba(247,231,234,0.88) 52%, rgba(245,227,231,0.88) 100%)',
      }}
    >
      {/* Orbital Rings & Moving Dots Backdrop */}
      <OrbitalBackdrop />

      <div className="relative z-10 max-w-6xl mx-auto px-4 flex flex-col items-center">
        {/* User Auth & Student Eligibility Status Bar */}
        <div className="mb-4 text-center">
          {!isLoaded ? (
            <div className="h-10 w-48 bg-white/60 animate-pulse rounded-full mx-auto" />
          ) : isSignedIn ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white shadow-sm text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-[#0E2044]">
                  Signed in as <strong>{currentUserEmail}</strong>
                </span>
              </div>

              {isTCETStudent ? (
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" /> TCET Student (Free Pass Eligible)
                </span>
              ) : isStudentVerified ? (
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                  <GraduationCap className="w-3.5 h-3.5" /> Student Verified (
                  {currentStudentEligibility?.institution || 'Enrolled'})
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openVerificationModal}
                  className="redBg text-white px-3 py-1 rounded-full font-bold hover:opacity-95 transition-opacity flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5" /> Verify Student Status for Discounts
                </button>
              )}
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white shadow-sm text-xs text-gray-600">
              <span>Have an institutional account?</span>
              <button
                type="button"
                onClick={loginWithClerk}
                className="font-bold text-[#C0202A] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Sign In to unlock student rates <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* TCET Exclusive Banner */}
        {isTCETStudent && (
          <div className="mb-4 max-w-2xl w-full mx-auto p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-950 backdrop-blur-sm">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold block text-sm">Verified TCET Student Account</span>
              Your authenticated <strong>@tcetmumbai.in</strong> email grants you 100% complimentary
              access. Non-TCET passes are hidden.
            </div>
          </div>
        )}

        {/* Eligibility Fetch Error + Retry */}
        {eligibilityError && (
          <div className="max-w-2xl w-full mx-auto mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4 text-xs text-amber-900">
            <span>{eligibilityError}</span>
            <button
              type="button"
              onClick={retryEligibility}
              disabled={eligibilityLoading}
              className="shrink-0 redBg text-white px-4 py-2 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {eligibilityLoading ? 'Retrying…' : 'Retry'}
            </button>
          </div>
        )}

        {/* Swipeable Hanging ID Card Carousel */}
        {filteredTickets.length === 0 ? (
          <div className="text-center py-16 text-gray-500 text-sm">
            No tickets found in this category.
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className="w-full pt-[156px] sm:pt-[166px]">
              <div
                className="relative w-full h-[460px] sm:h-[484px] touch-pan-y cursor-grab active:cursor-grabbing overflow-visible"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                onPointerLeave={() => {
                  if (dragRef.current.active) finishDrag();
                }}
              >
                {/* Desktop Prev/Next Buttons */}
                {filteredTickets.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => activeIndex > 0 && setActiveIndex(activeIndex - 1)}
                      disabled={activeIndex === 0}
                      aria-label="Previous pass"
                      className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm border border-[#111834]/12 text-[#111834] shadow-sm hover:bg-white transition-all absolute left-[calc(50%-225px)] lg:left-[calc(50%-235px)] top-1/2 -translate-y-1/2 z-30 disabled:opacity-0 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        activeIndex < filteredTickets.length - 1 &&
                        setActiveIndex(activeIndex + 1)
                      }
                      disabled={activeIndex === filteredTickets.length - 1}
                      aria-label="Next pass"
                      className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm border border-[#111834]/12 text-[#111834] shadow-sm hover:bg-white transition-all absolute right-[calc(50%-225px)] lg:right-[calc(50%-235px)] top-1/2 -translate-y-1/2 z-30 disabled:opacity-0 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {filteredTickets.map((t, idx) => {
                  const rel = idx - renderProgress;
                  if (Math.abs(rel) > 1.85) return null;

                  const theme = getPassTheme(t);
                  const requiresVerification = t.requiresStudentVerification && !isStudentVerified;
                  const x = lerpRange(
                    rel,
                    [-2, -1, 0, 1, 2],
                    [-stepWidth * 1.85, -stepWidth, 0, stepWidth, stepWidth * 1.85]
                  );
                  const y = lerpRange(rel, [-2, -1, 0, 1, 2], [44, 22, 0, 22, 44]);
                  const rotate = lerpRange(rel, [-2, -1, 0, 1, 2], [-10, -5.5, 0, 5.5, 10]);
                  const scale = lerpRange(rel, [-2, -1, 0, 1, 2], [0.86, 0.93, 1, 0.93, 0.86]);
                  const opacity = lerpRange(rel, [-2, -1, 0, 1, 2], [0, 0.48, 1, 0.48, 0]);
                  const zIndex = 20 - Math.round(Math.abs(rel) * 5);

                  const lanyardOpacity = lerpRange(
                    rel,
                    [-0.85, -0.35, 0, 0.35, 0.85],
                    [0, 0.55, 1, 0.55, 0]
                  );
                  const lanyardSwing = lerpRange(rel, [-1, 0, 1], [6, 0, -6]);

                  const discountPct =
                    t.originalPrice && t.originalPrice > t.price
                      ? Math.round(((t.originalPrice - t.price) / t.originalPrice) * 100)
                      : 0;

                  return (
                    <article
                      key={t.slug}
                      onClick={() => {
                        if (dragRef.current.wasDragged) return;
                        if (idx === activeIndex) {
                          handleCardClick(t);
                        } else {
                          setActiveIndex(idx);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (idx === activeIndex) handleCardClick(t);
                          else setActiveIndex(idx);
                        }
                      }}
                      tabIndex={idx === activeIndex ? 0 : -1}
                      role="button"
                      aria-label={`Select ${t.name}`}
                      style={{
                        transform: `translate3d(calc(-50% + ${x}px), ${y}px, 0) rotate(${rotate}deg) scale(${scale})`,
                        opacity,
                        zIndex,
                        pointerEvents: Math.abs(rel) > 1.45 ? 'none' : 'auto',
                      }}
                      className="absolute top-0 left-1/2 w-[274px] sm:w-[304px] select-none cursor-pointer focus:outline-none"
                    >
                      {/* Attached Gray Ribbon Lanyard moving & swinging with this card */}
                      <div
                        style={{
                          opacity: lanyardOpacity,
                          transform: `translateX(-50%) rotate(${lanyardSwing}deg)`,
                          transformOrigin: 'bottom center',
                        }}
                        className="absolute left-1/2 -top-[156px] sm:-top-[166px] z-30 pointer-events-none"
                      >
                        <LanyardStrap />
                      </div>

                      {/* Colored Top Crescent Cap */}
                      <div
                        className="relative rounded-[28px] pt-[7px] shadow-[0_24px_54px_-12px_rgba(17,24,52,0.18)]"
                        style={{ backgroundColor: theme.accent }}
                      >
                        {/* White ID Card Surface */}
                        <div className="bg-white rounded-[26px] px-5 sm:px-6 pt-5 pb-5 sm:pb-6 flex flex-col min-h-[430px] sm:min-h-[454px]">
                          {/* Punched Lanyard Slot */}
                          <div className="w-[58px] sm:w-[62px] h-[10px] sm:h-[11px] rounded-full bg-[#E6D6D8] mx-auto mb-4 sm:mb-5 shadow-[inset_0_1px_3px_rgba(17,24,52,0.16)]" />

                          {/* Kicker + Optional Student ID Req indicator */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className="text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.09em] uppercase leading-none"
                              style={{ color: theme.accent }}
                            >
                              {t.tag || theme.tagFallback}
                            </span>
                            {requiresVerification && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                                <Lock className="w-3 h-3" /> Student ID Req.
                              </span>
                            )}
                          </div>

                          {/* Pass Name */}
                          <h2 className="timesNewRoman text-[25px] sm:text-[28px] font-bold text-[#111834] leading-[1.12] tracking-[-0.01em] mb-2">
                            {t.name}
                          </h2>

                          {/* Short Description */}
                          <p className="text-[13px] sm:text-[13.5px] text-[#2B334D] leading-[1.42] mb-3.5 sm:mb-4 min-h-[36px] line-clamp-2">
                            {t.shortDescription || t.description}
                          </p>

                          {/* Price */}
                          <div className="mb-3.5 sm:mb-4">
                            <div className="text-[38px] sm:text-[42px] font-extrabold text-[#111834] leading-none tracking-tight tabular-nums">
                              {t.price === 0 ? 'Free' : `₹${t.price.toLocaleString('en-IN')}`}
                            </div>
                            <div className="mt-1.5 flex items-center gap-1.5 text-[12.5px] sm:text-[13px] tabular-nums">
                              {discountPct > 0 && (
                                <>
                                  <span
                                    className="line-through font-medium"
                                    style={{ color: theme.accent }}
                                  >
                                    ₹{t.originalPrice.toLocaleString('en-IN')}
                                  </span>
                                  <span className="font-bold" style={{ color: theme.accent }}>
                                    {discountPct}% OFF
                                  </span>
                                </>
                              )}
                              {t.price > 0 && (
                                <span className="text-[#5A6073]">/ attendee</span>
                              )}
                            </div>
                          </div>

                          {/* 3 Dashed-Divider Inclusions */}
                          <ul className="flex-1 flex flex-col justify-start">
                            {t.inclusions &&
                              t.inclusions.slice(0, 3).map((inc, i) => (
                                <li
                                  key={i}
                                  className="py-2 sm:py-2.5 text-[13px] sm:text-[13.5px] font-medium text-[#1A213C] leading-[1.35] border-t border-dashed border-[#CFD3DF] flex items-start gap-2"
                                >
                                  <Check
                                    className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80"
                                    style={{ color: theme.accent }}
                                  />
                                  <span className="line-clamp-2">{inc}</span>
                                </li>
                              ))}
                          </ul>

                          {/* Primary Action CTA */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (dragRef.current.wasDragged) return;
                              if (idx !== activeIndex) setActiveIndex(idx);
                              handleCardClick(t);
                            }}
                            className="mt-4 sm:mt-5 w-full py-3 sm:py-3.5 px-5 rounded-[16px] text-white font-bold text-[14px] sm:text-[14.5px] tracking-[0.01em] transition-transform duration-150 active:scale-[0.98] hover:brightness-105 whitespace-nowrap cursor-pointer"
                            style={{ backgroundColor: theme.accent }}
                          >
                            View Inclusions &amp; Book
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Pagination Dots */}
            {filteredTickets.length > 1 && (
              <div
                className="flex items-center justify-center gap-2 mt-2 mb-5 z-20"
                role="tablist"
                aria-label="Pass pagination"
              >
                {filteredTickets.map((t, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View ${t.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className="py-2 px-0.5 flex items-center justify-center cursor-pointer rounded-full"
                    >
                      <span
                        className="block h-[6px] rounded-full transition-all duration-300"
                        style={{
                          width: isActive ? '26px' : '6px',
                          backgroundColor: isActive ? activeFilterConfig.dotColor : '#B4B7C2',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4 Category Filter Buttons (Only shown for non-TCET users who see full catalogue) */}
        {!isTCETStudent && tickets.length > 1 && (
          <nav aria-label="Pass category filters" className="w-full max-w-[400px] sm:max-w-[430px] mx-auto z-20">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {FILTERS.map((filter) => {
                const isActive = selectedCategory === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => handleCategorySelect(filter.id)}
                    aria-pressed={isActive}
                    className="min-h-[44px] px-3 py-2.5 rounded-full text-[13px] sm:text-[13.5px] font-bold tracking-[-0.01em] transition-all duration-200 backdrop-blur-[6px] whitespace-nowrap cursor-pointer active:scale-[0.98]"
                    style={{
                      backgroundColor: isActive ? filter.activeBg : filter.inactiveBg,
                      border: `1.5px solid ${
                        isActive ? filter.activeBorder : filter.inactiveBorder
                      }`,
                      color: isActive ? filter.activeText : filter.inactiveText,
                      boxShadow: isActive ? '0 6px 16px -4px rgba(17, 24, 52, 0.1)' : 'none',
                    }}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      {/* Reusable Floating Ticket Details Modal */}
      <TicketDetailModal
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setCheckoutUrl('');
        }}
        ticket={selectedTicket}
        onPurchase={handlePurchase}
        onOpenVerification={openVerificationModal}
        isStudentVerified={isStudentVerified}
        isTCETStudent={isTCETStudent}
        purchaseLoading={purchaseLoading}
        purchaseError={purchaseError}
        purchaseSuccess={purchaseSuccess}
        checkoutUrl={checkoutUrl}
        onClearCheckoutUrl={() => setCheckoutUrl('')}
      />

      {/* Student Eligibility Verification Modal */}
      <StudentVerificationModal
        isOpen={verificationModalOpen}
        onClose={() => setVerificationModalOpen(false)}
        onSuccess={handleVerificationSuccess}
        clerkToken={currentClerkToken}
        currentEmail={currentUserEmail}
      />
    </div>
  );
};

export default TicketsPage;
