import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import {
  DEVELOPERS,
  DeveloperOrbitalRings,
  DeveloperProfileCard,
} from './DevelopedBy'

const FILTER_CATEGORIES = ['All', 'Lead', 'Frontend', 'Backend', 'Design']

const DevelopersPage = () => {
  const location = useLocation()
  const [activeFilter, setActiveFilter] = useState('All')
  const [highlightedId, setHighlightedId] = useState(null)

  useEffect(() => {
    if (!location.hash.startsWith('#dev-')) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const targetId = location.hash.replace('#dev-', '')
    setHighlightedId(targetId)
    setActiveFilter('All')

    const scrollTimer = window.setTimeout(() => {
      document.getElementById(`dev-${targetId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }, 100)

    const clearTimer = window.setTimeout(() => {
      setHighlightedId(null)
    }, 2600)

    return () => {
      window.clearTimeout(scrollTimer)
      window.clearTimeout(clearTimer)
    }
  }, [location.hash])

  const filteredDevelopers =
    activeFilter === 'All'
      ? DEVELOPERS
      : DEVELOPERS.filter((dev) => dev.category === activeFilter)

  return (
    <section
      aria-labelledby="all-developers-heading"
      className="relative z-10 min-h-[70vh] w-full overflow-hidden px-4 pt-20 sm:pt-24 pb-16 sm:px-8 sm:pb-24"
    >
      <DeveloperOrbitalRings
        size={250}
        withDot={false}
        className="absolute -left-20 -top-20 opacity-85 sm:-left-10 sm:-top-16 lg:left-6"
      />
      <DeveloperOrbitalRings
        size={220}
        withDot={false}
        className="absolute -right-16 -top-16 opacity-85 sm:-right-6 sm:-top-12 lg:right-10"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-8 flex items-center sm:mb-10">
          <Link
            to="/#developed-by"
            className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-[#0E2044] transition-colors duration-150 hover:text-[#C0202A]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <div className="mb-3 flex items-center justify-center gap-3.5 sm:mb-4">
            <span aria-hidden="true" className="inline-block h-[1.5px] w-8 bg-[#C0202A]/55" />
            <span className="text-xs font-bold tracking-[0.22em] text-[#C0202A] sm:text-[13px]">
              E-SUMMIT &apos;27
            </span>
            <span aria-hidden="true" className="inline-block h-[1.5px] w-8 bg-[#C0202A]/55" />
          </div>

          <h1
            id="all-developers-heading"
            className="font-display text-[clamp(2.85rem,7vw,4.75rem)] font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-[#0E2044]"
          >
            Developed <span className="text-[#C0202A]">By</span>
          </h1>

          <p className="mt-3 text-sm text-[#434f68] sm:mt-4 sm:text-base">
            The people who built the E-Summit &apos;27 website.
          </p>

          <div aria-hidden="true" className="mx-auto mt-5 h-[2.5px] w-11 rounded-full bg-[#C0202A]" />
        </div>

        <div className="mb-8 flex justify-center sm:mb-10">
          <div
            role="tablist"
            aria-label="Filter developers by role"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-white/80 bg-white/65 p-1.5 backdrop-blur-sm"
          >
            {FILTER_CATEGORIES.map((category) => {
              const isActive = activeFilter === category
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 sm:px-4 sm:text-[13px] ${
                    isActive
                      ? 'bg-[#0E2044] text-white shadow-sm'
                      : 'text-[#434f68] hover:bg-white/70 hover:text-[#0E2044]'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {filteredDevelopers.map((developer) => (
            <DeveloperProfileCard
              key={developer.id}
              developer={developer}
              highlighted={highlightedId === developer.id}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default DevelopersPage
