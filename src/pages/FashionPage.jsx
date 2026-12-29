import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import MediaFrame from '../components/MediaFrame'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { NICHE_META } from '../data/seed'

export default function FashionPage() {
  const { getMediaByCategory, openLightbox, openVideo } = usePortfolio()
  const meta = NICHE_META.fashion

  const items = getMediaByCategory('fashion')
  const featured = items.find((i) => i.slot_type === 'featured') || items[0]
  const ethnicItems = items.filter((i) => i.slot_type === 'ethnic')
  const westernItems = items.filter((i) => i.slot_type === 'western')
  const angleItems = items
    .filter((i) => i.slot_type === 'angle')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  const maxiItems = items.filter((i) => i.slot_type === 'maxi')
  const macroItems = items.filter((i) => i.slot_type === 'macro')
  const extraGallery = items.filter(
    (i) => i.media_kind === 'image' && i.slot_type === 'gallery'
  )
  const videos = items.filter((i) => i.media_kind === 'video')

  const [activeAngleIdx, setActiveAngleIdx] = useState(0)
  const activeAngle = angleItems[activeAngleIdx] || angleItems[0] || null

  return (
    <PageShell>
      {/* Hero Silhouette */}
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

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <MediaFrame
              item={featured}
              fallbackTitle="Full-Body Brown & Cream Silhouette"
              aspect="3/4"
              priority
              onClick={featured?.media_url ? () => openLightbox(featured) : undefined}
            />
          </div>
          <div className="lg:col-span-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Editorial Proportion
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Drapes, proportions &amp; everyday wearability
            </h2>
            <p className="mt-4 text-base leading-[1.78] text-[#6E6055]">{meta.pitch}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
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
      </section>

      {/* INTERACTIVE 3-ANGLE STREETWEAR, OUTDOOR & MAXI SWITCHER */}
      {angleItems.length > 0 && (
        <section className="bg-[#F0E8DC]/75 py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
                  Interactive Look Study
                </p>
                <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1C1714] sm:text-5xl">
                  Streetwear, Outdoor &amp; Silhouette Switcher
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#6E6055]">
                  Switch between angles to evaluate fabric drape, full-length proportion, and footwear pairing—just like shoppers inspect your product page.
                </p>

                <div className="mt-8 flex flex-col gap-3" role="tablist" aria-label="Look switcher">
                  {angleItems.map((angle, idx) => {
                    const selected = idx === activeAngleIdx
                    return (
                      <button
                        key={angle.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveAngleIdx(idx)}
                        className={`flex cursor-pointer items-center justify-between border px-5 py-4 text-left transition-all ${
                          selected
                            ? 'border-[#1C1714] bg-[#1C1714] text-[#FAF6F0]'
                            : 'border-[#1C1714]/15 bg-[#FAF6F0] text-[#1C1714] hover:border-[#B85D3B]'
                        }`}
                      >
                        <div>
                          <span
                            className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${
                              selected ? 'text-[#B85D3B]' : 'text-[#6E6055]'
                            }`}
                          >
                            {angle.angle_label || `Angle 0${idx + 1}`}
                          </span>
                          <span className="mt-0.5 block font-serif text-xl font-medium">
                            {angle.title}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            selected ? 'text-[#FAF6F0]/80' : 'text-[#6E6055]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {activeAngle?.caption && (
                  <p className="mt-5 text-sm italic text-[#6E6055]">{activeAngle.caption}</p>
                )}
              </div>

              <div className="lg:col-span-7">
                <div className="mx-auto max-w-md lg:max-w-lg">
                  <AnimatePresence mode="wait">
                    {activeAngle && (
                      <motion.div
                        key={activeAngle.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <MediaFrame
                          item={activeAngle}
                          aspect="3/4"
                          lowPriority={activeAngleIdx !== 0}
                          onClick={
                            activeAngle.media_url ? () => openLightbox(activeAngle) : undefined
                          }
                          className="shadow-md"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Ethnic Kurti Lookbook */}
      {ethnicItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Ethnic &amp; Indo-Western
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Embroidered Kurti Series
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:gap-10">
            {ethnicItems.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <MediaFrame
                  item={item}
                  aspect="3/4"
                  onClick={item.media_url ? () => openLightbox(item) : undefined}
                />
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                  {item.title}
                </h3>
                {item.caption && <p className="mt-1 text-sm text-[#6E6055]">{item.caption}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Western Black Top Lookbook */}
      {westernItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <Reveal className="border-t border-[#1C1714]/12 pt-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Contemporary Western
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Off-Shoulder Black Top &amp; Denim
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:gap-10">
            {westernItems.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <MediaFrame
                  item={item}
                  aspect="4/5"
                  onClick={item.media_url ? () => openLightbox(item) : undefined}
                />
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                  {item.title}
                </h3>
                {item.caption && <p className="mt-1 text-sm text-[#6E6055]">{item.caption}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Floral Maxi + Footwear Detail Zoom */}
      {(maxiItems.length > 0 || macroItems.length > 0) && (
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <Reveal className="border-t border-[#1C1714]/12 pt-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Evening &amp; Footwear
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              Floral Maxi &amp; Strappy Heels Detail
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {maxiItems.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.07}>
                <MediaFrame
                  item={item}
                  aspect="3/4"
                  onClick={item.media_url ? () => openLightbox(item) : undefined}
                />
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                  {item.title}
                </h3>
                {item.caption && <p className="mt-1 text-xs text-[#6E6055]">{item.caption}</p>}
              </Reveal>
            ))}
            {macroItems.map((item, idx) => (
              <Reveal key={item.id} delay={(maxiItems.length + idx) * 0.07}>
                <MediaFrame
                  item={item}
                  aspect={item.aspect_ratio || '4/3'}
                  onClick={item.media_url ? () => openLightbox(item) : undefined}
                />
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#1C1714]">
                  {item.title}
                </h3>
                {item.caption && <p className="mt-1 text-xs text-[#6E6055]">{item.caption}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Any extra gallery items uploaded later via /admin */}
      {extraGallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {extraGallery.map((item) => (
              <Reveal key={item.id}>
                <MediaFrame
                  item={item}
                  aspect={item.aspect_ratio || '4/5'}
                  onClick={item.media_url ? () => openLightbox(item) : undefined}
                />
                <h3 className="mt-3 font-serif text-xl font-medium text-[#1C1714]">{item.title}</h3>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 9:16 Lookbook Video Slot */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-4 border-t border-[#1C1714]/12 pt-14 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Transition &amp; Drape
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1714] sm:text-4xl">
              9:16 Lookbook Reels
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1714] transition-colors hover:text-[#B85D3B]"
          >
            Pitch a lookbook collab <ArrowRight className="h-4 w-4 text-[#B85D3B]" />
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
