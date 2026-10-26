import { useNav } from '../navigation'
import { SITE_DEFAULTS, useSiteSettings } from '../api/site'
import type { Page } from '../types'

const quickLinks: { label: string; page: Page }[] = [
  { label: 'About TCTA', page: 'about' },
  { label: 'Membership', page: 'membership' },
  { label: 'Our Team', page: 'team' },
  { label: 'News', page: 'news' },
  { label: 'Events', page: 'events' },
  { label: 'Market Bulletins', page: 'bulletins' },
  { label: 'Contact', page: 'contact' },
]

const memberLinks: { label: string; page: Page }[] = [
  { label: 'Become a Member', page: 'register' },
  { label: 'Check Application Status', page: 'app-status' },
  { label: 'Member Login', page: 'dashboard' },
  { label: 'Verify Certificate', page: 'verify' },
]

export default function Footer() {
  const navigate = useNav()
  const site = useSiteSettings() ?? SITE_DEFAULTS

  return (
    <footer style={{ backgroundColor: '#0E2318', color: '#C9E5D4' }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-10 h-10 rounded flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ backgroundColor: '#C49228', fontFamily: 'Lora, Georgia, serif' }}
              >
                TC
              </div>
              <div>
                <div className="font-semibold text-white" style={{ fontFamily: 'Lora, Georgia, serif' }}>TCTA Limited</div>
                <div className="text-xs" style={{ color: '#80B295' }}>Tanzania Cashew Exporters Association</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#80B295' }}>
              Protecting Tanzania's cashew sector, so it can grow. Working for the whole ecosystem: farmers, traders, buyers, exporters, and regulatory authorities.
            </p>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: '#1B3D2B', color: '#C9E5D4', border: '1px solid #2D6045' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
              One-Stop Centre in Mtwara
            </span>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest" style={{ fontSize: '11px' }}>
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map(l => (
                <li key={l.page}>
                  <button
                    onClick={() => navigate(l.page)}
                    className="text-sm transition-colors text-left"
                    style={{ color: '#80B295' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#C9E5D4')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#80B295')}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Member Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest" style={{ fontSize: '11px' }}>
              Membership
            </h4>
            <ul className="space-y-2.5">
              {memberLinks.map(l => (
                <li key={l.page}>
                  <button
                    onClick={() => navigate(l.page)}
                    className="text-sm transition-colors text-left"
                    style={{ color: '#80B295' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#C9E5D4')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#80B295')}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-widest" style={{ fontSize: '11px' }}>
              Contact
            </h4>
            <div className="space-y-1.5">
              <p className="text-sm font-medium" style={{ color: '#C9E5D4' }}>{site.organizationName}</p>
              <p className="text-sm" style={{ color: '#80B295' }}>Tanzania Cashew Exporters Association</p>
              {site.address.split('\n').filter(line => line.trim()).map((line, i) => (
                <p key={i} className={i === 0 ? 'text-sm pt-1' : 'text-sm'} style={{ color: '#80B295' }}>{line}</p>
              ))}
              <div className="flex items-center gap-2 pt-1">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="#80B295" strokeWidth="1.2">
                  <rect x="1" y="3" width="12" height="8" rx="1" /><path d="M1 4l6 4 6-4" />
                </svg>
                <p className="text-sm" style={{ color: '#80B295' }}>{site.contactEmail}</p>
              </div>
              <div className="flex items-center gap-2">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="#80B295" strokeWidth="1.2">
                  <path d="M2 2.5h2.5l1 2.5-1.5 1c.5 1.5 2 3 3.5 3.5l1-1.5 2.5 1v2.5c0 .5-.5 1-1 1C4.5 12.5 1.5 9.5 1 5c0-.5.5-1 1-1v-.5z" />
                </svg>
                <p className="text-sm" style={{ color: '#80B295' }}>{site.phone || '[Phone to be confirmed]'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t"
        style={{ borderColor: '#1B3D2B' }}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: '#557E68' }}>
            © 2026 TCTA Limited. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: '#557E68' }}>
            Tanzania Cashew Exporters Association
          </p>
        </div>
      </div>
    </footer>
  )
}
