import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePortfolio } from '../context/PortfolioContext'
import { isSafeHttpUrl } from '../lib/mediaUtils'
import { InstagramIcon, YouTubeIcon } from './SocialIcons'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/hair', label: 'Hair' },
  { to: '/face', label: 'Face' },
  { to: '/hands', label: 'Hands' },
  { to: '/fashion', label: 'Fashion' },
  { to: '/wins', label: 'PR & Wins' },
  { to: '/work', label: 'Work With Me', cta: true },
]

export default function Header() {
  const { settings } = usePortfolio()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#1C1714]/10 bg-[#FAF6F0]/88 backdrop-blur-md'
          : 'border-b border-transparent bg-[#FAF6F0]/75 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Masthead */}
        <Link
          to="/"
          className="font-serif text-2xl font-bold tracking-[0.22em] text-[#1C1714] transition-colors hover:text-[#B85D3B] sm:text-[26px]"
        >
          {settings.masthead || 'KOMAL'}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) =>
            link.cta ? (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? 'bg-[#B85D3B] text-[#FAF6F0]'
                      : 'bg-[#1C1714] text-[#FAF6F0] hover:bg-[#B85D3B]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    isActive ? 'text-[#B85D3B]' : 'text-[#6E6055] hover:text-[#1C1714]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="header-active-underline"
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-[#B85D3B]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            )
          )}
          {isSafeHttpUrl(settings.instagramUrl) && (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-[#6E6055] transition-colors hover:text-[#B85D3B]"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          )}
          {isSafeHttpUrl(settings.youtubeUrl) && (
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="text-[#6E6055] transition-colors hover:text-[#B85D3B]"
            >
              <YouTubeIcon className="h-4 w-4" />
            </a>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#1C1714]/15 text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#1C1714]/10 bg-[#FAF6F0] lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-5 sm:px-8">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    link.cta
                      ? `mt-3 inline-flex items-center justify-center rounded-full px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                          isActive
                            ? 'bg-[#B85D3B] text-[#FAF6F0]'
                            : 'bg-[#1C1714] text-[#FAF6F0] hover:bg-[#B85D3B]'
                        }`
                      : `border-b border-[#1C1714]/8 py-3 font-serif text-2xl font-medium transition-colors ${
                          isActive ? 'text-[#B85D3B]' : 'text-[#1C1714] hover:text-[#B85D3B]'
                        }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              {(isSafeHttpUrl(settings.instagramUrl) || isSafeHttpUrl(settings.youtubeUrl)) && (
                <div className="mt-4 flex items-center gap-4 border-t border-[#1C1714]/10 pt-4">
                  {isSafeHttpUrl(settings.instagramUrl) && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#6E6055] hover:text-[#B85D3B]"
                    >
                      <InstagramIcon className="h-4 w-4" /> Instagram
                    </a>
                  )}
                  {isSafeHttpUrl(settings.youtubeUrl) && (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#6E6055] hover:text-[#B85D3B]"
                    >
                      <YouTubeIcon className="h-4 w-4" /> YouTube
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
