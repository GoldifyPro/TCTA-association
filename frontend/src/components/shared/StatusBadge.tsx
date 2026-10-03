import { COLORS } from '../../constants/theme'

interface StatusBadgeProps {
  status: string
  variant?: 'default' | 'success' | 'warning' | 'info'
}

export function StatusBadge({ status, variant = 'default' }: StatusBadgeProps) {
  const colorMap: Record<string, { bg: string; color: string }> = {
    'ACTIVE': COLORS.badge.green,
    'PENDING': COLORS.badge.yellow,
    'Submitted': { bg: '#FAF0D4', color: '#7A5C10' },
    'Under Review': COLORS.badge.blue,
    'In Progress': { bg: '#fef9c3', color: '#7A5C10' },
    'Resolved': COLORS.badge.green,
    'Uploaded': COLORS.badge.green,
    'Paid': COLORS.badge.green,
    'Sold': COLORS.badge.green,
  }

  const style = colorMap[status] || COLORS.badge.gray

  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {status}
    </span>
  )
}
