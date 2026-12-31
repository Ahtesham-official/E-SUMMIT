import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, MapPin } from 'lucide-react';
import BackgroundRibbon from '../assets/Images/ESUMMIT-RIBBON.png';
import Calender from '../assets/Images/calendar.svg';
import WavySummitBand from './WavySummitBand';

const Hero = ({ animate, onRegisterClick }) => {
  const ribbonRef = useRef(null);
  const labelRef = useRef(null);
  const titleRef = useRef(null);
  const taglineRef = useRef(null);
  const metaRef = useRef(null);
  const descRef = useRef(null);
  const buttonsRef = useRef(null);

  useEffect(() => {
    if (!animate) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      ribbonRef.current,
      { x: '30%', y: '80%', opacity: 0, rotate: -20, scale: 0.8 },
      { x: '25%', y: '18%', opacity: 1, rotate: -12, scale: 1, duration: 1.1, ease: 'power4.out' },
      0
    )
      .fromTo(labelRef.current, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0.15)
      .fromTo(titleRef.current, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.3)
      .fromTo(taglineRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0.45)
      .fromTo(metaRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.58)
      .fromTo(descRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.68)
      .fromTo(buttonsRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.78);
  }, [animate]);

  return (
    <>
      {/* ==================== MOBILE VIEW ONLY (< 768px) ==================== */}
      <section
        id="hero-mobile"
        className="md:hidden relative w-full min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F7EEEF] via-[#F4E8EA] to-[#E8DDDC] text-[#081B3E] pt-[76px] pb-8"
      >
        {/* Animated Concentric Orbital Systems Background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg
            viewBox="0 0 360 360"
            className="absolute top-12 -left-32 w-[300px] h-[300px] opacity-45"
            fill="none"
          >
            <g className="animate-orbit-medium" style={{ transformOrigin: '180px 180px' }}>
              <circle cx="180" cy="180" r="88" stroke="#D9A7AD" strokeWidth="1" strokeDasharray="5 6" />
              <circle cx="268" cy="180" r="3.5" fill="#D98B94" fillOpacity="0.75" />
            </g>
            <g className="animate-orbit-slow" style={{ transformOrigin: '180px 180px' }}>
              <circle cx="180" cy="180" r="142" stroke="#D9A7AD" strokeOpacity="0.65" strokeWidth="1" />
              <circle cx="180" cy="38" r="4" fill="#C81D25" fillOpacity="0.35" />
              <circle cx="57" cy="251" r="2.5" fill="#081B3E" fillOpacity="0.22" />
            </g>
          </svg>

          <svg
            viewBox="0 0 260 260"
            className="absolute top-14 -right-14 w-[210px] h-[210px] opacity-80"
            fill="none"
          >
            <circle cx="130" cy="130" r="20" fill="#E6B2B8" fillOpacity="0.55" />
            <g className="animate-orbit-inner" style={{ transformOrigin: '130px 130px' }}>
              <circle cx="130" cy="130" r="46" stroke="#DF9FA6" strokeWidth="1.2" />
              <circle cx="176" cy="130" r="3.2" fill="#D11D27" fillOpacity="0.45" />
            </g>
            <g className="animate-orbit-medium" style={{ transformOrigin: '130px 130px' }}>
              <circle cx="130" cy="130" r="80" stroke="#DF9FA6" strokeOpacity="0.75" strokeWidth="1.2" strokeDasharray="5 6" />
              <circle cx="176" cy="64" r="4.5" fill="#D98B94" fillOpacity="0.85" />
              <circle cx="62" cy="172" r="2.5" fill="#081B3E" fillOpacity="0.25" />
            </g>
          </svg>

          <svg
            viewBox="0 0 280 280"
            className="absolute top-[255px] -right-20 w-[230px] h-[230px] opacity-75"
            fill="none"
          >
            <circle cx="140" cy="140" r="22" fill="#E6B2B8" fillOpacity="0.55" />
            <g className="animate-orbit-inner" style={{ transformOrigin: '140px 140px' }}>
              <circle cx="140" cy="140" r="54" stroke="#DF9FA6" strokeWidth="1.2" />
              <circle cx="140" cy="86" r="3.2" fill="#D98B94" fillOpacity="0.85" />
            </g>
            <g className="animate-orbit-medium" style={{ transformOrigin: '140px 140px' }}>
              <circle cx="140" cy="140" r="92" stroke="#DF9FA6" strokeOpacity="0.75" strokeWidth="1.2" strokeDasharray="5 6" />
              <circle cx="219" cy="92" r="4" fill="#D11D27" fillOpacity="0.4" />
            </g>
            <g className="animate-orbit-slow" style={{ transformOrigin: '140px 140px' }}>
              <circle cx="140" cy="140" r="130" stroke="#DF9FA6" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="4 7" />
              <circle cx="48" cy="232" r="3" fill="#081B3E" fillOpacity="0.22" />
            </g>
          </svg>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 w-full px-5 pt-4 pb-3">
          <p className="text-[12px] font-bold tracking-[0.22em] text-[#D11D27] uppercase mb-1.5">
            AXIOS EDIC TCET PRESENTS
          </p>

          <h1 className="font-display text-[64px] min-[380px]:text-[70px] font-extrabold tracking-[-0.02em] leading-[0.88] text-[#081B3E] uppercase">
            E-SUMMIT<span className="text-[#D11D27]">&apos;27</span>
          </h1>

          <p className="mt-3 max-w-[330px] text-[15px] leading-[1.45] text-[#4A5568] font-normal">
            A platform where ideas spark, people connect and impact drives the future.
          </p>

          <div className="mt-3 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full bg-white/75 border border-[#0E2044]/10 px-3.5 py-1.5 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E2044]/80">
                Event Coordinated by
              </span>
            </div>
            <img
              src="/Sponsors/startappguru.png"
              alt="StartApp Guru"
              className="h-52 w-auto object-contain"
            />
          </div>
        </div>

        {/* Curvy Moving Gray Banner: PEOPLE ✦ IMPACT ✦ IDEAS */}
        <div aria-label="Summit themes banner" className="relative z-20 w-full my-1">
          <WavySummitBand />
        </div>

        {/* Perforated Deep Navy Ticket Card */}
        <div className="relative z-10 w-full px-5 pt-2">
          <div
            className="relative text-white"
            style={{ filter: 'drop-shadow(0 22px 34px rgba(8, 27, 62, 0.34))' }}
          >
            {/* Upper Ticket Body */}
            <div className="rounded-t-[24px] bg-[#081B3E] px-5 pt-5 pb-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-[15px] font-bold tracking-[0.03em] text-white uppercase whitespace-nowrap">
                  TCET&apos;S E-SUMMIT&apos;27
                </span>
                <span className="text-[11.5px] font-normal text-white/65 text-right whitespace-nowrap">
                  Think beyond the obvious
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-display text-[68px] min-[380px]:text-[72px] font-extrabold leading-[0.88] tracking-[-0.02em] text-white tabular-nums">
                    21
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-[3.5px] w-5 bg-[#E0353E] rounded-full"
                  />
                  <span className="font-display text-[68px] min-[380px]:text-[72px] font-extrabold leading-[0.88] tracking-[-0.02em] text-white tabular-nums">
                    22
                  </span>
                </div>

                <div className="text-right font-display text-[17px] font-bold leading-[1.1] tracking-[0.1em] text-[#E0353E] uppercase tabular-nums">
                  <span className="block">JANUARY</span>
                  <span className="block">2027</span>
                </div>
              </div>

              <div className="my-4 h-px w-full bg-white/12" />

              <div className="grid grid-cols-2">
                <div className="pr-3 border-r border-white/12">
                  <p className="text-[11px] font-medium text-white/55 mb-1">Venue</p>
                  <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                    <MapPin
                      className="w-3.5 h-3.5 text-[#E0353E] shrink-0"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span className="truncate">TCET, Mumbai</span>
                  </p>
                </div>

                <div className="pl-4">
                  <p className="text-[11px] font-medium text-white/55 mb-1">Presented by</p>
                  <p className="text-[13.5px] font-semibold text-white">EDIC</p>
                </div>
              </div>
            </div>

            {/* Perforation Band with True Transparent Semi-Circle Notches */}
            <div className="relative z-10 -my-[0.5px] flex h-6 w-full items-center">
              <div
                aria-hidden="true"
                className="h-full w-1/2 bg-[#081B3E]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 0px 50%, transparent 10px, black 10.5px)',
                  maskImage:
                    'radial-gradient(circle at 0px 50%, transparent 10px, black 10.5px)',
                }}
              />
              <div
                aria-hidden="true"
                className="h-full w-1/2 bg-[#081B3E]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)',
                  maskImage:
                    'radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)',
                }}
              />
              <div className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/18" />
            </div>

            {/* Ticket Stub Actions (Navigate to /tickets) */}
            <div className="rounded-b-[24px] bg-[#081B3E] px-5 pt-3.5 pb-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onRegisterClick}
                className="w-full min-h-[52px] px-6 rounded-[14px] bg-[#FAF5F6] text-[#081B3E] hover:bg-white active:scale-[0.985] transition-all flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="text-[13px] font-bold tracking-[0.06em] uppercase">
                  EXPLORE &amp; REGISTER
                </span>
                <ArrowRight className="w-4 h-4 text-[#081B3E] shrink-0" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== DESKTOP VIEW (UNCHANGED) ==================== */}
      <section
        id="hero"
        className="hidden md:flex relative w-full min-h-screen flex-col justify-center px-10 md:px-16 overflow-hidden pt-[calc(10vh+1rem)] pb-10"
      >
        <div className="absolute top-0 right-0 w-1/2 h-full flex justify-center items-center opacity-20 z-[-1] pointer-events-none">
          <h1 className="text-[35vw] font-bold text-transparent bg-clip-text bg-gradient-to-br from-[#E0B09D] to-[#E8E9F2]">
            27
          </h1>
        </div>

        <div className="absolute z-0 top-0 h-full w-full left-0 flex items-center justify-end overflow-hidden pointer-events-none">
          <img
            ref={ribbonRef}
            src={BackgroundRibbon}
            alt=""
            style={{ opacity: 0 }}
            className="hero-ribbon w-[70vw]"
          />
        </div>

        <div className="w-3/5 flex flex-col items-start text-left z-10 pb-16">
          <div
            ref={labelRef}
            className="presented-by flex justify-start w-full text-[1.35rem] font-bold tracking-widest text-red-600 mb-2"
            style={{ opacity: 0 }}
          >
            AXIOS EDIC TCET PRESENTS
          </div>

          <div className="w-fit max-w-full flex flex-col items-start">
            <h1
              ref={titleRef}
              className="presented-by text-[6.5rem] lg:text-[7.5rem] font-extrabold tracking-tight leading-none text-[#0E2044] whitespace-nowrap text-left"
              style={{ opacity: 0 }}
            >
              E-SUMMIT<span className="text-[#C0202A]">&apos;27</span>
            </h1>

            <h2
              ref={taglineRef}
              className="SixCaps w-full flex justify-between items-center text-[2.8rem] font-normal leading-none text-[#0E2044] mt-3 tracking-[0.25em] lg:tracking-[0.3em]"
              style={{ opacity: 0 }}
            >
              <span className="shrink-0">IDEAS</span>
              <span className="h-[2px] grow mx-4 bg-[#0E2044]/40 rounded-full"></span>
              <span className="shrink-0">INNOVATION</span>
              <span className="h-[2px] grow mx-4 bg-[#0E2044]/40 rounded-full"></span>
              <span className="shrink-0">IMPACT</span>
            </h2>
          </div>

          <div ref={metaRef} className="mt-8 flex flex-col items-start gap-3" style={{ opacity: 0 }}>
            <div className="flex items-center justify-start gap-3 text-gray-700 font-medium text-base">
              <img src={Calender} className="w-5 h-5 opacity-70" alt="Calendar" />
              <span>21st &amp; 22nd January 2027</span>
            </div>
            <div className="flex items-center justify-start gap-3 text-gray-700 font-medium text-base">
              <MapPin className="w-5 h-5 text-[#D11D27] shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>TCET, Mumbai</span>
            </div>
          </div>

          <p
            ref={descRef}
            className="mt-6 text-gray-600 max-w-md text-base leading-relaxed text-left"
            style={{ opacity: 0 }}
          >
            A platform where ideas spark, people connect and impact drives the future.
          </p>

          <div ref={buttonsRef} className="mt-8 flex flex-row items-start" style={{ opacity: 0 }}>
            <button
              className="navyBg text-white px-14 py-3.5 min-w-[260px] rounded text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer text-center"
              onClick={onRegisterClick}
            >
              EXPLORE &amp; REGISTER -&gt;
            </button>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <div className="inline-flex items-center rounded-full bg-white/75 border border-[#0E2044]/10 px-4 py-2 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E2044]/80">
                Event Coordinated by
              </span>
            </div>
            <img
              src="/Sponsors/startappguru.png"
              alt="StartApp Guru"
              className="h-52 w-auto object-contain"
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
