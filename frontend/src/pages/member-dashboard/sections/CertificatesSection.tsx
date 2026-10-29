import { useState } from 'react'
import { RESOURCES } from '../../../api/resources'
import type { Certificate } from '../../../api/types'
import { CertificatePrint } from '../../../components/Certificate'
import Loaded from '../../../components/Loaded'
import { CERTIFICATE_KIND_LABELS } from '../../../lib/certificates'
import { formatDateLong } from '../../../lib/format'

// Valid ones first, then newest.
const byRelevance = (a: Certificate, b: Certificate) => Number(b.valid) - Number(a.valid) || b.issuedOn.localeCompare(a.issuedOn)

export function CertificatesView({ items, onView }: { items: Certificate[]; onView: (certificate: Certificate) => void }) {
  const [printing, setPrinting] = useState<Certificate | null>(null)
  if (items.length === 0) {
    return (
      <div className="rounded-lg p-6 text-center" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
        <p style={{ color: '#746C64' }}>Your certificates appear here once your membership is active.</p>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      {[...items].sort(byRelevance).map(certificate => (
        <div key={certificate.number} className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h3 className="text-sm font-bold" style={{ color: '#1B3D2B' }}>{CERTIFICATE_KIND_LABELS[certificate.kind]}</h3>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={certificate.valid ? { backgroundColor: '#C9E5D4', color: '#1B3D2B' } : { backgroundColor: '#E5E0D8', color: '#5C554D' }}
                >
                  {certificate.valid ? 'Valid' : 'Not valid'}
                </span>
              </div>
              <p className="text-xs mb-1" style={{ color: '#746C64' }}>
                {certificate.number} · Issued {formatDateLong(certificate.issuedOn)}
              </p>
              <p className="text-xs" style={{ color: '#746C64' }}>
                {!certificate.valid
                  ? certificate.invalidReason
                  : certificate.kind === 'CLEARANCE'
                    ? `Valid until ${formatDateLong(certificate.validUntil)}`
                    : `Valid while your membership is current (now until ${formatDateLong(certificate.validUntil)})`}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onView(certificate)} className="px-4 py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#746C64' }}>
                View
              </button>
              <button
                onClick={() => setPrinting(certificate)}
                disabled={printing !== null}
                className="px-4 py-2 rounded text-xs font-semibold text-white"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      ))}
      {printing && <CertificatePrint certificate={printing} onDone={() => setPrinting(null)} />}
    </div>
  )
}

export default function CertificatesSection({ onView }: { onView: (certificate: Certificate) => void }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Certificates</h1>
      <Loaded resource={RESOURCES.certificates}>{items => <CertificatesView items={items} onView={onView} />}</Loaded>
    </div>
  )
}
