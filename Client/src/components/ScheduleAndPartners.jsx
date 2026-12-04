import React, { useState } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xeakjlnp';

const ScheduleAndPartners = ({ onRegisterClick }) => {
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    organization: '',
    email: '',
    phone: '',
    tier: 'Sponsor',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.errors?.[0]?.message || 'Failed to submit inquiry. Please try again.');
      }

      setSubmitted(true);
      setFormData({
        name: '',
        organization: '',
        email: '',
        phone: '',
        tier: 'Sponsor',
        message: '',
      });
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setPartnerModalOpen(false);
    setSubmitted(false);
    setSubmitError('');
  };

  return (
    <section
      id="schedule"
      className="w-full bg-[#E8DDDC] flex flex-col justify-center px-6 sm:px-10 md:px-16 py-16 md:py-24 border-t border-gray-200"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
        {/* Left Side - Partners */}
        <div className="space-y-8">
          <div id="partners">
            <p className="text-xs sm:text-sm font-semibold tracking-widest text-gray-400 mb-2">
              05 / PARTNERS
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0E2044] mb-6 md:mb-8">
              OUR PARTNERS
            </h2>

            {/* Stylish Big TBA Display */}
            <div className="relative overflow-hidden rounded-2xl border border-[#0E2044]/15 bg-gradient-to-br from-white/70 via-[#F7F6F7]/80 to-[#E0B09D]/30 px-8 py-10 mb-6 md:mb-8 text-center shadow-sm">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C0202A]/10 text-[#C0202A] text-[10px] font-bold uppercase tracking-[0.22em] mb-3">
                <Sparkles className="w-3 h-3" />
                <span>2027 Lineup</span>
              </div>
              <div className="timesNewRoman text-5xl sm:text-6xl md:text-7xl font-black tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-[#0E2044] via-[#1b356b] to-[#C0202A] select-none">
                TBA
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#0E2044]/65 font-medium tracking-wide">
                Sponsors &amp; Partners to be announced soon
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPartnerModalOpen(true)}
              className="w-full border border-[#0E2044]/30 text-[#0E2044] font-bold py-3.5 md:py-4 rounded-xl text-sm md:text-base hover:bg-[#0E2044] hover:text-white transition-all cursor-pointer"
            >
              BECOME A PARTNER -&gt;
            </button>
          </div>
        </div>

        {/* Right Side - CTA Card */}
        <div className="bg-gradient-to-br from-[#d6c4c3] to-[#E0B09D] p-8 sm:p-10 md:p-12 rounded-xl shadow-inner relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none text-9xl">🌊</div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0E2044] mb-4 relative z-10 leading-tight">
            READY TO BUILD<br />WHAT&apos;S NEXT?
          </h2>
          <button
            onClick={onRegisterClick}
            className="mt-4 md:mt-6 bg-red-600 text-white px-6 md:px-8 py-3 rounded text-sm font-semibold hover:bg-red-700 transition-colors relative z-10 shadow-lg cursor-pointer"
          >
            REGISTER NOW -&gt;
          </button>
        </div>
      </div>

      {/* Sponsor / Partner Inquiry Modal (Formspree) */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className="relative w-full max-w-lg bg-[#FDFDFE] border border-gray-200 rounded-2xl shadow-2xl overflow-hidden text-[#131014]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="partner-modal-title"
          >
            <div className="navyBg px-6 py-5 text-white flex justify-between items-center">
              <div>
                <span className="text-[#E0B09D] text-xs font-bold tracking-widest uppercase">
                  E-SUMMIT &apos;27 Sponsorship
                </span>
                <h3 id="partner-modal-title" className="text-2xl font-bold timesNewRoman leading-tight">
                  Become a Sponsor / Partner
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close partner form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 bg-[#F7F6F7]">
              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-[#0E2044] timesNewRoman">
                    Inquiry Received!
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto">
                    Thank you for your interest in partnering with TCET E-Summit &apos;27. Our partnerships team will reach out shortly.
                  </p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="navyBg text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Rohan Mehta"
                        className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                        Organization *
                      </label>
                      <input
                        type="text"
                        name="organization"
                        required
                        value={formData.organization}
                        onChange={handleChange}
                        placeholder="Company / Brand"
                        className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                      Partnership Type
                    </label>
                    <select
                      name="tier"
                      value={formData.tier}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A]"
                    >
                      <option value="Title Sponsor">Title Sponsor</option>
                      <option value="Sponsor">Event Sponsor</option>
                      <option value="Ecosystem Partner">Ecosystem / Community Partner</option>
                      <option value="Media Partner">Media Partner</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0E2044] uppercase tracking-wider mb-1">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={3}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us how you'd like to collaborate..."
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#C0202A] resize-none"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 redBg text-white py-2.5 rounded-xl text-xs font-bold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Partnership Inquiry</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ScheduleAndPartners;
