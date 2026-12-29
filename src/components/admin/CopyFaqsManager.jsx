import { useState } from 'react'
import { Save, Plus, Trash2 } from 'lucide-react'
import { saveSiteSettings, upsertFaq, deleteFaq } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'

export default function CopyFaqsManager({ settings, setSettings, faqs, setFaqs, onSaved, notify }) {
  const [draft, setDraft] = useState(settings)
  const [saving, setSaving] = useState(false)
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' })

  const handleField = (key, val) => setDraft((prev) => ({ ...prev, [key]: val }))

  const handleLaneChange = (idx, field, val) => {
    setDraft((prev) => {
      const next = [...(prev.collabLanes || [])]
      next[idx] = { ...next[idx], [field]: val }
      return { ...prev, collabLanes: next }
    })
  }

  const handleProfileChange = (idx, field, val) => {
    setDraft((prev) => {
      const next = [...(prev.profileStrip || [])]
      next[idx] = { ...next[idx], [field]: val }
      return { ...prev, profileStrip: next }
    })
  }

  const handleSaveCopy = async (e) => {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      setSettings(draft)
      notify('Copy updated in preview mode.')
      return
    }
    setSaving(true)
    try {
      await saveSiteSettings(draft)
      setSettings(draft)
      notify('Site copy saved to Supabase!')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleAddFaq = async () => {
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return
    const payload = {
      question: newFaq.question.trim(),
      answer: newFaq.answer.trim(),
      status: 'published',
      sort_order: faqs.length + 1,
    }
    if (!isSupabaseConfigured) {
      setFaqs((prev) => [...prev, { ...payload, id: `temp-${Date.now()}` }])
      setNewFaq({ question: '', answer: '' })
      notify('FAQ added in preview mode.')
      return
    }
    try {
      const saved = await upsertFaq(payload)
      setFaqs((prev) => [...prev, saved])
      setNewFaq({ question: '', answer: '' })
      notify('FAQ added!')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleUpdateFaq = async (faq) => {
    if (!isSupabaseConfigured) {
      notify('FAQ updated in preview mode.')
      return
    }
    try {
      await upsertFaq(faq)
      notify('FAQ updated!')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDeleteFaq = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return
    if (!isSupabaseConfigured) {
      setFaqs((prev) => prev.filter((f) => f.id !== id))
      return
    }
    try {
      await deleteFaq(id)
      setFaqs((prev) => prev.filter((f) => f.id !== id))
      notify('FAQ deleted.')
      onSaved?.()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="space-y-12">
      {/* Site Copy Form */}
      <form onSubmit={handleSaveCopy} className="space-y-6 border border-[#1C1714]/12 bg-[#FAF6F0] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1C1714]/10 pb-4">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1714]">Site Copy &amp; Identity</h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B85D3B] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving…' : 'Save Copy Changes'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Masthead
            </label>
            <input
              value={draft.masthead || ''}
              onChange={(e) => handleField('masthead', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Email
            </label>
            <input
              value={draft.email || ''}
              onChange={(e) => handleField('email', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              WhatsApp Number (digits)
            </label>
            <input
              value={draft.whatsapp || ''}
              onChange={(e) => handleField('whatsapp', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Role Line
            </label>
            <input
              value={draft.roleLine || ''}
              onChange={(e) => handleField('roleLine', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Location
            </label>
            <input
              value={draft.location || ''}
              onChange={(e) => handleField('location', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Instagram URL (optional — hidden while blank)
            </label>
            <input
              type="url"
              value={draft.instagramUrl || ''}
              onChange={(e) => handleField('instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              YouTube URL (optional — hidden while blank)
            </label>
            <input
              type="url"
              value={draft.youtubeUrl || ''}
              onChange={(e) => handleField('youtubeUrl', e.target.value)}
              placeholder="https://youtube.com/@..."
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
            Hero Headline
          </label>
          <input
            value={draft.heroHeadline || ''}
            onChange={(e) => handleField('heroHeadline', e.target.value)}
            className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
            Hero Subline
          </label>
          <textarea
            rows={2}
            value={draft.heroSubline || ''}
            onChange={(e) => handleField('heroSubline', e.target.value)}
            className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              About Bio — Paragraph 1
            </label>
            <textarea
              rows={4}
              value={draft.aboutBio1 || ''}
              onChange={(e) => handleField('aboutBio1', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              About Bio — Paragraph 2
            </label>
            <textarea
              rows={4}
              value={draft.aboutBio2 || ''}
              onChange={(e) => handleField('aboutBio2', e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
            Pure UGC Callout
          </label>
          <textarea
            rows={2}
            value={draft.pureUgcCallout || ''}
            onChange={(e) => handleField('pureUgcCallout', e.target.value)}
            className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
          />
        </div>

        {/* Profile Strip */}
        <div className="border-t border-[#1C1714]/10 pt-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
            Quick Profile Strip Items
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(draft.profileStrip || []).map((item, idx) => (
              <div key={idx} className="border border-[#1C1714]/12 bg-[#F0E8DC]/50 p-3 space-y-2">
                <input
                  value={item.label}
                  onChange={(e) => handleProfileChange(idx, 'label', e.target.value)}
                  placeholder="Label"
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-semibold uppercase"
                />
                <input
                  value={item.value}
                  onChange={(e) => handleProfileChange(idx, 'value', e.target.value)}
                  placeholder="Value"
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Collab Lanes */}
        <div className="border-t border-[#1C1714]/10 pt-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
            Collaboration Lanes (/work)
          </h3>
          <div className="mt-3 grid gap-4 lg:grid-cols-3">
            {(draft.collabLanes || []).map((lane, idx) => (
              <div key={lane.id || idx} className="space-y-2 border border-[#1C1714]/12 bg-[#F0E8DC]/50 p-4">
                <input
                  value={lane.badge}
                  onChange={(e) => handleLaneChange(idx, 'badge', e.target.value)}
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs"
                  placeholder="Badge"
                />
                <input
                  value={lane.title}
                  onChange={(e) => handleLaneChange(idx, 'title', e.target.value)}
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-sm font-medium"
                  placeholder="Title"
                />
                <textarea
                  rows={2}
                  value={lane.summary}
                  onChange={(e) => handleLaneChange(idx, 'summary', e.target.value)}
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs"
                  placeholder="Summary"
                />
                <input
                  value={lane.deliverable}
                  onChange={(e) => handleLaneChange(idx, 'deliverable', e.target.value)}
                  className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs"
                  placeholder="Deliverable"
                />
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* FAQs Editor */}
      <div className="border border-[#1C1714]/12 bg-[#FAF6F0] p-6 sm:p-8">
        <h2 className="font-serif text-3xl font-semibold text-[#1C1714]">FAQs Manager</h2>
        <div className="mt-5 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.id} className="border border-[#1C1714]/12 bg-[#F0E8DC]/50 p-4 space-y-2.5">
              <input
                value={faq.question}
                onChange={(e) =>
                  setFaqs((prev) =>
                    prev.map((f) => (f.id === faq.id ? { ...f, question: e.target.value } : f))
                  )
                }
                className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-3 py-2 text-sm font-medium"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) =>
                  setFaqs((prev) =>
                    prev.map((f) => (f.id === faq.id ? { ...f, answer: e.target.value } : f))
                  )
                }
                className="w-full border border-[#1C1714]/15 bg-[#FAF6F0] px-3 py-2 text-xs leading-relaxed"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateFaq(faq)}
                  className="cursor-pointer rounded-full bg-[#1C1714] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0]"
                >
                  Save FAQ
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFaq(faq.id)}
                  className="cursor-pointer rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add FAQ */}
        <div className="mt-6 border-t border-[#1C1714]/12 pt-5 space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
            Add New FAQ
          </h3>
          <input
            value={newFaq.question}
            onChange={(e) => setNewFaq((p) => ({ ...p, question: e.target.value }))}
            placeholder="Question..."
            className="w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={newFaq.answer}
            onChange={(e) => setNewFaq((p) => ({ ...p, answer: e.target.value }))}
            placeholder="Answer..."
            className="w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleAddFaq}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1C1714] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#B85D3B]"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>
      </div>
    </div>
  )
}
