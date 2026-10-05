import { useState, useRef, useEffect } from 'react'
import { useNav } from '../navigation'
import type { Page } from '../types'

const navItems: { label: string; page: Page }[] = [
  { label: 'Home', page: 'home' },
  { label: 'About', page: 'about' },
  { label: 'Membership', page: 'membership' },
  { label: 'Our Team', page: 'team' },
  { label: 'Contact', page: 'contact' },
]

const announcementItems: { label: string; page: Page; desc: string }[] = [
  { label: 'News', page: 'news', desc: 'TCTA news, industry and market updates' },
  { label: 'Events', page: 'events', desc: 'Meetings, trainings, industry events and exhibitions' },
  { label: 'Market Bulletins', page: 'bulletins', desc: "TCTA's official market bulletins" },
]

export default function Navbar({ currentPage }: { currentPage?: Page }) {
  const navigate = useNav()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileAnnouncementsOpen, setMobileAnnouncementsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const go = (p: Page) => {
    navigate(p)
    setMobileOpen(false)
    setDropdownOpen(false)
  }

  const isAnnouncements = currentPage === 'news' || currentPage === 'events' || currentPage === 'bulletins'

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? 'rgba(253,252,251,0.94)'
          : 'rgba(253,252,251,0.80)',
        backdropFilter: 'blur(24px) saturate(200%)',
        WebkitBackdropFilter: 'blur(24px) saturate(200%)',
        borderBottom: scrolled ? '1px solid rgba(229,224,216,0.9)' : '1px solid rgba(229,224,216,0.35)',
        boxShadow: scrolled ? '0 1px 20px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <button onClick={() => go('home')} className="flex items-center gap-3 shrink-0">
          <div
            className="w-9 h-9 rounded flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ backgroundColor: '#1B3D2B', fontFamily: 'Lora, Georgia, serif', letterSpacing: '0.05em' }}
          >
            TC
          </div>
          <div className="text-left leading-tight">
            <div className="text-sm font-semibold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              TCTA Limited
            </div>
            <div className="text-xs hidden sm:block" style={{ color: '#746C64' }}>
              Tanzania Cashew Exporters Association
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden xl:flex items-center gap-5">
          {navItems.map(item => (
            <button
              key={item.page}
              onClick={() => go(item.page)}
              className="text-sm font-medium transition-colors whitespace-nowrap relative"
              style={{ color: currentPage === item.page ? '#1B3D2B' : '#3D3830', paddingBottom: '2px' }}
            >
              {item.label}
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded transition-all duration-300"
                style={{
                  backgroundColor: '#C49228',
                  transform: currentPage === item.page ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin: 'left',
                }}
              />
            </button>
          ))}

          {/* Announcements Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(v => !v)}
              className="flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap relative"
              style={{ color: isAnnouncements ? '#1B3D2B' : '#3D3830', paddingBottom: '2px' }}
            >
              Announcements
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded transition-all duration-300"
                style={{
                  backgroundColor: '#C49228',
                  transform: isAnnouncements ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin: 'left',
                }}
              />
              <svg
                width="11" height="11" viewBox="0 0 12 12" fill="none"
                style={{
                  transition: 'transform 0.25s ease',
                  transform: dropdownOpen ? 'rotate(180deg)' : 'none',
                  color: '#746C64',
                  flexShrink: 0,
                }}
              >
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Dropdown */}
            {dropdownOpen && (
              <div
                className="absolute top-full mt-3 w-64 rounded-xl overflow-hidden"
                style={{
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(255,255,255,0.88)',
                  backdropFilter: 'blur(20px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                  border: '1px solid rgba(224,216,206,0.7)',
                  boxShadow: '0 16px 48px rgba(27,61,43,0.14), 0 4px 12px rgba(0,0,0,0.06)',
                  animation: 'fadeUp 0.22s cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                {/* notch */}
                <div
                  className="absolute -top-1.5 left-1/2 w-3 h-3 bg-white"
                  style={{
                    transform: 'translateX(-50%) rotate(45deg)',
                    border: '1px solid rgba(224,216,206,0.7)',
                    borderBottom: 'none',
                    borderRight: 'none',
                    zIndex: 10,
                    background: 'rgba(255,255,255,0.88)',
                  }}
                />
                <div
                  className="px-4 py-2.5"
                  style={{ borderBottom: '1px solid rgba(224,216,206,0.5)', background: 'rgba(240,235,227,0.6)' }}
                >
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#746C64' }}>
                    Announcements
                  </p>
                </div>
                {announcementItems.map((item, i) => (
                  <button
                    key={item.page}
                    onClick={() => go(item.page)}
                    className="flex flex-col w-full px-4 py-3.5 text-left transition-all duration-200"
                    style={{ borderBottom: i < announcementItems.length - 1 ? '1px solid rgba(224,216,206,0.4)' : 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(201,229,212,0.3)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span className="text-sm font-semibold mb-0.5" style={{ color: '#1B3D2B' }}>{item.label}</span>
                    <span className="text-xs" style={{ color: '#746C64' }}>{item.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center">
          <button
            onClick={() => go('dashboard')}
            className="text-sm font-semibold px-5 py-2 rounded-lg transition-all duration-200"
            style={{
              color: '#1B3D2B',
              border: '1.5px solid rgba(27,61,43,0.5)',
              background: 'rgba(27,61,43,0.06)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#1B3D2B'
              e.currentTarget.style.color = 'white'
              e.currentTarget.style.border = '1.5px solid #1B3D2B'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(27,61,43,0.06)'
              e.currentTarget.style.color = '#1B3D2B'
              e.currentTarget.style.border = '1.5px solid rgba(27,61,43,0.5)'
            }}
          >
            Member Login
          </button>
        </div>

        {/* Hamburger */}
        <button
          className="lg:hidden p-2 flex flex-col justify-center gap-1.5"
          onClick={() => setMobileOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <span className="block w-6 h-0.5 transition-all duration-300" style={{ backgroundColor: '#1A1714', transform: mobileOpen ? 'rotate(45deg) translateY(7px)' : 'none' }} />
          <span className="block w-6 h-0.5 transition-all duration-300" style={{ backgroundColor: '#1A1714', opacity: mobileOpen ? 0 : 1 }} />
          <span className="block w-6 h-0.5 transition-all duration-300" style={{ backgroundColor: '#1A1714', transform: mobileOpen ? 'rotate(-45deg) translateY(-7px)' : 'none' }} />
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          style={{
            borderTop: '1px solid rgba(224,216,206,0.5)',
            background: 'rgba(247,245,240,0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            animation: 'fadeUp 0.22s cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <div className="px-4 py-2">
            {navItems.map(item => (
              <button
                key={item.page}
                onClick={() => go(item.page)}
                className="flex w-full text-left py-3 text-sm font-medium"
                style={{ color: currentPage === item.page ? '#1B3D2B' : '#3D3830', borderBottom: '1px solid rgba(224,216,206,0.4)' }}
              >
                {item.label}
              </button>
            ))}

            {/* Mobile Announcements accordion */}
            <div style={{ borderBottom: '1px solid rgba(224,216,206,0.4)' }}>
              <button
                onClick={() => setMobileAnnouncementsOpen(v => !v)}
                className="flex items-center justify-between w-full py-3 text-sm font-medium"
                style={{ color: isAnnouncements ? '#1B3D2B' : '#3D3830' }}
              >
                <span>Announcements</span>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" style={{ transform: mobileAnnouncementsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {mobileAnnouncementsOpen && (
                <div className="pb-3 pl-4 space-y-1">
                  {announcementItems.map(item => (
                    <button key={item.page} onClick={() => go(item.page)} className="block w-full py-2 text-sm text-left" style={{ color: '#3D3830' }}>
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="py-4">
              <button onClick={() => go('dashboard')} className="w-full py-3 text-sm font-semibold rounded-lg text-center" style={{ color: '#1B3D2B', border: '1.5px solid #1B3D2B' }}>
                Member Login
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
