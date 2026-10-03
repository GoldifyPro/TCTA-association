import { useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../AppContext'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

type CertificateType = 'membership' | 'clearance' | null

export default function MembershipActive() {
  const navigate = useNav()
  const { regData, certificateState } = useAppCtx()
  const [showCert, setShowCert] = useState<CertificateType>(null)

  const companyName = regData.companyName || 'Coastal Cashew Traders Ltd'
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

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
              ['Valid Until', '31 December 2026'],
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

      {/* Certificate Modal */}
      {showCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setShowCert(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {showCert === 'membership' ? (
              <MembershipCertificate companyName={companyName} date={today} />
            ) : (
              <ClearanceCertificate companyName={companyName} date={today} />
            )}
            <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
              <button
                onClick={() => setShowCert(null)}
                className="px-5 py-2.5 rounded text-sm"
                style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}
              >
                Close
              </button>
              <button
                className="px-5 py-2.5 rounded text-white text-sm font-semibold"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function MembershipCertificate({ companyName, date }: { companyName: string; date: string }) {
  return (
    <div className="p-8 md:p-12" style={{ fontFamily: 'Lora, Georgia, serif' }}>
      <div
        className="relative p-8"
        style={{
          border: '3px solid #1B3D2B',
          boxShadow: 'inset 0 0 0 8px #C9E5D4, inset 0 0 0 10px #1B3D2B',
        }}
      >
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
            style={{ backgroundColor: '#1B3D2B', border: '3px solid #C49228' }}
          >
            TC
          </div>
          <div
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}
          >
            Tanzania Cashew Exporters Association
          </div>
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: '#1B3D2B' }}
          >
            TCTA Limited
          </h1>
          <div
            className="h-0.5 w-24 mx-auto mb-6"
            style={{ backgroundColor: '#C49228' }}
          />
          <h2 className="text-2xl font-bold uppercase tracking-wider" style={{ color: '#1B3D2B' }}>
            Membership Certificate
          </h2>
        </div>

        <div className="text-center mb-8 space-y-3">
          <p className="text-sm" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif' }}>
            This is to certify that:
          </p>
          <p
            className="text-2xl font-bold py-3 px-6 mx-auto inline-block"
            style={{
              color: '#1B3D2B',
              borderBottom: '2px solid #C49228',
              borderTop: '2px solid #C49228',
            }}
          >
            {companyName}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif', maxWidth: 400, margin: '0 auto' }}>
            has been registered and accepted as a member of the
          </p>
          <p className="font-bold text-base" style={{ color: '#1B3D2B' }}>
            Tanzania Cashew Exporters Association
          </p>
          <p className="text-sm" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif' }}>
Tanzania Cashew Exporters Association
          </p>
        </div>

        <div
          className="grid grid-cols-2 gap-4 mb-8 p-5 rounded"
          style={{ backgroundColor: '#EBF4EE', border: '1px solid #A2CCB5' }}
        >
          {[
            ['Membership Number', 'TCTA-MEM-2026-00025'],
            ['Registration Certificate', 'TCTA-REGCERT-2026-00025'],
            ['Season', '2026'],
            ['Date Issued', date],
            ['Valid Until', '31 December 2026'],
            ['Status', 'ACTIVE'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>
                {label}
              </p>
              <p
                className="text-sm font-bold"
                style={{ color: label === 'Status' ? '#1B3D2B' : '#1A1714', fontFamily: label === 'Status' ? 'Lora, Georgia, serif' : 'Inter, sans-serif' }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between mt-8">
          <div className="text-center">
            <div className="w-32 h-0.5 mb-2" style={{ backgroundColor: '#1B3D2B' }} />
            <p className="text-xs font-semibold" style={{ color: '#1B3D2B', fontFamily: 'Inter, sans-serif' }}>Chairperson</p>
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>TCTA Limited</p>
          </div>
          <div className="text-center">
            <div
              className="w-20 h-20 mx-auto mb-2 rounded"
              style={{
                backgroundColor: 'white',
                border: '1px solid #E0D8CE',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='white'/%3E%3Crect x='5' y='5' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='10' y='10' width='20' height='20' fill='%231a4731'/%3E%3Crect x='45' y='5' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='50' y='10' width='20' height='20' fill='%231a4731'/%3E%3Crect x='5' y='45' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='10' y='50' width='20' height='20' fill='%231a4731'/%3E%3Crect x='45' y='45' width='5' height='5' fill='%231a4731'/%3E%3Crect x='55' y='45' width='5' height='5' fill='%231a4731'/%3E%3Crect x='65' y='45' width='10' height='5' fill='%231a4731'/%3E%3Crect x='45' y='55' width='10' height='5' fill='%231a4731'/%3E%3Crect x='60' y='60' width='15' height='5' fill='%231a4731'/%3E%3Crect x='45' y='65' width='5' height='10' fill='%231a4731'/%3E%3Crect x='55' y='70' width='20' height='5' fill='%231a4731'/%3E%3C/svg%3E")`,
                backgroundSize: 'cover',
              }}
            />
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>Scan to Verify</p>
          </div>
          <div className="text-center">
            <div className="w-32 h-0.5 mb-2" style={{ backgroundColor: '#1B3D2B' }} />
            <p className="text-xs font-semibold" style={{ color: '#1B3D2B', fontFamily: 'Inter, sans-serif' }}>Secretary</p>
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>TCTA Limited</p>
          </div>
        </div>

        <div
          className="mt-6 pt-4 text-center text-xs"
          style={{ borderTop: '1px solid #C9E5D4', color: '#746C64', fontFamily: 'Inter, sans-serif' }}
        >
          This certificate can be verified at tcta.or.tz/verify using certificate number TCTA-REGCERT-2026-00025
        </div>
      </div>
    </div>
  )
}

export function ClearanceCertificate({ companyName, date }: { companyName: string; date: string }) {
  return (
    <div className="p-8 md:p-12" style={{ fontFamily: 'Lora, Georgia, serif' }}>
      <div
        className="relative p-8"
        style={{
          border: '3px solid #1B3D2B',
          boxShadow: 'inset 0 0 0 8px #C9E5D4, inset 0 0 0 10px #1B3D2B',
        }}
      >
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
            style={{ backgroundColor: '#1B3D2B', border: '3px solid #C49228' }}
          >
            TC
          </div>
          <div
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}
          >
            Tanzania Cashew Exporters Association
          </div>
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: '#1B3D2B' }}
          >
            TCTA Limited
          </h1>
          <div
            className="h-0.5 w-24 mx-auto mb-6"
            style={{ backgroundColor: '#C49228' }}
          />
          <h2 className="text-2xl font-bold uppercase tracking-wider" style={{ color: '#1B3D2B' }}>
            Certificate of Clearance
          </h2>
        </div>

        <div className="text-center mb-8 space-y-3">
          <p className="text-sm" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif' }}>
            This is to certify that:
          </p>
          <p
            className="text-2xl font-bold py-3 px-6 mx-auto inline-block"
            style={{
              color: '#1B3D2B',
              borderBottom: '2px solid #C49228',
              borderTop: '2px solid #C49228',
            }}
          >
            {companyName}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif', maxWidth: 400, margin: '0 auto' }}>
            is a registered and active member of the
          </p>
          <p className="font-bold text-base" style={{ color: '#1B3D2B' }}>
            Tanzania Cashew Exporters Association
          </p>
          <p className="text-sm" style={{ color: '#3D3830', fontFamily: 'Inter, sans-serif' }}>
Tanzania Cashew Exporters Association
          </p>
        </div>

        <div
          className="grid grid-cols-2 gap-4 mb-8 p-5 rounded"
          style={{ backgroundColor: '#EBF4EE', border: '1px solid #A2CCB5' }}
        >
          {[
            ['Membership Number', 'TCTA-MEM-2026-00025'],
            ['Certificate Number', 'TCTA-CERT-2026-00025'],
            ['Season', '2026 Cashew Season'],
            ['Date Issued', date],
            ['Valid Until', '31 December 2026'],
            ['Status', 'ACTIVE'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>
                {label}
              </p>
              <p
                className="text-sm font-bold"
                style={{ color: label === 'Status' ? '#1B3D2B' : '#1A1714', fontFamily: label === 'Status' ? 'Lora, Georgia, serif' : 'Inter, sans-serif' }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between mt-8">
          <div className="text-center">
            <div className="w-32 h-0.5 mb-2" style={{ backgroundColor: '#1B3D2B' }} />
            <p className="text-xs font-semibold" style={{ color: '#1B3D2B', fontFamily: 'Inter, sans-serif' }}>Chairperson</p>
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>TCTA Limited</p>
          </div>
          <div className="text-center">
            <div
              className="w-20 h-20 mx-auto mb-2 rounded"
              style={{
                backgroundColor: 'white',
                border: '1px solid #E0D8CE',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='white'/%3E%3Crect x='5' y='5' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='10' y='10' width='20' height='20' fill='%231a4731'/%3E%3Crect x='45' y='5' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='50' y='10' width='20' height='20' fill='%231a4731'/%3E%3Crect x='5' y='45' width='30' height='30' fill='none' stroke='%231a4731' stroke-width='5'/%3E%3Crect x='10' y='50' width='20' height='20' fill='%231a4731'/%3E%3Crect x='45' y='45' width='5' height='5' fill='%231a4731'/%3E%3Crect x='55' y='45' width='5' height='5' fill='%231a4731'/%3E%3Crect x='65' y='45' width='10' height='5' fill='%231a4731'/%3E%3Crect x='45' y='55' width='10' height='5' fill='%231a4731'/%3E%3Crect x='60' y='60' width='15' height='5' fill='%231a4731'/%3E%3Crect x='45' y='65' width='5' height='10' fill='%231a4731'/%3E%3Crect x='55' y='70' width='20' height='5' fill='%231a4731'/%3E%3C/svg%3E")`,
                backgroundSize: 'cover',
              }}
            />
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>Scan to Verify</p>
          </div>
          <div className="text-center">
            <div className="w-32 h-0.5 mb-2" style={{ backgroundColor: '#1B3D2B' }} />
            <p className="text-xs font-semibold" style={{ color: '#1B3D2B', fontFamily: 'Inter, sans-serif' }}>Secretary</p>
            <p className="text-xs" style={{ color: '#746C64', fontFamily: 'Inter, sans-serif' }}>TCTA Limited</p>
          </div>
        </div>

        <div
          className="mt-6 pt-4 text-center text-xs"
          style={{ borderTop: '1px solid #C9E5D4', color: '#746C64', fontFamily: 'Inter, sans-serif' }}
        >
          This certificate can be verified at tcta.or.tz/verify using certificate number TCTA-CERT-2026-00025
        </div>
      </div>
    </div>
  )
}

export function Certificate({ companyName, date }: { companyName: string; date: string }) {
  return <ClearanceCertificate companyName={companyName} date={date} />
}
