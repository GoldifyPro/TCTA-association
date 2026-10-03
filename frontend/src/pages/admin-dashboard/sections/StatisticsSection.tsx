export default function StatisticsSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Statistics
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Sold (MT)', value: '5,500', trend: '+12%', color: '#C9E5D4' },
          { label: 'Total Value (TZS)', value: '52.97M', trend: '+18%', color: '#dbeafe' },
          { label: 'Avg Price/kg', value: '9,630', trend: '+5%', color: '#FEE2E2' },
          { label: 'Transactions', value: '24', trend: '+8%', color: '#FEF3C7' },
          { label: 'Top Association', value: 'MAMCU LTD', trend: '420 MT', color: '#C9E5D4' },
          { label: 'Sales Trend', value: '+12%', trend: 'Upward', color: '#D1F4E8' },
          { label: 'Price Range', value: '8,100-8,800', trend: 'TZS/kg', color: '#FCE7D9' },
          { label: 'Avg Qty/Transaction', value: '229 MT', trend: '+3%', color: '#E8D7F1' },
          { label: 'Best Selling Day', value: '22 Sep 2026', trend: '420 MT', color: '#D0E8F2' },
          { label: 'Total Members', value: '4,270', trend: '+15%', color: '#dbeafe' },
          { label: 'Member Activity Rate', value: '87%', trend: '+5%', color: '#FEF3C7' },
          { label: 'Remaining Inventory', value: '1,210 MT', trend: '-8%', color: '#FEE2E2' },
        ].map((metric, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: '1px solid #E5E0D8' }}>
            <p className="text-xs mb-2" style={{ color: '#746C64' }}>{metric.label}</p>
            <div className="flex items-end justify-between">
              <p className="font-bold text-sm" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>{metric.value}</p>
              <span className="text-xs font-semibold px-2 py-1 rounded" style={{ backgroundColor: metric.color, color: '#1B3D2B' }}>
                {metric.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-8 mb-8">
        {/* Pie Chart - Market Share by Association */}
        <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
          <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Market Share by Association</h3>
          <div className="flex items-center justify-center mb-6">
            <svg width="180" height="180" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="70" fill="none" stroke="#1B3D2B" strokeWidth="14" strokeDasharray="125.6 439.8" strokeDashoffset="0" />
              <circle cx="90" cy="90" r="70" fill="none" stroke="#C49228" strokeWidth="14" strokeDasharray="94.2 439.8" strokeDashoffset="-125.6" />
              <circle cx="90" cy="90" r="70" fill="none" stroke="#746C64" strokeWidth="14" strokeDasharray="78.4 439.8" strokeDashoffset="-219.8" />
              <circle cx="90" cy="90" r="70" fill="none" stroke="#A09890" strokeWidth="14" strokeDasharray="65.9 439.8" strokeDashoffset="-298.2" />
              <circle cx="90" cy="90" r="70" fill="none" stroke="#E5D0C0" strokeWidth="14" strokeDasharray="75.6 439.8" strokeDashoffset="-364.1" />
            </svg>
          </div>
          <div className="space-y-2">
            {[
              { label: 'MAMCU LTD', percent: 16, color: '#1B3D2B' },
              { label: 'TANECU', percent: 12, color: '#C49228' },
              { label: 'RUNALI LTD', percent: 10, color: '#746C64' },
              { label: 'CORECU', percent: 9, color: '#A09890' },
              { label: 'Others', percent: 53, color: '#E5D0C0' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span style={{ color: '#1A1714' }}>{item.label}</span>
                <span className="ml-auto font-bold" style={{ color: item.color }}>{item.percent}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Line Chart - Monthly Trend */}
      <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
        <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Monthly Sales Trend (2026)</h3>
        <div style={{ width: '100%', height: '300px', position: 'relative' }}>
          <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map(i => (
              <line key={`h-${i}`} x1="60" y1={50 + i * 50} x2="580" y2={50 + i * 50} stroke="#E5E0D8" strokeWidth="1" />
            ))}
            {[0, 1, 2, 3, 4].map(i => (
              <line key={`v-${i}`} x1={60 + i * 130} y1="50" x2={60 + i * 130} y2="250" stroke="#E5E0D8" strokeWidth="1" />
            ))}

            {/* Data line */}
            <polyline
              points="90,130 220,165 350,85 480,130 580,180"
              fill="none"
              stroke="#1B3D2B"
              strokeWidth="3"
            />

            {/* Data points */}
            {[
              { x: 90, y: 130, label: 'May', value: '800' },
              { x: 220, y: 165, label: 'Jun', value: '1,100' },
              { x: 350, y: 85, label: 'Jul', value: '1,450' },
              { x: 480, y: 130, label: 'Aug', value: '950' },
              { x: 580, y: 180, label: 'Sep', value: '1,200' },
            ].map((point, i) => (
              <g key={i}>
                <circle cx={point.x} cy={point.y} r="5" fill="#1B3D2B" />
                <text x={point.x} y={point.y - 15} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1B3D2B">{point.value}</text>
                <text x={point.x} y="280" textAnchor="middle" fontSize="11" fill="#746C64">{point.label}</text>
              </g>
            ))}

            {/* Y-axis labels */}
            {['0', '400', '800', '1,200', '1,600'].map((label, i) => (
              <text key={`y-${i}`} x="40" y={245 - i * 50} textAnchor="end" fontSize="11" fill="#746C64">{label}</text>
            ))}
          </svg>
        </div>
        <p className="text-xs text-center mt-4" style={{ color: '#746C64' }}>Sales Volume in MT</p>
      </div>
    </div>
  )
}
