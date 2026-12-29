import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import MediaFrame from '../components/MediaFrame'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { NICHE_META } from '../data/seed'

const EXPRESSION_TAGS = [
  'Warm Smile',
  'Calm Editorial',
  'Soft Curiosity',
  'Confident Hook',
  'Clean Neutral',
  'Bilingual Speaking (EN / HI)',
]

export default function FacePage() {
  const { getMediaByCategory, openLightbox, openVideo } = usePortfolio()
  const meta = NICHE_META.face

  const items = getMediaByCategory('face')
  const images = items.filter((i) => i.media_kind === 'image')
  const featured = images.filter((i) => i.slot_type === 'featured')
  const firstHero = featured[0] || images[0]
  const secondHero = featured[1] || images[1]
  const remaining = images.filter((i) => i.id !== firstHero?.id && i.id !== secondHero?.id)
  const videos = items.filter((i) => i.media_kind === 'video')

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
          {meta.eyebrow}
        </p>
        <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] text-[#1C1714] sm:text-6xl lg:text-7xl">
          {meta.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6E6055] sm:text-lg">
          {meta.subtitle}
        </p>

        {/* Expression Tags */}
        <div className="mt-7 flex flex-wrap gap-2">
          {EXPRESSION_TAGS.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#B85D3B]/30 bg-[#F0E8DC] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1C1714]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Asymmetric Featured Editorial Pair */}
        <div className="mt-12 grid gap-8 md:grid-cols-12">
          {firstHero && (
            <div className="md:col-span-7">
              <MediaFrame
                item={firstHero}
                aspect={firstHero.aspect_ratio || '4/5'}
                priority
                onClick={firstHero.media_url ? () => openLightbox(firstHero) : undefined}
              />
              <h2 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                {firstHero.title}
              </h2>
              {firstHero.caption && (
                <p className="mt-1 text-sm text-[#6E6055]">{firstHero.caption}</p>
              )}
            </div>
          )}

          {secondHero && (
            <div className="md:col-span-5 md:mt-14">
              <MediaFrame
                item={secondHero}
                aspect={secondHero.aspect_ratio || '3/4'}
                onClick={secondHero.media_url ? () => openLightbox(secondHero) : undefined}
              />
              <h2 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                {secondHero.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6E6055]">{meta.pitch}</p>
            </div>
          )}
        </div>
      </section>

      {/* Remaining Curated Beauty & Expression Frames */}
      {remaining.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <Reveal className="border-t border-[#1C1714]/12 pt-14">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Close-Up Beauty &amp; Direct Portraits
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {remaining.map((img, idx) => (
              <Reveal
                key={img.id}
                delay={idx * 0.06}
                className={img.aspect_ratio === '16/10' || img.aspect_ratio === '16/9' ? 'sm:col-span-2 lg:col-span-2' : ''}
              >
                <MediaFrame
                  item={img}
                  aspect={img.aspect_ratio || '4/5'}
                  onClick={img.media_url ? () => openLightbox(img) : undefined}
                />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#1C1714]">
                  {img.title}
                </h3>
                {img.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6055]">{img.caption}</p>
                )}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 9:16 Speaking & Beauty Reels */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-4 border-t border-[#1C1714]/12 pt-14 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Voice &amp; Motion
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              9:16 Speaking &amp; Beauty Reels
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:text-[#B85D3B]"
          >
            Book a beauty demo <ArrowRight className="h-4 w-4 text-[#B85D3B]" />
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
