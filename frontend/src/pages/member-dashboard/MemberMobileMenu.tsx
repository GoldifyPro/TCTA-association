import { SidebarNav } from './DashboardSidebar'
import type { Section } from './types'

/** Below lg: the member menu slides in from the left under the header (opened from its ☰ button). */
export default function MemberMobileMenu({
  open,
  section,
  onSelect,
  onClose,
  onLogout,
  badges,
}: {
  open: boolean
  section: Section
  onSelect: (section: Section) => void
  onClose: () => void
  onLogout?: () => void
  badges?: Partial<Record<Section, number>>
}) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 bg-black/20 z-20 lg:hidden" onClick={onClose} />
      <aside
        aria-label="Member menu"
        className="w-64 bg-white fixed left-0 z-30 lg:hidden"
        style={{ borderRight: '1px solid #E0D8CE', top: 64, bottom: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}
      >
        <div className="p-6">
          <SidebarNav section={section} onSelect={onSelect} badges={badges} />
          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full mt-4 pt-4 px-3 py-2.5 text-left text-sm"
              style={{ borderTop: '1px solid #E0D8CE', color: '#991B1B' }}
            >
              Sign Out
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
