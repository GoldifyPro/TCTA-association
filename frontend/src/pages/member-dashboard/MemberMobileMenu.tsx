import { SidebarNav } from './DashboardSidebar'
import type { Section } from './types'

/** Below lg: the member menu slides in from the left under the header (opened from its ☰ button). */
export default function MemberMobileMenu({
  open,
  section,
  onSelect,
  onClose,
  badges,
}: {
  open: boolean
  section: Section
  onSelect: (section: Section) => void
  onClose: () => void
  badges?: Partial<Record<Section, number>>
}) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 bg-black/20 z-20 lg:hidden" onClick={onClose} />
      <aside
        aria-label="Member menu"
        className="w-64 bg-white fixed left-0 z-30 lg:hidden"
        style={{ borderRight: '1px solid #E0D8CE', top: 64, height: 'calc(100vh - 64px)', overflowY: 'auto' }}
      >
        <div className="p-6">
          <SidebarNav section={section} onSelect={onSelect} badges={badges} />
        </div>
      </aside>
    </>
  )
}
