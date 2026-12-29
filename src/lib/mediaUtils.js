// Media utilities: safe video embed parsing, client-side WebP compression,
// WhatsApp/mailto builders, and safe URL validation.

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function extractYouTubeId(url) {
  if (!isSafeHttpUrl(url)) return null
  try {
    const parsed = new URL(url.trim())
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      return /^[a-zA-Z0-9_-]{6,15}$/.test(id || '') ? id : null
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0]
        return /^[a-zA-Z0-9_-]{6,15}$/.test(id || '') ? id : null
      }
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/embed/')[1]?.split('/')[0]
        return /^[a-zA-Z0-9_-]{6,15}$/.test(id || '') ? id : null
      }
      const v = parsed.searchParams.get('v')
      return /^[a-zA-Z0-9_-]{6,15}$/.test(v || '') ? v : null
    }
    return null
  } catch {
    return null
  }
}

export function extractGoogleDriveId(url) {
  if (!isSafeHttpUrl(url)) return null
  try {
    const parsed = new URL(url.trim())
    const host = parsed.hostname.toLowerCase()
    if (!host.includes('drive.google.com')) return null

    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
    if (fileMatch?.[1]) return fileMatch[1]

    const idParam = parsed.searchParams.get('id')
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) return idParam

    return null
  } catch {
    return null
  }
}

/**
 * Resolves a video URL into a safe, embeddable descriptor.
 * Rejects unsafe protocols (javascript:, data:, etc.).
 */
export function resolveVideoEmbed(url, explicitProvider = '') {
  if (!isSafeHttpUrl(url)) return { type: 'none', src: '' }
  const clean = url.trim()

  const ytId = extractYouTubeId(clean)
  if (ytId || explicitProvider === 'youtube') {
    if (!ytId) return { type: 'none', src: '' }
    return {
      type: 'iframe',
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`,
    }
  }

  const driveId = extractGoogleDriveId(clean)
  if (driveId || explicitProvider === 'gdrive') {
    if (!driveId) return { type: 'none', src: '' }
    return {
      type: 'iframe',
      provider: 'gdrive',
      src: `https://drive.google.com/file/d/${driveId}/preview`,
    }
  }

  if (explicitProvider === 'mp4' || /\.(mp4|mov|webm)(\?.*)?$/i.test(clean)) {
    return {
      type: 'video',
      provider: 'mp4',
      src: clean,
    }
  }

  return { type: 'link', provider: 'external', src: clean }
}

/**
 * Client-side canvas resize & WebP compression before Supabase Storage upload.
 * Keeps max width <= 1600px and quality ~0.82.
 */
export async function compressImageToWebP(file, { maxWidth = 1600, quality = 0.82 } = {}) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, or AVIF).')
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not decode image file.'))
      el.src = objectUrl
    })

    const ratio = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1
    const targetW = Math.max(1, Math.round(img.naturalWidth * ratio))
    const targetH = Math.max(1, Math.round(img.naturalHeight * ratio))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.')
    }
    ctx.drawImage(img, 0, 0, targetW, targetH)

    const blob = await new Promise((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', quality)
    })

    if (!blob) {
      return file
    }

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase()
    const webpFile = new File([blob], `${baseName || 'media'}.webp`, { type: 'image/webp' })
    return webpFile
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export function buildWhatsAppUrl(phone, text = '') {
  const digits = String(phone || '').replace(/[^\d]/g, '')
  if (!digits) return '#'
  const encoded = encodeURIComponent(text || '')
  return `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ''}`
}

export function buildMailtoUrl(email, subject = '', body = '') {
  if (!email) return '#'
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const qs = params.toString()
  return `mailto:${email}${qs ? `?${qs}` : ''}`
}

export function sanitizeFilename(name) {
  return String(name || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function objectPositionClass(pos) {
  switch (pos) {
    case 'top':
      return 'object-top'
    case 'bottom':
      return 'object-bottom'
    case 'left top':
      return 'object-left-top'
    case 'right top':
      return 'object-right-top'
    case 'center':
      return 'object-center'
    default:
      return ''
  }
}

export function objectPositionStyle(pos, scale = 1, origin = '50% 50%') {
  const style = {}
  const named = new Set(['top', 'bottom', 'left top', 'right top', 'center'])
  if (pos && !named.has(pos)) {
    style.objectPosition = pos
  }
  if (scale && Number(scale) > 1) {
    style.transform = `scale(${Number(scale)})`
    style.transformOrigin = origin || '50% 50%'
  }
  return Object.keys(style).length > 0 ? style : undefined
}
