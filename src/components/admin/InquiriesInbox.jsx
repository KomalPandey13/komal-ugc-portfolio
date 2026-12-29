import { Mail, MessageCircle, Trash2 } from 'lucide-react'
import { updateInquiry, deleteInquiry } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'
import { buildMailtoUrl, buildWhatsAppUrl } from '../../lib/mediaUtils'

const STATUS_OPTIONS = [
  'New',
  'Replied',
  'Sample Shipped',
  'Filming',
  'Delivered',
  'Archived',
]

export default function InquiriesInbox({ inquiries, setInquiries, settings, notify }) {
  const handleStatusChange = async (inq, status) => {
    if (!isSupabaseConfigured) return
    try {
      const updated = await updateInquiry(inq.id, { status })
      setInquiries((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
      notify(`Status updated to ${status}.`)
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleNotesSave = async (inq, private_notes) => {
    if (!isSupabaseConfigured) return
    try {
      const updated = await updateInquiry(inq.id, { private_notes })
      setInquiries((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
      notify('Notes saved.')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry permanently?')) return
    if (!isSupabaseConfigured) return
    try {
      await deleteInquiry(id)
      setInquiries((prev) => prev.filter((i) => i.id !== id))
      notify('Inquiry deleted.')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  if (inquiries.length === 0) {
    return (
      <div className="border border-dashed border-[#1C1714]/20 bg-[#F0E8DC]/60 p-12 text-center">
        <p className="font-serif text-3xl font-semibold text-[#1C1714]">Inbox Clear</p>
        <p className="mt-2 text-sm text-[#6E6055]">
          {isSupabaseConfigured
            ? 'New briefs submitted on /work will appear here automatically.'
            : 'Connect Supabase in .env to receive live inquiries from /work.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {inquiries.map((inq) => {
        const replyEmail = buildMailtoUrl(
          inq.email,
          `Re: ${inq.collab_type} — ${inq.brand} x KOMAL`,
          `Hi ${inq.name},\n\nThank you so much for reaching out about collaborating with ${inq.brand}! I'd love to learn more and share my shipping details.\n\nBest,\nKomal`
        )
        const replyWA = buildWhatsAppUrl(
          settings.whatsapp,
          `Hi ${inq.name} from ${inq.brand}! Thanks for sending your brief via my UGC portfolio.`
        )

        return (
          <article key={inq.id} className="border border-[#1C1714]/12 bg-[#FAF6F0] p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#1C1714]/10 pb-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1714]">
                    {inq.brand}
                  </h3>
                  <span className="rounded-full bg-[#F0E8DC] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85D3B]">
                    {inq.collab_type}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#6E6055]">
                  {inq.name} ·{' '}
                  <a href={`mailto:${inq.email}`} className="underline hover:text-[#B85D3B]">
                    {inq.email}
                  </a>
                </p>
                {inq.product_url && (
                  <a
                    href={inq.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs text-[#B85D3B] underline"
                  >
                    {inq.product_url}
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={inq.status}
                  onChange={(e) => handleStatusChange(inq, e.target.value)}
                  className="border border-[#1C1714]/20 bg-[#FAF6F0] px-3 py-1.5 text-xs font-medium"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(inq.id)}
                  className="cursor-pointer rounded border border-red-200 p-2 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#1C1714]/88">
              {inq.message}
            </p>

            <div className="mt-5 grid gap-4 border-t border-[#1C1714]/10 pt-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E6055]">
                  Private Notes (auto-saves on blur)
                </label>
                <textarea
                  rows={2}
                  defaultValue={inq.private_notes || ''}
                  onBlur={(e) => {
                    if (e.target.value !== (inq.private_notes || '')) {
                      handleNotesSave(inq, e.target.value)
                    }
                  }}
                  placeholder="Shipping tracking, agreed rate, deadline..."
                  className="mt-1 w-full border border-[#1C1714]/15 bg-[#F0E8DC]/50 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-2 sm:col-span-5 sm:justify-end">
                <a
                  href={replyEmail}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1714] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF6F0] hover:bg-[#B85D3B]"
                >
                  <Mail className="h-3.5 w-3.5" /> Reply Email
                </a>
                <a
                  href={replyWA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B85D3B] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
