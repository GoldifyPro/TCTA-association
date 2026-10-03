import { useNav } from '../navigation'
import { useAppCtx } from '../AppContext'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

export default function ApplicationStatus() {
  const navigate = useNav()
  const { setAppStage } = useAppCtx()
  const currentStageIdx = 1 // Under Review

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-14">
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#C49228' }}>
            Membership Application
          </p>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>
            Application Status
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Success Banner */}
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
              Application Submitted Successfully
            </h3>
            <p className="text-sm" style={{ color: '#2D6045' }}>
              Your TCTA membership application has been received. You will be contacted
              regarding the outcome of the review.
            </p>
          </div>
        </div>

        {/* Application Reference */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                Application Number
              </p>
              <p
                className="text-xl font-bold"
                style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}
              >
                TCTA-2026-00025
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                Status
              </p>
              <span
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold"
                style={{ backgroundColor: '#dbeafe', color: '#1d4ed8' }}
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                Under Review
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                Date Submitted
              </p>
              <p className="text-sm font-medium" style={{ color: '#1A1714' }}>25 September 2026</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                Season
              </p>
              <p className="text-sm font-medium" style={{ color: '#1A1714' }}>2026 Cashew Season</p>
            </div>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <h3 className="font-semibold mb-6" style={{ color: '#1B3D2B' }}>Application Progress</h3>
          <div className="relative">
            {/* Line */}
            <div
              className="absolute top-4 left-4 right-4 h-0.5"
              style={{ backgroundColor: '#E0D8CE' }}
            />
            <div
              className="absolute top-4 left-4 h-0.5 transition-all"
              style={{
                backgroundColor: '#1B3D2B',
                width: `${(currentStageIdx / (stages.length - 1)) * 100}%`,
                right: 'auto',
              }}
            />
            <div className="relative flex justify-between">
              {stages.map((stage, i) => (
                <div key={i} className="flex flex-col items-center gap-2" style={{ minWidth: 60 }}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10"
                    style={{
                      backgroundColor: i < currentStageIdx ? '#1B3D2B' : i === currentStageIdx ? '#C49228' : 'white',
                      color: i <= currentStageIdx ? 'white' : '#746C64',
                      border: i > currentStageIdx ? '2px solid #E0D8CE' : 'none',
                    }}
                  >
                    {i < currentStageIdx ? '✓' : i + 1}
                  </div>
                  <span
                    className="text-xs text-center leading-tight"
                    style={{ color: i === currentStageIdx ? '#1B3D2B' : '#746C64', maxWidth: 60, fontWeight: i === currentStageIdx ? 600 : 400 }}
                  >
                    {stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* What Happens Next */}
        <div className="bg-white rounded-lg p-7 mb-8" style={{ border: '1px solid #E0D8CE' }}>
          <h3 className="font-semibold mb-5" style={{ color: '#1B3D2B' }}>What Happens Next</h3>
          <div className="space-y-4">
            {[
              { done: true, text: 'Application submitted — TCTA has received your application.' },
              { done: false, text: 'Verification — TCTA will review the information and documents you have provided.' },
              { done: false, text: 'Outcome — You will be notified of the outcome of the review.' },
              { done: false, text: 'Payment — If approved, you will be required to complete the required membership payments.' },
              { done: false, text: 'Activation — Once payment is confirmed, your membership will be activated.' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5"
                  style={{
                    backgroundColor: item.done ? '#C9E5D4' : '#F4F4F4',
                    color: item.done ? '#1B3D2B' : '#746C64',
                  }}
                >
                  {item.done ? '✓' : '○'}
                </span>
                <p className="text-sm" style={{ color: item.done ? '#1B3D2B' : '#3D3830', fontWeight: item.done ? 500 : 400 }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Important Note */}
        <div
          className="rounded-lg p-5 mb-8"
          style={{ backgroundColor: '#FAF0D4', border: '1px solid #D9B060' }}
        >
          <p className="text-sm font-semibold mb-1" style={{ color: '#7A5C10' }}>
            Important: Application Submitted ≠ Membership Granted
          </p>
          <p className="text-xs leading-relaxed" style={{ color: '#7A5C10' }}>
            Submitting your application does not make you a TCTA member. Your application
            will be reviewed by TCTA and you will be notified of the outcome. Membership
            is only activated after approval and payment of the required fees.
          </p>
        </div>

        {/* Demo: Simulate Approval */}
        <div
          className="rounded-lg p-6 text-center"
          style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}
        >
          <p className="text-xs font-semibold mb-4" style={{ color: '#746C64' }}>
            PROTOTYPE DEMO — Simulate Application Outcome
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => { setAppStage('approved'); navigate('payment') }}
              className="px-5 py-2.5 rounded text-white font-medium text-sm"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              → Simulate: Application Approved
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
