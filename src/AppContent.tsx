import { Routes, Route, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CookieConsent from './components/CookieConsent'
import SeoManager from './components/SeoManager'
import { contentPages } from './data/contentPages'

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Services = lazy(() => import('./pages/Services'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Contact = lazy(() => import('./pages/Contact'))
const Adopt = lazy(() => import('./pages/Adopt'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsOfService = lazy(() => import('./pages/TermsOfService'))
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'))
const ContentPage = lazy(() => import('./pages/ContentPage'))
const Admin = lazy(() => import('./pages/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ChatBot = lazy(() => import('./components/ChatBot'))

function AppContent() {
  const [isMounted, setIsMounted] = useState(false)
  const isAdmin = useLocation().pathname.startsWith('/admin')

  // Чатботът не е част от съдържанието на страницата – зарежда се след нея
  useEffect(() => {
    setIsMounted(true)
  }, [])

  return (
    <>
      <SeoManager />
      <a href="#main-content" className="skip-link">
        Skip to main content / Към основното съдържание
      </a>
      <div className="min-h-screen bg-gradient-to-br from-warm-white via-soft-lavender to-light-peach">
        {!isAdmin && <Navbar />}
        <main id="main-content">
          <Suspense fallback={
            <div className="flex items-center justify-center min-h-[60vh]" role="status" aria-live="polite">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-luxury-purple" aria-hidden="true"></div>
              <span className="sr-only">Зареждане...</span>
            </div>
          }>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/adopt" element={<Adopt />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              {contentPages.map((page) => (
                <Route key={page.path} path={page.path} element={<ContentPage page={page} />} />
              ))}
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        {!isAdmin && <Footer />}
        {!isAdmin && (
          <CookieConsent
            onAccept={() => {}}
            onReject={() => {}}
            onCustomize={() => {}}
          />
        )}
        {isMounted && !isAdmin && (
          <Suspense fallback={null}>
            <ChatBot />
          </Suspense>
        )}
        <Analytics />
      </div>
    </>
  )
}

export default AppContent
