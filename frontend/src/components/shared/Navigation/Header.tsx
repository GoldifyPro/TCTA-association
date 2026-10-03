import { ReactNode } from 'react'
import { COLORS, FONTS } from '../../../constants/theme'

interface HeaderProps {
  logo?: ReactNode
  title?: string
  subtitle?: string
  actions?: ReactNode
  onLogoClick?: () => void
  variant?: 'admin' | 'member' | 'public'
  sticky?: boolean
}

export function Header({
  logo,
  title,
  subtitle,
  actions,
  onLogoClick,
  variant = 'public',
  sticky = true,
}: HeaderProps) {
  const bgColor = variant === 'public' ? 'white' : 'white'
  const borderColor = COLORS.border

  return (
    <header
      className={sticky ? 'sticky top-0 z-50' : ''}
      style={{
        backgroundColor: bgColor,
        borderBottom: `1px solid ${borderColor}`,
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: '24px',
        paddingRight: '24px',
        justifyContent: 'space-between',
      }}
    >
      {/* Left Side - Logo & Title */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          flex: 1,
        }}
      >
        {logo && (
          <button
            onClick={onLogoClick}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {logo}
          </button>
        )}

        {title && (
          <div>
            <h1
              style={{
                fontSize: '18px',
                fontWeight: '600',
                color: COLORS.primary,
                margin: 0,
                fontFamily: FONTS.serif,
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                style={{
                  fontSize: '12px',
                  color: COLORS.text.light,
                  margin: '2px 0 0 0',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right Side - Actions */}
      {actions && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          {actions}
        </div>
      )}
    </header>
  )
}
