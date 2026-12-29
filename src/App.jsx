import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Header from './components/Header'
import Footer from './components/Footer'
import LightboxModal from './components/LightboxModal'
import VideoModal from './components/VideoModal'
import HomePage from './pages/HomePage'
import HairPage from './pages/HairPage'
import FacePage from './pages/FacePage'
import HandsPage from './pages/HandsPage'
import FashionPage from './pages/FashionPage'
import WinsPage from './pages/WinsPage'
import WorkPage from './pages/WorkPage'

const AdminPage = lazy(() => import('./pages/AdminPage'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#1C1714]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <LightboxModal />
      <VideoModal />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      {isAdmin ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] text-sm text-[#6E6055]">
              Loading Admin Studio…
            </div>
          }
        >
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
      ) : (
        <PublicLayout>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/hair" element={<HairPage />} />
              <Route path="/face" element={<FacePage />} />
              <Route path="/hands" element={<HandsPage />} />
              <Route path="/fashion" element={<FashionPage />} />
              <Route path="/wins" element={<WinsPage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </PublicLayout>
      )}
    </MotionConfig>
  )
}
