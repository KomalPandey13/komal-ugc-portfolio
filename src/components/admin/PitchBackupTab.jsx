import { useState } from 'react'
import { Copy, Check, Download } from 'lucide-react'

export default function PitchBackupTab({ settings, mediaItems, prWins, faqs, inquiries, notify }) {
  const [brandName, setBrandName] = useState('[Brand Name]')
  const [productName, setProductName] = useState('[Product Name]')
  const [copied, setCopied] = useState(false)

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-portfolio.vercel.app'

  const subject = `Pure UGC idea for ${brandName} — ${productName}`
  const body = `Hi ${brandName} team,

I've been admiring ${productName} and love the visual identity your brand has built.

I'm Komal — a Pure UGC creator & visual storyteller based in Prayagraj (Pan-India shipping). By day I work in software; off the clock I film clean, natural-light product demos, bilingual (English/Hindi) talking-head hooks, and editorial stills that go straight to your brand's channels—no follower-count fees or agency clutter.

You can browse my visual showcases here: ${origin}

If you're open to sending a sample of ${productName}, I'd love to film a crisp 15–30s vertical video or a set of 4–5 styled stills for your feed, PDPs, or ads.

Warmly,
Komal
${settings.email}
WhatsApp: ${settings.whatsappDisplay}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`)
      setCopied(true)
      notify('Pitch email copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      notify('Could not copy automatically — please select and copy.', 'error')
    }
  }

  const handleExportJson = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      settings,
      mediaItems,
      prWins,
      faqs,
      inquiries,
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `komal-ugc-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('JSON backup downloaded!')
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Cold Pitch Helper */}
      <div className="border border-[#1C1714]/12 bg-[#FAF6F0] p-6 sm:p-8 lg:col-span-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
          Quick Outreach Helper
        </p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714]">
          Cold Pitch Email Template
        </h2>
        <p className="mt-2 text-xs text-[#6E6055]">
          Auto-inserts your live domain: <code>{origin}</code>
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Brand Name
            </label>
            <input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em]">
              Product Name
            </label>
            <input
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="mt-1.5 w-full border border-[#1C1714]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 border border-[#1C1714]/12 bg-[#F0E8DC]/70 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-[#1C1714]">
          <strong className="block border-b border-[#1C1714]/10 pb-2 mb-3 text-xs uppercase tracking-[0.14em] text-[#B85D3B]">
            Subject: {subject}
          </strong>
          {body}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1C1714] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#B85D3B]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Full Pitch Email'}
        </button>
      </div>

      {/* JSON Backup */}
      <div className="flex flex-col justify-between border border-[#1C1714]/12 bg-[#F0E8DC] p-6 sm:p-8 lg:col-span-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
            Data Ownership
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1714]">
            Export JSON Backup
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#6E6055]">
            Download a complete snapshot of your site copy, media metadata, PR wins, FAQs, and brand inquiries anytime.
          </p>

          <dl className="mt-6 space-y-2 border-t border-[#1C1714]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6E6055]">Media Slots</dt>
              <dd className="font-semibold">{mediaItems.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6055]">PR Wins</dt>
              <dd className="font-semibold">{prWins.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6055]">FAQs</dt>
              <dd className="font-semibold">{faqs.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E6055]">Inquiries</dt>
              <dd className="font-semibold">{inquiries.length}</dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B85D3B] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
        >
          <Download className="h-4 w-4" />
          Download Backup (.json)
        </button>
      </div>
    </div>
  )
}
