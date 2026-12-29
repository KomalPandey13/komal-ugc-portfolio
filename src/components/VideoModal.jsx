import { useEffect, useRef } from 'react'
import { X, ExternalLink } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { resolveVideoEmbed } from '../lib/mediaUtils'

export default function VideoModal() {
  const { videoItem, setVideoItem } = usePortfolio()
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (videoItem) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [videoItem])

  // Safari fallback for closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }

    let pressedOutside = false
    const onDown = (e) => {
      pressedOutside = outside(e)
    }
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close()
    }

    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const embed = videoItem
    ? resolveVideoEmbed(videoItem.media_url, videoItem.video_provider)
    : { type: 'none', src: '' }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="video-modal-title"
      onClose={() => setVideoItem(null)}
      className="editorial-dialog"
    >
      {videoItem && (
        <div className="relative flex w-[min(92vw,420px)] flex-col overflow-hidden bg-[#1C1714] text-[#FAF6F0] shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-[#FAF6F0]/10 px-4 py-3">
            <div className="min-w-0">
              <h1
                id="video-modal-title"
                className="truncate font-serif text-lg font-medium text-[#FAF6F0]"
              >
                {videoItem.title}
              </h1>
              {videoItem.caption && (
                <p className="truncate text-[11px] text-[#FAF6F0]/70">{videoItem.caption}</p>
              )}
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close video player"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FAF6F0]/25 text-[#FAF6F0] transition-colors hover:border-[#B85D3B] hover:bg-[#B85D3B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative aspect-[9/16] max-h-[75dvh] w-full bg-black">
            {embed.type === 'iframe' && (
              <iframe
                src={embed.src}
                title={videoItem.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
            {embed.type === 'video' && (
              <video
                src={embed.src}
                poster={videoItem.poster_url || undefined}
                controls
                playsInline
                autoPlay
                className="h-full w-full object-contain"
              />
            )}
            {embed.type === 'link' && (
              <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-sm text-[#FAF6F0]/80">
                  This reel opens directly in an external player.
                </p>
                <a
                  href={embed.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B85D3B] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] transition-colors hover:bg-[#9D4B2C]"
                >
                  Open Video
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
            {embed.type === 'none' && (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <p className="font-serif text-2xl text-[#FAF6F0]">Preview Coming Soon</p>
                <p className="mt-2 max-w-[26ch] text-xs text-[#FAF6F0]/70">
                  Upload an MP4 reel, Unlisted YouTube Short, or Google Drive link from the Admin CMS to activate this slot.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
