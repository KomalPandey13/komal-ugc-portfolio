import { useState } from 'react'
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Plus,
  Send,
  Clock,
  ArrowUpRight,
} from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { PageShell, Reveal } from '../components/EditorialReveal'
import { InstagramIcon, YouTubeIcon } from '../components/SocialIcons'
import { submitInquiry } from '../lib/api'
import { buildMailtoUrl, buildWhatsAppUrl, isSafeHttpUrl } from '../lib/mediaUtils'

const COLLAB_OPTIONS = [
  'Sample / Gifted Collaboration',
  'Paid Pure UGC Video',
  'Brand Stills / Selective Campaign',
  'Other / General Question',
]

export default function WorkPage() {
  const { settings, faqs } = usePortfolio()

  const [form, setForm] = useState({
    name: '',
    brand: '',
    email: '',
    product_url: '',
    collab_type: COLLAB_OPTIONS[0],
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [submitted, setSubmitted] = useState(null)

  const waUrl = buildWhatsAppUrl(settings.whatsapp, settings.whatsappText)
  const mailUrl = buildMailtoUrl(settings.email, 'Pure UGC Collaboration Inquiry')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!form.name.trim() || !form.brand.trim() || !form.email.trim() || !form.message.trim()) {
      setErrorMsg('Please fill in your name, brand, email, and a quick message.')
      return
    }

    setSubmitting(true)
    try {
      const result = await submitInquiry(form)
      setSubmitted(result)
      setForm({
        name: '',
        brand: '',
        email: '',
        product_url: '',
        collab_type: COLLAB_OPTIONS[0],
        message: '',
      })
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong while sending your inquiry.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell>
      {/* Header */}
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
          Simple Collaborations
        </p>
        <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.02] text-[#1C1714] sm:text-6xl lg:text-7xl">
          Work With Me
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6E6055] sm:text-lg">
          No complicated agency decks or follower-count minimums. Choose a lane below, drop a quick brief, and let’s make crisp, ready-to-post content for your brand.
        </p>

        {/* 3 Collaboration Lanes */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {(settings.collabLanes || []).map((lane, idx) => {
            const isPrimary = idx === 0
            return (
              <Reveal
                key={lane.id || idx}
                delay={idx * 0.08}
                className={`flex flex-col justify-between border p-7 sm:p-8 ${
                  isPrimary
                    ? 'border-[#1C1714] bg-[#1C1714] text-[#FAF6F0]'
                    : 'border-[#1C1714]/15 bg-[#F0E8DC] text-[#1C1714]'
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                      isPrimary
                        ? 'bg-[#B85D3B] text-[#FAF6F0]'
                        : 'border border-[#B85D3B]/35 bg-[#FAF6F0] text-[#B85D3B]'
                    }`}
                  >
                    {lane.badge}
                  </span>
                  <h2 className="mt-5 font-serif text-3xl font-semibold leading-snug">
                    {lane.title}
                  </h2>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isPrimary ? 'text-[#FAF6F0]/75' : 'text-[#6E6055]'
                    }`}
                  >
                    {lane.summary}
                  </p>
                </div>

                <div
                  className={`mt-8 border-t pt-5 ${
                    isPrimary ? 'border-[#FAF6F0]/15' : 'border-[#1C1714]/12'
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85D3B]">
                    Deliverable
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-snug">{lane.deliverable}</p>
                  {lane.timeline && (
                    <p
                      className={`mt-3 inline-flex items-center gap-1.5 text-xs ${
                        isPrimary ? 'text-[#FAF6F0]/65' : 'text-[#6E6055]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 text-[#B85D3B]" />
                      {lane.timeline}
                    </p>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        aria-labelledby="faq-heading"
        className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:px-10"
      >
        <Reveal className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
            Quick Answers
          </p>
          <h2 id="faq-heading" className="mt-2 font-serif text-4xl font-semibold text-[#1C1714] sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </Reveal>

        <div className="mt-10 divide-y divide-[#1C1714]/12 border-y border-[#1C1714]/12">
          {faqs.map((faq) => (
            <details key={faq.id} className="editorial-accordion group py-5">
              <summary className="flex items-center gap-4 text-left text-base font-medium text-[#1C1714] transition-colors hover:text-[#B85D3B] sm:text-lg">
                <Plus
                  aria-hidden="true"
                  className="accordion-icon h-5 w-5 shrink-0 text-[#B85D3B]"
                />
                <span>{faq.question}</span>
              </summary>
              <div className="pl-9 pt-3 text-sm leading-[1.78] text-[#6E6055] sm:text-base">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Direct Inquiry Form + Instant Contact */}
      <section id="inquiry" className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 lg:px-10">
        <div className="grid gap-12 border border-[#1C1714]/12 bg-[#F0E8DC]/75 p-6 sm:p-10 lg:grid-cols-12 lg:p-14">
          {/* Left Quick Contact Column */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              Direct Brief
            </p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1C1714] sm:text-5xl">
              Let’s create something clean.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#6E6055]">
              Send your product link and idea via the form—or reach me directly on WhatsApp or email for the fastest reply.
            </p>

            <div className="mt-8 space-y-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between bg-[#1C1714] px-5 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#B85D3B]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 text-[#B85D3B]" />
                  WhatsApp {settings.whatsappDisplay}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={mailUrl}
                className="flex w-full items-center justify-between border border-[#1C1714]/20 bg-[#FAF6F0] px-5 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#B85D3B]" />
                  Email Komal Directly
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              {isSafeHttpUrl(settings.instagramUrl) && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between border border-[#1C1714]/20 bg-[#FAF6F0] px-5 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <InstagramIcon className="h-4 w-4 text-[#B85D3B]" />
                    Instagram
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}

              {isSafeHttpUrl(settings.youtubeUrl) && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between border border-[#1C1714]/20 bg-[#FAF6F0] px-5 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#1C1714] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <YouTubeIcon className="h-4 w-4 text-[#B85D3B]" />
                    YouTube
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>

            <div className="mt-8 border-t border-[#1C1714]/12 pt-6 text-xs leading-relaxed text-[#6E6055]">
              <p className="font-semibold uppercase tracking-[0.16em] text-[#1C1714]">
                Shipping Base
              </p>
              <p className="mt-1">{settings.location}</p>
              <p>{settings.shippingNote}</p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="flex h-full flex-col justify-center bg-[#FAF6F0] p-8 text-center sm:p-10">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#B85D3B]" />
                <h3 className="mt-4 font-serif text-3xl font-semibold text-[#1C1714]">
                  Brief Received!
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6E6055]">
                  Thank you for reaching out. I’ll review your product and reply within 24–48 hours with availability and shipping details.
                </p>
                {submitted.mode === 'demo' && (
                  <p className="mx-auto mt-3 max-w-md rounded border border-[#B85D3B]/30 bg-[#F0E8DC] px-3 py-2 text-xs text-[#6E6055]">
                    Preview mode active: connect Supabase in <code>.env</code> to persist inquiries to your database inbox.
                  </p>
                )}
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B85D3B] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF6F0] hover:bg-[#9D4B2C]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ping on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="cursor-pointer rounded-full border border-[#1C1714]/20 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#1C1714] hover:border-[#B85D3B]"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5 bg-[#FAF6F0] p-6 sm:p-8"
                noValidate
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Riya Sharma"
                      className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] placeholder:text-[#6E6055]/55 focus:border-[#B85D3B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inq-brand"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                    >
                      Brand Name *
                    </label>
                    <input
                      id="inq-brand"
                      name="brand"
                      type="text"
                      required
                      value={form.brand}
                      onChange={handleChange}
                      placeholder="Atelier Botanicals"
                      className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] placeholder:text-[#6E6055]/55 focus:border-[#B85D3B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                    >
                      Work Email *
                    </label>
                    <input
                      id="inq-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="hello@yourbrand.com"
                      className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] placeholder:text-[#6E6055]/55 focus:border-[#B85D3B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inq-collab"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                    >
                      Collaboration Type
                    </label>
                    <select
                      id="inq-collab"
                      name="collab_type"
                      value={form.collab_type}
                      onChange={handleChange}
                      className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] focus:border-[#B85D3B] focus:outline-none"
                    >
                      {COLLAB_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-url"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                  >
                    Product / Website URL
                  </label>
                  <input
                    id="inq-url"
                    name="product_url"
                    type="url"
                    value={form.product_url}
                    onChange={handleChange}
                    placeholder="https://yourbrand.com/products/..."
                    className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] placeholder:text-[#6E6055]/55 focus:border-[#B85D3B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-message"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C1714]"
                  >
                    Message / Quick Brief *
                  </label>
                  <textarea
                    id="inq-message"
                    name="message"
                    required
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell me about the product, timeline, and whether you're thinking of a short video, stills, or both."
                    className="mt-2 w-full border border-[#1C1714]/20 bg-[#FAF6F0] px-4 py-3 text-sm text-[#1C1714] placeholder:text-[#6E6055]/55 focus:border-[#B85D3B] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[#9D4B2C]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B85D3B] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#9D4B2C] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Brief…' : 'Send Collaboration Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  )
}
