import { useState } from 'react'
import { COLORS } from '../../../constants/theme'
import { SAMPLE_MEMBER_CERTIFICATES } from '../../../data/sampleMemberData'
import { Button } from '../../shared/Button'
import { Card } from '../../shared/Card'
import { Modal } from '../../shared/Modal'

export function MemberCertificates() {
  const [previewCert, setPreviewCert] = useState<string | null>(null)

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
        Certificates
      </h2>

      <div className="space-y-4">
        {SAMPLE_MEMBER_CERTIFICATES.length === 0 ? (
          <Card>
            <p style={{ color: COLORS.text.light, textAlign: 'center' }}>
              No certificates available yet. Complete your membership payments to generate certificates.
            </p>
          </Card>
        ) : (
          SAMPLE_MEMBER_CERTIFICATES.map((cert) => (
            <Card key={cert.id} hover>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* Left Side */}
                <div>
                  <h3 className="text-sm font-bold mb-2" style={{ color: COLORS.primary }}>
                    {cert.type === 'membership'
                      ? 'Membership Certificate 2026'
                      : 'Certificate of Clearance 2026'}
                  </h3>
                  <p className="text-xs mb-2" style={{ color: COLORS.text.light }}>
                    {cert.type === 'membership'
                      ? 'Issued upon registration fee payment'
                      : 'Issued upon annual membership fee payment'}
                  </p>
                  <p className="text-xs" style={{ color: COLORS.text.light }}>
                    Status:{' '}
                    <span style={{ color: COLORS.primary, fontWeight: 'bold' }}>
                      {cert.status === 'active' ? 'Active' : 'Expired'}
                    </span>
                  </p>
                </div>

                {/* Right Side - Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPreviewCert(cert.id)}
                  >
                    View
                  </Button>
                  <Button variant="primary" size="sm">
                    Download PDF
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewCert}
        title="Certificate Preview"
        onClose={() => setPreviewCert(null)}
        size="lg"
      >
        <div
          style={{
            backgroundColor: COLORS.lightBg,
            padding: '40px',
            borderRadius: '8px',
            textAlign: 'center',
            minHeight: '400px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <p style={{ color: COLORS.text.light }}>
            Certificate preview will display here
          </p>
        </div>
      </Modal>
    </div>
  )
}
