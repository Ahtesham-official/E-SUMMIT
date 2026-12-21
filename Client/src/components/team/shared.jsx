import React, { useRef } from 'react'
import { Mail, Phone } from 'lucide-react'

import { DISPLAY, initials } from './util'

// ── Page heading (shared by both layouts) ───────────────────────────────────
export const TeamHeader = () => (
  <header className="text-center mb-10 sm:mb-14 md:mb-16">
    <div className="inline-flex items-center gap-3">
      <span className="h-px w-8 sm:w-10 bg-gradient-to-r from-transparent to-[#C0202A]" />
      <p className="text-[11px] font-bold tracking-[0.35em] sm:tracking-[0.4em] uppercase redColor">E-Summit ’27</p>
      <span className="h-px w-8 sm:w-10 bg-gradient-to-l from-transparent to-[#C0202A]" />
    </div>
    <h1
      className="mt-2.5 sm:mt-3 uppercase navy leading-none"
      style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.1rem, 8.5vw, 4rem)', letterSpacing: '0.05em' }}
    >
      Meet the <span className="redColor">Team</span>
    </h1>
    <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-[#5E606B]">The people behind the summit.</p>
  </header>
)

// ── Section heading: centered title + short red accent ──────────────────────
export const SectionHeading = ({ title }) => (
  <div className="text-center mb-6 sm:mb-10">
    <h2 className="text-2xl sm:text-3xl md:text-4xl font-black navy timesNewRoman">{title}</h2>
    <div className="mt-2.5 sm:mt-3 mx-auto h-[3px] w-12 sm:w-14 rounded-full redBg" />
  </div>
)

export const Section = ({ title, children }) => (
  <section className="mb-12 sm:mb-16 md:mb-20">
    <SectionHeading title={title} />
    {children}
  </section>
)

// Rows that aren't full (e.g. 2 cards left over) stay centered.
// 2 columns on mobile so long lists stay compact and scannable; 4 columns on desktop.
export const CardGrid = ({ children }) => (
  <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
    {React.Children.map(children, (c) => (
      <div className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] min-w-0">{c}</div>
    ))}
  </div>
)

// ── Card (cards layout + core members in both layouts) ──────────────────────
const SIZES = {
  lg: 'w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 text-2xl sm:text-3xl md:text-4xl',
  md: 'w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 text-2xl sm:text-3xl md:text-4xl',
  sm: 'w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-lg sm:text-xl md:text-2xl',
}

const Avatar = ({ member, size, eager = false }) =>
  member.photo ? (
    <img
      src={member.photo}
      alt={member.name}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      className={`${SIZES[size]} mx-auto rounded-full ring-3 sm:ring-4 ring-white shadow-md object-cover object-top bg-white/60`}
    />
  ) : (
    <div className={`${SIZES[size]} mx-auto rounded-full ring-3 sm:ring-4 ring-white shadow-md bg-[#0E2044] text-white flex items-center justify-center font-black`}>
      {initials(member.name)}
    </div>
  )

// Press-on-the-edge tilt. The outer box never moves (stable hit area);
// only the inner card rotates.
const TILT = 22 // degrees at the very edge (top/right/bottom/left dips in)
const FOLLOW = 'transform 150ms ease-out, box-shadow 300ms'
const RELEASE = 'transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 300ms'

export const MemberCard = ({ m, size = 'md', eager = false }) => {
  const outer = useRef(null)
  const inner = useRef(null)

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = outer.current.getBoundingClientRect()
    const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
    const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
    const el = inner.current
    el.style.transition = FOLLOW
    el.style.transform = `rotateX(${-py * TILT}deg) rotateY(${px * TILT}deg)`
  }
  const onLeave = () => {
    const el = inner.current
    if (!el) return
    el.style.transition = RELEASE
    el.style.transform = 'rotateX(0deg) rotateY(0deg)'
  }

  return (
    <div ref={outer} onPointerMove={onMove} onPointerLeave={onLeave} className="relative hover:z-10 h-full" style={{ perspective: '650px' }}>
      <div
        ref={inner}
        style={{ transform: 'rotateX(0deg) rotateY(0deg)' }}
        className="h-full bg-white/75 backdrop-blur-md md:backdrop-blur-xl border border-white/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 text-center shadow-lg shadow-[#0E2044]/5 hover:shadow-2xl hover:shadow-[#0E2044]/20 md:will-change-transform flex flex-col justify-between"
      >
        <div>
          <Avatar member={m} size={size} eager={eager} />
          {m.role && (
            <p className="mt-2.5 sm:mt-4 text-[10px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase redColor leading-snug">
              {m.role}
            </p>
          )}
          <h3 className={`${m.role ? 'mt-0.5 sm:mt-1' : 'mt-2.5 sm:mt-4'} text-sm sm:text-lg font-bold navy leading-tight break-words`}>
            {m.name}
          </h3>
        </div>
        {(m.email || m.phone) && (
          <div className="mt-2.5 sm:mt-4 flex flex-col gap-1 sm:gap-2 text-[11px] sm:text-sm text-[#363A4E]">
            {m.email && (
              <a href={`mailto:${m.email}`} className="inline-flex items-center justify-center gap-1.5 sm:gap-2 hover:text-red-600 transition-colors break-all">
                <Mail className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" /> {m.email}
              </a>
            )}
            {m.phone && (
              <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="inline-flex items-center justify-center gap-1.5 sm:gap-2 hover:text-red-600 transition-colors whitespace-nowrap">
                <Phone className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" /> {m.phone}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
