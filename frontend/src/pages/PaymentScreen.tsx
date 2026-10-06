import { useEffect, useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../appState'
import { ApiError } from '../api/client'
import { getPaymentInstructions, submitReceipt } from '../api/payments'
import type { PaymentInstructions } from '../api/types'
import { HowToPay, ReceiptForm, ReceiptList } from '../components/Receipts'
import { isLive } from '../config'
import { formatTzs } from '../lib/format'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

function Header() {
  return (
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
  )
}

function FeeRow({ label, sub, amount, paid }: { label: string; sub: string; amount: number; paid: boolean }) {
  return (
    <div className="px-6 py-5 flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: '#746C64' }}>{sub}</p>
      </div>
      <div className="flex items-center gap-4">
        <span
          className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: paid ? '#C9E5D4' : '#FAF0D4', color: paid ? '#1B3D2B' : '#7A5C10' }}
        >
          {paid ? 'Paid ✓' : 'Pending'}
        </span>
        <p className="font-bold text-right" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}>
          {formatTzs(amount)}
        </p>
      </div>
    </div>
  )
}

export default function PaymentScreen() {
  const navigate = useNav()
  const { setAppStage, setCertificateState, trackedApplication, setTrackedApplication } = useAppCtx()
  const [fees, setFees] = useState<PaymentInstructions | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getPaymentInstructions(controller.signal).then(setFees, (err: unknown) => {
      if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : 'Could not load the payment details.')
    })
    return () => controller.abort()
  }, [])

  const info = trackedApplication?.info
  if (!info || (info.status !== 'APPROVED' && info.status !== 'ACTIVATED')) {
    return (
      <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
        <Header />
        <div className="max-w-2xl mx-auto px-6 py-12">
          <div className="bg-white rounded-lg p-7 text-center" style={{ border: '1px solid #E0D8CE' }}>
            <p className="text-sm mb-5" style={{ color: '#3D3830' }}>
              Payment opens once TCTA has approved your application. Check your application first to continue.
            </p>
            <button onClick={() => navigate('app-status')} className="px-6 py-3 rounded text-white font-semibold text-sm" style={{ backgroundColor: '#1B3D2B' }}>
              Check Application Status
            </button>
          </div>
        </div>
      </div>
    )
  }

  const confirmed = info.receipts.filter(r => r.status === 'CONFIRMED').reduce((sum, r) => sum + r.amount, 0)
  const waiting = info.receipts.filter(r => r.status === 'SUBMITTED').reduce((sum, r) => sum + r.amount, 0)
  const paidInFull = confirmed >= info.amountDue
  const remaining = Math.max(0, info.amountDue - confirmed - waiting)

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <Header />

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Approval Banner */}
        <div className="rounded-lg p-6 mb-8 flex items-start gap-4" style={{ backgroundColor: '#C9E5D4', border: '1px solid #A2CCB5' }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: '#1B3D2B' }}>
            <span className="text-white text-lg">✓</span>
          </div>
          <div>
            <h3 className="font-bold mb-1" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {info.status === 'ACTIVATED' ? 'Membership Activated' : 'Application Approved'}
            </h3>
            <p className="text-sm" style={{ color: '#2D6045' }}>
              {info.status === 'ACTIVATED'
                ? 'Your payment has been confirmed and your membership is active. TCTA will give you your sign-in details.'
                : 'Your TCTA membership application has been approved. Pay the fees below, then upload your receipt. TCTA will confirm it and activate your membership.'}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="relative">
            <div className="absolute top-4 left-4 right-4 h-0.5" style={{ backgroundColor: '#E0D8CE' }} />
            <div className="absolute top-4 left-4 h-0.5" style={{ backgroundColor: '#1B3D2B', width: info.status === 'ACTIVATED' ? '100%' : '75%' }} />
            <div className="relative flex justify-between">
              {stages.map((stage, i) => {
                const current = info.status === 'ACTIVATED' ? 5 : 3
                return (
                  <div key={i} className="flex flex-col items-center gap-2" style={{ minWidth: 60 }}>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10"
                      style={{
                        backgroundColor: i < current ? '#1B3D2B' : i === current ? '#C49228' : 'white',
                        color: i <= current ? 'white' : '#746C64',
                        border: i > current ? '2px solid #E0D8CE' : 'none',
                      }}
                    >
                      {i < current ? '✓' : i + 1}
                    </div>
                    <span className="text-xs text-center" style={{ color: i === current ? '#1B3D2B' : '#746C64', fontWeight: i === current ? 600 : 400, maxWidth: 60 }}>
                      {stage}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Applicant Info */}
        <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Company</p>
              <p className="font-semibold" style={{ color: '#1A1714' }}>{info.companyName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#746C64' }}>Application No.</p>
              <p className="font-semibold" style={{ color: '#1A1714' }}>{info.applicationId}</p>
            </div>
          </div>
        </div>

        {/* Payment Items */}
        {fees && (
          <div className="bg-white rounded-lg overflow-hidden mb-6" style={{ border: '1px solid #E0D8CE' }}>
            <div className="px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE' }}>
              <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Required Payments</h3>
            </div>
            <FeeRow label="Registration Fee" sub="One-time fee, paid upon joining" amount={fees.registrationFee} paid={paidInFull} />
            <FeeRow label="Annual Membership Fee" sub={`${info.submittedAt.slice(0, 4)} Season`} amount={fees.annualFee} paid={paidInFull} />
            <div className="px-6 py-5 flex items-center justify-between" style={{ backgroundColor: '#F4F4F4' }}>
              <p className="font-bold" style={{ color: '#1B3D2B' }}>Total</p>
              <p className="text-xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>{formatTzs(info.amountDue)}</p>
            </div>
          </div>
        )}

        {info.status === 'APPROVED' && fees && (
          <>
            {/* How to Pay */}
            <HowToPay fees={fees} reference={info.applicationId} />
          </>
        )}

        {/* Receipts */}
        {info.receipts.length > 0 && (
          <div className="bg-white rounded-lg p-6 mb-6" style={{ border: '1px solid #E0D8CE' }}>
            <h3 className="font-semibold mb-1" style={{ color: '#1B3D2B' }}>Your Receipts</h3>
            <p className="text-xs mb-4" style={{ color: '#746C64' }}>
              Confirmed {formatTzs(confirmed)} of {formatTzs(info.amountDue)}
              {waiting > 0 && ` · ${formatTzs(waiting)} waiting for confirmation`}
            </p>
            <ReceiptList receipts={info.receipts} />
          </div>
        )}

        {/* Upload Receipt */}
        {info.status === 'APPROVED' && !paidInFull && (
          <ReceiptForm
            description="A photo or PDF of the bank slip or mobile money confirmation. If you paid in parts, upload each receipt."
            amountPlaceholder={remaining ? String(remaining) : ''}
            notice={error}
            onUpload={async receipt => {
              const updated = await submitReceipt(info.applicationId, trackedApplication.email, receipt)
              setTrackedApplication({ ...trackedApplication, info: updated })
            }}
          />
        )}

        {info.status === 'APPROVED' && paidInFull && (
          <p className="text-sm text-center mb-6" style={{ color: '#2D6045' }}>
            Your payment is confirmed. TCTA will activate your membership shortly.
          </p>
        )}

        {/* Prototype Demo (sample-data mode only) */}
        {!isLive('applications') && (
          <div className="rounded-lg p-6 text-center" style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}>
            <p className="text-xs font-semibold mb-4" style={{ color: '#746C64' }}>
              PROTOTYPE DEMO — Simulate TCTA Confirming the Payment
            </p>
            <button
              onClick={() => {
                setCertificateState({ membershipCertIssued: true, clearanceCertIssued: true })
                setAppStage('paid')
                navigate('membership-active')
              }}
              className="px-5 py-2.5 rounded text-white font-medium text-sm"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              → Simulate: Payment Confirmed, Membership Active
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
