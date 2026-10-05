import type { CooperativeUnion } from '../../api/types'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm" style={{ borderBottom: '1px solid #F0EBE3' }}>
      <span style={{ color: '#746C64' }}>{label}</span>
      <span className="text-right font-semibold break-all" style={{ color: '#1A1714' }}>{children}</span>
    </div>
  )
}

/** A union's profile for members: what it is and does, how to contact it, and its website. */
export default function UnionDetailsModal({ union, onClose }: { union: CooperativeUnion; onClose: () => void }) {
  const hasContacts = !!(union.contactPerson || union.contactPhone || union.contactEmail)
  const link = { color: '#1B3D2B', textDecoration: 'underline' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div role="dialog" aria-label={`${union.name} LTD`} className="bg-white rounded-lg max-w-lg w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-8">
          <h2 className="text-xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{union.name} LTD</h2>
          {union.fullName && <p className="text-sm mt-1" style={{ color: '#746C64' }}>{union.fullName}</p>}

          <p className="text-sm mt-6 whitespace-pre-line leading-relaxed" style={{ color: union.description ? '#3D3830' : '#746C64' }}>
            {union.description || 'A description of this union has not been added yet.'}
          </p>

          <h3 className="text-sm font-bold mt-6 mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>Contact</h3>
          {hasContacts || union.website ? (
            <div>
              {union.contactPerson && <Row label="Contact person">{union.contactPerson}</Row>}
              {union.contactPhone && <Row label="Phone"><a href={`tel:${union.contactPhone.replace(/\s/g, '')}`} style={link}>{union.contactPhone}</a></Row>}
              {union.contactEmail && <Row label="Email"><a href={`mailto:${union.contactEmail}`} style={link}>{union.contactEmail}</a></Row>}
              {union.website && (
                <Row label="Website">
                  <a href={union.website} target="_blank" rel="noopener noreferrer" style={link}>
                    {union.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </a>
                </Row>
              )}
            </div>
          ) : (
            <p className="text-sm" style={{ color: '#746C64' }}>Contact details have not been added yet.</p>
          )}
        </div>
        <div className="p-6 flex justify-end" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
