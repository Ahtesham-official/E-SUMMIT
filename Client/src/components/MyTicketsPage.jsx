import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { Ticket as TicketIcon, Calendar, MapPin, Clock, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyTicketsPage = () => {
  const { isSignedIn, currentUserName, currentUserEmail, getClerkToken, loginWithClerk } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchTickets = async () => {
      if (!isSignedIn) {
        setTickets([]);
        setError('');
        setWarning('');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      setWarning('');
      try {
        const token = await getClerkToken({ skipCache: true }) || await getClerkToken();
        if (!token) throw new Error('Your session expired. Please sign in again.');

        const res = await apiService.getMyTickets(token);
        if (!res.data?.success || !Array.isArray(res.data.data)) {
          throw new Error(res.data?.message || 'Unable to load your passes.');
        }
        if (!cancelled) {
          setTickets(res.data.data);
          setWarning(res.data.warning || '');
        }
      } catch (err) {
        if (!cancelled) {
          setTickets([]);
          setError(err.message || 'Unable to load your passes right now.');
          setWarning('');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchTickets();
    return () => {
      cancelled = true;
    };
  }, [currentUserEmail, getClerkToken, isSignedIn, refreshKey]);

  return (
    <div className="min-h-screen bg-[#E8DDDC] text-[#131014] font-sans pb-16">
      {/* Main Body */}
      <div className="pt-[14vh] px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="presented-by text-red-600 font-bold tracking-widest text-xs uppercase">REGISTERED PASSES</span>
          <h1 className="timesNewRoman text-3xl sm:text-4xl md:text-5xl text-[#0E2044] font-bold mt-1">
            My E-Summit Passes
          </h1>
          <p className="text-gray-600 text-sm max-w-md mx-auto mt-2">
            View the passes registered to your account. Check your confirmation email for your KonfHub ticket.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <RefreshCw className="w-8 h-8 text-[#C0202A] animate-spin" />
            <span className="text-sm font-semibold text-[#0E2044]">Loading your delegate pass...</span>
          </div>
        ) : !isSignedIn ? (
          <div className="bg-white/80 backdrop-blur border border-white p-8 rounded-2xl text-center space-y-4 shadow-lg max-w-md mx-auto">
            <TicketIcon className="w-12 h-12 text-gray-400 mx-auto" />
            <h3 className="text-xl font-bold text-[#0E2044]">Sign In to View Your Passes</h3>
            <p className="text-sm text-gray-600">Sign in with the account you used to register.</p>
            <button
              onClick={loginWithClerk}
              className="redBg text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Sign In
            </button>
          </div>
        ) : error ? (
          <div className="bg-white/80 backdrop-blur border border-red-200 p-8 rounded-2xl text-center space-y-3 shadow-lg max-w-md mx-auto">
            <h3 className="text-xl font-bold text-[#0E2044]">Could Not Load Passes</h3>
            <p className="text-sm text-gray-600">{error}</p>
            <button
              onClick={() => setRefreshKey((key) => key + 1)}
              className="redBg text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Try Again
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-white/80 backdrop-blur border border-white p-8 rounded-2xl text-center space-y-4 shadow-lg max-w-md mx-auto">
            <TicketIcon className="w-12 h-12 text-gray-400 mx-auto" />
            <h3 className="text-xl font-bold text-[#0E2044]">No Registered Pass Found</h3>
            <p className="text-sm text-gray-600">You haven't registered for E-Summit '27 yet.</p>
            <button
              onClick={() => navigate('/tickets')}
              className="redBg text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Register Now &gt;
            </button>
          </div>
        ) : (
          <>
            {warning && (
              <p className="mb-6 text-center text-sm text-amber-800" role="status">
                {warning}
              </p>
            )}
            <div className="space-y-8">
              {tickets.map((tkt) => (
                <div key={tkt._id} className="relative bg-[#FDFDFE] border border-gray-200 rounded-3xl shadow-xl overflow-hidden max-w-2xl mx-auto">
                  {/* Header Banner */}
                  <div className="navyBg text-white p-6 sm:p-8 relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1 z-10">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-red-600/30 text-red-200 border border-red-500/40 text-xs font-bold uppercase rounded-full tracking-wider">
                          {tkt.ticketName}
                        </span>
                        <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                          tkt.status === 'active' ? 'bg-green-500/20 text-green-300 border border-green-400/40' : 'bg-gray-500/20 text-gray-300'
                        }`}>
                          REGISTERED
                        </span>
                      </div>
                      <h2 className="timesNewRoman text-2xl sm:text-3xl font-bold text-white pt-1">
                        E-SUMMIT '27
                      </h2>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start justify-between gap-8 bg-[#F7F6F7]">
                    {/* Event & Attendee Info */}
                    <div className="space-y-4 w-full">
                      <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">DELEGATE NAME</span>
                        <h3 className="text-xl font-bold text-[#0E2044]">{currentUserName || 'Registered Delegate'}</h3>
                        <p className="text-xs text-gray-500">{currentUserEmail}</p>
                      </div>

                      <div className="space-y-2 text-xs sm:text-sm text-gray-700 font-medium">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#C0202A]" />
                          <span>21st &amp; 22nd January 2027</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#C0202A]" />
                          <span>TCET Campus, Kandivali, Mumbai</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#C0202A]" />
                          <span>Entry Gates Open: 08:30 AM</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 shrink-0">
                      <TicketIcon className="w-6 h-6 text-[#C0202A]" />
                      <div>
                        <span className="text-xs text-gray-400 block">PASS PRICE</span>
                        <span className="font-bold text-[#0E2044]">
                          {tkt.price === 0 ? 'Free' : `${tkt.currency} ${tkt.price}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ticket Footer */}
                  <div className="bg-gray-100 px-6 py-3 border-t border-gray-200 flex justify-between items-center text-[11px] text-gray-500">
                    <span>Issued by EDIC E-Summit TCET</span>
                    <span>Non-transferable • Bring College/Govt ID</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyTicketsPage;
