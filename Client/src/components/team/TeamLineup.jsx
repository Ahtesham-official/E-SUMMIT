import React, { useEffect, useRef, useState } from 'react'
import { Mail, Phone } from 'lucide-react'
import { CardGrid, MemberCard, Section, SectionHeading, TeamHeader } from './shared'
import { DISPLAY, initials } from './util'

const FADE = 'linear-gradient(to top, transparent 0%, #000 6%)' // short soft edge where the photo ends

// Same filter-function list in every state so the browser can tween between them.
const FX = (g, b, s1, s2, s3, s4) =>
  `grayscale(${g}) brightness(${b}) drop-shadow(${s1}) drop-shadow(${s2}) drop-shadow(${s3}) drop-shadow(${s4})`
const NONE = '0 0 0 rgba(0,0,0,0)'
const FILTERS = {
  rest: FX(0, 1, '0 0 14px rgba(14,32,68,.20)', NONE, NONE, NONE),
  dim: FX(1, 0.38, '0 0 14px rgba(0,0,0,.45)', NONE, NONE, NONE),
  focus: FX(0, 1.05, '0 0 1px #fff', '0 0 2px #fff', '0 0 10px #C0202A', '0 0 28px rgba(192,32,42,.8)'),
}

const CSS = `
@keyframes lineupRise { from { opacity: 0; transform: translateY(70px); } to { opacity: 1; transform: none; } }
@keyframes lineupPulse {
  from { filter: ${FILTERS.focus}; }
  to   { filter: ${FX(0, 1.08, '0 0 2px #fff', '0 0 3px #fff', '0 0 16px #ff3b47', '0 0 46px rgba(192,32,42,.95)')}; }
}
`

// ── Alpha-aware hover: figures overlap, so a click-box test would grab the wrong one.
const buildMap = (img) => {
  try {
    const w = 96
    const h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth))
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(img, 0, 0, w, h)
    return { w, h, a: ctx.getImageData(0, 0, w, h).data }
  } catch { return null }
}
const solidAt = (map, u, v) => {
  if (!map) return true
  const cx = Math.floor(u * map.w), cy = Math.floor(v * map.h)
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy
      if (x >= 0 && y >= 0 && x < map.w && y < map.h && map.a[(y * map.w + x) * 4 + 3] > 40) return true
    }
  return false
}

const Figure = ({ m, index, total, state, slotRef, onMap, onFocus, onBlur }) => {
  const focused = state === 'focus'
  const fxStyle = {
    filter: FILTERS[state],
    transition: 'filter 500ms ease',
    animation: focused ? 'lineupPulse 2.2s ease-in-out 0.6s infinite alternate' : 'none',
  }
  const fade = { WebkitMaskImage: FADE, maskImage: FADE }

  return (
    <div
      ref={slotRef}
      tabIndex={0}
      role="group"
      aria-label={`${m.name}${m.role ? ', ' + m.role : ''}`}
      onFocus={onFocus}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onBlur() }}
      className="relative h-full shrink-0 outline-none"
      style={{
        zIndex: focused ? 60 : total - index, // each figure sits one layer below the previous
        marginLeft: index ? 'calc(var(--h) * -0.12)' : 0,
        perspective: '850px',
        animation: `lineupRise 0.9s cubic-bezier(.2,.8,.2,1) ${index * 130}ms backwards`,
      }}
    >
      {/* red spotlight behind the focused figure */}
      <div
        className="absolute pointer-events-none transition-opacity duration-500"
        style={{
          inset: '-6% -45% -2% -45%',
          opacity: focused ? 1 : 0,
          background: 'radial-gradient(ellipse 50% 58% at 50% 70%, rgba(192,32,42,.5) 0%, rgba(192,32,42,.18) 55%, rgba(192,32,42,0) 100%)',
        }}
      />

      <div className="relative h-full">
       {/* follows the cursor: --px / --py (-1..1) are set on the slot while hovered */}
       <div
         className="relative h-full"
         style={{
           transformOrigin: '50% 50%',
           transform: 'perspective(700px) rotateY(calc(var(--px, 0) * 24deg)) rotateX(calc(var(--py, 0) * -12deg))',
           willChange: 'transform',
         }}
       >
        {m.body ? (
          <div className="h-full" style={fxStyle}>
            <img
              src={m.body}
              alt=""
              draggable={false}
              onLoad={(e) => onMap(buildMap(e.currentTarget))}
              className="h-full w-auto max-w-none block select-none"
              style={fade}
            />
          </div>
        ) : (
          <div className="h-full" style={{ width: 'calc(var(--h) * 0.5)', ...fxStyle }}>
            <div className="h-full flex items-end" style={fade}>
              <div
                className="w-full h-[88%] rounded-t-full bg-gradient-to-b from-[#0E2044] to-[#0E2044]/10 flex justify-center pt-[26%] text-white/80"
                style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'calc(var(--h) * 0.14)' }}
              >
                {initials(m.name)}
              </div>
            </div>
          </div>
        )}

        {/* dark gradient over the lower body, clipped to the body's own silhouette */}
        <div aria-hidden className="absolute inset-0 pointer-events-none transition-opacity duration-500" style={{ opacity: focused ? 1 : 0, ...fade }}>
          <div
            className="w-full h-full"
            style={{
              background: 'linear-gradient(to top, rgba(5,8,20,.94) 0%, rgba(5,8,20,.78) 30%, rgba(5,8,20,.35) 48%, rgba(5,8,20,0) 62%)',
              ...(m.body ? {
                WebkitMaskImage: `url("${m.body}")`, maskImage: `url("${m.body}")`,
                WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
                WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
              } : {}),
            }}
          />
        </div>

        {/* details over the lower half of the body */}
        <div
          data-details
          className="absolute inset-x-0 bottom-0 h-[50%] flex flex-col justify-end items-center text-center px-3 pb-[9%] transition-all duration-500"
          style={{
            opacity: focused ? 1 : 0,
            transform: focused ? 'translateY(0)' : 'translateY(18px)',
            pointerEvents: focused ? 'auto' : 'none',
          }}
        >
          {m.role && <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-[#ff6670]">{m.role}</p>}
          <h3 className="text-white uppercase leading-none mt-1" style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(1.15rem, calc(var(--h) * 0.05), 2rem)', letterSpacing: '0.02em' }}>
            {m.name}
          </h3>
          <div className="mt-2.5 flex flex-col gap-1 text-[12px] text-white/85">
            {m.email && (
              <a href={`mailto:${m.email}`} className="inline-flex items-center justify-center gap-1.5 hover:text-[#ff6670] transition-colors break-all">
                <Mail className="w-3.5 h-3.5 shrink-0" /> {m.email}
              </a>
            )}
            {m.phone && (
              <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="inline-flex items-center justify-center gap-1.5 hover:text-[#ff6670] transition-colors">
                <Phone className="w-3.5 h-3.5 shrink-0" /> {m.phone}
              </a>
            )}
          </div>
        </div>
       </div>
      </div>

      {/* resting nameplate */}
      <div
        className="absolute left-1/2 top-full mt-4 -translate-x-1/2 text-center whitespace-nowrap pointer-events-none transition-opacity duration-500"
        style={{ opacity: state === 'rest' ? 1 : state === 'dim' ? 0.25 : 0 }}
      >
        {m.role && <p className="font-bold tracking-[0.25em] uppercase redColor" style={{ fontSize: 'clamp(0.55rem, calc(var(--h) * 0.02), 0.65rem)' }}>{m.role}</p>}
        <p className="navy uppercase leading-tight" style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(0.72rem, calc(var(--h) * 0.03), 1rem)', letterSpacing: '0.03em' }}>
          {m.name}
        </p>
      </div>
    </div>
  )
}

const Stage = ({ stageId, title, ghost, members, focus, setFocus }) => {
  const slots = useRef({})
  const maps = useRef({})
  const tracked = useRef(null)
  const anim = useRef({})      // id -> { cx, cy, tx, ty }  current / target tilt (-1..1)
  const raf = useRef(0)
  const leaveTimer = useRef(0)

  // Smooth follow: every frame the tilt eases toward where the cursor is.
  // It is written as CSS variables on the slot, so React never re-renders for it.
  const loop = () => {
    let busy = false
    for (const id of Object.keys(anim.current)) {
      const a = anim.current[id]
      a.cx += (a.tx - a.cx) * 0.16
      a.cy += (a.ty - a.cy) * 0.16
      const settled = Math.abs(a.tx - a.cx) < 0.002 && Math.abs(a.ty - a.cy) < 0.002
      if (settled) { a.cx = a.tx; a.cy = a.ty }
      const el = slots.current[id]
      if (el) { el.style.setProperty('--px', a.cx.toFixed(4)); el.style.setProperty('--py', a.cy.toFixed(4)) }
      if (!settled) busy = true
      else if (a.tx === 0 && a.ty === 0) delete anim.current[id]
    }
    raf.current = busy ? requestAnimationFrame(loop) : 0
  }
  const setTarget = (id, x, y) => {
    const a = (anim.current[id] ||= { cx: 0, cy: 0, tx: 0, ty: 0 })
    a.tx = x; a.ty = y
    if (!raf.current) raf.current = requestAnimationFrame(loop)
  }
  useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(leaveTimer.current) }, [])

  // aim the hovered figure at the cursor (and relax the previous one)
  const track = (id, e) => {
    if (tracked.current && tracked.current !== id) setTarget(tracked.current, 0, 0)
    tracked.current = id
    const el = id && slots.current[id]
    if (!el) return
    const r = el.getBoundingClientRect()
    const c = (v) => Math.max(-1, Math.min(1, v))
    setTarget(id, c(((e.clientX - r.left) / r.width) * 2 - 1), c(((e.clientY - r.top) / r.height) * 2 - 1))
  }

  const release = () => {
    clearTimeout(leaveTimer.current); leaveTimer.current = 0
    setFocus(null)
    track(null)
  }

  const pick = (e) => {
    if (e.target.closest?.('[data-details]')) { // moving over the text keeps focus
      if (focus) track(focus.id, e)
      return
    }
    for (const m of members) { // first = top layer
      const el = slots.current[m.id]
      if (!el) continue
      const r = el.getBoundingClientRect() // static box: unaffected by the tilt
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue
      if (solidAt(maps.current[m.id], (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)) {
        clearTimeout(leaveTimer.current); leaveTimer.current = 0
        setFocus({ stage: stageId, id: m.id })
        track(m.id, e)
        return
      }
    }
    // crossing a small gap in the silhouette: wait a beat before dropping focus (no flicker)
    if (!leaveTimer.current) leaveTimer.current = setTimeout(release, 140)
  }

  return (
    <section className="mb-32 md:mb-40" data-lineup-stage>
      <SectionHeading title={title} />
      <div className="relative" style={{ '--h': 'clamp(300px, min(60vh, 44vw), 540px)' }}>
        {/* giant ghost lettering + floor shadow (sit under the dark overlay) */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none whitespace-nowrap overflow-hidden"
          style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(6rem, 17vw, 15rem)', letterSpacing: '0.04em', color: 'transparent', WebkitTextStroke: '2px rgba(14,32,68,.10)' }}
        >
          {ghost}
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[-4px] w-[62%] h-7 rounded-full bg-[#0E2044]/45 blur-xl pointer-events-none" />

        {/* the lineup (lifted above the dark overlay) */}
        <div
          className="relative z-30 flex items-end justify-start md:justify-center overflow-x-auto md:overflow-visible"
          style={{ height: 'var(--h)', scrollbarWidth: 'none' }}
          onPointerMove={(e) => e.pointerType === 'mouse' && pick(e)}
          onPointerDown={(e) => e.pointerType !== 'mouse' && pick(e)}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') release() }}
        >
          {members.map((m, i) => {
            const state = !focus ? 'rest' : focus.id === m.id ? 'focus' : 'dim'
            return (
              <Figure
                key={m.id}
                m={m}
                index={i}
                total={members.length}
                state={state}
                slotRef={(el) => { slots.current[m.id] = el }}
                onMap={(map) => { maps.current[m.id] = map }}
                onFocus={() => setFocus({ stage: stageId, id: m.id })}
                onBlur={() => setFocus(null)}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}

const TeamLineup = ({ members }) => {
  const [focus, setFocus] = useState(null)
  const by = (t) => members.filter((m) => m.tier === t)
  const c = by('c'), d = by('d'), core = by('core')

  // touch: tapping anywhere outside a lineup clears the focus
  useEffect(() => {
    const away = (e) => { if (!e.target.closest('[data-lineup-stage]')) setFocus(null) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [])

  return (
    <>
      <style>{CSS}</style>

      {/* focus overlay: page goes black & white and dark, lineups stay lit above it */}
      <div
        aria-hidden
        className="fixed inset-0 z-20 pointer-events-none transition-opacity duration-500"
        style={{
          opacity: focus ? 1 : 0,
          background: 'radial-gradient(ellipse at 50% 55%, rgba(8,10,24,.55) 0%, rgba(3,4,10,.9) 100%)',
          WebkitBackdropFilter: 'grayscale(1) contrast(1.1) blur(2px)',
          backdropFilter: 'grayscale(1) contrast(1.1) blur(2px)',
        }}
      />

      <TeamHeader />

      {c.length > 0 && <Stage stageId="c" title="C-Suite" ghost="C-SUITE" members={c} focus={focus} setFocus={setFocus} />}
      {d.length > 0 && <Stage stageId="d" title="D-Suite & Deputies" ghost="D-SUITE" members={d} focus={focus} setFocus={setFocus} />}

      {core.length > 0 && (
        <Section title="Core Members">
          <CardGrid>
            {core.map((m) => <MemberCard key={m.id} m={m} size="md" />)}
          </CardGrid>
        </Section>
      )}
    </>
  )
}

export default TeamLineup
