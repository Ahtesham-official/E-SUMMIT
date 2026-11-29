import React, { useRef } from 'react'
import { Mail, Phone } from 'lucide-react'

import { DISPLAY, initials } from './util'

// ── Page heading (shared by both layouts) ───────────────────────────────────
export const TeamHeader = () => (
  <header className="text-center mb-14 md:mb-16">
    <div className="inline-flex items-center gap-3">
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C0202A]" />
      <p className="text-[11px] font-bold tracking-[0.4em] uppercase redColor">E-Summit ’27</p>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C0202A]" />
    </div>
    <h1
      className="mt-3 uppercase navy leading-none"
      style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.3rem, 5.2vw, 4rem)', letterSpacing: '0.05em' }}
    >
      Meet the <span className="redColor">Team</span>
    </h1>
    <p className="mt-3 text-sm text-[#5E606B]">The people behind the summit.</p>
  </header>
)

// ── Section heading: centered title + short red accent ──────────────────────
export const SectionHeading = ({ title }) => (
  <div className="text-center mb-10">
    <h2 className="text-3xl md:text-4xl font-black navy timesNewRoman">{title}</h2>
    <div className="mt-3 mx-auto h-[3px] w-14 rounded-full redBg" />
  </div>
)

export const Section = ({ title, children }) => (
  <section className="mb-20">
    <SectionHeading title={title} />
    {children}
  </section>
)

// Rows that aren't full (e.g. 2 cards left over) stay centered.
export const CardGrid = ({ children }) => (
  <div className="flex flex-wrap justify-center gap-6">
    {React.Children.map(children, (c) => (
      <div className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]">{c}</div>
    ))}
  </div>
)

// ── Card (cards layout + core members in both layouts) ──────────────────────
const SIZES = {
  lg: 'w-32 h-32 text-4xl',
  md: 'w-28 h-28 text-3xl',
  sm: 'w-24 h-24 text-2xl',
}

const Avatar = ({ member, size }) =>
  member.photo ? (
    <img src={member.photo} alt={member.name} draggable={false} className={`${SIZES[size]} mx-auto rounded-full ring-4 ring-white shadow-md object-cover`} loading="lazy" />
  ) : (
    <div className={`${SIZES[size]} mx-auto rounded-full ring-4 ring-white shadow-md bg-[#0E2044] text-white flex items-center justify-center font-black`}>
      {initials(member.name)}
    </div>
  )

// Press-on-the-edge tilt. The outer box never moves (stable hit area);
// only the inner card rotates.
const TILT = 22 // degrees at the very edge (top/right/bottom/left dips in)
const FOLLOW = 'transform 150ms ease-out, box-shadow 300ms'
const RELEASE = 'transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 300ms'

export const MemberCard = ({ m, size = 'md' }) => {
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
        className="h-full bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-6 text-center shadow-lg shadow-[#0E2044]/5 hover:shadow-2xl hover:shadow-[#0E2044]/20 will-change-transform"
      >
        <Avatar member={m} size={size} />
        {m.role && <p className="mt-4 text-xs font-bold tracking-widest uppercase redColor">{m.role}</p>}
        <h3 className={`${m.role ? 'mt-1' : 'mt-4'} text-lg font-bold navy`}>{m.name}</h3>
        {(m.email || m.phone) && (
          <div className="mt-4 flex flex-col gap-2 text-sm text-[#363A4E]">
            {m.email && (
              <a href={`mailto:${m.email}`} className="inline-flex items-center justify-center gap-2 hover:text-red-600 transition-colors break-all">
                <Mail className="w-4 h-4 shrink-0" /> {m.email}
              </a>
            )}
            {m.phone && (
              <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="inline-flex items-center justify-center gap-2 hover:text-red-600 transition-colors">
                <Phone className="w-4 h-4 shrink-0" /> {m.phone}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
