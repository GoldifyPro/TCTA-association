import { FaClipboard, FaFileAlt, FaGavel, FaUsers } from 'react-icons/fa'
import { RESOURCES } from '../../../api/resources'
import type { AdminOverview } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { ResourceStatus } from '../../../components/Loaded'
import { formatDateTime, formatNumber } from '../../../lib/format'

function Cards({ overview }: { overview: AdminOverview }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {[
        { label: 'Total Members', value: overview.totalMembers, color: '#C9E5D4', icon: <FaUsers /> },
        { label: 'Active Auctions', value: overview.activeAuctions, color: '#dbeafe', icon: <FaGavel /> },
        { label: 'Pending Claims', value: overview.pendingClaims, color: '#FEE2E2', icon: <FaFileAlt /> },
        { label: 'New Applications', value: overview.newApplications, color: '#FEF3C7', icon: <FaClipboard /> },
      ].map(stat => (
        <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
          <div className="w-12 h-12 rounded-lg mb-4 flex items-center justify-center text-lg" style={{ backgroundColor: stat.color, color: '#1B3D2B' }}>
            {stat.icon}
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>{stat.label}</p>
          <p className="text-4xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
            {formatNumber(stat.value)}
          </p>
        </div>
      ))}
    </div>
  )
}

function Badge({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span className="text-sm font-semibold px-3 py-1 rounded" style={{ backgroundColor: ok ? '#C9E5D4' : '#FEE2E2', color: ok ? '#1B3D2B' : '#991B1B' }}>
      {children}
    </span>
  )
}

export default function OverviewSection() {
  const state = useResource(RESOURCES.adminOverview)
  // The overview only loads after the server has checked the database, so a loaded overview means both are up.
  const up = state.status === 'success'
  const checking = state.status === 'loading'
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Admin Overview
      </h2>
      <ResourceStatus state={state} onRetry={state.reload}>{overview => <Cards overview={overview} />}</ResourceStatus>
      <div className={`bg-white rounded-xl p-8 shadow-sm ${up ? '' : 'mt-8'}`} style={{ border: '1px solid #E0D8CE' }}>
        <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>System Status</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>Database Connection</span>
            {checking ? <span className="text-sm" style={{ color: '#746C64' }}>Checking…</span> : <Badge ok={up}>{up ? 'Connected' : 'Not reachable'}</Badge>}
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>API Status</span>
            {checking ? <span className="text-sm" style={{ color: '#746C64' }}>Checking…</span> : <Badge ok={up}>{up ? 'Running' : 'Not reachable'}</Badge>}
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>Last Checked</span>
            <span className="text-sm" style={{ color: '#1A1714' }}>{up ? formatDateTime(state.data.checkedAt) : '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>Last Backup</span>
            <span className="text-sm" style={{ color: '#1A1714' }}>Not set up yet</span>
          </div>
        </div>
      </div>
    </div>
  )
}
