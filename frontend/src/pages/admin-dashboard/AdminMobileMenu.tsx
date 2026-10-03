import { NAV_ITEMS } from './navItems'
import type { AdminSection } from './types'

export default function AdminMobileMenu({
  open,
  section,
  onSelect,
  onClose,
}: {
  open: boolean
  section: AdminSection
  onSelect: (section: AdminSection) => void
  onClose: () => void
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`w-64 bg-white fixed left-0 top-16 z-30 h-screen lg:hidden transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ borderRight: '1px solid #E0D8CE' }}
      >
        <div className="p-6">
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.key}
                onClick={() => {
                  onSelect(item.key)
                }}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm transition-colors text-left"
                style={{
                  backgroundColor: section === item.key ? '#EBF4EE' : 'transparent',
                  color: section === item.key ? '#1B3D2B' : '#3D3830',
                  fontWeight: section === item.key ? 600 : 400,
                }}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>
    </>
  )
}
