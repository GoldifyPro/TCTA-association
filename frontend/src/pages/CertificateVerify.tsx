import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { verifyCertificate } from '../api/certificates'
import { ApiError } from '../api/client'
import type { Certificate } from '../api/types'
import { isLive } from '../config'
import { CERTIFICATE_KIND_LABELS } from '../lib/certificates'
import { formatDateLong } from '../lib/format'

type Result = { status: 'idle' } | { status: 'checking' } | { status: 'found'; certificate: Certificate } | { status: 'not-found'; number: string } | { status: 'error'; message: string }

export default function CertificateVerify() {
  // A certificate's QR code opens this page as /verify?number=…, which is checked at once.
  const [params] = useSearchParams()
  const linked = params.get('number') ?? ''
  const [certNum, setCertNum] = useState(linked)
  const [result, setResult] = useState<Result>({ status: 'idle' })
  const checkedLink = useRef('')

  const check = async (number: string) => {
    if (!number.trim()) return
    setResult({ status: 'checking' })
    try {
      const certificate = await verifyCertificate(number)
      setResult(certificate ? { status: 'found', certificate } : { status: 'not-found', number: number.trim() })
    } catch (err) {
      setResult({ status: 'error', message: err instanceof ApiError ? err.message : 'Could not check the certificate. Please try again.' })
    }
  }

  useEffect(() => {
    if (!linked || checkedLink.current === linked) return
    checkedLink.current = linked
    void check(linked)
  }, [linked])

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault()
    void check(certNum)
  }

  const found = result.status === 'found' ? result.certificate : null

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-20">
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Public Service
          </p>
          <h1
            className="text-4xl font-bold text-white mb-4"
            style={{ fontFamily: 'Lora, Georgia, serif' }}
          >
            Verify TCTA Certificate
          </h1>
          <p className="text-base" style={{ color: '#A2CCB5' }}>
            Check that a TCTA Certificate of Membership or Certificate of Clearance is genuine and still valid,
            using the certificate number or the QR code on it.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Search Box */}
        <div className="bg-white rounded-lg p-8 mb-8" style={{ border: '1px solid #E0D8CE', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
          <form onSubmit={handleVerify}>
            <label htmlFor="certificate-number" className="block text-sm font-semibold mb-3" style={{ color: '#1B3D2B' }}>
              Enter Certificate Number
            </label>
            <div className="flex gap-3">
              <input
                id="certificate-number"
                type="text"
                value={certNum}
                onChange={e => { setCertNum(e.target.value); setResult({ status: 'idle' }) }}
                className="flex-1 min-w-0 px-4 py-3 rounded text-sm outline-none"
                style={{ border: '1.5px solid #E0D8CE' }}
                onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                placeholder="e.g. TCTA-CERT-2026-00025"
              />
              <button
                type="submit"
                disabled={result.status === 'checking'}
                className="px-6 py-3 rounded text-white font-semibold text-sm shrink-0"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                {result.status === 'checking' ? 'Checking…' : 'Verify'}
              </button>
            </div>
            {!isLive('certificates') && (
              <p className="text-xs mt-3" style={{ color: '#746C64' }}>
                Try: TCTA-CERT-2026-00025 (valid), TCTA-CERT-2025-00018 (expired) or TCTA-CERT-2026-00031 (suspended member)
              </p>
            )}
          </form>
        </div>

        {/* Result: Found */}
        {found && (
          <div className="bg-white rounded-lg overflow-hidden" style={{ border: `2px solid ${found.valid ? '#1B3D2B' : '#B91C1C'}` }}>
            <div className="px-6 py-5 flex items-center gap-4" style={{ backgroundColor: found.valid ? '#C9E5D4' : '#FEE2E2' }}>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: found.valid ? '#1B3D2B' : '#B91C1C' }}
              >
                <span className="text-white text-lg">{found.valid ? '✓' : '!'}</span>
              </div>
              <div>
                <h3 className="font-bold" style={{ color: found.valid ? '#1B3D2B' : '#991B1B', fontFamily: 'Lora, Georgia, serif' }}>
                  {found.valid ? 'Certificate Verified ✓' : 'Certificate Not Valid'}
                </h3>
                <p className="text-xs" style={{ color: found.valid ? '#2D6045' : '#991B1B' }}>
                  {found.valid
                    ? `This is a genuine and valid TCTA ${CERTIFICATE_KIND_LABELS[found.kind]}.`
                    : `This TCTA ${CERTIFICATE_KIND_LABELS[found.kind]} is genuine but no longer valid. ${found.invalidReason}`}
                </p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  ['Company Name', found.businessName],
                  ['Certificate', CERTIFICATE_KIND_LABELS[found.kind]],
                  ['Certificate Number', found.number],
                  ['Membership Number', found.memberId],
                  ['Date Issued', formatDateLong(found.issuedOn)],
                  ['Valid Until', formatDateLong(found.validUntil)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: '#746C64' }}>
                      {label}
                    </p>
                    <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>{value}</p>
                  </div>
                ))}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: '#746C64' }}>Status</p>
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold"
                    style={found.valid ? { backgroundColor: '#C9E5D4', color: '#1B3D2B' } : { backgroundColor: '#FEE2E2', color: '#991B1B' }}
                  >
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: found.valid ? '#22C55E' : '#B91C1C' }} />
                    {found.valid ? 'VALID' : 'NOT VALID'}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="px-6 py-4"
              style={{ borderTop: '1px solid #E0D8CE', backgroundColor: '#F4F4F4' }}
            >
              <p className="text-xs" style={{ color: '#746C64' }}>
                {found.valid
                  ? 'This verification confirms that the holder of this certificate is a registered and active member of TCTA Limited — Tanzania Cashew Exporters Association.'
                  : 'Do not accept this certificate as proof of current membership. For enquiries, contact TCTA at info@tcta.co.tz.'}
              </p>
            </div>
          </div>
        )}

        {/* Result: Not Found */}
        {result.status === 'not-found' && (
          <div
            className="bg-white rounded-lg p-8 text-center"
            style={{ border: '2px solid #fecaca' }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#fef2f2' }}
            >
              <span className="text-2xl">✗</span>
            </div>
            <h3 className="font-bold mb-2" style={{ color: '#dc2626', fontFamily: 'Lora, Georgia, serif' }}>
              Certificate Not Found
            </h3>
            <p className="text-sm mb-4" style={{ color: '#3D3830' }}>
              No TCTA certificate was found with the number{' '}
              <strong>{result.number}</strong>.
            </p>
            <p className="text-xs" style={{ color: '#746C64' }}>
              Please check the certificate number and try again. If you believe this is an
              error, please contact TCTA at info@tcta.co.tz.
            </p>
          </div>
        )}

        {result.status === 'error' && (
          <div role="alert" className="rounded-lg p-4 text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
            {result.message}
          </div>
        )}

        {/* Info */}
        <div
          className="mt-8 rounded-lg p-6"
          style={{ backgroundColor: '#F4F4F4', border: '1px solid #E0D8CE' }}
        >
          <h4 className="font-semibold text-sm mb-3" style={{ color: '#1B3D2B' }}>
            About Certificate Verification
          </h4>
          <p className="text-xs leading-relaxed" style={{ color: '#3D3830' }}>
            This verification service is provided by TCTA to allow traders, warehouse operators,
            authorities and other parties to confirm whether a TCTA certificate is genuine and
            valid. A certificate stops being valid when the membership ends, is suspended or the
            member is expelled. Only information necessary for verification is displayed. For
            enquiries, contact TCTA at info@tcta.co.tz.
          </p>
        </div>
      </div>
    </div>
  )
}
