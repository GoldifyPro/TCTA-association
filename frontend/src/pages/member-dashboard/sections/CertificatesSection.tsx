import { useAppCtx } from '../../../AppContext'
import type { CertificateType } from '../types'

export default function CertificatesSection({ onView }: { onView: (type: NonNullable<CertificateType>) => void }) {
  const { certificateState } = useAppCtx()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Certificates</h1>

      <div className="space-y-4">
        {/* Membership Certificate */}
        {certificateState.membershipCertIssued && (
          <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>Membership Certificate 2026</h3>
                <p className="text-xs mb-2" style={{ color: '#746C64' }}>Issued upon registration fee payment</p>
                <p className="text-xs" style={{ color: '#746C64' }}>Status: Active</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onView('membership')}
                  className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#746C64' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                >
                  View
                </button>
                <button
                  className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Certificate of Clearance */}
        {certificateState.clearanceCertIssued && (
          <div className="rounded-lg p-6" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold mb-2" style={{ color: '#1B3D2B' }}>Certificate of Clearance 2026</h3>
                <p className="text-xs mb-2" style={{ color: '#746C64' }}>Issued upon annual membership fee payment</p>
                <p className="text-xs" style={{ color: '#746C64' }}>Status: Active</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onView('clearance')}
                  className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#746C64' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                >
                  View
                </button>
                <button
                  className="px-4 py-2 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {!certificateState.membershipCertIssued && !certificateState.clearanceCertIssued && (
          <div className="rounded-lg p-6 text-center" style={{ backgroundColor: '#F4F4F4', border: '1px solid #E5E0D8' }}>
            <p style={{ color: '#746C64' }}>No certificates available yet. Complete your membership payments to generate certificates.</p>
          </div>
        )}
      </div>
    </div>
  )
}
