import { useState } from 'react'

type VerifyResult = 'found' | 'not-found' | null

const validCerts: Record<string, {
  company: string
  certNumber: string
  memberNumber: string
  season: string
  status: string
  issued: string
}> = {
  'TCTA-CERT-2026-00025': {
    company: 'Coastal Cashew Traders Ltd',
    certNumber: 'TCTA-CERT-2026-00025',
    memberNumber: 'TCTA-MEM-2026-00025',
    season: '2026',
    status: 'ACTIVE',
    issued: '25 September 2026',
  },
  'TCTA-CERT-2026-00018': {
    company: 'Southern Trade & Exports Ltd',
    certNumber: 'TCTA-CERT-2026-00018',
    memberNumber: 'TCTA-MEM-2026-00018',
    season: '2026',
    status: 'ACTIVE',
    issued: '10 September 2026',
  },
}

export default function CertificateVerify() {
  const [certNum, setCertNum] = useState('')
  const [result, setResult] = useState<VerifyResult>(null)
  const [verified, setVerified] = useState<typeof validCerts[string] | null>(null)

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault()
    const found = validCerts[certNum.trim().toUpperCase()]
    if (found) {
      setVerified(found)
      setResult('found')
    } else {
      setVerified(null)
      setResult('not-found')
    }
  }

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
            Verify the authenticity of a TCTA Certificate of Clearance using the
            certificate number.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Search Box */}
        <div className="bg-white rounded-lg p-8 mb-8" style={{ border: '1px solid #E0D8CE', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
          <form onSubmit={handleVerify}>
            <label className="block text-sm font-semibold mb-3" style={{ color: '#1B3D2B' }}>
              Enter Certificate Number
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={certNum}
                onChange={e => { setCertNum(e.target.value); setResult(null) }}
                className="flex-1 px-4 py-3 rounded text-sm outline-none"
                style={{ border: '1.5px solid #E0D8CE' }}
                onFocus={e => (e.target.style.borderColor = '#1B3D2B')}
                onBlur={e => (e.target.style.borderColor = '#E0D8CE')}
                placeholder="e.g. TCTA-CERT-2026-00025"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded text-white font-semibold text-sm shrink-0"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                Verify
              </button>
            </div>
            <p className="text-xs mt-3" style={{ color: '#746C64' }}>
              Try: TCTA-CERT-2026-00025 or TCTA-CERT-2026-00018
            </p>
          </form>
        </div>

        {/* Result: Found */}
        {result === 'found' && verified && (
          <div className="bg-white rounded-lg overflow-hidden" style={{ border: '2px solid #1B3D2B' }}>
            <div
              className="px-6 py-5 flex items-center gap-4"
              style={{ backgroundColor: '#C9E5D4' }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h3 className="font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  Certificate Verified ✓
                </h3>
                <p className="text-xs" style={{ color: '#2D6045' }}>
                  This is a valid TCTA Certificate of Clearance
                </p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-5">
                {[
                  ['Company Name', verified.company],
                  ['Certificate Number', verified.certNumber],
                  ['Membership Number', verified.memberNumber],
                  ['Season', verified.season],
                  ['Date Issued', verified.issued],
                  ['Status', null],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: '#746C64' }}>
                      {label}
                    </p>
                    {label === 'Status' ? (
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold"
                        style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
                      >
                        <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                        ACTIVE
                      </span>
                    ) : (
                      <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>{value as string}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="px-6 py-4"
              style={{ borderTop: '1px solid #E0D8CE', backgroundColor: '#F4F4F4' }}
            >
              <p className="text-xs" style={{ color: '#746C64' }}>
                This verification confirms that the holder of this certificate is a registered
                and active member of TCTA Limited — Tanzania Cashew Exporters Association.
              </p>
            </div>
          </div>
        )}

        {/* Result: Not Found */}
        {result === 'not-found' && (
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
              No valid TCTA certificate was found with the number{' '}
              <strong>{certNum}</strong>.
            </p>
            <p className="text-xs" style={{ color: '#746C64' }}>
              Please check the certificate number and try again. If you believe this is an
              error, please contact TCTA at info@tcta.co.tz.
            </p>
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
            authorities and other parties to confirm whether a TCTA Certificate of Clearance
            is valid. Only information necessary for verification is displayed. For enquiries,
            contact TCTA at info@tcta.co.tz.
          </p>
        </div>
      </div>
    </div>
  )
}
