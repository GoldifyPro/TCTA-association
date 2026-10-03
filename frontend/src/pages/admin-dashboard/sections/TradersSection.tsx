export default function TradersSection() {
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
              {[
                { name: 'Coastal Cashew Traders Ltd', id: 'TCTA-MEM-2026-00025', contact: 'Ahmed Hassan', phone: '+255 654 321 098', location: 'Mtwara', status: 'ACTIVE', date: '15 Jan 2026' },
                { name: 'Premium Foods Inc', id: 'TCTA-MEM-2026-00024', contact: 'Fatima Mohamed', phone: '+255 765 432 109', location: 'Dar es Salaam', status: 'ACTIVE', date: '12 Jan 2026' },
                { name: 'Global Traders Ltd', id: 'TCTA-MEM-2026-00023', contact: 'John Mwale', phone: '+255 876 543 210', location: 'Lindi', status: 'ACTIVE', date: '08 Dec 2025' },
                { name: 'Southern Region Producers', id: 'TCTA-MEM-2026-00022', contact: 'Sophia Kipchoge', phone: '+255 654 789 012', location: 'Mtwara', status: 'ACTIVE', date: '05 Dec 2025' },
                { name: 'Tanzanian Cashew Cooperative', id: 'TCTA-MEM-2026-00021', contact: 'David Khambi', phone: '+255 765 890 123', location: 'Lindi', status: 'PENDING', date: '28 Nov 2025' },
                { name: 'Lindi District Traders Group', id: 'TCTA-MEM-2026-00020', contact: 'Grace Mwangi', phone: '+255 876 901 234', location: 'Lindi', status: 'ACTIVE', date: '22 Nov 2025' },
                { name: 'Mtwara Exporters Union', id: 'TCTA-MEM-2026-00019', contact: 'Hassan Ali', phone: '+255 654 012 345', location: 'Mtwara', status: 'ACTIVE', date: '18 Nov 2025' },
                { name: 'East Coast Commodities', id: 'TCTA-MEM-2026-00018', contact: 'Elizabeth Nyerere', phone: '+255 765 123 456', location: 'Dar es Salaam', status: 'ACTIVE', date: '10 Nov 2025' },
              ].map((member, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: '#1B3D2B' }}>{member.name}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#C49228', fontWeight: 'bold' }}>{member.id}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.contact}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.phone}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{member.location}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: member.status === 'ACTIVE' ? '#C9E5D4' : '#FAF0D4', color: '#1B3D2B' }}>
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{member.date}</td>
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
