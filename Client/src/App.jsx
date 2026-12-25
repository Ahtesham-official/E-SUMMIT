import React, { useState, useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import './index.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import WhatToExpect from './components/WhatToExpect'
import Speakers from './components/Speakers'
import Sponsors from './components/Sponsors'
import DevelopedBy from './components/DevelopedBy'
import FooterSection from './components/FooterSection'
import LoadingScreen from './components/LoadingScreen'
import BackgroundCircles from './components/BackgroundCircles'
import { AuthProvider } from './context/AuthContext'

const TicketsPage = lazy(() => import('./components/TicketsPage'))
const EventsPage = lazy(() => import('./components/EventsPage'))
const AllSpeakersPage = lazy(() => import('./components/AllSpeakersPage'))
const MyTicketsPage = lazy(() => import('./components/MyTicketsPage'))
const TeamPage = lazy(() => import('./components/TeamPage'))
const DevelopersPage = lazy(() => import('./components/DevelopersPage'))
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'))
const TeamAdmin = lazy(() => import('./components/admin/TeamAdmin'))

const INTRO_KEY = 'esummit27_intro_seen'

const shouldPlayIntro = () => {
  const p = window.location.pathname
  if (p.startsWith('/team') || p.startsWith('/admin')) return false
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return true
  }
}

const markIntroSeen = () => {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    /* storage unavailable (private mode) - intro just replays next load */
  }
}

const MainPage = ({ loading, onRegisterClick }) => (
  <main>
    <Hero animate={!loading} onRegisterClick={onRegisterClick} />
    <WhatToExpect />
    <Speakers />
    <Sponsors />
    <DevelopedBy />
  </main>
)

const AppContent = () => {
  // Intro animation plays once per browser session, and never on /team or /admin
  const [loading, setLoading] = useState(shouldPlayIntro)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.6,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    const rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  const handleRegisterClick = () => {
    navigate('/tickets')
  }

  const isAdminRoute = location.pathname.startsWith('/admin')

  useEffect(() => {
    const publicRoutes = ['/', '/tickets', '/events', '/speakers', '/team', '/developers']
    const canonicalLink = document.querySelector('link[rel="canonical"]')
    if (canonicalLink && publicRoutes.includes(location.pathname)) {
      const path = location.pathname === '/' ? '/' : location.pathname
      canonicalLink.setAttribute('href', `https://www.tcetesummit27.in${path}`)
    }
  }, [location.pathname])

  return (
    <div className='relative w-full overflow-x-hidden scroll-smooth font-sans bg-[#E8DDDC] min-h-screen flex flex-col'>
      {!isAdminRoute && <BackgroundCircles />}
      {!isAdminRoute && loading && <LoadingScreen onComplete={() => { markIntroSeen(); setLoading(false) }} />}
      {!isAdminRoute && (
        <Navbar
          animate={!loading}
          onRegisterClick={handleRegisterClick}
        />
      )}
      <div className='flex-1'>
        {!isAdminRoute && (
          <div className="w-full mt-[max(10vh,64px)] h-12 sm:h-16 md:h-20 bg-[#121528] flex justify-center items-center relative z-30">
            <img src="/TCET_BANNER_PC.png" className="h-full w-auto max-w-full object-contain px-2" alt="TCET Banner" />
          </div>
        )}
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Routes>
            <Route path="/" element={<MainPage loading={loading} onRegisterClick={handleRegisterClick} />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/speakers" element={<AllSpeakersPage />} />
            <Route path="/my-tickets" element={<MyTicketsPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/developers" element={<DevelopersPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </Suspense>
      </div>
      {!isAdminRoute && <FooterSection />}
    </div>
  )
}

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
