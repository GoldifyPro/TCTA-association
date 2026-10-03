import StatusBadge from '../StatusBadge'

export default function DocumentsSection({ onPreview }: { onPreview: (file: string) => void }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        Documents
      </h1>
      <div className="space-y-3">
        {[
          { name: 'Certificate of Registration', file: 'cert-of-registration.pdf', status: 'Uploaded' },
          { name: 'TIN Certificate', file: 'tin-certificate.pdf', status: 'Uploaded' },
          { name: 'Business License', file: 'business-license.pdf', status: 'Uploaded' },
          { name: 'Tax Clearance Certificate', file: 'tax-clearance.pdf', status: 'Uploaded' },
          { name: 'Director Identification', file: 'director-id.pdf', status: 'Uploaded' },
          { name: 'Director Photo', file: 'director-photo.jpg', status: 'Uploaded' },
        ].map((doc, i) => (
          <div
            key={i}
            className="bg-white rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            style={{ border: '1px solid #E0D8CE' }}
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl">📄</span>
              <div>
                <p className="text-sm font-medium" style={{ color: '#1A1714' }}>{doc.name}</p>
                <p className="text-xs" style={{ color: '#746C64' }}>{doc.file}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={doc.status} />
              <div className="flex gap-2">
                <button
                  onClick={() => onPreview(doc.file)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#746C64' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#5A4F47')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#746C64')}
                >
                  Preview
                </button>
                <button
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
