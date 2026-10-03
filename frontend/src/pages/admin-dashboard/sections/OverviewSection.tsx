import { FaClipboard, FaFileAlt, FaGavel, FaUsers } from 'react-icons/fa'

export default function OverviewSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Admin Overview
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Members', value: '245', color: '#C9E5D4', icon: <FaUsers /> },
          { label: 'Active Auctions', value: '2', color: '#dbeafe', icon: <FaGavel /> },
          { label: 'Pending Claims', value: '8', color: '#FEE2E2', icon: <FaFileAlt /> },
          { label: 'New Applications', value: '12', color: '#FEF3C7', icon: <FaClipboard /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ border: '1px solid #E0D8CE' }}>
            <div className="w-12 h-12 rounded-lg mb-4 flex items-center justify-center text-lg" style={{ backgroundColor: stat.color, color: '#1B3D2B' }}>
              {stat.icon}
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#746C64' }}>{stat.label}</p>
            <p className="text-4xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl p-8 shadow-sm" style={{ border: '1px solid #E0D8CE' }}>
        <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>System Status</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>Database Connection</span>
            <span className="text-sm font-semibold px-3 py-1 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
              Connected
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>API Status</span>
            <span className="text-sm font-semibold px-3 py-1 rounded" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
              Running
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#746C64' }}>Last Backup</span>
            <span className="text-sm" style={{ color: '#1A1714' }}>2 hours ago</span>
          </div>
        </div>
      </div>
    </div>
  )
}
