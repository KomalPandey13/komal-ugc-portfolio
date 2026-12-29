import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  LogOut,
  Image,
  Trophy,
  FileText,
  Inbox,
  Send,
  ExternalLink,
  AlertCircle,
  Lock,
} from 'lucide-react'
import { isSupabaseConfigured, supabase, ADMIN_EMAIL } from '../lib/supabase'
import { fetchAllAdminData, signInAdmin, signOutAdmin } from '../lib/api'
import { usePortfolio } from '../context/PortfolioContext'
import {
  SEED_SETTINGS,
  SEED_MEDIA_ITEMS,
  SEED_PR_WINS,
  SEED_FAQS,
} from '../data/seed'
import MediaManager from '../components/admin/MediaManager'
import WinsManager from '../components/admin/WinsManager'
import CopyFaqsManager from '../components/admin/CopyFaqsManager'
import InquiriesInbox from '../components/admin/InquiriesInbox'
import PitchBackupTab from '../components/admin/PitchBackupTab'

const TABS = [
  { id: 'media', label: 'Media Library', icon: Image },
  { id: 'wins', label: 'PR & Brand Wins', icon: Trophy },
  { id: 'copy', label: 'Copy & FAQs', icon: FileText },
  { id: 'inbox', label: 'Inquiries', icon: Inbox },
  { id: 'pitch', label: 'Pitch & Backup', icon: Send },
]

export default function AdminPage() {
  const { refresh: refreshPublic } = usePortfolio()

  const [session, setSession] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [email, setEmail] = useState(ADMIN_EMAIL)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const [activeTab, setActiveTab] = useState('media')
  const [settings, setSettings] = useState(SEED_SETTINGS)
  const [mediaItems, setMediaItems] = useState(SEED_MEDIA_ITEMS)
  const [prWins, setPrWins] = useState(SEED_PR_WINS)
  const [faqs, setFaqs] = useState(SEED_FAQS)
  const [inquiries, setInquiries] = useState([])
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3400)
  }, [])

  const loadAdminData = useCallback(async () => {
    try {
      const data = await fetchAllAdminData()
      setSettings(data.settings)
      setMediaItems(data.mediaItems)
      setPrWins(data.prWins)
      setFaqs(data.faqs)
      setInquiries(data.inquiries)
    } catch (err) {
      notify(err.message || 'Could not load admin data.', 'error')
    }
  }, [notify])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null)
      setAuthChecking(false)
      if (data?.session) loadAdminData()
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession) loadAdminData()
    })

    return () => sub.subscription.unsubscribe()
  }, [loadAdminData])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setSigningIn(true)
    try {
      await signInAdmin(email, password)
      setPassword('')
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    await signOutAdmin()
    setSession(null)
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] text-sm text-[#6E6055]">
        Checking session…
      </div>
    )
  }

  // If Supabase IS configured and user is NOT signed in -> show Auth Login Screen
  if (isSupabaseConfigured && !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] px-5 py-12">
        <div className="w-full max-w-md border border-[#1C1714]/15 bg-[#F0E8DC] p-8 sm:p-10">
          <div className="flex items-center justify-between">
            <span className="font-serif text-2xl font-bold tracking-[0.2em] text-[#1C1714]">
              KOMAL
            </span>
            <Lock className="h-4 w-4 text-[#B85D3B]" />
          </div>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#1C1714]">
            Admin Studio
          </h1>
          <p className="mt-1 text-xs text-[#6E6055]">
            Sign in with your Supabase Auth credentials to manage portfolio media and inquiries.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full cursor-pointer rounded-full bg-[#1C1714] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#B85D3B] disabled:opacity-60"
            >
              {signingIn ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <Link
            to="/"
            className="mt-6 block text-center text-xs text-[#6E6055] hover:text-[#B85D3B]"
          >
            ← Back to Public Portfolio
          </Link>
        </div>
      </div>
    )
  }

  // Signed in OR local preview mode (shows subtle setup banner ONLY inside /admin)
  const newCount = inquiries.filter((i) => i.status === 'New').length

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1C1714]/12 bg-[#FAF6F0]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-serif text-xl font-bold tracking-[0.2em] text-[#1C1714]">
              KOMAL
            </Link>
            <span className="rounded-full bg-[#B85D3B]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85D3B]">
              CMS
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#6E6055] hover:text-[#1C1714]"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1C1714]/20 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:border-[#B85D3B] hover:text-[#B85D3B]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Subtle Setup Banner ONLY in /admin when Supabase is not configured */}
        {!isSupabaseConfigured && (
          <div className="mb-8 flex items-start gap-3 border border-[#B85D3B]/35 bg-[#F0E8DC] px-5 py-4 text-sm text-[#1C1714]">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B85D3B]" />
            <div>
              <p className="font-semibold">Local Preview Mode Active</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6E6055]">
                Connect <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
                <code>.env</code> (after running <code>supabase/schema.sql</code>) to enable real database persistence, auth login, and Storage uploads. Public pages never show this banner.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav aria-label="Admin sections" className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'border-[#1C1714] bg-[#1C1714] text-[#FAF6F0]'
                    : 'border-[#1C1714]/15 bg-[#FAF6F0] text-[#6E6055] hover:border-[#B85D3B] hover:text-[#1C1714]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {tab.id === 'inbox' && newCount > 0 && (
                  <span className="ml-1 rounded-full bg-[#B85D3B] px-1.5 py-0.5 text-[10px] text-white">
                    {newCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Active Panel */}
        {activeTab === 'media' && (
          <MediaManager
            mediaItems={mediaItems}
            setMediaItems={setMediaItems}
            onSaved={refreshPublic}
            notify={notify}
          />
        )}
        {activeTab === 'wins' && (
          <WinsManager
            prWins={prWins}
            setPrWins={setPrWins}
            onSaved={refreshPublic}
            notify={notify}
          />
        )}
        {activeTab === 'copy' && (
          <CopyFaqsManager
            settings={settings}
            setSettings={setSettings}
            faqs={faqs}
            setFaqs={setFaqs}
            onSaved={refreshPublic}
            notify={notify}
          />
        )}
        {activeTab === 'inbox' && (
          <InquiriesInbox
            inquiries={inquiries}
            setInquiries={setInquiries}
            settings={settings}
            notify={notify}
          />
        )}
        {activeTab === 'pitch' && (
          <PitchBackupTab
            settings={settings}
            mediaItems={mediaItems}
            prWins={prWins}
            faqs={faqs}
            inquiries={inquiries}
            notify={notify}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 rounded-full px-5 py-3 text-xs font-medium shadow-lg ${
            toast.type === 'error'
              ? 'bg-red-800 text-white'
              : 'bg-[#1C1714] text-[#FAF6F0]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}
