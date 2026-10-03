import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { Trader } from '../../../api/types'
import { formatDateShort } from '../../../lib/format'

function TradersView({ items }: { items: Trader[] }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Registered Traders
        </h2>
        <button
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#1B3D2B' }}
        >
          + Export List
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #E0D8CE' }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
                <th className="px-6 py-3 text-left text-sm font-semibold">Business Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Member ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Contact Person</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Location</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Join Date</th>
                <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((member, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{member.businessName}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{member.memberId}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.contactPerson}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.phone}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.location}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: member.status === 'ACTIVE' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{formatDateShort(member.joinDate)}</td>
                  <td className="px-6 py-4 text-center">
                    <button className="text-xs px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default function TradersSection() {
  return <Loaded resource={RESOURCES.traders}>{items => <TradersView items={items} />}</Loaded>
}
