export default function ExhibitionsSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Exhibitions</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { id: 'EXH-2026-001', name: 'Tanzania Trade & Commodities Fair 2026', location: 'Dar es Salaam', date: '15-18 Oct 2026', status: 'Upcoming', booth: 'A-12', contact: 'TCTA Exhibitions Team', image: '1573555657105-47a0bb37c3ea' },
          { id: 'EXH-2026-002', name: 'East African Agribusiness Conference', location: 'Nairobi, Kenya', date: '22-24 Nov 2026', status: 'Upcoming', booth: 'Premium Pavilion', contact: 'Regional Affairs Division', image: '1741635914985-256817ecba26' },
          { id: 'EXH-2026-003', name: 'Global Nuts & Dried Fruits Expo', location: 'Dubai, UAE', date: '05-08 Dec 2026', status: 'Registration Open', booth: 'International Hall', contact: 'Trade & Export Division', image: '1710141530542-f792450e736e' },
          { id: 'EXH-2026-004', name: 'African Food & Beverage Summit', location: 'Johannesburg, South Africa', date: '18-20 Jan 2027', status: 'Planning', booth: 'TBD', contact: 'International Relations Team', image: '1778079247396-9c0e01c83c8b' },
          { id: 'EXH-2025-012', name: 'Mtwara Regional Business Expo 2025', location: 'Mtwara', date: '12-14 Jun 2025', status: 'Completed', booth: 'A-5', contact: 'Regional Marketing', image: '1744973055006-a1c7dd30da62' },
          { id: 'EXH-2025-011', name: 'Tanzania Export Council Showcase', location: 'Dar es Salaam', date: '08-10 May 2025', status: 'Completed', booth: 'Gold Sponsor', contact: 'Export Development Team', image: '1573555657105-47a0bb37c3ea' },
        ].map((expo, i) => (
          <div key={i} className="rounded-lg overflow-hidden" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white' }}>
            <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(https://images.unsplash.com/photo-${expo.image}?w=600&h=300&fit=crop&auto=format)` }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: '#C49228' }}>{expo.id}</p>
                  <h3 className="text-sm font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{expo.name}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0" style={{
                  backgroundColor: expo.status === 'Completed' ? '#F4F4F4' : expo.status === 'Upcoming' ? '#C9E5D4' : '#FEF3C7',
                  color: expo.status === 'Completed' ? '#746C64' : expo.status === 'Upcoming' ? '#1B3D2B' : '#7A5C10'
                }}>
                  {expo.status}
                </span>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Location:</span>
                  <span style={{ color: '#1A1714' }}>{expo.location}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Dates:</span>
                  <span className="font-bold" style={{ color: '#1B3D2B' }}>{expo.date}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#746C64' }}>Booth:</span>
                  <span style={{ color: '#1A1714' }}>{expo.booth}</span>
                </div>
                <div className="flex justify-between text-xs pt-2" style={{ borderTop: '1px solid #E5E0D8' }}>
                  <span style={{ color: '#746C64' }}>Contact:</span>
                  <span style={{ color: '#1A1714' }}>{expo.contact}</span>
                </div>
              </div>
              <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
                {expo.status === 'Completed' ? 'View Report' : 'Learn More'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
