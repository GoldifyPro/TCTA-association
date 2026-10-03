import { ReactNode } from 'react'
import { COLORS } from '../../constants/theme'

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'gold' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  disabled?: boolean
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
}: ButtonProps) {
  const variantStyles: Record<ButtonVariant, { bg: string; color: string; hover: string }> = {
    primary: { bg: COLORS.primary, color: 'white', hover: '#0F2118' },
    secondary: { bg: COLORS.lightBg, color: COLORS.primary, hover: '#E0D8CE' },
    success: { bg: '#C9E5D4', color: COLORS.primary, hover: '#A8D9C8' },
    danger: { bg: '#FEE2E2', color: '#C00', hover: '#FDCCCC' },
    gold: { bg: COLORS.gold, color: 'white', hover: '#A37820' },
    outline: { bg: 'transparent', color: COLORS.primary, hover: COLORS.lightBg },
  }

  const sizeStyles: Record<ButtonSize, { padding: string; fontSize: string }> = {
    sm: { padding: '6px 12px', fontSize: '12px' },
    md: { padding: '10px 16px', fontSize: '14px' },
    lg: { padding: '14px 24px', fontSize: '16px' },
  }

  const style = variantStyles[variant]
  const size_style = sizeStyles[size]

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rounded font-semibold transition-all ${fullWidth ? 'w-full' : ''} ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        padding: size_style.padding,
        fontSize: size_style.fontSize,
        border: variant === 'outline' ? `1px solid ${COLORS.border}` : 'none',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onMouseEnter={(e) => !disabled && (e.currentTarget.style.backgroundColor = style.hover)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = style.bg)}
    >
      {children}
    </button>
  )
}
