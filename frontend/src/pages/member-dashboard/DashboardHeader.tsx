import { useEffect, useRef, useState } from 'react'
import { FaBars, FaTimes } from 'react-icons/fa'
import CountBadge from '../../components/CountBadge'
import { useNav } from '../../navigation'
import { initials } from '../../lib/format'

export default function DashboardHeader({
  memberName,
  onLogout,
  onAccount,
  menuOpen = false,
  onToggleMenu,
  menuBadge,
}: {
  memberName: string
  onLogout?: () => void
  /** The initials open a small menu: Account and Sign Out (on phones the only Sign Out). */
  onAccount?: () => void
  /** Below lg: the ☰ button that opens the member menu, with a count of what needs attention. */
  menuOpen?: boolean
  onToggleMenu?: () => void
  menuBadge?: number
}) {
  const navigate = useNav()
  const [accountOpen, setAccountOpen] = useState(false)
  const accountMenu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!accountOpen) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !accountMenu.current?.contains(event.target as Node)) setAccountOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('touchstart', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('touchstart', close)
      document.removeEventListener('keydown', close)
    }
  }, [accountOpen])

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
        <span className="hidden sm:inline text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
          Member Portal
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div ref={accountMenu} className="relative">
          <button
            onClick={() => setAccountOpen(!accountOpen)}
            aria-label="Account menu"
            aria-expanded={accountOpen}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ backgroundColor: '#1B3D2B' }}
          >
            {initials(memberName)}
          </button>
          {accountOpen && (
            <div className="absolute right-0 top-11 w-56 bg-white rounded-lg py-1 shadow-lg" style={{ border: '1px solid #E0D8CE' }}>
              {memberName && (
                <p className="px-4 py-2.5 text-sm font-semibold truncate" style={{ color: '#1B3D2B', borderBottom: '1px solid #F0EBE3' }}>
                  {memberName}
                </p>
              )}
              {onAccount && (
                <button
                  onClick={() => {
                    setAccountOpen(false)
                    onAccount()
                  }}
                  className="block w-full text-left px-4 py-2.5 text-sm hover:bg-[#F4F4F4]"
                  style={{ color: '#3D3830' }}
                >
                  Account
                </button>
              )}
              <button onClick={onLogout} className="block w-full text-left px-4 py-2.5 text-sm hover:bg-[#F4F4F4]" style={{ color: '#991B1B' }}>
                Sign Out
              </button>
            </div>
          )}
        </div>
        <button
          onClick={onLogout}
          className="hidden sm:block text-xs px-3 py-1.5 rounded"
          style={{ color: '#3D3830', border: '1px solid #E0D8CE' }}
        >
          Sign Out
        </button>
      </div>
    </header>
  )
}
