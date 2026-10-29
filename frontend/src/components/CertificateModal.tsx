import { useState } from 'react'
import type { Certificate } from '../api/types'
import { CERTIFICATE_KIND_LABELS } from '../lib/certificates'
import CertificateView, { CertificatePrint } from './Certificate'
import Modal from './Modal'

/** A certificate shown large, with Download PDF (the browser's print window, "Save as PDF"). */
export default function CertificateModal({ certificate, onClose }: { certificate: Certificate; onClose: () => void }) {
  const [printing, setPrinting] = useState(false)
  const label = CERTIFICATE_KIND_LABELS[certificate.kind]
  return (
    <Modal label={label} width="5xl" onClose={onClose}>
      <div className="p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{label}</h2>
            <p className="text-xs" style={{ color: '#746C64' }}>{certificate.number}</p>
          </div>
          {!certificate.valid && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>
              {certificate.invalidReason}
            </span>
          )}
        </div>
        <CertificateView certificate={certificate} />
      </div>
      <div className="px-4 md:px-6 py-4 flex flex-wrap items-center justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
        <p className="text-xs mr-auto" style={{ color: '#746C64' }}>Download PDF opens the print window: choose “Save as PDF”.</p>
        <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
          Close
        </button>
        <button
          onClick={() => setPrinting(true)}
          disabled={printing}
          className="px-5 py-2.5 rounded text-white text-sm font-semibold"
          style={{ backgroundColor: '#1B3D2B', opacity: printing ? 0.7 : 1 }}
        >
          {printing ? 'Preparing…' : 'Download PDF'}
        </button>
      </div>
      {printing && <CertificatePrint certificate={certificate} onDone={() => setPrinting(false)} />}
    </Modal>
  )
}
