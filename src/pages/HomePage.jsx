import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Sparkles, Video, Camera, Check } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import MediaFrame from '../components/MediaFrame'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { NICHE_META } from '../data/seed'

const FEATURE_CARDS = [
  { key: 'hair', slug: 'hair-hero-styling-motion', number: '01', meta: NICHE_META.hair },
  { key: 'face', slug: 'face-sunglasses-editorial', number: '02', meta: NICHE_META.face },
  { key: 'hands', slug: 'hands-eyewear-hold', number: '03', meta: NICHE_META.hands },
  { key: 'fashion', slug: 'fashion-silhouette-brown-cream', number: '04', meta: NICHE_META.fashion },
]

export default function HomePage() {
  const { settings, getMediaBySlug, openLightbox } = usePortfolio()

  const heroItem = getMediaBySlug('home-hero-guitar')
  const hoverItem = getMediaBySlug('home-hover-hedge-mirror')
  const altItem = getMediaBySlug('home-alt-white-editorial')

  return (
    <PageShell>
      {/* HERO COMP CARD */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Copy Column */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#B85D3B]">
              <span className="inline-block h-px w-8 bg-[#B85D3B]" />
              {settings.roleLine}
            </p>

            <h1 className="mt-5 font-serif text-6xl font-bold leading-[0.88] tracking-[0.14em] text-[#1C1714] sm:text-7xl xl:text-[96px]">
              {settings.masthead || 'KOMAL'}
            </h1>

            <p className="mt-7 max-w-2xl font-serif text-2xl font-medium leading-[1.28] text-[#1C1714] sm:text-3xl lg:text-[34px]">
              {settings.heroHeadline}
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6E6055]">
              {settings.heroSubline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/work"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#1C1714] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#B85D3B]"
              >
                Send a Product / Brief
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#feature-map"
                className="inline-flex items-center gap-2 rounded-full border border-[#1C1714]/20 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
              >
                Explore Showcases
              </a>
            </div>
          </div>

          {/* Hero Portrait Slot (LCP image: priority=true, object-top) */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -left-3 hidden h-full w-full border border-[#B85D3B]/35 sm:block"
              />
              <MediaFrame
                item={heroItem}
                fallbackTitle="Home Hero — Guitar Editorial"
                aspect="4/5"
                objectPosition={heroItem?.object_position || 'top'}
                priority
                onClick={heroItem?.media_url ? () => openLightbox(heroItem) : undefined}
                className="relative z-10 shadow-sm"
              />
              <div className="relative z-20 mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#6E6055]">
                <span>{settings.location}</span>
                <span className="text-[#B85D3B]">Pure UGC Portfolio</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK PROFILE STRIP */}
      <section className="border-y border-[#1C1714]/12 bg-[#F0E8DC]/70">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-6 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:grid-cols-6 lg:px-10">
          {(settings.profileStrip || []).map((entry, idx) => (
            <div key={`${entry.label}-${idx}`} className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                {entry.label}
              </p>
              <p className="mt-1.5 text-sm font-medium leading-snug text-[#1C1714]">
                {entry.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT BIO + DUAL-LOOK HOVER CARD */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              About Komal
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] text-[#1C1714] sm:text-5xl">
              Software precision by day. Honest visual storytelling off the clock.
            </h2>
            <div className="mt-7 space-y-5 text-base leading-[1.78] text-[#1C1714]/82">
              <p>{settings.aboutBio1}</p>
              <p>{settings.aboutBio2}</p>
            </div>

            {/* Pure UGC Callout Edge Card */}
            <div className="mt-10 border-l-2 border-[#B85D3B] bg-[#F0E8DC] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
                <Sparkles className="h-3.5 w-3.5" />
                The Pure UGC Edge
              </div>
              <p className="mt-3 font-serif text-2xl font-medium leading-snug text-[#1C1714]">
                {settings.pureUgcCallout}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#6E6055]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#B85D3B]" /> No follower-count fee
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#B85D3B]" /> Brand-owned files
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#B85D3B]" /> English &amp; Hindi delivery
                </span>
              </div>
            </div>
          </Reveal>

          {/* Dual-Look Hover Swap Card */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="group relative">
              <div className="relative overflow-hidden bg-[#F0E8DC]">
                <MediaFrame
                  item={hoverItem}
                  fallbackTitle="Dual-Look Mirror & Hedge"
                  aspect="4/5"
                  onClick={hoverItem?.media_url ? () => openLightbox(hoverItem) : undefined}
                />
                {/* Smoothly crossfades to editorial alternate look on hover */}
                {hoverItem?.media_url && altItem?.media_url && (
                  <img
                    src={altItem.media_url}
                    alt=""
                    aria-hidden="true"
                    fetchPriority="low"
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: altItem.objectPosition || '50% 22%' }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                  />
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#1C1714]/12 pt-3 text-xs text-[#6E6055]">
                <span className="uppercase tracking-[0.16em]">Dual-Look Editorial</span>
                <span className="inline-flex items-center gap-1.5 text-[#B85D3B]">
                  <Camera className="h-3.5 w-3.5" />
                  {hoverItem?.media_url && altItem?.media_url ? 'Hover to swap' : 'Natural Light'}
                </span>
              </div>
            </div>

            {altItem && (
              <div className="mt-6">
                <MediaFrame
                  item={altItem}
                  fallbackTitle="Editorial Alternate"
                  aspect="4/5"
                  onClick={altItem.media_url ? () => openLightbox(altItem) : undefined}
                />
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6E6055]">
                  <span className="font-serif text-base font-medium text-[#1C1714]">
                    {altItem.title}
                  </span>
                  <span className="uppercase tracking-[0.14em] text-[#B85D3B]">Editorial Alt</span>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 3-STEP HOW IT WORKS */}
      <section className="bg-[#1C1714] py-20 text-[#FAF6F0] lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal className="flex flex-col justify-between gap-4 border-b border-[#FAF6F0]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Low-Friction Workflow
              </p>
              <h2 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
                How It Works
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#FAF6F0]/72">
              No clunky agency decks or multi-week retainers. Just great products filmed cleanly.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {(settings.howItWorks || []).map((item, idx) => (
              <Reveal key={item.step || idx} delay={idx * 0.08} className="flex flex-col">
                <span className="font-serif text-5xl font-light text-[#B85D3B]">
                  {item.step || `0${idx + 1}`}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-medium leading-snug text-[#FAF6F0]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#FAF6F0]/72">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4-CARD FEATURE MAP */}
      <section id="feature-map" className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 lg:px-10 lg:pt-28">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Feature Map
            </p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1C1714] sm:text-5xl">
              Explore by Visual Focus
            </h2>
          </div>
          <Link
            to="/wins"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:text-[#B85D3B]"
          >
            View PR &amp; Brand Wins
            <ArrowUpRight className="h-4 w-4 text-[#B85D3B]" />
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:gap-10">
          {FEATURE_CARDS.map((card, idx) => {
            const media = getMediaBySlug(card.slug)
            return (
              <Reveal key={card.key} delay={idx * 0.06}>
                <Link
                  to={card.meta.route}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B85D3B]"
                >
                  <div className="overflow-hidden border border-[#1C1714]/8 bg-[#F0E8DC] transition-colors duration-300 group-hover:border-[#B85D3B]/45">
                    <MediaFrame
                      item={media}
                      fallbackTitle={`${card.meta.title} — ${card.key.toUpperCase()}`}
                      aspect="4/5"
                    />
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4 border-b border-[#1C1714]/12 pb-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                        {card.meta.eyebrow}
                      </p>
                      <h3 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714] transition-colors group-hover:text-[#B85D3B]">
                        {card.meta.title}
                      </h3>
                      <p className="mt-1.5 max-w-md text-sm text-[#6E6055]">
                        {card.meta.subtitle}
                      </p>
                    </div>
                    <span className="mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1C1714]/15 text-[#1C1714] transition-all duration-300 group-hover:border-[#B85D3B] group-hover:bg-[#B85D3B] group-hover:text-[#FAF6F0]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>

        {/* Bottom CTA Strip */}
        <Reveal className="mt-20 flex flex-col items-start justify-between gap-6 border border-[#1C1714]/12 bg-[#F0E8DC] p-8 sm:p-12 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              <Video className="h-3.5 w-3.5" />
              Currently Booking First Wave Collabs
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Have a product that deserves clean light and honest framing?
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#B85D3B] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#9D4B2C]"
          >
            Start a Collaboration
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>
    </PageShell>
  )
}
