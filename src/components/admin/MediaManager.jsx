import { useState, useRef } from 'react'
import {
  Upload,
  Film,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  X,
  Image as ImageIcon,
  Plus,
} from 'lucide-react'
import {
  compressImageToWebP,
  isSafeHttpUrl,
  resolveVideoEmbed,
} from '../../lib/mediaUtils'
import {
  uploadMediaFile,
  upsertMediaItem,
  deleteMediaItem,
  removeStorageFile,
} from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'

const CATEGORIES = ['hero', 'hair', 'face', 'hands', 'fashion']
const SLOT_TYPES = ['hero', 'hover', 'featured', 'gallery', 'angle', 'macro', 'ethnic', 'western', 'maxi', 'video']
const OBJECT_POSITIONS = [
  { value: 'top', label: 'Top (Face / Head)' },
  { value: 'center', label: 'Center' },
  { value: 'bottom', label: 'Bottom (Footwear)' },
  { value: '50% 25%', label: 'Upper Focus (Collarbone)' },
  { value: '50% 35%', label: 'Mid-Upper' },
  { value: '50% 65%', label: 'Mid-Lower' },
  { value: 'left top', label: 'Left Top' },
  { value: 'right top', label: 'Right Top' },
]

const EMPTY_PHOTO_FORM = {
  id: '',
  slug: '',
  category: 'hair',
  slot_type: 'gallery',
  media_kind: 'image',
  title: '',
  caption: '',
  alt_text: '',
  tags: '',
  media_url: '',
  storage_path: '',
  aspect_ratio: '4/5',
  object_position: 'top',
  angle_label: '',
  status: 'published',
  sort_order: 50,
}

const EMPTY_VIDEO_FORM = {
  id: '',
  slug: '',
  category: 'hair',
  slot_type: 'video',
  media_kind: 'video',
  title: '',
  caption: '',
  alt_text: '',
  tags: '9:16 Reel',
  media_url: '',
  storage_path: '',
  poster_url: '',
  poster_storage_path: '',
  video_provider: 'youtube',
  aspect_ratio: '9/16',
  object_position: 'top',
  status: 'published',
  sort_order: 60,
}

export default function MediaManager({ mediaItems, setMediaItems, onSaved, notify }) {
  const [filterCategory, setFilterCategory] = useState('all')
  const [editing, setEditing] = useState(null) // { mode: 'photo' | 'video', form }
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [compressionInfo, setCompressionInfo] = useState('')
  const fileInputRef = useRef(null)
  const mp4InputRef = useRef(null)
  const posterInputRef = useRef(null)

  const filtered = mediaItems
    .filter((m) => filterCategory === 'all' || m.category === filterCategory)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  const openEditModal = (item) => {
    setCompressionInfo('')
    setEditing({
      mode: item.media_kind === 'video' ? 'video' : 'photo',
      form: {
        ...item,
        tags: Array.isArray(item.tags) ? item.tags.join(', ') : item.tags || '',
      },
    })
  }

  const openNewPhoto = () => {
    setCompressionInfo('')
    setEditing({ mode: 'photo', form: { ...EMPTY_PHOTO_FORM, sort_order: mediaItems.length + 10 } })
  }

  const openNewVideo = () => {
    setCompressionInfo('')
    setEditing({ mode: 'video', form: { ...EMPTY_VIDEO_FORM, sort_order: mediaItems.length + 10 } })
  }

  const handleImageFile = async (file) => {
    if (!file) return
    if (!isSupabaseConfigured) {
      notify('Connect Supabase in .env to upload real images to Storage.', 'error')
      return
    }
    setUploading(true)
    setCompressionInfo('')
    try {
      const origKB = Math.round(file.size / 1024)
      const webp = await compressImageToWebP(file, { maxWidth: 1600, quality: 0.82 })
      const compKB = Math.round(webp.size / 1024)
      setCompressionInfo(`Compressed ${origKB} KB → ${compKB} KB (WebP)`)

      const { publicUrl, storagePath } = await uploadMediaFile(webp, editing?.form?.category || 'photos')
      // Clean up previous file if replacing
      if (editing?.form?.storage_path && editing.form.storage_path !== storagePath) {
        await removeStorageFile(editing.form.storage_path)
      }
      setEditing((prev) => ({
        ...prev,
        form: {
          ...prev.form,
          media_url: publicUrl,
          storage_path: storagePath,
          alt_text: prev.form.alt_text || prev.form.title || file.name,
        },
      }))
      notify('Image uploaded to Storage!')
    } catch (err) {
      notify(err.message || 'Image upload failed.', 'error')
    } finally {
      setUploading(false)
    }
  }

  const handlePosterFile = async (file) => {
    if (!file) return
    if (!isSupabaseConfigured) {
      notify('Connect Supabase in .env to upload thumbnails.', 'error')
      return
    }
    setUploading(true)
    try {
      const webp = await compressImageToWebP(file, { maxWidth: 960, quality: 0.82 })
      const { publicUrl, storagePath } = await uploadMediaFile(webp, 'posters')
      if (editing?.form?.poster_storage_path) {
        await removeStorageFile(editing.form.poster_storage_path)
      }
      setEditing((prev) => ({
        ...prev,
        form: { ...prev.form, poster_url: publicUrl, poster_storage_path: storagePath },
      }))
      notify('Poster thumbnail uploaded!')
    } catch (err) {
      notify(err.message || 'Poster upload failed.', 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleMp4File = async (file) => {
    if (!file) return
    if (!isSupabaseConfigured) {
      notify('Connect Supabase in .env to upload MP4 reels.', 'error')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      notify('Keep MP4 uploads under 50 MB or use an Unlisted YouTube Short / Drive link.', 'error')
      return
    }
    setUploading(true)
    try {
      const { publicUrl, storagePath } = await uploadMediaFile(file, 'videos')
      if (editing?.form?.storage_path) {
        await removeStorageFile(editing.form.storage_path)
      }
      setEditing((prev) => ({
        ...prev,
        form: {
          ...prev.form,
          media_url: publicUrl,
          storage_path: storagePath,
          video_provider: 'mp4',
        },
      }))
      notify('MP4 video uploaded!')
    } catch (err) {
      notify(err.message || 'Video upload failed.', 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    const f = editing.form
    if (!f.title.trim()) {
      notify('Title is required.', 'error')
      return
    }

    if (editing.mode === 'video' && f.media_url.trim()) {
      if (!isSafeHttpUrl(f.media_url)) {
        notify('Please enter a valid http/https video URL.', 'error')
        return
      }
      const resolved = resolveVideoEmbed(f.media_url, f.video_provider)
      if (resolved.type === 'none') {
        notify('Could not recognize that YouTube or Google Drive link. Check the URL.', 'error')
        return
      }
    }

    const payload = {
      ...f,
      media_kind: editing.mode === 'video' ? 'video' : 'image',
      tags: f.tags
        ? f.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      sort_order: Number(f.sort_order) || 0,
    }

    if (!isSupabaseConfigured) {
      const fakeId = payload.id || `temp-${Date.now()}`
      const updated = payload.id
        ? mediaItems.map((m) => (m.id === payload.id ? { ...payload, id: fakeId } : m))
        : [...mediaItems, { ...payload, id: fakeId }]
      setMediaItems(updated)
      setEditing(null)
      notify('Updated in local preview mode (connect Supabase to persist).')
      return
    }

    setSaving(true)
    try {
      const saved = await upsertMediaItem(payload)
      setMediaItems((prev) => {
        const exists = prev.some((m) => m.id === saved.id)
        return exists ? prev.map((m) => (m.id === saved.id ? saved : m)) : [...prev, saved]
      })
      setEditing(null)
      notify('Media item saved!')
      onSaved?.()
    } catch (err) {
      notify(err.message || 'Save failed.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published'
    if (!isSupabaseConfigured) {
      setMediaItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, status: nextStatus } : m)))
      notify(`Marked ${nextStatus} (preview mode).`)
      return
    }
    try {
      const saved = await upsertMediaItem({ id: item.id, status: nextStatus })
      setMediaItems((prev) => prev.map((m) => (m.id === saved.id ? saved : m)))
      notify(`Item ${nextStatus}!`)
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleMove = async (index, dir) => {
    const targetIdx = index + dir
    if (targetIdx < 0 || targetIdx >= filtered.length) return
    const current = filtered[index]
    const swapWith = filtered[targetIdx]
    const curOrder = current.sort_order ?? index
    const swapOrder = swapWith.sort_order ?? targetIdx
    const newCurOrder = swapOrder === curOrder ? swapOrder + dir : swapOrder
    const newSwapOrder = swapOrder === curOrder ? curOrder : curOrder

    if (!isSupabaseConfigured) {
      setMediaItems((prev) =>
        prev.map((m) => {
          if (m.id === current.id) return { ...m, sort_order: newCurOrder }
          if (m.id === swapWith.id) return { ...m, sort_order: newSwapOrder }
          return m
        })
      )
      return
    }

    try {
      const [a, b] = await Promise.all([
        upsertMediaItem({ id: current.id, sort_order: newCurOrder }),
        upsertMediaItem({ id: swapWith.id, sort_order: newSwapOrder }),
      ])
      setMediaItems((prev) =>
        prev.map((m) => (m.id === a.id ? a : m.id === b.id ? b : m))
      )
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This also removes the uploaded file from Storage.`)) {
      return
    }
    if (!isSupabaseConfigured) {
      setMediaItems((prev) => prev.filter((m) => m.id !== item.id))
      notify('Removed from preview mode.')
      return
    }
    try {
      await deleteMediaItem(item)
      setMediaItems((prev) => prev.filter((m) => m.id !== item.id))
      notify('Media item deleted.')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1C1714]/12 pb-6 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {['all', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                filterCategory === cat
                  ? 'border-[#1C1714] bg-[#1C1714] text-[#FAF6F0]'
                  : 'border-[#1C1714]/15 bg-[#FAF6F0] text-[#6E6055] hover:border-[#B85D3B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openNewPhoto}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1C1714] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#B85D3B]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Photo
          </button>
          <button
            type="button"
            onClick={openNewVideo}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B85D3B] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
          >
            <Film className="h-3.5 w-3.5" /> Add Video Reel
          </button>
        </div>
      </div>

      {/* Media Grid */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item, idx) => {
          const thumb = item.media_kind === 'video' ? item.poster_url : item.media_url
          return (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden border border-[#1C1714]/12 bg-[#FAF6F0]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0E8DC]">
                {thumb ? (
                  <img
                    src={thumb}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: item.object_position || 'center' }}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6E6055]">
                    {item.media_kind === 'video' ? (
                      <Film className="h-7 w-7 text-[#B85D3B]" />
                    ) : (
                      <ImageIcon className="h-7 w-7 text-[#B85D3B]/70" />
                    )}
                    <span className="text-[10px] uppercase tracking-[0.18em]">
                      {item.media_url ? 'Video URL Linked' : 'No Upload Yet'}
                    </span>
                  </div>
                )}
                <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                  <span className="rounded-full bg-[#1C1714]/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF6F0]">
                    {item.category}
                  </span>
                  <span className="rounded-full bg-[#FAF6F0]/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1C1714]">
                    {item.slot_type}
                  </span>
                </div>
                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    item.status === 'published'
                      ? 'bg-emerald-700/90 text-white'
                      : 'bg-amber-700/90 text-white'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-serif text-lg font-semibold leading-snug text-[#1C1714]">
                  {item.title}
                </h3>
                {item.slug && (
                  <p className="mb-4 mt-0.5 font-mono text-[10px] text-[#6E6055]">{item.slug}</p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#1C1714]/10 pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-[#6E6055] hover:border-[#B85D3B] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === filtered.length - 1}
                      title="Move down"
                      className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-[#6E6055] hover:border-[#B85D3B] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      title={item.status === 'published' ? 'Set Draft' : 'Publish'}
                      className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-[#6E6055] hover:border-[#B85D3B] hover:text-[#1C1714]"
                    >
                      {item.status === 'published' ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      title="Edit / Upload"
                      className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-[#1C1714] hover:border-[#B85D3B] hover:text-[#B85D3B]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      title="Delete"
                      className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-red-700 hover:border-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1714]/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto bg-[#FAF6F0] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#1C1714]/12 pb-4">
              <h2 className="font-serif text-3xl font-semibold text-[#1C1714]">
                {editing.form.id ? 'Edit' : 'Add'}{' '}
                {editing.mode === 'video' ? 'Video Reel' : 'Photo Slot'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-[#1C1714]/15 p-2 hover:border-[#B85D3B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              {/* Drag & Drop Photo Upload */}
              {editing.mode === 'photo' ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragActive(false)
                    const file = e.dataTransfer.files?.[0]
                    if (file) handleImageFile(file)
                  }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed p-6 text-center transition-colors ${
                    dragActive ? 'border-[#B85D3B] bg-[#B85D3B]/10' : 'border-[#1C1714]/20 bg-[#F0E8DC]/70'
                  }`}
                >
                  {editing.form.media_url && (
                    <img
                      src={editing.form.media_url}
                      alt="Preview"
                      className="mb-4 max-h-48 w-auto object-contain"
                    />
                  )}
                  <Upload className="h-6 w-6 text-[#B85D3B]" />
                  <p className="mt-2 text-sm font-medium text-[#1C1714]">
                    {uploading ? 'Compressing & uploading WebP…' : 'Drag & drop image here (auto-resized to 1600px WebP)'}
                  </p>
                  {compressionInfo && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">{compressionInfo}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 cursor-pointer rounded-full bg-[#1C1714] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#B85D3B]"
                  >
                    {editing.form.media_url ? 'Replace Image' : 'Choose Image'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFile(e.target.files?.[0])}
                  />
                </div>
              ) : (
                <div className="space-y-4 border border-[#1C1714]/15 bg-[#F0E8DC]/60 p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                        Video Source
                      </label>
                      <select
                        value={editing.form.video_provider || 'youtube'}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            form: { ...p.form, video_provider: e.target.value },
                          }))
                        }
                        className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                      >
                        <option value="youtube">Unlisted YouTube Short</option>
                        <option value="gdrive">Google Drive Link</option>
                        <option value="mp4">Direct MP4 Upload</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                        Video URL
                      </label>
                      <input
                        type="url"
                        value={editing.form.media_url || ''}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            form: { ...p.form, media_url: e.target.value },
                          }))
                        }
                        placeholder="https://youtube.com/shorts/... or Drive /view link"
                        className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => mp4InputRef.current?.click()}
                      className="cursor-pointer rounded-full bg-[#1C1714] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0]"
                    >
                      {uploading ? 'Uploading…' : 'Upload MP4 File'}
                    </button>
                    <input
                      ref={mp4InputRef}
                      type="file"
                      accept="video/mp4,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleMp4File(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      onClick={() => posterInputRef.current?.click()}
                      className="cursor-pointer rounded-full border border-[#1C1714]/25 bg-[#FAF6F0] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#1C1714]"
                    >
                      {editing.form.poster_url ? 'Replace Poster Thumbnail' : 'Upload Poster Thumbnail'}
                    </button>
                    <input
                      ref={posterInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePosterFile(e.target.files?.[0])}
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.form.title}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, title: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Slug (Slot Key)
                  </label>
                  <input
                    type="text"
                    value={editing.form.slug || ''}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, slug: e.target.value } }))
                    }
                    placeholder="optional-slot-key"
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Category
                  </label>
                  <select
                    value={editing.form.category}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, category: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Slot Type
                  </label>
                  <select
                    value={editing.form.slot_type}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, slot_type: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    {SLOT_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Status
                  </label>
                  <select
                    value={editing.form.status}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, status: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    <option value="published">published</option>
                    <option value="draft">draft</option>
                    <option value="pending">pending</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Object Position
                  </label>
                  <select
                    value={editing.form.object_position || 'center'}
                    onChange={(e) =>
                      setEditing((p) => ({
                        ...p,
                        form: { ...p.form, object_position: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    {OBJECT_POSITIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Aspect Ratio
                  </label>
                  <select
                    value={editing.form.aspect_ratio || '4/5'}
                    onChange={(e) =>
                      setEditing((p) => ({
                        ...p,
                        form: { ...p.form, aspect_ratio: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    <option value="4/5">4/5</option>
                    <option value="3/4">3/4</option>
                    <option value="4/3">4/3</option>
                    <option value="16/10">16/10</option>
                    <option value="16/9">16/9</option>
                    <option value="9/16">9/16</option>
                    <option value="1/1">1/1</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editing.form.sort_order ?? 0}
                    onChange={(e) =>
                      setEditing((p) => ({
                        ...p,
                        form: { ...p.form, sort_order: Number(e.target.value) },
                      }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={editing.form.caption || ''}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, form: { ...p.form, caption: e.target.value } }))
                  }
                  className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    value={editing.form.alt_text || ''}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, alt_text: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={editing.form.tags || ''}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, form: { ...p.form, tags: e.target.value } }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#1C1714]/12 pt-5">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="cursor-pointer rounded-full border border-[#1C1714]/20 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="cursor-pointer rounded-full bg-[#B85D3B] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C] disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Media Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
