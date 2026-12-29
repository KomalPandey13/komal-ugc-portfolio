import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import MediaFrame from '../components/MediaFrame'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { NICHE_META } from '../data/seed'

export default function HandsPage() {
  const { getMediaByCategory, openLightbox, openVideo } = usePortfolio()
  const meta = NICHE_META.hands

  const items = getMediaByCategory('hands')
  const dedicatedGallery = items.filter(
    (i) => i.media_kind === 'image' && i.slot_type !== 'macro'
  )
  const macroCards = items.filter(
    (i) => i.media_kind === 'image' && i.slot_type === 'macro'
  )
  const videos = items.filter((i) => i.media_kind === 'video')

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              {meta.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] text-[#1C1714] sm:text-6xl lg:text-7xl">
              {meta.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6E6055] sm:text-lg">
              {meta.subtitle}
            </p>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-[1.78] text-[#1C1714]/82">{meta.pitch}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {meta.bestFor.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#1C1714]/15 bg-[#F0E8DC] px-3.5 py-1.5 text-xs font-medium text-[#1C1714]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Dedicated hands uploads appear automatically above macro cards when added later */}
        {dedicatedGallery.length > 0 && (
          <div className="mt-14">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Dedicated Macro Shoots
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {dedicatedGallery.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.06}>
                  <MediaFrame
                    item={item}
                    aspect={item.aspect_ratio || '4/5'}
                    priority={idx === 0}
                    onClick={item.media_url ? () => openLightbox(item) : undefined}
                  />
                  <h3 className="mt-3 font-serif text-xl font-medium text-[#1C1714]">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[#6E6055]">{item.caption}</p>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {/* 4 CSS-Zoomed Macro Cards (click opens full uncropped lightbox) */}
        <div className="mt-14 border-t border-[#1C1714]/12 pt-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                Detail Studies · Uncropped Originals
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
                Hands, Nails &amp; Neckline Macro Framing
              </h2>
            </div>
            <p className="text-xs text-[#6E6055]">
              Click any macro frame to view the full uncropped portrait.
            </p>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:gap-10">
            {macroCards.map((card, idx) => (
              <Reveal key={card.id} delay={idx * 0.07}>
                <MediaFrame
                  item={card}
                  aspect={card.aspect_ratio || '1/1'}
                  priority={dedicatedGallery.length === 0 && idx === 0}
                  onClick={card.media_url ? () => openLightbox(card) : undefined}
                />
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl font-medium text-[#1C1714]">
                    {card.title}
                  </h3>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85D3B]">
                    {card.angle_label || `Macro 0${idx + 1}`}
                  </span>
                </div>
                {card.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6055]">{card.caption}</p>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9:16 ASMR / Unboxing Video Slots */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-4 border-t border-[#1C1714]/12 pt-14 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Tabletop &amp; Texture
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              9:16 ASMR &amp; Unboxing Reels
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:text-[#B85D3B]"
          >
            Send Jewelry or Skincare <ArrowRight className="h-4 w-4 text-[#B85D3B]" />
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
