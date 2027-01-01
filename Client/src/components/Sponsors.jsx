import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';

const PARTNERS = [
  {
    id: 'unstop',
    name: 'unstop',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M7 6.5C7 5.67157 7.67157 5 8.5 5H13.5C14.3284 5 15 5.67157 15 6.5V19.5C15 21.7091 16.7909 23.5 19 23.5C21.2091 23.5 23 21.7091 23 19.5V6.5C23 5.67157 23.6716 5 24.5 5H29.5C30.3284 5 31 5.67157 31 6.5V19.5C31 26.1274 25.6274 31.5 19 31.5C12.3726 31.5 7 26.1274 7 19.5V6.5Z"
            fill="#C0202A"
          />
          <circle cx="19" cy="12" r="2.5" fill="#E8DDDC" />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight lowercase text-[#0E2044] leading-none">
          unstop
        </span>
      </div>
    ),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="38"
          height="38"
          viewBox="0 0 38 38"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="38" height="38" rx="6" fill="#0E2044" />
          <circle cx="11.5" cy="11.5" r="2.4" fill="#E8DDDC" />
          <rect x="9.3" y="16" width="4.4" height="13.5" rx="1" fill="#E8DDDC" />
          <path
            d="M17.2 16H21.4V17.9C22.1 16.7 23.7 15.6 25.8 15.6C29.4 15.6 31.2 17.9 31.2 21.9V29.5H26.7V22.7C26.7 20.6 25.9 19.4 24.1 19.4C22.4 19.4 21.7 20.5 21.7 22.7V29.5H17.2V16Z"
            fill="#E8DDDC"
          />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          LinkedIn
        </span>
      </div>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="4.5"
            y="4.5"
            width="27"
            height="27"
            rx="8"
            stroke="#C0202A"
            strokeWidth="3.2"
          />
          <circle cx="18" cy="18" r="6.2" stroke="#C0202A" strokeWidth="3.2" />
          <circle cx="25.5" cy="10.5" r="2" fill="#C0202A" />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          Instagram
        </span>
      </div>
    ),
  },
  {
    id: 'notion',
    name: 'Notion',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect x="4.5" y="4.5" width="27" height="27" rx="5" fill="#0E2044" />
          <path
            d="M12.5 25V11H15.8L21.5 20.1V11H24.2V25H21.1L15.2 15.6V25H12.5Z"
            fill="#E8DDDC"
          />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          Notion
        </span>
      </div>
    ),
  },
  {
    id: 'figma',
    name: 'Figma',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="30"
          height="38"
          viewBox="0 0 28 38"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M8.5 13C5.46243 13 3 10.5376 3 7.5C3 4.46243 5.46243 2 8.5 2H14V13H8.5Z"
            fill="#C0202A"
          />
          <path
            d="M14 2H19.5C22.5376 2 25 4.46243 25 7.5C25 10.5376 22.5376 13 19.5 13H14V2Z"
            fill="#0E2044"
          />
          <path
            d="M8.5 24C5.46243 24 3 21.5376 3 18.5C3 15.4624 5.46243 13 8.5 13H14V24H8.5Z"
            fill="#0E2044"
          />
          <circle cx="19.5" cy="18.5" r="5.5" fill="#C0202A" />
          <path
            d="M8.5 35C5.46243 35 3 32.5376 3 29.5C3 26.4624 5.46243 24 8.5 24H14V29.5C14 32.5376 11.5376 35 8.5 35Z"
            fill="#0E2044"
          />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          Figma
        </span>
      </div>
    ),
  },
  {
    id: 'stripe',
    name: 'Stripe',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="36" height="36" rx="8" fill="#0E2044" />
          <path
            d="M17.3 14.5C17.3 13.5 18.1 13.1 19.4 13.1C21.2 13.1 23.4 13.6 25.1 14.5V9.8C23.2 9.1 21.3 8.7 19.4 8.7C14.8 8.7 11.7 11.1 11.7 15C11.7 21.1 20.1 20.1 20.1 22.8C20.1 24 19.1 24.4 17.7 24.4C15.6 24.4 13 23.6 11.1 22.4V27.2C13.2 28.1 15.4 28.5 17.7 28.5C22.4 28.5 25.7 26.2 25.7 22.2C25.6 15.6 17.3 16.8 17.3 14.5Z"
            fill="#E8DDDC"
          />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          Stripe
        </span>
      </div>
    ),
  },
  {
    id: 'github',
    name: 'GitHub',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18 3C9.71 3 3 9.71 3 18C3 24.63 7.29 30.25 13.25 32.24C14 32.38 14.27 31.91 14.27 31.52C14.27 31.16 14.26 30.22 14.25 28.97C10.08 29.88 9.2 26.96 9.2 26.96C8.52 25.23 7.53 24.77 7.53 24.77C6.17 23.84 7.63 23.86 7.63 23.86C9.13 23.97 9.92 25.4 9.92 25.4C11.26 27.69 13.43 27.03 14.29 26.64C14.43 25.67 14.81 25.01 15.24 24.64C11.91 24.26 8.41 22.97 8.41 17.24C8.41 15.6 8.99 14.26 9.95 13.21C9.8 12.83 9.28 11.3 10.1 9.23C10.1 9.23 11.36 8.83 14.22 10.77C15.42 10.44 16.71 10.27 18 10.26C19.29 10.27 20.58 10.44 21.78 10.77C24.64 8.83 25.9 9.23 25.9 9.23C26.72 11.3 26.2 12.83 26.05 13.21C27.01 14.26 27.59 15.6 27.59 17.24C27.59 22.99 24.08 24.26 20.74 24.63C21.28 25.09 21.76 26.01 21.76 27.41C21.76 29.42 21.74 31.04 21.74 31.52C21.74 31.92 22.01 32.39 22.77 32.24C28.71 30.24 33 24.63 33 18C33 9.71 26.29 3 18 3Z"
            fill="#0E2044"
          />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          GitHub
        </span>
      </div>
    ),
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    renderLogo: () => (
      <div className="flex items-center gap-3 select-none">
        <svg
          width="34"
          height="36"
          viewBox="0 0 34 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M18.5 3L9 20.5H16.5L13.5 33L25 14.5H17.5L18.5 3Z" fill="#C0202A" />
        </svg>
        <span className="font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#0E2044] leading-none">
          Razorpay
        </span>
      </div>
    ),
  },
];

const DUPLICATED_PARTNERS = [...PARTNERS, ...PARTNERS, ...PARTNERS];

const SponsorMarquee = () => {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const itemRefs = useRef([]);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let setWidth = 0;
    let itemMetrics = [];
    let offset = 0;
    let currentSpeed = 48;
    const baseSpeed = 48;
    let lastTime = performance.now();
    let rafId = 0;
    let initialized = false;

    const measure = () => {
      const children = itemRefs.current;
      if (!children.length) return;

      const singleSetCount = PARTNERS.length;
      const firstOfSet0 = children[0];
      const firstOfSet1 = children[singleSetCount];
      if (!firstOfSet0 || !firstOfSet1) return;

      setWidth = firstOfSet1.offsetLeft - firstOfSet0.offsetLeft;
      itemMetrics = children.map((el) =>
        el ? { left: el.offsetLeft, width: el.offsetWidth } : { left: 0, width: 0 }
      );

      if (!initialized && setWidth > 0) {
        const vpWidth = viewport.clientWidth;
        const linkedInMetric = itemMetrics[singleSetCount + 1];
        if (linkedInMetric) {
          const desiredCenter = linkedInMetric.left + linkedInMetric.width / 2;
          offset = desiredCenter - vpWidth / 2;
          while (offset < setWidth) offset += setWidth;
          while (offset >= setWidth * 2) offset -= setWidth;
        }
        initialized = true;
      }
    };

    const updateFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetSpeed = prefersReducedMotion || isHoveredRef.current ? 0 : baseSpeed;
      currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 8);

      if (setWidth > 0) {
        offset += currentSpeed * dt;
        if (offset >= setWidth * 2) {
          offset -= setWidth;
        } else if (offset < setWidth) {
          offset += setWidth;
        }

        track.style.transform = `translate3d(${-offset}px, 0, 0)`;

        const vpWidth = viewport.clientWidth;
        const centerX = vpWidth / 2;
        const halfVp = vpWidth / 2;

        for (let i = 0; i < itemRefs.current.length; i++) {
          const el = itemRefs.current[i];
          const metric = itemMetrics[i];
          if (!el || !metric) continue;

          const itemCenterX = metric.left + metric.width / 2 - offset;
          const dist = Math.abs(itemCenterX - centerX);
          const norm = halfVp > 0 ? dist / halfVp : 0;

          let opacity;
          let scale;
          if (norm <= 0.12) {
            opacity = 1;
            scale = 1.24;
          } else if (norm <= 0.78) {
            const t = (norm - 0.12) / (0.78 - 0.12);
            const cosine = 0.5 * (1 + Math.cos(Math.PI * t));
            opacity = 0.25 + 0.75 * cosine;
            scale = 0.72 + 0.52 * cosine;
          } else if (norm <= 1.1) {
            const t = (norm - 0.78) / (1.1 - 0.78);
            opacity = 0.25 * (1 - t);
            scale = 0.72 - 0.08 * t;
          } else {
            opacity = 0;
            scale = 0.64;
          }

          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `scale(${scale.toFixed(4)})`;
        }
      }

      rafId = requestAnimationFrame(updateFrame);
    };

    measure();
    const resizeObserver = new ResizeObserver(() => {
      measure();
    });
    resizeObserver.observe(viewport);
    resizeObserver.observe(track);

    rafId = requestAnimationFrame(updateFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={viewportRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      aria-label="Sponsor partners marquee"
      className="relative w-full overflow-hidden py-10 sm:py-12"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
      }}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
      >
        {DUPLICATED_PARTNERS.map((partner, index) => {
          const isDuplicate = index >= PARTNERS.length;
          return (
            <div
              key={`${partner.id}-${index}`}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              aria-hidden={isDuplicate}
              className="flex shrink-0 items-center justify-center px-7 sm:px-11 md:px-14 transform-gpu will-change-[transform,opacity]"
            >
              {partner.renderLogo()}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Sponsors = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState('Title Partner');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openModal = () => {
    setError('');
    setSubmitted(false);
    setName('');
    setCompany('');
    setEmail('');
    setTier('Title Partner');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !company.trim() || !trimmedEmail) {
      setError('Please complete all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      const res = await fetch('https://formspree.io/f/xeakjlnp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name: name.trim(), company: company.trim(), email: trimmedEmail, tier }),
      });
      if (!res.ok) {
        throw new Error('Failed to submit inquiry. Please try again.');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <section
      id="partners"
      className="relative w-full overflow-hidden bg-[#E8DDDC] text-[#0E2044] px-6 sm:px-10 md:px-16 py-20 md:py-28 border-t border-gray-300/60"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 360 360"
        fill="none"
        className="pointer-events-none select-none absolute -right-24 top-6 sm:-right-16 sm:top-4 md:right-[-32px] md:top-2 h-[300px] w-[300px] sm:h-[360px] sm:w-[360px] md:h-[420px] md:w-[420px] z-0"
      >
        <circle cx="180" cy="180" r="156" stroke="#D29AA0" strokeWidth="1.2" />
        <circle cx="180" cy="180" r="56" stroke="#D29AA0" strokeWidth="1.2" />
        <circle cx="180" cy="180" r="24" fill="#E0B0B5" />
        <circle cx="242" cy="74" r="9" fill="#D59BA2" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        {/* Our Partners Section */}
        <div className="mb-14 sm:mb-20">
          <div className="flex items-center gap-3.5">
            <span className="h-[2.5px] w-8 bg-[#C0202A] shrink-0" aria-hidden="true" />
            <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#C0202A]">
              04 / PARTNERS
            </span>
          </div>

          <h2 className="mt-4 font-display text-[48px] sm:text-[64px] md:text-[74px] font-bold uppercase leading-[0.98] tracking-[-0.01em] text-balance">
            <span className="text-[#0E2044]">OUR </span>
            <span className="text-[#C0202A]">PARTNERS</span>
          </h2>

          <p className="mt-4 text-[16px] sm:text-[18px] font-normal leading-relaxed text-[#363A4E]">
            Organizations supporting and collaborating with E-Summit &apos;27.
          </p>

          <div className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[
              { name: 'StartApp Guru', logo: '/Sponsors/startappguru.png' },
              { name: 'Alpha Seed Funds', logo: '/Sponsors/AlphaSeed.webp' },
              { name: 'Middha Ventures', logo: '/Sponsors/MIDDHA.webp' },
              { name: 'VRI Group', logo: '/Sponsors/VRI.webp' },
            ].map((partner) => (
              <div
                key={partner.name}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#0E2044]/15 bg-white/80 backdrop-blur-sm p-5 sm:p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="h-20 sm:h-24 w-full flex items-center justify-center mb-3">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                    className={`max-h-full max-w-full w-auto h-auto object-contain ${
                      partner.name === 'StartApp Guru' ? 'scale-[2]' : ''
                    }`}
                  />
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#0E2044] tracking-wide">
                  {partner.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-2xl">
          <div className="flex items-center gap-3.5">
            <span className="h-[2.5px] w-8 bg-[#C0202A] shrink-0" aria-hidden="true" />
            <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#C0202A]">
              05 / PARTNERS
            </span>
          </div>

          <h2 className="mt-4 font-display text-[48px] sm:text-[64px] md:text-[74px] font-bold uppercase leading-[0.98] tracking-[-0.01em] text-balance">
            <span className="text-[#0E2044]">SPONSOR </span>
            <span className="text-[#C0202A]">PARTNERS</span>
          </h2>

          <p className="mt-4 text-[16px] sm:text-[18px] font-normal leading-relaxed text-[#363A4E]">
            Brands backing the next generation of founders.
          </p>
        </div>

        <div className="my-10 sm:my-14 w-full">
          <div className="relative overflow-hidden rounded-2xl border border-[#0E2044]/15 bg-gradient-to-br from-white/75 via-[#F7F6F7]/85 to-[#E0B09D]/30 px-8 py-12 sm:py-16 text-center shadow-sm">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C0202A]/10 text-[#C0202A] text-[11px] font-bold uppercase tracking-[0.22em] mb-4">
              <span>2027 Lineup</span>
            </div>
            <div className="font-display text-6xl sm:text-7xl md:text-8xl font-black tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-[#0E2044] via-[#1b356b] to-[#C0202A] select-none leading-none">
              TBA
            </div>
            <p className="mt-4 text-sm sm:text-base text-[#363A4E] font-medium tracking-wide">
              Sponsors &amp; Partners to be announced soon
            </p>
          </div>
        </div>

        <div className="w-full pt-2">
          <button
            type="button"
            onClick={openModal}
            className="group flex w-full items-center justify-between rounded-2xl bg-[#0E2044] px-7 sm:px-9 py-5 sm:py-6 text-white transition-all duration-200 hover:bg-[#173063] active:scale-[0.995] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2044]"
          >
            <span className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[0.06em] whitespace-nowrap">
              BECOME A PARTNER
            </span>
            <ArrowRight
              className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2044]/45 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-modal-title"
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#F7F6F7] p-6 sm:p-8 shadow-xl border border-[#0E2044]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-2 text-[#0E2044]/60 hover:bg-[#0E2044]/10 hover:text-[#0E2044] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {submitted ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E2044]/10">
                  <CheckCircle2 className="h-6 w-6 text-[#C0202A]" />
                </div>
                <h3
                  id="partner-modal-title"
                  className="font-display text-2xl font-bold uppercase tracking-tight text-[#0E2044]"
                >
                  Partnership Request Sent
                </h3>
                <p className="mt-2 text-sm text-[#363A4E] leading-relaxed">
                  Thank you, {name}. Our E-Summit&apos;27 sponsorships team will reach out to {email} within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-6 w-full rounded-xl bg-[#0E2044] px-5 py-3 text-sm font-semibold text-white hover:bg-[#173063] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C0202A]">
                    <span className="h-[2px] w-5 bg-[#C0202A]" aria-hidden="true" />
                    <span>05 / PARTNERS</span>
                  </div>
                  <h3
                    id="partner-modal-title"
                    className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#0E2044]"
                  >
                    Become a Partner
                  </h3>
                  <p className="mt-1 text-sm text-[#363A4E]">
                    Connect your brand with student founders and campus innovators.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="partner-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0E2044]/80 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="partner-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl border border-[#0E2044]/15 bg-white px-3.5 py-2.5 text-sm text-[#0E2044] placeholder:text-[#0E2044]/35 focus:border-[#0E2044] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-company"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0E2044]/80 mb-1.5"
                    >
                      Company / Brand Name
                    </label>
                    <input
                      id="partner-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Ventures"
                      className="w-full rounded-xl border border-[#0E2044]/15 bg-white px-3.5 py-2.5 text-sm text-[#0E2044] placeholder:text-[#0E2044]/35 focus:border-[#0E2044] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0E2044]/80 mb-1.5"
                    >
                      Work Email
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-[#0E2044]/15 bg-white px-3.5 py-2.5 text-sm text-[#0E2044] placeholder:text-[#0E2044]/35 focus:border-[#0E2044] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-tier"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#0E2044]/80 mb-1.5"
                    >
                      Sponsorship Tier
                    </label>
                    <select
                      id="partner-tier"
                      value={tier}
                      onChange={(e) => setTier(e.target.value)}
                      className="w-full rounded-xl border border-[#0E2044]/15 bg-white px-3.5 py-2.5 text-sm text-[#0E2044] focus:border-[#0E2044] focus:outline-none"
                    >
                      <option value="Title Partner">Title Partner</option>
                      <option value="Gold Sponsor">Gold Sponsor</option>
                      <option value="Ecosystem Partner">Ecosystem Partner</option>
                    </select>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#C0202A]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-2 w-full rounded-xl bg-[#0E2044] px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-[#173063] transition-colors cursor-pointer"
                  >
                    Submit Partnership Inquiry
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Sponsors;
