import { ReactNode } from 'react'
import { COLORS, FONTS } from '../../../constants/theme'

interface FooterLink {
  label: string
  href?: string
  onClick?: () => void
}

interface FooterSection {
  title: string
  links: FooterLink[]
}

interface FooterProps {
  sections?: FooterSection[]
  logo?: ReactNode
  companyName?: string
  contactInfo?: {
    email?: string
    phone?: string
    location?: string
  }
  social?: {
    facebook?: string
    twitter?: string
    linkedin?: string
    instagram?: string
  }
  copyright?: string
}

export function Footer({
  sections,
  logo,
  companyName = 'TCTA Limited',
  contactInfo,
  social,
  copyright,
}: FooterProps) {
  return (
    <footer
      style={{
        backgroundColor: COLORS.primary,
        color: 'white',
        padding: '40px 24px 20px',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
        }}
      >
        {/* Top Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '40px',
            marginBottom: '40px',
          }}
        >
          {/* Company Info */}
          <div>
            {logo && <div style={{ marginBottom: '16px' }}>{logo}</div>}
            <h3
              style={{
                fontSize: '16px',
                fontWeight: '600',
                marginBottom: '8px',
                fontFamily: FONTS.serif,
              }}
            >
              {companyName}
            </h3>
            <p
              style={{
                fontSize: '13px',
                opacity: 0.9,
                lineHeight: '1.6',
                margin: 0,
              }}
            >
              Supporting farmers, traders, buyers, exporters, and regulatory authorities in
              Tanzania's cashew sector.
            </p>
          </div>

          {/* Footer Sections */}
          {sections &&
            sections.map((section, i) => (
              <div key={i}>
                <h4
                  style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    marginBottom: '12px',
                    margin: 0,
                  }}
                >
                  {section.title}
                </h4>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                  }}
                >
                  {section.links.map((link, j) => (
                    <li key={j} style={{ marginBottom: '8px' }}>
                      <a
                        href={link.href || '#'}
                        onClick={() => link.onClick?.()}
                        style={{
                          color: 'white',
                          textDecoration: 'none',
                          fontSize: '13px',
                          opacity: 0.9,
                          transition: 'opacity 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.9')}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {/* Contact Info */}
          {contactInfo && (
            <div>
              <h4
                style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  marginBottom: '12px',
                  margin: 0,
                }}
              >
                Contact
              </h4>
              <div style={{ fontSize: '13px', opacity: 0.9, lineHeight: '1.8' }}>
                {contactInfo.phone && <p style={{ margin: '0 0 8px 0' }}>📞 {contactInfo.phone}</p>}
                {contactInfo.email && <p style={{ margin: '0 0 8px 0' }}>✉️ {contactInfo.email}</p>}
                {contactInfo.location && <p style={{ margin: 0 }}>📍 {contactInfo.location}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div
          style={{
            height: '1px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            margin: '0 0 20px 0',
          }}
        />

        {/* Bottom Section */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            fontSize: '12px',
            opacity: 0.8,
          }}
        >
          <p style={{ margin: 0 }}>
            {copyright ||
              `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`}
          </p>

          {/* Social Links */}
          {social && (
            <div
              style={{
                display: 'flex',
                gap: '16px',
              }}
            >
              {social.facebook && (
                <a href={social.facebook} style={{ color: 'white', textDecoration: 'none' }}>
                  f
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} style={{ color: 'white', textDecoration: 'none' }}>
                  𝕏
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} style={{ color: 'white', textDecoration: 'none' }}>
                  in
                </a>
              )}
              {social.instagram && (
                <a href={social.instagram} style={{ color: 'white', textDecoration: 'none' }}>
                  ig
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
