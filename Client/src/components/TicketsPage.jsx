import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { tickets as ticketCatalogue } from '../data/tickets';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Lock,
  GraduationCap,
  ChevronRight,
  Check
} from 'lucide-react';
import TicketDetailModal from './TicketDetailModal';
import StudentVerificationModal from './StudentVerificationModal';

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

  // Modals state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const [clerkToken, setClerkToken] = useState(null);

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
        setEligibilityError('Unable to load student verification status. Student discounts may require verification.');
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
      setEligibilityError('Unable to load student verification status. Student discounts may require verification.');
    } finally {
      setEligibilityLoading(false);
    }
  };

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
      // Always request a fresh, unexpired token from Clerk before booking
      const token = await getClerkToken({ skipCache: true }) || (await getClerkToken());
      if (!token) {
        loginWithClerk();
        throw new Error('Your session expired. Please sign in again to complete your booking.');
      }

      // Generate idempotency key for this order attempt
      const idempotencyKey = `esummit_${currentUserEmail}_${ticket.slug}_${Date.now()}`;

      const res = await apiService.createOrder(token, {
        ticketSlug: ticket.slug,
        idempotencyKey,
      });

      if (res.data?.requiresPaymentGateway && res.data?.checkoutUrl) {
        // Render the quick registration widget embedded directly inside the modal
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
      return t.slug.includes('open-stage') || t.slug.includes('exhibitor');
    }
    if (selectedCategory === 'pro') {
      return !t.requiresStudentVerification && !t.eligibility.tcetOnly;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#E8DDDC] text-[#131014] font-sans pb-24 pt-[11vh]">
      {/* Top Banner / Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/70 backdrop-blur border border-white rounded-full text-xs font-bold text-red-600 uppercase tracking-widest shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> Official Delegate Registration
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black timesNewRoman text-[#0E2044] tracking-tight">
            Choose Your Summit Pass
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto">
            Experience 2 power-packed days of founder keynotes, startup expos, investor pitching, and high-impact networking at E-Summit '27.
          </p>

          {/* User Status Bar */}
          <div className="pt-3">
            {!isLoaded ? (
              <div className="h-10 w-48 bg-white/50 animate-pulse rounded-full mx-auto" />
            ) : isSignedIn ? (
              <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white/80 backdrop-blur-md px-5 py-2 rounded-2xl border border-white shadow-sm text-xs">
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
                    <GraduationCap className="w-3.5 h-3.5" /> Student Verified ({currentStudentEligibility?.institution || 'Enrolled'})
                  </span>
                ) : (
                  <button
                    onClick={openVerificationModal}
                    className="redBg text-white px-3 py-1 rounded-full font-bold hover:opacity-95 transition-opacity flex items-center gap-1 shadow-sm"
                  >
                    <GraduationCap className="w-3.5 h-3.5" /> Verify Student Status for Discounts
                  </button>
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white shadow-sm text-xs text-gray-600">
                <span>Have an institutional account?</span>
                <button
                  onClick={loginWithClerk}
                  className="font-bold text-[#C0202A] hover:underline flex items-center gap-1"
                >
                  Sign In to unlock student rates <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs (Only shown for non-TCET users who see full catalogue) */}
        {!isTCETStudent && tickets.length > 1 && (
          <div className="flex justify-center mt-8">
            <div className="inline-flex p-1.5 bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-sm gap-1 overflow-x-auto max-w-full">
              {[
                { id: 'all', label: 'All Passes' },
                { id: 'student', label: 'Student Discounted' },
                { id: 'pro', label: 'Professional & VIP' },
                { id: 'pitch', label: 'Pitching & Showcase' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${selectedCategory === tab.id
                    ? 'navyBg text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TCET Exclusive Banner */}
        {isTCETStudent && (
          <div className="mt-8 max-w-2xl mx-auto p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-950 backdrop-blur-sm">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold block text-sm">Verified TCET Student Account</span>
              Your authenticated <strong>@tcetmumbai.in</strong> email grants you 100% complimentary access. Non-TCET passes are hidden.
            </div>
          </div>
        )}

        {eligibilityError && (
          <div className="max-w-2xl mx-auto mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-4 text-xs text-amber-900">
            <span>{eligibilityError}</span>
            <button
              onClick={retryEligibility}
              disabled={eligibilityLoading}
              className="shrink-0 redBg text-white px-4 py-2 rounded-xl font-bold hover:opacity-90 disabled:opacity-50"
            >
              {eligibilityLoading ? 'Retrying…' : 'Retry'}
            </button>
          </div>
        )}

        {/* Ticket Cards Grid */}
        {filteredTickets.length === 0 ? (
          <div className="text-center py-16 text-gray-500 text-sm">
            No tickets found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-10">
            {filteredTickets.map((t) => {
              const requiresVerification = t.requiresStudentVerification && !isStudentVerified;
              const isTCETPass = t.eligibility.tcetOnly;

              return (
                <div
                  key={t.slug}
                  onClick={() => handleCardClick(t)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(t); }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Select ${t.name}`}
                  className={`group relative flex flex-col justify-between bg-[#FDFDFE] border rounded-3xl p-6 sm:p-7 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#C0202A] ${t.slug === 'brand-promotion-pass' ? 'lg:col-start-2' : ''
                    } ${isTCETPass
                      ? 'border-emerald-300 ring-2 ring-emerald-500/20'
                      : t.tag?.includes('Popular')
                        ? 'border-red-300 ring-2 ring-red-500/20'
                        : 'border-gray-200'
                    }`}
                >
                  {/* Top Tag & Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${isTCETPass
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : t.tag?.includes('Popular')
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-gray-100 text-gray-700 border-gray-200'
                      }`}>
                      {t.tag || 'Official Pass'}
                    </span>

                    {requiresVerification && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                        <Lock className="w-3 h-3" /> Student ID Req.
                      </span>
                    )}
                  </div>

                  {/* Name & Pricing */}
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold timesNewRoman text-[#0E2044] group-hover:text-[#C0202A] transition-colors leading-tight mb-2">
                      {t.name}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-4">
                      {t.shortDescription || t.description}
                    </p>

                    <div className="flex items-baseline gap-2 my-3 flex-wrap">
                      {t.originalPrice && t.originalPrice > t.price && (
                        <span className="text-sm sm:text-base font-semibold text-gray-400 line-through">
                          ₹{t.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#0E2044] tracking-tight">
                        {t.price === 0 ? 'Free' : `₹${t.price.toLocaleString('en-IN')}`}
                      </span>
                      {t.price > 0 && (
                        <span className="text-[11px] text-gray-500 font-medium">{t.price === 8000 ? "/brand" : "/attendee"}  </span>
                      )}
                      {t.originalPrice && t.originalPrice > t.price && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/90 px-1.5 py-0.5 rounded border border-emerald-300">
                          {Math.round(((t.originalPrice - t.price) / t.originalPrice) * 100)}% OFF
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inclusions Snippet */}
                  <div className="border-t border-gray-100 pt-4 mt-2 space-y-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                      Highlighted Benefits
                    </span>
                    {t.inclusions && t.inclusions.slice(0, 3).map((inc, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{inc}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Card Footer */}
                  <div className="mt-6 pt-3 flex items-center justify-between text-xs font-bold text-[#C0202A] group-hover:translate-x-1 transition-transform">
                    <span>View Inclusions &amp; Book</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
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
