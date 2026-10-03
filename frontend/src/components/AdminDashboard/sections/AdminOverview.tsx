import { COLORS } from '../../../constants/theme'
import { Card } from '../../shared/Card'
import { Button } from '../../shared/Button'
import { FaUsers, FaGavel, FaFileAlt, FaClipboard } from 'react-icons/fa'

interface OverviewStat {
  label: string
  value: string
  icon: React.ReactNode
  color: string
}

const OVERVIEW_STATS: OverviewStat[] = [
  { label: 'Total Members', value: '245', color: '#C9E5D4', icon: <FaUsers /> },
  { label: 'Active Auctions', value: '2', color: '#dbeafe', icon: <FaGavel /> },
  { label: 'Pending Claims', value: '8', color: '#FEE2E2', icon: <FaFileAlt /> },
  { label: 'New Applications', value: '12', color: '#FEF3C7', icon: <FaClipboard /> },
]

export function AdminOverview() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
        Admin Overview
      </h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {OVERVIEW_STATS.map((stat, i) => (
          <Card key={i} shadow="sm">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center text-lg"
                style={{ backgroundColor: stat.color, color: COLORS.primary }}
              >
                {stat.icon}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: COLORS.text.light }}>
                  {stat.label}
                </p>
                <p className="text-4xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* System Status */}
      <Card header={<h3 style={{ color: COLORS.primary, fontWeight: 'bold' }}>System Status</h3>}>
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
            <span style={{ color: COLORS.text.light }}>Database Connection</span>
            <span className="text-xs px-3 py-1 rounded font-semibold" style={{ backgroundColor: '#C9E5D4', color: COLORS.primary }}>
              Connected
            </span>
          </div>
          <div className="flex justify-between items-center pb-3" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
            <span style={{ color: COLORS.text.light }}>API Status</span>
            <span className="text-xs px-3 py-1 rounded font-semibold" style={{ backgroundColor: '#C9E5D4', color: COLORS.primary }}>
              Running
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: COLORS.text.light }}>Last Backup</span>
            <span style={{ color: COLORS.text.dark }}>2 hours ago</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
