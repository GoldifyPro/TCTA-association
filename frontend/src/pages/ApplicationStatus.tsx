import { useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../appState'
import { ApiError } from '../api/client'
import { checkApplicationStatus, simulateApproval } from '../api/applications'
import type { ApplicationStatus as Status, ApplicationStatusInfo } from '../api/types'
import { isLive } from '../config'
import { formatDateLong } from '../lib/format'

const stages = ['Submitted', 'Verification', 'Approved', 'Payment', 'Active']

// Where each status sits on the progress tracker.
const STAGE_INDEX: Record<Status, number> = { SUBMITTED: 1, REJECTED: 1, APPROVED: 3, ACTIVATED: 4 }

const STATUS_BADGE: Record<Status, { label: string; background: string; color: string; dot: string }> = {
  SUBMITTED: { label: 'Under Review', background: '#dbeafe', color: '#1d4ed8', dot: '#3b82f6' },
  APPROVED: { label: 'Approved — Payment Due', background: '#FAF0D4', color: '#7A5C10', dot: '#C49228' },
  REJECTED: { label: 'Not Approved', background: '#FEE2E2', color: '#991B1B', dot: '#dc2626' },
  ACTIVATED: { label: 'Membership Active', background: '#C9E5D4', color: '#1B3D2B', dot: '#1B3D2B' },
}

const inputClass = 'w-full px-4 py-3 rounded text-sm outline-none bg-white'
const inputStyle = { border: '1.5px solid #E0D8CE' }

function Banner({ tone, title, children }: { tone: 'green' | 'red'; title: string; children: React.ReactNode }) {
  const green = tone === 'green'
  return (
    <div
      className="rounded-lg p-6 mb-8 flex items-start gap-4"
      style={{ backgroundColor: green ? '#C9E5D4' : '#FEE2E2', border: `1px solid ${green ? '#A2CCB5' : '#FCA5A5'}` }}
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: green ? '#1B3D2B' : '#991B1B' }}>
        <span className="text-white text-lg">{green ? '✓' : '!'}</span>
      </div>
      <div>
        <h3 className="font-bold mb-1" style={{ color: green ? '#1B3D2B' : '#991B1B', fontFamily: 'Lora, Georgia, serif' }}>
          {title}
        </h3>
        <div className="text-sm" style={{ color: green ? '#2D6045' : '#991B1B' }}>{children}</div>
      </div>
    </div>
  )
}

/** Application number + email → status, for applicants coming back later (they have no login yet). */
function StatusLookup({ onFound }: { onFound: (info: ApplicationStatusInfo, email: string) => void }) {
  const [applicationId, setApplicationId] = useState('')
  const [tinNumber, setTinNumber] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const check = async (e: React.FormEvent) => {
    e.preventDefault()
    if (checking) return
    if (!email.trim()) return setError('Enter the company email address you applied with.')
    if (!applicationId.trim() && !tinNumber.trim()) return setError('Enter your application number or your TIN number.')
    setChecking(true)
    setError('')
    try {
      const by = applicationId.trim() ? { applicationId: applicationId.trim() } : { tinNumber: tinNumber.trim() }
      onFound(await checkApplicationStatus(email.trim(), by), email.trim())
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not check your application. Please try again.')
      setChecking(false)
    }
  }

  return (
    <form onSubmit={check} className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
      <h3 className="font-semibold mb-2" style={{ color: '#1B3D2B' }}>Check Your Application</h3>
      <p className="text-sm mb-6" style={{ color: '#3D3830' }}>
        Enter the company email address on your application, then your application number, or your TIN number if you
        don&apos;t have the application number.
      </p>
      <div className="space-y-5 mb-5">
        <label className="block">
          <span className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>Company Email Address</span>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="company@email.com" className={inputClass} style={inputStyle} />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>Application Number</span>
          <input value={applicationId} onChange={e => setApplicationId(e.target.value)} placeholder="TCTA-APP-2026-00001" className={inputClass} style={inputStyle} />
        </label>
        <p className="text-xs text-center font-semibold uppercase tracking-widest" style={{ color: '#746C64' }}>— or, if you don&apos;t have it —</p>
        <label className="block">
          <span className="block text-xs font-semibold mb-2" style={{ color: '#3D3830' }}>TIN Number</span>
          <input value={tinNumber} onChange={e => setTinNumber(e.target.value)} placeholder="e.g. 117-302-664" className={inputClass} style={inputStyle} />
        </label>
      </div>
      {error && (
        <div role="alert" className="mb-5 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
          {error}
        </div>
      )}
      <button type="submit" disabled={checking} className="px-6 py-3 rounded text-white font-semibold text-sm" style={{ backgroundColor: '#1B3D2B', opacity: checking ? 0.7 : 1 }}>
        {checking ? 'Checking…' : 'Check Status'}
      </button>
    </form>
  )
}

export default function ApplicationStatus() {
  const navigate = useNav()
  const { appStage, setAppStage, trackedApplication, setTrackedApplication } = useAppCtx()
  const info = trackedApplication?.info
  const currentStageIdx = info ? STAGE_INDEX[info.status] : 1
  const badge = info ? STATUS_BADGE[info.status] : STATUS_BADGE.SUBMITTED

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
        {!info ? (
          <StatusLookup
            onFound={(found, email) => {
              setAppStage('none')
              setTrackedApplication({ info: found, email })
            }}
          />
        ) : (
          <>
            {info.status === 'SUBMITTED' && appStage === 'submitted' && (
              <Banner tone="green" title="Application Submitted Successfully">
                <p>
                  Your TCTA membership application has been received. Keep your application number
                  ({info.applicationId}) to check its progress here. You can come back any time through
                  Check Application Status in the website footer or on the member Login page.
                </p>
              </Banner>
            )}
            {info.status === 'APPROVED' && (
              <Banner tone="green" title="Application Approved">
                <p>Your application has been approved. Please complete the membership payment to activate your membership.</p>
              </Banner>
            )}
            {info.status === 'REJECTED' && (
              <Banner tone="red" title="Application Not Approved">
                <p className="mb-2">{info.rejectionReason}</p>
                <p>You may correct the issue and submit a new application.</p>
              </Banner>
            )}
            {info.status === 'ACTIVATED' && (
              <Banner tone="green" title="Membership Activated">
                <p>Your membership is active. Sign in to the member portal with your company email address.</p>
              </Banner>
            )}

            {/* Application Reference */}
            <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                    Application Number
                  </p>
                  <p className="text-xl font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
                    {info.applicationId}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                    Status
                  </p>
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold"
                    style={{ backgroundColor: badge.background, color: badge.color }}
                  >
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: badge.dot }} />
                    {badge.label}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                    Date Submitted
                  </p>
                  <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{formatDateLong(info.submittedAt.slice(0, 10))}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>
                    Season
                  </p>
                  <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{info.submittedAt.slice(0, 4)} Cashew Season</p>
                </div>
              </div>
            </div>

            {/* Progress Tracker */}
            <div className="bg-white rounded-lg p-7 mb-6" style={{ border: '1px solid #E0D8CE' }}>
              <h3 className="font-semibold mb-6" style={{ color: '#1B3D2B' }}>Application Progress</h3>
              <div className="relative">
                <div className="absolute top-4 left-4 right-4 h-0.5" style={{ backgroundColor: '#E0D8CE' }} />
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

            {info.status === 'APPROVED' && (
              <button
                onClick={() => navigate('payment')}
                className="w-full mb-6 py-3.5 rounded text-white font-semibold text-sm"
                style={{ backgroundColor: '#C49228' }}
              >
                Continue to Payment →
              </button>
            )}
            {info.status === 'REJECTED' && (
              <button
                onClick={() => navigate('register')}
                className="w-full mb-6 py-3.5 rounded text-white font-semibold text-sm"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                Submit a New Application
              </button>
            )}

            {/* What Happens Next */}
            <div className="bg-white rounded-lg p-7 mb-8" style={{ border: '1px solid #E0D8CE' }}>
              <h3 className="font-semibold mb-5" style={{ color: '#1B3D2B' }}>What Happens Next</h3>
              <div className="space-y-4">
                {[
                  { stage: 0, text: 'Application submitted — TCTA has received your application.' },
                  { stage: 1, text: 'Verification — TCTA will review the information and documents you have provided.' },
                  { stage: 2, text: 'Outcome — You will be notified of the outcome of the review.' },
                  { stage: 3, text: 'Payment — If approved, you will be required to complete the required membership payments.' },
                  { stage: 4, text: 'Activation — Once payment is confirmed, your membership will be activated.' },
                ].map((item, i) => {
                  const done = item.stage < currentStageIdx || (info.status === 'ACTIVATED' && item.stage === 4)
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5"
                        style={{ backgroundColor: done ? '#C9E5D4' : '#F4F4F4', color: done ? '#1B3D2B' : '#746C64' }}
                      >
                        {done ? '✓' : '○'}
                      </span>
                      <p className="text-sm" style={{ color: done ? '#1B3D2B' : '#3D3830', fontWeight: done ? 500 : 400 }}>
                        {item.text}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              onClick={() => setTrackedApplication(null)}
              className="text-xs underline mb-8"
              style={{ color: '#746C64' }}
            >
              Check a different application
            </button>
          </>
        )}

        {/* Important Note */}
        <div className="rounded-lg p-5 mb-8" style={{ backgroundColor: '#FAF0D4', border: '1px solid #D9B060' }}>
          <p className="text-sm font-semibold mb-1" style={{ color: '#7A5C10' }}>
            Important: Application Submitted ≠ Membership Granted
          </p>
          <p className="text-xs leading-relaxed" style={{ color: '#7A5C10' }}>
            Submitting your application does not make you a TCTA member. Your application
            will be reviewed by TCTA and you will be notified of the outcome. Membership
            is only activated after approval and payment of the required fees.
          </p>
        </div>

        {/* Demo: Simulate Approval (sample-data mode only) */}
        {!isLive('applications') && (
          <div className="rounded-lg p-6 text-center" style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}>
            <p className="text-xs font-semibold mb-4" style={{ color: '#746C64' }}>
              PROTOTYPE DEMO — Simulate Application Outcome
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setTrackedApplication(simulateApproval(info?.applicationId ?? null))
                  setAppStage('approved')
                  navigate('payment')
                }}
                className="px-5 py-2.5 rounded text-white font-medium text-sm"
                style={{ backgroundColor: '#1B3D2B' }}
              >
                → Simulate: Application Approved
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
