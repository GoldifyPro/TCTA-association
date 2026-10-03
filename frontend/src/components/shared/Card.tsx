import { ReactNode } from 'react'
import { COLORS } from '../../constants/theme'

interface CardProps {
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
  hover?: boolean
  shadow?: 'none' | 'sm' | 'md' | 'lg'
  padding?: 'sm' | 'md' | 'lg'
  className?: string
  onClick?: () => void
}

export function Card({
  children,
  header,
  footer,
  hover = false,
  shadow = 'sm',
  padding = 'md',
  className = '',
  onClick,
}: CardProps) {
  const shadowStyles: Record<string, string> = {
    none: 'none',
    sm: '0 1px 3px rgba(0, 0, 0, 0.08)',
    md: '0 4px 12px rgba(0, 0, 0, 0.1)',
    lg: '0 8px 24px rgba(0, 0, 0, 0.12)',
  }

  const paddingStyles: Record<string, string> = {
    sm: '12px',
    md: '16px',
    lg: '24px',
  }

  return (
    <div
      className={`rounded-lg bg-white transition-shadow ${hover ? 'cursor-pointer' : ''} ${className}`}
      style={{
        border: `1px solid ${COLORS.border}`,
        boxShadow: shadowStyles[shadow],
      }}
      onClick={onClick}
      onMouseEnter={(e) =>
        hover && (e.currentTarget.style.boxShadow = shadowStyles['lg'])
      }
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = shadowStyles[shadow])}
    >
      {header && (
        <div
          style={{
            padding: paddingStyles[padding],
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          {header}
        </div>
      )}

      <div style={{ padding: paddingStyles[padding] }}>{children}</div>

      {footer && (
        <div
          style={{
            padding: paddingStyles[padding],
            borderTop: `1px solid ${COLORS.border}`,
          }}
        >
          {footer}
        </div>
      )}
    </div>
  )
}
