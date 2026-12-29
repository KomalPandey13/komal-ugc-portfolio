import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

export default function LightboxModal() {
  const { lightboxItem, setLightboxItem } = usePortfolio()
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (lightboxItem) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [lightboxItem])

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

  const handleClose = () => {
    setLightboxItem(null)
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="lightbox-title"
      onClose={handleClose}
      className="editorial-dialog"
    >
      {lightboxItem && (
        <div className="relative flex max-h-[90dvh] max-w-[92vw] flex-col overflow-hidden bg-[#FAF6F0] shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-b border-[#1C1714]/10 px-5 py-3.5">
            <div className="min-w-0">
              <h1
                id="lightbox-title"
                className="truncate font-serif text-xl font-semibold text-[#1C1714]"
              >
                {lightboxItem.title}
              </h1>
              {lightboxItem.caption && (
                <p className="truncate text-xs text-[#6E6055]">{lightboxItem.caption}</p>
              )}
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close image preview"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#1C1714]/15 text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:bg-[#B85D3B] hover:text-[#FAF6F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center bg-[#1C1714] p-2 sm:p-4">
            <img
              src={lightboxItem.media_url}
              alt={lightboxItem.alt_text || lightboxItem.title}
              className="max-h-[76dvh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      )}
    </dialog>
  )
}
