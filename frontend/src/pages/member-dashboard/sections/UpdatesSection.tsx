import { MOCK_MEMBER_UPDATES } from '../../../mocks/content'
import { formatMonthYear } from '../../../lib/format'

export default function UpdatesSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        TCTA Updates
      </h1>
      <div className="space-y-4">
        {MOCK_MEMBER_UPDATES.map((update, i) => (
          <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
              >
                {update.category}
              </span>
              <span className="text-xs" style={{ color: '#746C64' }}>{formatMonthYear(update.publishedAt)}</span>
            </div>
            <h3 className="font-semibold mb-2" style={{ color: '#1A1714', fontFamily: 'Lora, Georgia, serif' }}>
              {update.title}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#3D3830' }}>{update.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
