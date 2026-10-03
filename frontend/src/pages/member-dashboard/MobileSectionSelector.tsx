import { MOBILE_NAV_ITEMS } from './navItems'
import type { Section } from './types'

export default function MobileSectionSelector({ section, onSelect }: { section: Section; onSelect: (section: Section) => void }) {
  return (
    <div className="lg:hidden mb-6 flex flex-wrap gap-2">
      {MOBILE_NAV_ITEMS.map(item => (
        <button
          key={item.key}
          onClick={() => onSelect(item.key)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-medium"
          style={{
            backgroundColor: section === item.key ? '#1B3D2B' : 'white',
            color: section === item.key ? 'white' : '#3D3830',
            border: '1px solid #E0D8CE',
          }}
        >
          <span className="text-sm">{item.icon}</span>
          {item.label}
        </button>
      ))}
      <button
        onClick={() => onSelect('new-claim')}
        className="px-3 py-2 rounded text-xs font-medium text-white"
        style={{ backgroundColor: '#C49228' }}
      >
        + Lodge Claim
      </button>
    </div>
  )
}
