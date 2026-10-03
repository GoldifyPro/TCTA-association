import { useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../AppContext'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

export default function PaymentScreen() {
  const navigate = useNav()
  const { setAppStage, regData, setCertificateState } = useAppCtx()
  const [regPaid, setRegPaid] = useState(false)
  const [annualPaid, setAnnualPaid] = useState(false)

  const handleRegPayment = () => {
    setRegPaid(true)
    setCertificateState({ membershipCertIssued: true })
  }

  const handleAnnualPayment = () => {
    setAnnualPaid(true)
    setCertificateState({ clearanceCertIssued: true })
  }

  const handleProceed = () => {
    setAppStage('paid')
    navigate('membership-active')
  }

  const companyName = regData.companyName || 'Coastal Cashew Traders Ltd'

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-14">
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Membership Application — Approved
          </p>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>
            Complete Your Payment
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Approval Banner */}
        <div
          className="rounded-lg p-6 mb-8 flex items-start gap-4"
          style={{ backgroundColor: '#C9E5D4', border: '1px solid #A2CCB5' }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#1B3D2B' }}
          >
            <span className="text-white text-lg">✓</span>
          </div>
          <div>
            <h3 className="font-bold mb-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              Application Approved
            </h3>
            <p className="text-sm" style={{ color: '#2D6045' }}>
              Your TCTA membership application has been approved. Complete the required
              payments below to activate your membership.
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="relative">
            <div className="absolute top-4 left-4 right-4 h-0.5" style={{ backgroundColor: '#E0D8CE' }} />
            <div className="absolute top-4 left-4 h-0.5" style={{ backgroundColor: '#1B3D2B', width: '75%' }} />
            <div className="relative flex justify-between">
              {stages.map((stage, i) => (
                <div key={i} className="flex flex-col items-center gap-2" style={{ minWidth: 60 }}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10"
                    style={{
                      backgroundColor: i < 3 ? '#1B3D2B' : i === 3 ? '#C49228' : 'white',
                      color: i <= 3 ? 'white' : '#746C64',
                      border: i > 3 ? '2px solid #E0D8CE' : 'none',
                    }}
                  >
                    {i < 3 ? '✓' : i + 1}
                  </div>
                  <span className="text-xs text-center" style={{ color: i === 3 ? '#1B3D2B' : '#746C64', fontWeight: i === 3 ? 600 : 400, maxWidth: 60 }}>
                    {stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Applicant Info */}
        <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Company</p>
              <p className="font-semibold" style={{ color: '#1A1714' }}>{companyName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Application No.</p>
              <p className="font-semibold" style={{ color: '#1A1714' }}>TCTA-2026-00025</p>
            </div>
          </div>
        </div>

        {/* Payment Items */}
        <div className="bg-white rounded-lg overflow-hidden mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE' }}>
            <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Required Payments</h3>
          </div>
          <div>
            {/* Registration Fee */}
            <div className="px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>Registration Fee</p>
                <p className="text-xs mt-0.5" style={{ color: '#746C64' }}>One-time fee, paid upon joining</p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: regPaid ? '#C9E5D4' : '#FAF0D4',
                    color: regPaid ? '#1B3D2B' : '#7A5C10',
                  }}
                >
                  {regPaid ? 'Paid ✓' : 'Pending'}
                </span>
                <div className="text-right">
                  <p className="font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}>
                    TZS 2,000,000
                  </p>
                </div>
              </div>
            </div>
            {/* Annual Fee */}
            <div className="px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>Annual Membership Fee</p>
                <p className="text-xs mt-0.5" style={{ color: '#746C64' }}>2026 Season</p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: annualPaid ? '#C9E5D4' : '#FAF0D4',
                    color: annualPaid ? '#1B3D2B' : '#7A5C10',
                  }}
                >
                  {annualPaid ? 'Paid ✓' : 'Pending'}
                </span>
                <div className="text-right">
                  <p className="font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}>
                    TZS 1,000,000
                  </p>
                </div>
              </div>
            </div>
            {/* Total */}
            <div className="px-6 py-5 flex items-center justify-between" style={{ backgroundColor: '#F4F4F4' }}>
              <p className="font-bold" style={{ color: '#1B3D2B' }}>Total</p>
              <p className="text-xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                TZS 3,000,000
              </p>
            </div>
          </div>
        </div>

        {/* Prototype Demo */}
        <div
          className="rounded-lg p-6 mb-6 text-center"
          style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}
        >
          <p className="text-xs font-semibold mb-4" style={{ color: '#746C64' }}>
            PROTOTYPE DEMO — Simulate Payments
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={handleRegPayment}
              disabled={regPaid}
              className="px-4 py-2.5 rounded text-sm font-medium"
              style={{
                backgroundColor: regPaid ? '#C9E5D4' : '#1B3D2B',
                color: regPaid ? '#1B3D2B' : 'white',
                opacity: regPaid ? 0.7 : 1,
              }}
            >
              {regPaid ? '✓ Registration Fee Paid' : 'Pay Registration Fee'}
            </button>
            <button
              onClick={handleAnnualPayment}
              disabled={annualPaid}
              className="px-4 py-2.5 rounded text-sm font-medium"
              style={{
                backgroundColor: annualPaid ? '#C9E5D4' : '#1B3D2B',
                color: annualPaid ? '#1B3D2B' : 'white',
                opacity: annualPaid ? 0.7 : 1,
              }}
            >
              {annualPaid ? '✓ Annual Fee Paid' : 'Pay Annual Fee'}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleProceed}
            disabled={!regPaid}
            className="w-full py-4 rounded text-white font-bold text-sm transition-colors"
            style={{
              backgroundColor: regPaid ? '#C49228' : '#E0D8CE',
              color: regPaid ? 'white' : '#746C64',
              cursor: regPaid ? 'pointer' : 'not-allowed',
            }}
          >
            {regPaid ? 'Activate Membership →' : 'Pay Registration Fee to proceed'}
          </button>
          {regPaid && !annualPaid && (
            <p className="text-xs text-center" style={{ color: '#746C64' }}>
              You can pay the annual fee anytime to receive your Certificate of Clearance
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
