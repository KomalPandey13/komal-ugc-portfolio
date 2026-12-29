import { useState, useEffect } from 'react'
import { Expand, Play, Camera, Film } from 'lucide-react'
import { objectPositionClass, objectPositionStyle } from '../lib/mediaUtils'

const ASPECT_CLASSES = {
  '4/5': 'aspect-[4/5]',
  '3/4': 'aspect-[3/4]',
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-[16/9]',
  '16/10': 'aspect-[16/10]',
  '9/16': 'aspect-[9/16]',
  '1/1': 'aspect-square',
}

/**
 * Editorial Media Frame:
 * - Renders an uploaded or local /assets/... image with focal point, optional CSS zoom scale & origin.
 * - Falls back gracefully to a refined sand/terracotta placeholder frame
 *   showing slot title & ratio (never a broken image icon).
 */
export default function MediaFrame({
  item,
  fallbackTitle = 'Upcoming Editorial Frame',
  aspect,
  objectPosition,
  scale,
  origin,
  className = '',
  imgClassName = '',
  priority = false,
  lowPriority = false,
  isVideo = false,
  onClick,
  showCaptionBadge = false,
  children,
}) {
  const [imgError, setImgError] = useState(false)

  const ratioKey = aspect || item?.aspect_ratio || '4/5'
  const aspectClass = ASPECT_CLASSES[ratioKey] || 'aspect-[4/5]'
  const displayTitle = item?.title || fallbackTitle
  const displayPos = objectPosition || item?.objectPosition || item?.object_position || 'center'
  const displayScale = scale ?? item?.scale ?? 1
  const displayOrigin = origin || item?.origin || '50% 50%'

  const isZoomedMacro = Number(displayScale) > 1
  const posClass = isZoomedMacro ? 'object-center' : objectPositionClass(displayPos)
  const posStyle = objectPositionStyle(
    isZoomedMacro ? 'center' : displayPos,
    displayScale,
    displayOrigin
  )

  const imageUrl = isVideo ? item?.poster_url : item?.media_url
  const hasRealImage = Boolean(imageUrl && imageUrl.trim()) && !imgError
  const hasVideoSource = isVideo && Boolean(item?.media_url && item.media_url.trim())

  useEffect(() => {
    setImgError(false)
  }, [imageUrl])

  const isInteractive = Boolean(onClick && (hasRealImage || hasVideoSource))

  const content = (
    <div
      className={`group relative w-full overflow-hidden bg-[#F0E8DC] ${aspectClass} ${className}`}
    >
      {hasRealImage ? (
        <img
          src={imageUrl}
          alt={item?.alt_text || displayTitle}
          onError={() => setImgError(true)}
          fetchPriority={priority ? 'high' : lowPriority ? 'low' : undefined}
          loading={priority ? undefined : 'lazy'}
          decoding="async"
          style={posStyle}
          className={`h-full w-full object-cover ${
            isZoomedMacro
              ? 'transition-opacity duration-500 ease-out group-hover:opacity-95'
              : 'transition-transform duration-700 ease-out group-hover:scale-[1.03]'
          } ${posClass} ${imgClassName}`}
        />
      ) : (
        <div className="placeholder-editorial flex h-full w-full flex-col justify-between p-5 sm:p-6">
          <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E6055]">
            <span className="inline-flex items-center gap-1.5">
              {isVideo ? (
                <Film className="h-3.5 w-3.5 text-[#B85D3B]" />
              ) : (
                <Camera className="h-3.5 w-3.5 text-[#B85D3B]" />
              )}
              {isVideo ? 'Reel Coming Soon' : 'Photo Slot'}
            </span>
            <span className="rounded-full border border-[#B85D3B]/30 bg-[#FAF6F0]/70 px-2 py-0.5 text-[#B85D3B]">
              {ratioKey.replace('/', ' : ')}
            </span>
          </div>

          <div className="my-auto py-4 text-center">
            <div className="mx-auto mb-3 h-px w-10 bg-[#B85D3B]/45" />
            <p className="font-serif text-xl font-medium leading-snug text-[#1C1714] sm:text-2xl">
              {isVideo ? 'Reel Coming Soon' : displayTitle}
            </p>
            <p className="mx-auto mt-2 max-w-[26ch] text-xs leading-relaxed text-[#6E6055]">
              {isVideo ? displayTitle : item?.caption || ''}
            </p>
            <div className="mx-auto mt-3 h-px w-10 bg-[#B85D3B]/45" />
          </div>

          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#6E6055]/80">
            <span>{hasVideoSource ? 'Ready to Play' : isVideo ? 'Vertical 9:16' : 'Editorial Frame'}</span>
            <span className="text-[#B85D3B]">KOMAL</span>
          </div>
        </div>
      )}

      {/* Subtle vignette for video slots */}
      {isVideo && hasRealImage && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1714]/55 via-transparent to-[#1C1714]/10" />
      )}

      {/* Play trigger overlay for video cards */}
      {isVideo && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center justify-center p-4">
          {hasVideoSource && (
            <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#FAF6F0]/80 bg-[#1C1714]/65 text-[#FAF6F0] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#B85D3B]">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          )}
          <span
            className={`rounded-full px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] backdrop-blur-sm ${
              hasVideoSource
                ? 'bg-[#1C1714]/70 text-[#FAF6F0]'
                : 'border border-[#B85D3B]/30 bg-[#FAF6F0]/90 text-[#B85D3B]'
            }`}
          >
            {hasVideoSource ? 'Play 9:16 Reel' : 'Reel Coming Soon'}
          </span>
        </div>
      )}

      {/* Zoom hint for interactive photos */}
      {!isVideo && isInteractive && (
        <span
          aria-hidden="true"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1714]/60 text-[#FAF6F0] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
        >
          <Expand className="h-4 w-4" />
        </span>
      )}

      {/* Subtle macro badge for CSS-zoomed detail cards */}
      {!isVideo && isZoomedMacro && (
        <span className="absolute left-3 top-3 rounded-full bg-[#FAF6F0]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1C1714] backdrop-blur-sm">
          Macro Detail · Click Full Frame
        </span>
      )}

      {/* Optional bottom caption bar */}
      {showCaptionBadge && hasRealImage && item?.title && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1C1714]/75 via-[#1C1714]/25 to-transparent p-4 text-left">
          <p className="font-serif text-lg font-medium leading-tight text-[#FAF6F0]">
            {item.title}
          </p>
        </div>
      )}

      {children}
    </div>
  )

  if (isInteractive) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={isVideo ? `Play video: ${displayTitle}` : `Open full image: ${displayTitle}`}
        className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D3B]"
      >
        {content}
      </button>
    )
  }

  return content
}
