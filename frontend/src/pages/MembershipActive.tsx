import { useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../appState'
import CertificateModal from '../components/CertificateModal'
import { RESOURCES } from '../api/resources'
import { useResource } from '../api/useResource'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

type CertificateType = 'membership' | 'clearance' | null

export default function MembershipActive() {
  const navigate = useNav()
  const { regData, certificateState } = useAppCtx()
  const [showCert, setShowCert] = useState<CertificateType>(null)
  const companyName = regData.companyName || 'Coastal Cashew Traders Ltd'
  // Sample-data mode only (the page follows the prototype payment): the demo certificates, in this applicant's name.
  const certificates = useResource(RESOURCES.certificates)
  const kind = showCert === 'membership' ? 'MEMBERSHIP' : 'CLEARANCE'
  const sample = certificates.status === 'success' ? certificates.data.find(c => c.kind === kind) : undefined
  const shown = showCert && sample ? { ...sample, businessName: companyName } : null
  const longDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const now = new Date()
  const today = longDate(now)
  // A membership runs one year from activation: the day before the same date next year.
  const validUntil = longDate(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate() - 1))

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-14">
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Membership
          </p>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>
            Membership Activated
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Active Banner */}
        <div
          className="rounded-lg p-6 mb-8 flex items-center gap-4"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#C49228' }}
          >
            <span className="text-white text-2xl">🎉</span>
          </div>
          <div>
            <h3 className="font-bold text-white text-lg mb-1" style={{ fontFamily: 'Lora, Georgia, serif' }}>
              Membership Activated
            </h3>
            <p className="text-sm" style={{ color: '#A2CCB5' }}>
              Congratulations — your TCTA membership is now active.
            </p>
          </div>
        </div>

        {/* Progress Complete */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="relative">
            <div className="absolute top-4 left-4 right-4 h-0.5" style={{ backgroundColor: '#1B3D2B' }} />
            <div className="relative flex justify-between">
              {stages.map((stage, i) => (
                <div key={i} className="flex flex-col items-center gap-2" style={{ minWidth: 60 }}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10"
                    style={{ backgroundColor: '#1B3D2B', color: 'white' }}
                  >
                    ✓
                  </div>
                  <span className="text-xs text-center" style={{ color: i === 4 ? '#1B3D2B' : '#746C64', fontWeight: i === 4 ? 600 : 400, maxWidth: 60 }}>
                    {stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Membership Details */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <h3 className="font-semibold mb-5" style={{ color: '#1B3D2B' }}>Membership Details</h3>
          <div className="grid grid-cols-2 gap-5">
            {[
              ['Company', companyName],
              ['Membership Number', 'TCTA-MEM-2026-00025'],
              ['Status', null],
              ['Season', '2026'],
              ['Activated', today],
              ['Valid Until', validUntil],
            ].map(([label, value], i) => (
              <div key={i}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: '#746C64' }}>
                  {label}
                </p>
                {label === 'Status' ? (
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold"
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

        {/* Certificates Section */}
        <div className="space-y-6 mb-6">
          {/* Membership Certificate */}
          {certificateState.membershipCertIssued && (
            <div className="bg-white rounded-lg p-7" style={{ border: '1px solid #E0D8CE' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#1B3D2B' }}>Membership Certificate</h3>
                  <p className="text-xs" style={{ color: '#746C64' }}>
                    Issued upon registration fee payment
                  </p>
                </div>
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
                >
                  Generated ✓
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setShowCert('membership')}
                  className="px-6 py-3 rounded font-semibold text-sm text-white"
                  style={{ backgroundColor: '#1B3D2B' }}
                >
                  View Certificate
                </button>
                <button
                  onClick={() => setShowCert('membership')}
                  className="px-6 py-3 rounded font-semibold text-sm"
                  style={{ color: '#1B3D2B', border: '1.5px solid #1B3D2B' }}
                >
                  Download PDF
                </button>
              </div>
            </div>
          )}

          {/* Certificate of Clearance */}
          {certificateState.clearanceCertIssued && (
            <div className="bg-white rounded-lg p-7" style={{ border: '1px solid #E0D8CE' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#1B3D2B' }}>Certificate of Clearance</h3>
                  <p className="text-xs" style={{ color: '#746C64' }}>
                    Issued upon annual membership fee payment
                  </p>
                </div>
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
                >
                  Generated ✓
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setShowCert('clearance')}
                  className="px-6 py-3 rounded font-semibold text-sm text-white"
                  style={{ backgroundColor: '#1B3D2B' }}
                >
                  View Certificate
                </button>
                <button
                  onClick={() => setShowCert('clearance')}
                  className="px-6 py-3 rounded font-semibold text-sm"
                  style={{ color: '#1B3D2B', border: '1.5px solid #1B3D2B' }}
                >
                  Download PDF
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => navigate('dashboard')}
            className="px-6 py-3 rounded font-semibold text-sm text-white"
            style={{ backgroundColor: '#C49228' }}
          >
            Go to Member Dashboard →
          </button>
        </div>
      </div>

      {shown && <CertificateModal certificate={shown} onClose={() => setShowCert(null)} />}
    </div>
  )
}
