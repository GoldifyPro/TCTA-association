import { FaBars, FaTimes } from 'react-icons/fa'
import CountBadge from '../../components/CountBadge'
import { useNav } from '../../navigation'
import { initials } from '../../lib/format'

export default function DashboardHeader({
  memberName,
  onLogout,
  menuOpen = false,
  onToggleMenu,
  menuBadge,
}: {
  memberName: string
  onLogout?: () => void
  /** Below lg: the ☰ button that opens the member menu, with a count of what needs attention. */
  menuOpen?: boolean
  onToggleMenu?: () => void
  menuBadge?: number
}) {
  const navigate = useNav()

  return (
    <header
      className="bg-white h-16 flex items-center px-4 sm:px-6 justify-between shrink-0"
      style={{ borderBottom: '1px solid #E0D8CE', position: 'sticky', top: 0, zIndex: 40 }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-2"
        >
          <div
            className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
          >
            TC
          </div>
          <span className="text-sm font-semibold hidden sm:block" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
            TCTA Limited
          </span>
        </button>
        {onToggleMenu && (
          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="lg:hidden relative text-2xl"
            style={{ color: '#1B3D2B' }}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
            {!menuOpen && <CountBadge count={menuBadge} className="absolute -top-2 -right-3" />}
          </button>
        )}
        <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          Member Portal
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          {initials(memberName)}
        </div>
        <button
          onClick={onLogout}
          className="text-xs px-3 py-1.5 rounded"
          style={{ color: '#3D3830', border: '1px solid #E0D8CE' }}
        >
          Sign Out
        </button>
      </div>
    </header>
  )
}
