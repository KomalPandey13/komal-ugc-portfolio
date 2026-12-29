import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { buildMailtoUrl, buildWhatsAppUrl, isSafeHttpUrl } from '../lib/mediaUtils'
import { InstagramIcon, YouTubeIcon } from './SocialIcons'

export default function Footer() {
  const { settings } = usePortfolio()
  const waUrl = buildWhatsAppUrl(settings.whatsapp, settings.whatsappText)
  const mailUrl = buildMailtoUrl(settings.email, 'Pure UGC Collaboration Inquiry')

  return (
    <footer className="mt-24 border-t border-[#1C1714]/12 bg-[#F0E8DC]/60">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-serif text-4xl font-bold tracking-[0.2em] text-[#1C1714] sm:text-5xl">
              {settings.masthead || 'KOMAL'}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6E6055]">
              {settings.roleLine}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#6E6055]/85">
              {settings.location} · {settings.shippingNote}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Showcases
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#1C1714]/85">
                <li>
                  <Link to="/hair" className="transition-colors hover:text-[#B85D3B]">
                    Hair
                  </Link>
                </li>
                <li>
                  <Link to="/face" className="transition-colors hover:text-[#B85D3B]">
                    Face &amp; Expressions
                  </Link>
                </li>
                <li>
                  <Link to="/hands" className="transition-colors hover:text-[#B85D3B]">
                    Hands &amp; Jewelry
                  </Link>
                </li>
                <li>
                  <Link to="/fashion" className="transition-colors hover:text-[#B85D3B]">
                    Fashion &amp; Footwear
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Collaborate
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#1C1714]/85">
                <li>
                  <Link to="/wins" className="transition-colors hover:text-[#B85D3B]">
                    PR &amp; Brand Wins
                  </Link>
                </li>
                <li>
                  <Link to="/work" className="transition-colors hover:text-[#B85D3B]">
                    Work With Me
                  </Link>
                </li>
                <li>
                  <Link to="/work#inquiry" className="transition-colors hover:text-[#B85D3B]">
                    Send a Brief
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Direct Contact
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href={mailUrl}
                    className="inline-flex items-center gap-2 text-[#1C1714]/85 transition-colors hover:text-[#B85D3B]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#B85D3B]" />
                    <span className="break-all">Email</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#1C1714]/85 transition-colors hover:text-[#B85D3B]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#B85D3B]" />
                    <span>{settings.whatsappDisplay}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </li>
                {isSafeHttpUrl(settings.instagramUrl) && (
                  <li>
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#1C1714]/85 transition-colors hover:text-[#B85D3B]"
                    >
                      <InstagramIcon className="h-4 w-4 shrink-0 text-[#B85D3B]" />
                      <span>Instagram</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  </li>
                )}
                {isSafeHttpUrl(settings.youtubeUrl) && (
                  <li>
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#1C1714]/85 transition-colors hover:text-[#B85D3B]"
                    >
                      <YouTubeIcon className="h-4 w-4 shrink-0 text-[#B85D3B]" />
                      <span>YouTube</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#1C1714]/10 pt-6 text-xs text-[#6E6055] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.masthead || 'KOMAL'}. Pure UGC &amp; Editorial Portfolio.</p>
          <div className="flex items-center gap-6">
            <span>{settings.email}</span>
            <Link
              to="/admin"
              className="text-[11px] uppercase tracking-[0.18em] text-[#6E6055]/65 transition-colors hover:text-[#B85D3B]"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
