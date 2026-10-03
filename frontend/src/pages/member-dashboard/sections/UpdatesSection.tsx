export default function UpdatesSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        TCTA Updates
      </h1>
      <div className="space-y-4">
        {[
          {
            type: 'Announcement',
            date: 'September 2026',
            title: 'One-Stop Centre is Open',
            body: 'The TCTA One-Stop Centre in Mtwara is fully operational for the 2026 cashew season. Members can submit issues through the portal or visit in person.',
          },
          {
            type: 'Market Update',
            date: 'September 2026',
            title: '2026 Season Update',
            body: 'The 2026 cashew buying season is now underway. Members are advised to keep documentation of all purchases and raise any issues promptly through the One-Stop Centre.',
          },
          {
            type: 'Regulatory',
            date: 'August 2026',
            title: 'Quality Standards Reminder',
            body: 'Members are reminded of the current quality standards for cashew accepted at TCTA-registered warehouses. Please review the TCB grading specifications for 2026.',
          },
        ].map((update, i) => (
          <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E0D8CE' }}>
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}
              >
                {update.type}
              </span>
              <span className="text-xs" style={{ color: '#746C64' }}>{update.date}</span>
            </div>
            <h3 className="font-semibold mb-2" style={{ color: '#1A1714', fontFamily: 'Lora, Georgia, serif' }}>
              {update.title}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#3D3830' }}>{update.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
