import StatusBadge from '../StatusBadge'

export default function PaymentsSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
        Payments
      </h1>
      <div className="bg-white rounded-lg overflow-hidden mb-6" style={{ border: '1px solid #E0D8CE' }}>
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #E0D8CE', backgroundColor: '#F4F4F4' }}>
          <h3 className="font-semibold text-sm" style={{ color: '#1B3D2B' }}>2026 Season Payments</h3>
        </div>
        <div>
          {[
            { label: 'Registration Fee', amount: 'TZS 2,000,000', date: '25 Sep 2026', status: 'Paid', ref: 'PAY-2026-REG-001' },
            { label: 'Annual Membership Fee', amount: 'TZS 1,000,000', date: '25 Sep 2026', status: 'Paid', ref: 'PAY-2026-ANN-001' },
          ].map((p, i) => (
            <div
              key={i}
              className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ borderBottom: i < 1 ? '1px solid #EBE5DC' : 'none' }}
            >
              <div>
                <p className="text-sm font-semibold" style={{ color: '#1A1714' }}>{p.label}</p>
                <p className="text-xs mt-0.5" style={{ color: '#746C64' }}>
                  {p.date} · Ref: {p.ref}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge status={p.status} />
                <p className="font-bold text-sm" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1A1714' }}>
                  {p.amount}
                </p>
                <button
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all"
                  style={{ backgroundColor: '#1B3D2B' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#0F2118')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1B3D2B')}
                >
                  Download Receipt
                </button>
              </div>
            </div>
          ))}
          <div
            className="px-6 py-4 flex items-center justify-between"
            style={{ backgroundColor: '#F4F4F4' }}
          >
            <p className="font-bold text-sm" style={{ color: '#1B3D2B' }}>Total Paid</p>
            <p className="font-bold" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>
              TZS 3,000,000
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
