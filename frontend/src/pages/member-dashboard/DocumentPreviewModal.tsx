export default function DocumentPreviewModal({ file, onClose }: { file: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8 text-center">
          <div className="text-6xl mb-6">📄</div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#1B3D2B' }}>{file}</h2>
          <p className="text-sm mb-6" style={{ color: '#746C64' }}>Document Preview</p>
          <div className="bg-gray-100 rounded-lg p-12 mb-6" style={{ backgroundColor: '#F4F4F4' }}>
            <p style={{ color: '#746C64' }}>Document preview would be displayed here based on file type (PDF, Image, etc.)</p>
          </div>
        </div>
        <div className="p-6 flex justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>
            Close
          </button>
          <button className="px-5 py-2.5 rounded text-white text-sm font-semibold" style={{ backgroundColor: '#1B3D2B' }}>
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
