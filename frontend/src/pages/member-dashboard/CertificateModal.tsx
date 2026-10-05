import { ClearanceCertificate, MembershipCertificate } from '../MembershipActive'
import { today } from './constants'
import type { CertificateType } from './types'
import Modal from '../../components/Modal'

export default function CertificateModal({
  type,
  companyName,
  onClose,
}: {
  type: NonNullable<CertificateType>
  companyName: string
  onClose: () => void
}) {
  return (
    <Modal label={type === 'membership' ? 'Certificate of Membership' : 'Certificate of Clearance'} onClose={onClose}>
    {type === 'membership' ? (
      <MembershipCertificate companyName={companyName} date={today} />
    ) : (
      <ClearanceCertificate companyName={companyName} date={today} />
    )}
    <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
      <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
        Close
      </button>
      <button className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
        Download PDF
      </button>
    </div>
    </Modal>
  )
}
