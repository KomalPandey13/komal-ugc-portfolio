import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Play, Sparkles } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { isSafeHttpUrl, resolveVideoEmbed } from '../lib/mediaUtils'

const FILTERS = ['All', 'Gifted/PR', 'Paid UGC', 'Campaign']

export default function WinsPage() {
  const { prWins, openVideo } = usePortfolio()
  const [filter, setFilter] = useState('All')

  const filtered =
    filter === 'All' ? prWins : prWins.filter((w) => w.collab_type === filter)

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
          Partnerships &amp; Deliverables
        </p>
        <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] text-[#1C1714] sm:text-6xl lg:text-7xl">
          PR, Gifted Collabs &amp; Brand Wins
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6E6055] sm:text-lg">
          A living archive of brand collaborations, gifted product stories, and Pure UGC deliverables built for real feeds and product pages.
        </p>

        {/* Filter Pills */}
        <div className="mt-10 flex flex-wrap gap-2.5">
          {FILTERS.map((tab) => {
            const active = filter === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`cursor-pointer rounded-full border px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'border-[#1C1714] bg-[#1C1714] text-[#FAF6F0]'
                    : 'border-[#1C1714]/15 bg-[#FAF6F0] text-[#6E6055] hover:border-[#B85D3B] hover:text-[#1C1714]'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>

        {/* Content Grid or First Wave Empty State */}
        {filtered.length === 0 ? (
          <Reveal className="mt-14 border border-[#1C1714]/12 bg-[#F0E8DC] px-6 py-16 text-center sm:px-12 sm:py-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B85D3B]/35 bg-[#FAF6F0] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
              <Sparkles className="h-3.5 w-3.5" />
              Currently Booking
            </span>
            <h2 className="mx-auto mt-6 max-w-2xl font-serif text-4xl font-semibold leading-tight text-[#1C1714] sm:text-5xl">
              First Wave Collabs Open
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#6E6055]">
              {filter === 'All'
                ? 'I am selectively accepting founding PR/gifted samples and Pure UGC briefs across Haircare, Skincare, Jewelry, Ethnic Fashion, and Footwear. Your product could be featured right here.'
                : `No ${filter} partnerships listed yet. Reach out to book this lane for the upcoming wave.`}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/work"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1714] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#B85D3B]"
              >
                Send a Product / Brief
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/hair"
                className="inline-flex items-center gap-2 rounded-full border border-[#1C1714]/20 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
              >
                View Showcases
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((win, idx) => {
              const hasLink = isSafeHttpUrl(win.external_url)
              const embed = hasLink ? resolveVideoEmbed(win.external_url) : { type: 'none' }
              const isPlayableVideo = embed.type === 'iframe' || embed.type === 'video'

              return (
                <Reveal
                  key={win.id}
                  delay={idx * 0.06}
                  className="flex flex-col overflow-hidden border border-[#1C1714]/12 bg-[#FAF6F0]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F0E8DC]">
                    {win.image_url ? (
                      <img
                        src={win.image_url}
                        alt={`${win.brand_name} — ${win.product_name}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="placeholder-editorial flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                          {win.collab_type}
                        </p>
                        <p className="mt-2 font-serif text-3xl font-semibold text-[#1C1714]">
                          {win.brand_name}
                        </p>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#FAF6F0]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1C1714] backdrop-blur-sm">
                      {win.collab_type}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B85D3B]">
                          {win.brand_name}
                        </p>
                        <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1C1714]">
                          {win.product_name}
                        </h2>
                      </div>
                      {win.collab_date && (
                        <span className="shrink-0 text-[11px] text-[#6E6055]">{win.collab_date}</span>
                      )}
                    </div>

                    {win.deliverable_badge && (
                      <span className="mt-3 inline-flex w-fit rounded-full border border-[#1C1714]/12 bg-[#F0E8DC] px-3 py-1 text-[11px] font-medium text-[#1C1714]">
                        {win.deliverable_badge}
                      </span>
                    )}

                    {win.summary && (
                      <p className="mt-4 flex-1 text-sm leading-relaxed text-[#6E6055]">
                        {win.summary}
                      </p>
                    )}

                    {hasLink && (
                      <div className="mt-5 pt-4 border-t border-[#1C1714]/10">
                        {isPlayableVideo ? (
                          <button
                            type="button"
                            onClick={() =>
                              openVideo({
                                title: `${win.brand_name} — ${win.product_name}`,
                                caption: win.deliverable_badge || win.collab_type,
                                media_url: win.external_url,
                                poster_url: win.image_url,
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#B85D3B] hover:text-[#1C1714]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Watch Preview
                          </button>
                        ) : (
                          <a
                            href={win.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#B85D3B] hover:text-[#1C1714]"
                          >
                            View Post / Deliverable
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </section>
    </PageShell>
  )
}
