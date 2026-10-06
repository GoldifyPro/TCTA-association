import { useState } from 'react'
import { useNav } from '../navigation'
import { useAppCtx } from '../appState'
import { ApiError } from '../api/client'
import { submitApplication } from '../api/applications'
import { isLive } from '../config'
import type { RegFormData } from '../types'
import { ACCEPTED_PHOTOS, validateFile, validatePhoto } from '../lib/files'

const steps = ['Company Information', 'Directors', 'Documents', 'Review & Submit']
const REQUIRED_DOC_KEYS = ['cert', 'tin', 'license', 'dirId']
const COMPANY_FIELDS: [keyof RegFormData, string][] = [
  ['companyName', 'Company Name'],
  ['brelaNumber', 'BRELA Registration Number'],
  ['tinNumber', 'TIN Number'],
  ['location', 'Office Location / Address'],
  ['contactPhone', 'Company Phone Number'],
  ['contactEmail', 'Company Email Address'],
]

/** What still has to be filled in before leaving `step`, if anything. */
function stepProblem(step: number, data: RegFormData): string | null {
  if (step === 0) {
    const missing = COMPANY_FIELDS.filter(([field]) => !String(data[field]).trim()).map(([, label]) => label)
    if (missing.length) return `Please fill in: ${missing.join(', ')}.`
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail.trim())) return 'Please enter a valid company email address.'
  }
  if (step === 1) {
    const started = data.directors.filter(d => d.name.trim() || d.contact.trim())
    if (!started.length) return 'Please add at least one director.'
    if (started.some(d => !d.name.trim() || !d.contact.trim())) return 'Every director needs a full name and a contact number.'
  }
  if (step === 2) {
    if (REQUIRED_DOC_KEYS.some(key => !data.docs[key])) return 'Please upload all four required documents.'
  }
  return null
}

const requiredDocs = [
  { key: 'cert', label: 'Certificate of Registration' },
  { key: 'tin', label: 'TIN Certificate' },
  { key: 'license', label: 'Business License' },
  { key: 'dirId', label: 'Director Identification Document' },
  { key: 'other', label: 'Other Relevant Documents' },
]

// Without the applications endpoint, uploads can be simulated so the flow can be demonstrated.
const SIMULATE_UPLOADS = !isLive('applications')

function DocUploadStep({ regData, requiredDocs, onFileSelected, onRemove, onSimulate }: {
  regData: RegFormData
  requiredDocs: { key: string; label: string }[]
  onFileSelected: (key: string, file: File) => void
  onRemove: (key: string) => void
  onSimulate: (key: string) => void
}) {
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [fileError, setFileError] = useState('')

  const openUploadZone = (key: string) => {
    setActiveKey(key)
    setFileError('')
  }

  const handleFileChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const error = validateFile(file)
    if (error) {
      setFileError(error)
      return
    }
    onFileSelected(key, file)
    setActiveKey(null)
  }

  const handleSimulatedConfirm = (key: string) => {
    onSimulate(key)
    setActiveKey(null)
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        Step 3 — Required Documents
      </h2>
      <p className="text-sm mb-8" style={{ color: '#3D3830' }}>
        Upload the required documents. All marked documents must be provided.
      </p>
      <div className="space-y-4">
        {requiredDocs.map(doc => (
          <div key={doc.key}>
            <div
              className="flex items-center justify-between p-5 rounded-lg transition-colors"
              style={{
                border: `1.5px solid ${regData.docs[doc.key] ? '#1B3D2B' : '#E0D8CE'}`,
                backgroundColor: regData.docs[doc.key] ? '#EBF4EE' : 'white',
              }}
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-0.5">
                  {regData.docs[doc.key] ? (
                    <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ backgroundColor: '#C9E5D4' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1B3D2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded flex items-center justify-center" style={{ backgroundColor: '#F4F4F4' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#746C64" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{doc.label}</p>
                  {regData.docs[doc.key] && (
                    <p className="text-xs mt-0.5" style={{ color: '#2D6045' }}>{regData.docs[doc.key]}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {regData.docs[doc.key] && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    Uploaded ✓
                  </span>
                )}
                <button
                  onClick={() => regData.docs[doc.key] ? onRemove(doc.key) : openUploadZone(doc.key)}
                  className="text-xs px-4 py-2 rounded font-medium"
                  style={{
                    backgroundColor: regData.docs[doc.key] ? '#F4F4F4' : '#1B3D2B',
                    color: regData.docs[doc.key] ? '#3D3830' : 'white',
                    border: regData.docs[doc.key] ? '1px solid #E0D8CE' : 'none',
                  }}
                >
                  {regData.docs[doc.key] ? 'Remove' : 'Upload'}
                </button>
              </div>
            </div>

            {/* Inline upload zone */}
            {activeKey === doc.key && (
              <div className="mt-2 rounded-lg overflow-hidden" style={{ border: '1.5px dashed #1B3D2B' }}>
                <label
                  htmlFor={`file-${doc.key}`}
                  className="flex flex-col items-center justify-center gap-2 py-8 cursor-pointer transition-colors"
                  style={{ backgroundColor: '#F7FAF8' }}
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-1" style={{ backgroundColor: '#EBF4EE' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1B3D2B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <path d="M12 18v-6M9 15l3-3 3 3"/>
                    </svg>
                  </div>
                  <p className="text-sm font-medium" style={{ color: '#1B3D2B' }}>Click to upload file</p>
                  <p className="text-xs" style={{ color: '#746C64' }}>PDF, JPEG or PNG · max 10MB</p>
                  {fileError && (
                    <p role="alert" className="text-xs font-medium" style={{ color: '#991B1B' }}>{fileError}</p>
                  )}
                  <input
                    id={`file-${doc.key}`}
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={e => handleFileChange(doc.key, e)}
                  />
                </label>
                <div className={`flex items-center ${SIMULATE_UPLOADS ? 'justify-between' : 'justify-end'} px-5 py-3`} style={{ backgroundColor: '#F0F0EE', borderTop: '1px solid #E0D8CE' }}>
                  {SIMULATE_UPLOADS && <p className="text-xs" style={{ color: '#746C64' }}>No backend — click below to simulate</p>}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveKey(null)}
                      className="text-xs px-3 py-1.5 rounded font-medium"
                      style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}
                    >
                      Cancel
                    </button>
                    {SIMULATE_UPLOADS && (
                      <button
                        onClick={() => handleSimulatedConfirm(doc.key)}
                        className="text-xs px-3 py-1.5 rounded font-medium text-white"
                        style={{ backgroundColor: '#1B3D2B' }}
                      >
                        Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {SIMULATE_UPLOADS && (
        <div className="mt-6 rounded-lg p-4 flex items-center gap-3" style={{ backgroundColor: '#FAF0D4', border: '1px solid #D9B060' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7A5C10" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p className="text-xs" style={{ color: '#7A5C10' }}>
            This is a prototype — clicking "Upload" opens the upload zone. Use "Simulate Upload" to confirm without a real file.
          </p>
        </div>
      )}
    </div>
  )
}

const inputClass = "w-full px-4 py-3 rounded text-sm outline-none transition-colors bg-white"
const inputStyle = { border: '1.5px solid #E0D8CE' }
const labelClass = "block text-xs font-semibold mb-2"
const labelStyle = { color: '#3D3830' }

export default function Registration() {
  const navigate = useNav()
  const { regData, setRegData, setAppStage } = useAppCtx()
  const [step, setStep] = useState(0)

  const updateField = (field: string, value: string) =>
    setRegData({ ...regData, [field]: value })

  const updateDirector = (i: number, field: 'name' | 'contact', val: string) => {
    const dirs = [...regData.directors]
    dirs[i] = { ...dirs[i], [field]: val }
    setRegData({ ...regData, directors: dirs })
  }

  const [photoError, setPhotoError] = useState<{ index: number; message: string } | null>(null)

  const setDirectorPhoto = (i: number, photo: File | undefined) => {
    if (photo) {
      const problem = validatePhoto(photo)
      if (problem) return setPhotoError({ index: i, message: problem })
    }
    setPhotoError(null)
    const dirs = [...regData.directors]
    dirs[i] = { ...dirs[i], photo }
    setRegData({ ...regData, directors: dirs })
  }

  const addDirector = () =>
    setRegData({ ...regData, directors: [...regData.directors, { name: '', contact: '' }] })

  const removeDirector = (i: number) => {
    const dirs = regData.directors.filter((_, idx) => idx !== i)
    setRegData({ ...regData, directors: dirs.length ? dirs : [{ name: '', contact: '' }] })
  }

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const { setTrackedApplication } = useAppCtx()

  const goToStep = (next: number) => {
    setSubmitError('')
    setStep(next)
  }

  const nextStep = () => {
    const problem = stepProblem(step, regData)
    if (problem) return setSubmitError(problem)
    goToStep(step + 1)
  }

  const attachFile = (key: string, file: File) =>
    setRegData({ ...regData, docs: { ...regData.docs, [key]: file.name }, files: { ...regData.files, [key]: file } })

  const simulateUpload = (key: string) =>
    setRegData({ ...regData, docs: { ...regData.docs, [key]: `document-${key}.pdf` } })

  const removeDoc = (key: string) => {
    const { [key]: _removedName, ...docs } = regData.docs
    const { [key]: _removedFile, ...files } = regData.files
    setRegData({ ...regData, docs, files })
  }

  const handleSubmit = async () => {
    if (submitting) return
    const problemStep = [0, 1, 2].find(s => stepProblem(s, regData))
    if (problemStep !== undefined) {
      setStep(problemStep)
      setSubmitError(stepProblem(problemStep, regData)!)
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      const info = await submitApplication(regData)
      setTrackedApplication({ info, email: regData.contactEmail.trim() })
      setAppStage('submitted')
      navigate('app-status')
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not submit your application. Please try again.')
      setSubmitting(false)
    }
  }

  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = '#1B3D2B')
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = '#E0D8CE')

  return (
    <div className="pt-16 min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#1B3D2B' }} className="py-14">
        <div className="max-w-3xl mx-auto px-6">
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Lora, Georgia, serif' }}>
            Membership Application
          </h1>
          <p className="text-sm" style={{ color: '#A2CCB5' }}>
            TCTA Limited — Complete all steps to submit your application
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white border-b" style={{ borderColor: '#E0D8CE' }}>
        <div className="max-w-3xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2 flex-1">
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: i < step ? '#1B3D2B' : i === step ? '#C49228' : '#E0D8CE',
                      color: i <= step ? 'white' : '#746C64',
                    }}
                  >
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span
                    className="text-xs font-medium hidden sm:block"
                    style={{ color: i === step ? '#1B3D2B' : '#746C64' }}
                  >
                    {s}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className="flex-1 h-0.5 mx-2"
                    style={{ backgroundColor: i < step ? '#1B3D2B' : '#E0D8CE' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* STEP 1: Company Info */}
        {step === 0 && (
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
              Step 1 — Company Information
            </h2>
            <p className="text-sm mb-8" style={{ color: '#3D3830' }}>
              Enter the details of the company applying for TCTA membership.
            </p>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className={labelClass} style={labelStyle}>Company Name *</label>
                  <input
                    type="text" value={regData.companyName}
                    onChange={e => updateField('companyName', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="e.g. Coastal Cashew Traders Ltd"
                  />
                </div>
                <div>
                  <label className={labelClass} style={labelStyle}>BRELA Registration Number *</label>
                  <input
                    type="text" value={regData.brelaNumber}
                    onChange={e => updateField('brelaNumber', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="e.g. 12345678"
                  />
                </div>
                <div>
                  <label className={labelClass} style={labelStyle}>TIN Number *</label>
                  <input
                    type="text" value={regData.tinNumber}
                    onChange={e => updateField('tinNumber', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="e.g. 123-456-789"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass} style={labelStyle}>Office Location / Address *</label>
                  <input
                    type="text" value={regData.location}
                    onChange={e => updateField('location', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="e.g. Mtwara, Tanzania"
                  />
                </div>
                <div>
                  <label className={labelClass} style={labelStyle}>Company Phone Number *</label>
                  <input
                    type="tel" value={regData.contactPhone}
                    onChange={e => updateField('contactPhone', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="+255 ..."
                  />
                </div>
                <div>
                  <label className={labelClass} style={labelStyle}>Company Email Address *</label>
                  <input
                    type="email" value={regData.contactEmail}
                    onChange={e => updateField('contactEmail', e.target.value)}
                    onFocus={inputFocus} onBlur={inputBlur}
                    className={inputClass} style={inputStyle}
                    placeholder="company@email.com"
                  />
                  <p className="text-xs mt-1" style={{ color: '#746C64' }}>
                    Used to check your application and, once approved, to sign in to the member portal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Directors */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
              Step 2 — Directors
            </h2>
            <p className="text-sm mb-8" style={{ color: '#3D3830' }}>
              Provide details of the company's directors.
            </p>
            <div className="space-y-6">
              {regData.directors.map((dir, i) => (
                <div
                  key={i}
                  className="rounded-lg p-6"
                  style={{ backgroundColor: 'white', border: '1px solid #E0D8CE' }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-semibold text-sm" style={{ color: '#1B3D2B' }}>
                      Director {i + 1}
                    </h3>
                    {regData.directors.length > 1 && (
                      <button
                        onClick={() => removeDirector(i)}
                        className="text-xs px-3 py-1 rounded"
                        style={{ color: '#dc2626', border: '1px solid #fecaca', backgroundColor: '#fff5f5' }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass} style={labelStyle}>Full Name *</label>
                      <input
                        type="text" value={dir.name}
                        onChange={e => updateDirector(i, 'name', e.target.value)}
                        onFocus={inputFocus} onBlur={inputBlur}
                        className={inputClass} style={inputStyle}
                        placeholder="Director's full name"
                      />
                    </div>
                    <div>
                      <label className={labelClass} style={labelStyle}>Contact Number *</label>
                      <input
                        type="tel" value={dir.contact}
                        onChange={e => updateDirector(i, 'contact', e.target.value)}
                        onFocus={inputFocus} onBlur={inputBlur}
                        className={inputClass} style={inputStyle}
                        placeholder="+255 ..."
                      />
                    </div>
                  </div>
                  <div className="mt-5">
                    <span className={labelClass} style={labelStyle}>Director Photo</span>
                    {dir.photo ? (
                      <div className="flex items-center justify-between rounded-lg px-4 py-3 text-sm" style={{ backgroundColor: '#EBF4EE', border: '1px solid #A2CCB5', color: '#1B3D2B' }}>
                        <span>📷 {dir.photo.name}</span>
                        <button type="button" onClick={() => setDirectorPhoto(i, undefined)} className="text-xs" style={{ color: '#dc2626' }}>
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label
                        className="block rounded-lg p-6 text-center cursor-pointer transition-colors"
                        style={{ border: '2px dashed #E0D8CE', backgroundColor: '#F4F4F4' }}
                      >
                        <input
                          type="file"
                          accept={ACCEPTED_PHOTOS}
                          className="sr-only"
                          aria-label={`Director ${i + 1} photo`}
                          onChange={e => {
                            setDirectorPhoto(i, e.target.files?.[0])
                            e.target.value = ''
                          }}
                        />
                        <div className="text-2xl mb-2">📷</div>
                        <p className="text-xs font-medium" style={{ color: '#3D3830' }}>Click to upload photo</p>
                        <p className="text-xs mt-1" style={{ color: '#746C64' }}>JPEG or PNG, max 5MB</p>
                      </label>
                    )}
                    {photoError?.index === i && (
                      <p role="alert" className="text-xs font-medium mt-2" style={{ color: '#991B1B' }}>{photoError.message}</p>
                    )}
                  </div>
                </div>
              ))}
              <button
                onClick={addDirector}
                className="flex items-center gap-2 px-5 py-3 rounded text-sm font-semibold"
                style={{ border: '1.5px dashed #1B3D2B', color: '#1B3D2B', backgroundColor: '#EBF4EE' }}
              >
                + Add Another Director
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Documents */}
        {step === 2 && (
          <DocUploadStep
            regData={regData}
            requiredDocs={requiredDocs}
            onFileSelected={attachFile}
            onRemove={removeDoc}
            onSimulate={simulateUpload}
          />
        )}

        {/* STEP 4: Review */}
        {step === 3 && (
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
              Step 4 — Review Your Application
            </h2>
            <p className="text-sm mb-8" style={{ color: '#3D3830' }}>
              Review all information before submitting. You can edit any section before submitting.
            </p>
            <div className="space-y-5">
              {/* Company */}
              <div className="rounded-lg p-6 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Company Information</h3>
                  <button onClick={() => setStep(0)} className="text-xs font-medium" style={{ color: '#C49228' }}>Edit</button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Company Name', regData.companyName || '—'],
                    ['BRELA Number', regData.brelaNumber || '—'],
                    ['TIN Number', regData.tinNumber || '—'],
                    ['Location', regData.location || '—'],
                    ['Phone', regData.contactPhone || '—'],
                    ['Email', regData.contactEmail || '—'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-xs font-medium mb-0.5" style={{ color: '#746C64' }}>{k}</p>
                      <p className="font-medium" style={{ color: '#1A1714' }}>{v}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Directors */}
              <div className="rounded-lg p-6 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Directors ({regData.directors.length})</h3>
                  <button onClick={() => setStep(1)} className="text-xs font-medium" style={{ color: '#C49228' }}>Edit</button>
                </div>
                <div className="space-y-3">
                  {regData.directors.map((d, i) => (
                    <div key={i} className="flex items-center gap-4 text-sm">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ backgroundColor: '#1B3D2B' }}
                      >
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: '#1A1714' }}>{d.name || '—'}</p>
                        <p className="text-xs" style={{ color: '#746C64' }}>{d.contact || '—'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Documents */}
              <div className="rounded-lg p-6 bg-white" style={{ border: '1px solid #E0D8CE' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold" style={{ color: '#1B3D2B' }}>Documents</h3>
                  <button onClick={() => setStep(2)} className="text-xs font-medium" style={{ color: '#C49228' }}>Edit</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {requiredDocs.map(doc => (
                    <div key={doc.key} className="flex items-center gap-2 text-sm">
                      {regData.docs[doc.key] ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1B3D2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#BFBAB4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                          <circle cx="12" cy="12" r="9"/>
                        </svg>
                      )}
                      <span style={{ color: regData.docs[doc.key] ? '#1B3D2B' : '#746C64' }}>{doc.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div
              className="mt-8 rounded-lg p-5 flex items-start gap-3"
              style={{ backgroundColor: '#F4F4F4', border: '1px solid #E0D8CE' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#746C64" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
              </svg>
              <p className="text-xs leading-relaxed" style={{ color: '#3D3830' }}>
                By submitting this application, you confirm that all information provided is accurate
                and complete to the best of your knowledge. TCTA will review your application and
                contact you regarding the outcome.
              </p>
            </div>
          </div>
        )}

        {submitError && (
          <div role="alert" className="mt-8 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
            {submitError}
          </div>
        )}

        {/* Navigation Buttons */}
        {/* On phones: stacked, full width, the next step on top. From sm up: side by side. */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-0 mt-10 pt-8" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button
            onClick={() => step > 0 ? goToStep(step - 1) : navigate('membership')}
            className="w-full sm:w-auto whitespace-nowrap px-6 py-3 rounded text-sm font-medium"
            style={{ border: '1.5px solid #E0D8CE', color: '#3D3830' }}
          >
            {step === 0 ? '← Back to Membership' : '← Previous'}
          </button>
          {step < steps.length - 1 ? (
            <button
              onClick={nextStep}
              className="w-full sm:w-auto whitespace-nowrap px-8 py-3 rounded text-white font-semibold text-sm"
              style={{ backgroundColor: '#1B3D2B' }}
            >
              Next: {steps[step + 1]} →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full sm:w-auto whitespace-nowrap px-8 py-3 rounded text-white font-semibold text-sm"
              style={{ backgroundColor: '#C49228', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
