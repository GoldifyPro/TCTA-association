import Reveal from '../components/Reveal'
import { useState } from 'react'
import { ApiError } from '../api/client'
import { sendContactMessage } from '../api/contact'
import type { ContactSubject } from '../api/types'
import { CONTACT_SUBJECT_LABELS } from '../lib/format'

const SUBJECTS = Object.keys(CONTACT_SUBJECT_LABELS) as ContactSubject[]

export default function Contact() {
  const empty = { name: '', email: '', phone: '', subject: '' as ContactSubject | '', message: '' }
  const [form, setForm] = useState(empty)
  // A field people never see: robots fill it in, so the backend ignores those messages.
  const [website, setWebsite] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending || !form.subject) return
    setSending(true)
    setError('')
    try {
      await sendContactMessage({ ...form, subject: form.subject }, website)
      setForm(empty)
      setSent(true)
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429
          ? 'Too many messages from this connection. Please try again later, or call or email us.'
          : err instanceof ApiError
            ? err.message
            : 'Your message could not be sent. Please try again.',
      )
    } finally {
      setSending(false)
    }
  }

  const inputStyle = {
    border: '1px solid #E5E0D8',
    backgroundColor: 'white',
    color: '#0F2118',
    outline: 'none',
    width: '100%',
    padding: '12px 16px',
    borderRadius: 8,
    fontSize: '0.875rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    transition: 'border-color 0.15s',
  }

  return (
    <div className="pt-16">
      {/* Header */}
      <div style={{ backgroundColor: '#0F2118' }} className="py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Get in Touch
          </p>
          <h1 className="text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Lora, Georgia, serif', letterSpacing: '-0.025em' }}>
            Contact TCTA
          </h1>
          <p className="text-base" style={{ color: '#7FA891', fontWeight: 300 }}>
            Reach out to the TCTA secretariat for enquiries, membership information or general support.
          </p>
        </div>
      </div>

      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-6 lg:px-12">

            {/* Contact Form */}
            <div>
              <Reveal delay={100}>
                <h2 className="text-2xl font-bold mb-10 text-center" style={{ fontFamily: 'Lora, Georgia, serif', color: '#0F2118', letterSpacing: '-0.02em' }}>
                  Send a Message
                </h2>

                {sent ? (
                  <div className="rounded-xl p-10 text-center" style={{ backgroundColor: '#EBF4EE', border: '1px solid #C9E5D4' }}>
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
                      style={{ backgroundColor: '#1B3D2B' }}
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 10l5 5 7-7" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-xl mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                      Message Sent
                    </h3>
                    <p className="text-sm mb-6" style={{ color: '#2D6045' }}>
                      Thank you for your message. The TCTA secretariat will respond to your enquiry.
                    </p>
                    <button
                      onClick={() => setSent(false)}
                      className="text-sm font-semibold transition-colors"
                      style={{ color: '#1B3D2B' }}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>Full Name *</label>
                        <input
                          required
                          type="text"
                          value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          style={inputStyle}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E5E0D8')}
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>Email Address *</label>
                        <input
                          required
                          type="email"
                          value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                          style={inputStyle}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E5E0D8')}
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>Phone Number</label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={e => setForm({ ...form, phone: e.target.value })}
                          style={inputStyle}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E5E0D8')}
                          placeholder="+255 ..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>Subject *</label>
                        <select
                          required
                          value={form.subject}
                          onChange={e => setForm({ ...form, subject: e.target.value as ContactSubject | '' })}
                          style={{ ...inputStyle, color: form.subject ? '#0F2118' : '#A09890' }}
                          onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                          onBlur={e => (e.target.style.borderColor = '#E5E0D8')}
                        >
                          <option value="">Select a subject</option>
                          {SUBJECTS.map(subject => (
                            <option key={subject} value={subject}>{CONTACT_SUBJECT_LABELS[subject]}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2" style={{ color: '#0F2118' }}>Message *</label>
                      <textarea
                        required
                        rows={6}
                        value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })}
                        style={{ ...inputStyle, resize: 'none' }}
                        onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                        onBlur={e => (e.target.style.borderColor = '#E5E0D8')}
                        placeholder="Your message..."
                      />
                    </div>
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={website}
                      onChange={e => setWebsite(e.target.value)}
                      style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}
                    />
                    {error && (
                      <div role="alert" className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
                        {error}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="px-8 py-3.5 rounded-lg text-white font-semibold text-sm transition-all duration-200"
                      style={{ backgroundColor: '#1B3D2B', opacity: sending ? 0.7 : 1 }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                    >
                      {sending ? 'Sending…' : 'Send Message'}
                    </button>
                  </form>
                )}
              </Reveal>
            </div>

        {/* Map */}
        <div className="mt-16 rounded-xl overflow-hidden" style={{ border: '1px solid #E5E0D8', height: 380 }}>
          <iframe
            title="TCTA Mtwara Office"
            src="https://www.openstreetmap.org/export/embed.html?bbox=40.1500%2C-10.3500%2C40.2200%2C-10.2500&layer=mapnik&marker=-10.2674%2C40.1847"
            width="100%"
            height="100%"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
          />
        </div>
        <p className="text-xs mt-3 text-center" style={{ color: '#A09890' }}>
          Mtwara, Tanzania · Map via OpenStreetMap
        </p>
        </div>
      </section>
    </div>
  )
}
