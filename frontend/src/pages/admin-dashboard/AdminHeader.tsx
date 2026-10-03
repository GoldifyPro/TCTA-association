import { FaBars, FaTimes } from 'react-icons/fa'
import { useAuth } from '../../auth/AuthContext'
import { useNav } from '../../navigation'
import { NAV_ITEMS } from './navItems'
import type { AdminSection } from './types'

export default function AdminHeader({
  section,
  menuOpen,
  onToggleMenu,
  onLogout,
}: {
  section: AdminSection
  menuOpen: boolean
  onToggleMenu: () => void
  onLogout?: () => void
}) {
  const navigate = useNav()
  const adminEmail = useAuth().user?.email ?? 'Admin'

  return (
    <header
      className="bg-white h-16 flex items-center px-6 justify-between shrink-0"
      style={{ borderBottom: '1px solid #E0D8CE', position: 'sticky', top: 0, zIndex: 40 }}
    >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2 hover:opacity-80 transition"
          >
            <div
              className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}
            >
              TC
            </div>
            <span className="text-sm font-semibold hidden sm:block" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              Admin
            </span>
          </button>
          <button
            onClick={onToggleMenu}
            className="lg:hidden text-2xl"
            style={{ color: '#1B3D2B' }}
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
          <h1 className="text-xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
            {NAV_ITEMS.find(item => item.key === section)?.label || 'Dashboard'}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm" style={{ color: '#746C64' }}>
            {adminEmail}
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
