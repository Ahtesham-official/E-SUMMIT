import React, { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

/**
 * Editable roster for the EDIC Club E-Summit '27 Web Team.
 * Put photos in Client/public/developers/ (no spaces in filenames)
 * and set photoUrl like '/developers/ahana-kulkarni.jpg'.
 * Leave photoUrl as '' to show the clean silhouette fallback.
 * Optional social links (github, linkedin, instagram) show inline SVG icons only when filled in.
 */
export const DEVELOPERS = [
  {
    id: 'ahana-kulkarni',
    name: 'Ahana Kulkarni',
    role: 'Web Lead',
    category: 'Lead',
    initials: 'AK',
    photoUrl: '',
    silhouetteVariant: 1,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-02',
    name: 'Member 02',
    role: 'Full-Stack Developer',
    category: 'Lead',
    initials: '02',
    photoUrl: '',
    silhouetteVariant: 0,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-03',
    name: 'Member 03',
    role: 'Frontend Developer',
    category: 'Frontend',
    initials: '03',
    photoUrl: '',
    silhouetteVariant: 2,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-04',
    name: 'Member 04',
    role: 'UI/UX Designer',
    category: 'Design',
    initials: '04',
    photoUrl: '',
    silhouetteVariant: 3,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-05',
    name: 'Member 05',
    role: 'Backend Developer',
    category: 'Backend',
    initials: '05',
    photoUrl: '',
    silhouetteVariant: 0,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-06',
    name: 'Member 06',
    role: 'Frontend Developer',
    category: 'Frontend',
    initials: '06',
    photoUrl: '',
    silhouetteVariant: 1,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-07',
    name: 'Member 07',
    role: 'Backend Developer',
    category: 'Backend',
    initials: '07',
    photoUrl: '',
    silhouetteVariant: 2,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-08',
    name: 'Member 08',
    role: 'Frontend Developer',
    category: 'Frontend',
    initials: '08',
    photoUrl: '',
    silhouetteVariant: 3,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-09',
    name: 'Member 09',
    role: 'UI/UX Designer',
    category: 'Design',
    initials: '09',
    photoUrl: '',
    silhouetteVariant: 0,
    linkedin: '',
    github: '',
    instagram: '',
  },
  {
    id: 'member-10',
    name: 'Member 10',
    role: 'Full-Stack Developer',
    category: 'Backend',
    initials: '10',
    photoUrl: '',
    silhouetteVariant: 1,
    linkedin: '',
    github: '',
    instagram: '',
  },
]

const MARQUEE_ROW_ONE = [
  DEVELOPERS[0],
  DEVELOPERS[1],
  DEVELOPERS[2],
  DEVELOPERS[3],
  DEVELOPERS[4],
]

const MARQUEE_ROW_TWO = [
  DEVELOPERS[7],
  DEVELOPERS[8],
  DEVELOPERS[5],
  DEVELOPERS[6],
  DEVELOPERS[9],
]

const SILHOUETTE_PALETTES = [
  { coat: '#1e2c4f', lapel: '#131d36', shirt: '#e6e8ef' },
  { coat: '#2b4075', lapel: '#1e2f59', shirt: '#f0eef2' },
  { coat: '#2f343d', lapel: '#1f2329', shirt: '#ebeaf0' },
  { coat: '#3c434d', lapel: '#282d35', shirt: '#f7f7fa' },
]

/**
 * Compact orbital rings with rotating solid/dashed tracks and small filled planet dots.
 * Reuses the existing animate-orbit-slow / medium / inner classes in Client/src/index.css.
 */
export const DeveloperOrbitalRings = ({ className = '', size = 240, withDot = true }) => (
  <div
    aria-hidden="true"
    style={{ width: size, height: size }}
    className={`pointer-events-none select-none ${className}`}
  >
    {withDot && (
      <svg viewBox="0 0 300 300" fill="none" className="absolute inset-0 h-full w-full">
        <circle cx="150" cy="150" r="24" fill="rgba(192, 32, 42, 0.18)" />
      </svg>
    )}

    <div className="animate-orbit-slow absolute inset-0 origin-center">
      <svg viewBox="0 0 300 300" fill="none" className="h-full w-full">
        <circle cx="150" cy="150" r="142" stroke="rgba(192, 32, 42, 0.22)" strokeWidth="1.2" />
        <circle cx="150" cy="8" r="4.2" fill="rgba(192, 32, 42, 0.36)" />
      </svg>
    </div>

    <div className="animate-orbit-medium absolute inset-0 origin-center">
      <svg viewBox="0 0 300 300" fill="none" className="h-full w-full">
        <circle
          cx="150"
          cy="150"
          r="104"
          stroke="rgba(192, 32, 42, 0.30)"
          strokeWidth="1.25"
          strokeDasharray="7 8"
        />
        <circle cx="254" cy="150" r="5.5" fill="rgba(192, 32, 42, 0.48)" />
        <circle cx="98" cy="60" r="4.2" fill="rgba(192, 32, 42, 0.38)" />
        <circle cx="76.5" cy="223.5" r="4.8" fill="rgba(192, 32, 42, 0.42)" />
      </svg>
    </div>

    <div className="animate-orbit-inner absolute inset-0 origin-center">
      <svg viewBox="0 0 300 300" fill="none" className="h-full w-full">
        <circle cx="150" cy="150" r="66" stroke="rgba(192, 32, 42, 0.26)" strokeWidth="1.2" />
        <circle cx="150" cy="216" r="4" fill="rgba(192, 32, 42, 0.44)" />
      </svg>
    </div>
  </div>
)

const PortraitSilhouette = ({ variant = 0, initials = '' }) => {
  const uid = useId().replace(/:/g, '')
  const palette = SILHOUETTE_PALETTES[variant % SILHOUETTE_PALETTES.length]
  const isLongHair = variant === 1 || variant === 2
  const skinId = `dev-skin-${uid}`
  const coatId = `dev-coat-${uid}`

  return (
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden pt-5">
      <svg viewBox="0 0 240 270" fill="none" aria-hidden="true" className="h-[92%] w-auto max-w-full">
        <defs>
          <linearGradient id={skinId} x1="120" y1="52" x2="120" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d9c6c9" />
            <stop offset="100%" stopColor="#bfa7ac" />
          </linearGradient>
          <linearGradient id={coatId} x1="120" y1="138" x2="120" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.coat} />
            <stop offset="100%" stopColor={palette.lapel} />
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="145" rx="86" ry="104" fill="rgba(192, 32, 42, 0.045)" />

        {isLongHair && (
          <path
            d="M78 86C78 58 96 42 120 42C144 42 162 58 162 86L166 154C166 164 150 170 120 170C90 170 74 164 74 154L78 86Z"
            fill="#1f2536"
          />
        )}

        <path
          d="M36 270L46 186C50 160 66 146 92 140L120 134L148 140C174 146 190 160 194 186L204 270H36Z"
          fill={`url(#${coatId})`}
        />
        <path d="M98 138L120 206L142 138H98Z" fill={palette.shirt} />
        <path d="M95 138L120 218L84 172L95 138Z" fill={palette.lapel} />
        <path d="M145 138L120 218L156 172L145 138Z" fill={palette.lapel} />
        <path d="M66 196L58 270" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <path d="M174 196L182 270" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <rect x="105" y="112" width="30" height="32" rx="10" fill={`url(#${skinId})`} />
        <ellipse cx="120" cy="86" rx="32" ry="38" fill={`url(#${skinId})`} />

        {isLongHair ? (
          <path
            d="M86 80C86 55 101 44 120 44C139 44 154 55 154 80C146 66 135 58 120 58C105 58 94 66 86 80Z"
            fill="#1f2536"
          />
        ) : (
          <path
            d="M87 82C86 54 102 42 120 42C138 42 154 54 153 82C149 69 138 62 120 62C102 62 91 69 87 82Z"
            fill="#1c2231"
          />
        )}

        <text
          x="120"
          y="246"
          textAnchor="middle"
          fill="rgba(255, 255, 255, 0.34)"
          fontSize="14"
          fontWeight="700"
          letterSpacing="2"
          fontFamily="Barlow Condensed, sans-serif"
        >
          {initials}
        </text>
      </svg>
    </div>
  )
}

export const DeveloperProfileCard = ({ developer, highlighted = false }) => {
  const [imageError, setImageError] = useState(false)
  const showImage = Boolean(developer.photoUrl) && !imageError
  const hasSocials = Boolean(developer.linkedin || developer.github || developer.instagram)

  return (
    <article
      id={`dev-${developer.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_12px_28px_-14px_rgba(14,32,68,0.28)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(14,32,68,0.34)] ${
        highlighted ? 'border-[#C0202A] ring-2 ring-[#C0202A]/40' : 'border-white/90'
      }`}
    >
      <div className="dev-card-portrait-stage relative aspect-[4/4.35] w-full overflow-hidden">
        {showImage ? (
          <img
            src={developer.photoUrl}
            alt={`${developer.name} - ${developer.role}`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <PortraitSilhouette variant={developer.silhouetteVariant} initials={developer.initials} />
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center bg-[#0E2044] px-3 py-4 text-center sm:px-5 sm:py-5">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f24c58] sm:text-[11px]">
          {developer.role}
        </p>
        <h3 className="font-display w-full truncate text-[21px] font-bold uppercase leading-[1.08] tracking-[0.025em] text-white sm:text-[26px]">
          {developer.name}
        </h3>

        {hasSocials && (
          <div className="mt-2.5 flex items-center justify-center gap-3">
            {developer.linkedin && (
              <a
                href={developer.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${developer.name} on LinkedIn`}
                className="text-white/70 transition-colors hover:text-[#f24c58]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                </svg>
              </a>
            )}
            {developer.github && (
              <a
                href={developer.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${developer.name} on GitHub`}
                className="text-white/70 transition-colors hover:text-[#f24c58]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21V19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26V21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                </svg>
              </a>
            )}
            {developer.instagram && (
              <a
                href={developer.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${developer.name} on Instagram`}
                className="text-white/70 transition-colors hover:text-[#f24c58]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M7.8 2H16.2C19.4 2 22 4.6 22 7.8V16.2A5.8 5.8 0 0 1 16.2 22H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2M7.6 4A3.6 3.6 0 0 0 4 7.6V16.4C4 18.39 5.61 20 7.6 20H16.4A3.6 3.6 0 0 0 20 16.4V7.6C20 5.61 18.39 4 16.4 4H7.6M17.25 5.5A1.25 1.25 0 0 1 18.5 6.75A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75A1.25 1.25 0 0 1 17.25 5.5M12 7A5 5 0 0 1 17 12A5 5 0 0 1 12 17A5 5 0 0 1 7 12A5 5 0 0 1 12 7M12 9A3 3 0 0 0 9 12A3 3 0 0 0 12 15A3 3 0 0 0 15 12A3 3 0 0 0 12 9Z" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

const MarqueeRow = ({ items, direction, onSelectDeveloper }) => {
  const repeated = [...items, ...items, ...items, ...items]
  const trackClass = direction === 'left' ? 'dev-marquee-track-left' : 'dev-marquee-track-right'

  return (
    <div className="dev-marquee-mask w-full overflow-hidden py-1">
      <div className={trackClass}>
        {repeated.map((dev, index) => {
          const isDuplicate = index >= items.length * 2
          return (
            <div
              key={`${dev.id}-${direction}-${index}`}
              className="flex shrink-0 items-center"
              aria-hidden={isDuplicate ? true : undefined}
            >
              <button
                type="button"
                tabIndex={isDuplicate ? -1 : 0}
                onClick={() => onSelectDeveloper(dev.id)}
                className="font-display cursor-pointer whitespace-nowrap px-4 text-[clamp(2rem,4.6vw,3.35rem)] font-bold uppercase leading-none tracking-[0.02em] text-[#0E2044] transition-colors duration-150 hover:text-[#C0202A] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C0202A] sm:px-6"
              >
                {dev.name}
              </button>
              <span
                aria-hidden="true"
                className="mx-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#C0202A] sm:mx-2 sm:h-3 sm:w-3"
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

const DevelopedBy = () => {
  const navigate = useNavigate()

  const handleSelectDeveloper = (developerId) => {
    navigate(`/developers#dev-${developerId}`)
  }

  return (
    <section
      id="developed-by"
      aria-labelledby="developed-by-heading"
      className="relative z-10 w-full overflow-hidden px-5 py-16 sm:px-8 sm:py-24"
    >
      <DeveloperOrbitalRings
        size={250}
        className="absolute -right-24 top-8 opacity-90 sm:-right-16 sm:top-10 md:right-4 lg:right-14"
      />
      <DeveloperOrbitalRings
        size={200}
        className="absolute -bottom-20 -left-24 opacity-85 sm:-bottom-16 sm:-left-16 lg:left-4"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col">
        <div className="mb-10 max-w-2xl sm:mb-12">
          <div className="mb-4 flex items-center gap-3.5 sm:mb-5">
            <span aria-hidden="true" className="inline-block h-[2.5px] w-9 shrink-0 bg-[#C0202A]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C0202A] sm:text-[13px]">
              06 / WEB TEAM
            </span>
          </div>

          <h2
            id="developed-by-heading"
            className="font-display text-[clamp(3.1rem,8vw,5.5rem)] font-extrabold uppercase leading-[0.94] tracking-[0.015em] text-[#0E2044]"
          >
            Developed <span className="text-[#C0202A]">By</span>
          </h2>

          <p className="mt-4 max-w-lg text-base font-normal leading-relaxed text-[#434f68] sm:mt-5 sm:text-lg">
            The people who built the E-Summit &apos;27 website.
          </p>
        </div>

        <div
          className="dev-marquee-viewport -mx-5 mb-12 flex flex-col gap-3 sm:-mx-8 sm:mb-14 sm:gap-5"
          aria-label="Website development team members"
        >
          <MarqueeRow
            items={MARQUEE_ROW_ONE}
            direction="left"
            onSelectDeveloper={handleSelectDeveloper}
          />
          <MarqueeRow
            items={MARQUEE_ROW_TWO}
            direction="right"
            onSelectDeveloper={handleSelectDeveloper}
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => navigate('/developers')}
            className="group flex min-h-[58px] w-full cursor-pointer items-center justify-between rounded-2xl bg-[#0E2044] px-7 py-4 text-left text-sm font-bold uppercase tracking-[0.18em] text-white shadow-[0_14px_30px_-14px_rgba(14,32,68,0.48)] transition-all duration-200 hover:bg-[#132c5f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C0202A] sm:max-w-[460px] sm:px-8 sm:py-5 sm:text-[15px]"
          >
            <span className="whitespace-nowrap">View All Members</span>
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1.5"
              strokeWidth={2.25}
            />
          </button>
        </div>
      </div>
    </section>
  )
}

export default DevelopedBy
