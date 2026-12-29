import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import MediaFrame from '../components/MediaFrame'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { NICHE_META } from '../data/seed'

export default function HairPage() {
  const { getMediaByCategory, openLightbox, openVideo } = usePortfolio()
  const meta = NICHE_META.hair

  const items = getMediaByCategory('hair')
  const hero = items.find((i) => i.slot_type === 'hero') || items.find((i) => i.media_kind === 'image')
  const galleries = items.filter((i) => i.media_kind === 'image' && i.id !== hero?.id)
  const videos = items.filter((i) => i.media_kind === 'video')

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              {meta.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] text-[#1C1714] sm:text-6xl lg:text-7xl">
              {meta.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6E6055] sm:text-lg">
              {meta.subtitle}
            </p>
            <p className="mt-5 max-w-xl text-sm leading-[1.78] text-[#1C1714]/82">
              {meta.pitch}
            </p>

            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Best For
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {meta.bestFor.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#1C1714]/15 bg-[#F0E8DC] px-4 py-2 text-xs font-medium text-[#1C1714]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Featured Styling Motion Frame */}
          <div className="lg:col-span-6">
            <MediaFrame
              item={hero}
              fallbackTitle="Featured Styling Motion"
              aspect="4/5"
              priority
              onClick={hero?.media_url ? () => openLightbox(hero) : undefined}
            />
            {hero?.title && (
              <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[#6E6055]">
                {hero.title}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Editorial Photo Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <Reveal className="border-t border-[#1C1714]/12 pt-12">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
            Length, Movement &amp; Gloss Detail
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {galleries.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={idx * 0.06}
              className={idx === 1 ? 'lg:translate-y-6' : ''}
            >
              <MediaFrame
                item={item}
                aspect={item.aspect_ratio || '3/4'}
                onClick={item.media_url ? () => openLightbox(item) : undefined}
              />
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-medium text-[#1C1714]">{item.title}</h3>
                {item.tags?.[0] && (
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#B85D3B]">
                    {item.tags[0]}
                  </span>
                )}
              </div>
              {item.caption && (
                <p className="mt-1 text-xs leading-relaxed text-[#6E6055]">{item.caption}</p>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9:16 Video Reels */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-4 border-t border-[#1C1714]/12 pt-14 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Motion Samples
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              9:16 Haircare Reels
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:text-[#B85D3B]"
          >
            Send a hair sample <ArrowRight className="h-4 w-4 text-[#B85D3B]" />
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((vid, idx) => (
            <Reveal key={vid.id} delay={idx * 0.08}>
              <MediaFrame
                item={vid}
                aspect="9/16"
                isVideo
                onClick={vid.media_url ? () => openVideo(vid) : undefined}
              />
              <h3 className="mt-3 font-serif text-xl font-medium text-[#1C1714]">{vid.title}</h3>
              {vid.caption && <p className="mt-1 text-xs text-[#6E6055]">{vid.caption}</p>}
            </Reveal>
          ))}
        </div>
      </section>
    </PageShell>
  )
}
