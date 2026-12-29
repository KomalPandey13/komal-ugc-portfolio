import { useState, useRef } from 'react'
import { Plus, Trash2, Edit3, Star, Upload, X } from 'lucide-react'
import { compressImageToWebP } from '../../lib/mediaUtils'
import { uploadMediaFile, upsertPrWin, deletePrWin, removeStorageFile } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'

const EMPTY_WIN = {
  id: '',
  brand_name: '',
  product_name: '',
  collab_type: 'Gifted/PR',
  collab_date: '',
  summary: '',
  deliverable_badge: '1 Reel + 4 Stills',
  image_url: '',
  storage_path: '',
  external_url: '',
  featured: false,
  status: 'published',
  sort_order: 0,
}

export default function WinsManager({ prWins, setPrWins, onSaved, notify }) {
  const [editing, setEditing] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef(null)

  const handleImage = async (file) => {
    if (!file) return
    if (!isSupabaseConfigured) {
      notify('Connect Supabase in .env to upload PR images.', 'error')
      return
    }
    setUploading(true)
    try {
      const webp = await compressImageToWebP(file, { maxWidth: 1400, quality: 0.82 })
      const { publicUrl, storagePath } = await uploadMediaFile(webp, 'wins')
      if (editing?.storage_path) await removeStorageFile(editing.storage_path)
      setEditing((p) => ({ ...p, image_url: publicUrl, storage_path: storagePath }))
      notify('Image uploaded!')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing.brand_name.trim() || !editing.product_name.trim()) {
      notify('Brand name and product name are required.', 'error')
      return
    }
    if (!isSupabaseConfigured) {
      const fakeId = editing.id || `temp-${Date.now()}`
      setPrWins((prev) =>
        editing.id
          ? prev.map((w) => (w.id === editing.id ? { ...editing, id: fakeId } : w))
          : [{ ...editing, id: fakeId }, ...prev]
      )
      setEditing(null)
      notify('Saved in preview mode.')
      return
    }

    setSaving(true)
    try {
      const saved = await upsertPrWin(editing)
      setPrWins((prev) =>
        prev.some((w) => w.id === saved.id)
          ? prev.map((w) => (w.id === saved.id ? saved : w))
          : [saved, ...prev]
      )
      setEditing(null)
      notify('PR win saved!')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (win) => {
    if (!window.confirm(`Delete collaboration with "${win.brand_name}"?`)) return
    if (!isSupabaseConfigured) {
      setPrWins((prev) => prev.filter((w) => w.id !== win.id))
      return
    }
    try {
      await deletePrWin(win)
      setPrWins((prev) => prev.filter((w) => w.id !== win.id))
      notify('Deleted.')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-[#1C1714]/12 pb-5">
        <p className="text-sm text-[#6E6055]">
          {prWins.length} collaboration{prWins.length === 1 ? '' : 's'} logged. Leave empty to show “First Wave Collabs Open”.
        </p>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_WIN, sort_order: prWins.length })}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B85D3B] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
        >
          <Plus className="h-3.5 w-3.5" /> Add Brand Win
        </button>
      </div>

      {prWins.length === 0 ? (
        <div className="mt-8 border border-dashed border-[#1C1714]/20 bg-[#F0E8DC]/60 p-12 text-center">
          <p className="font-serif text-2xl font-semibold text-[#1C1714]">No PR wins yet</p>
          <p className="mt-2 text-sm text-[#6E6055]">
            Your public /wins page currently displays the inviting “First Wave Collabs Open — Currently Booking” banner.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prWins.map((win) => (
            <div key={win.id} className="border border-[#1C1714]/12 bg-[#FAF6F0] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85D3B]">
                    {win.collab_type}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1714]">
                    {win.brand_name}
                  </h3>
                  <p className="text-xs text-[#6E6055]">{win.product_name}</p>
                </div>
                {win.featured && <Star className="h-4 w-4 fill-[#B85D3B] text-[#B85D3B]" />}
              </div>
              {win.deliverable_badge && (
                <p className="mt-2 text-[11px] font-medium text-[#1C1714]">
                  {win.deliverable_badge}
                </p>
              )}
              <div className="mt-4 flex justify-end gap-2 border-t border-[#1C1714]/10 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing({ ...win })}
                  className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 hover:border-[#B85D3B]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(win)}
                  className="cursor-pointer rounded border border-[#1C1714]/15 p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1714]/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto bg-[#FAF6F0] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#1C1714]/12 pb-4">
              <h2 className="font-serif text-3xl font-semibold">
                {editing.id ? 'Edit Brand Win' : 'Add Brand Win'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-[#1C1714]/15 p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Brand Name *
                  </label>
                  <input
                    required
                    value={editing.brand_name}
                    onChange={(e) => setEditing((p) => ({ ...p, brand_name: e.target.value }))}
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Product Name *
                  </label>
                  <input
                    required
                    value={editing.product_name}
                    onChange={(e) => setEditing((p) => ({ ...p, product_name: e.target.value }))}
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Type
                  </label>
                  <select
                    value={editing.collab_type}
                    onChange={(e) => setEditing((p) => ({ ...p, collab_type: e.target.value }))}
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  >
                    <option value="Gifted/PR">Gifted/PR</option>
                    <option value="Paid UGC">Paid UGC</option>
                    <option value="Campaign">Campaign</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Date
                  </label>
                  <input
                    value={editing.collab_date}
                    onChange={(e) => setEditing((p) => ({ ...p, collab_date: e.target.value }))}
                    placeholder="Jan 2027"
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                    Deliverable Badge
                  </label>
                  <input
                    value={editing.deliverable_badge}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, deliverable_badge: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={editing.summary}
                  onChange={(e) => setEditing((p) => ({ ...p, summary: e.target.value }))}
                  className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em]">
                  Video / Post URL (optional)
                </label>
                <input
                  type="url"
                  value={editing.external_url}
                  onChange={(e) => setEditing((p) => ({ ...p, external_url: e.target.value }))}
                  placeholder="https://youtube.com/shorts/... or Drive link"
                  className="mt-1.5 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border border-[#1C1714]/15 bg-[#F0E8DC]/70 p-4">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1C1714] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading…' : editing.image_url ? 'Replace Image' : 'Upload Image'}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImage(e.target.files?.[0])}
                />
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.featured)}
                    onChange={(e) => setEditing((p) => ({ ...p, featured: e.target.checked }))}
                  />
                  Mark as Featured
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#1C1714]/12 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="cursor-pointer rounded-full border border-[#1C1714]/20 px-5 py-2 text-xs uppercase tracking-[0.16em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="cursor-pointer rounded-full bg-[#B85D3B] px-6 py-2 text-xs uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
                >
                  {saving ? 'Saving…' : 'Save Win'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
