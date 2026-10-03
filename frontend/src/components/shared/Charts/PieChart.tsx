interface PieChartProps {
  title: string
  data: Array<{ label: string; percent: number; color: string }>
}

export function PieChart({ title, data }: PieChartProps) {
  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>{title}</h3>
      <div className="flex items-center justify-center mb-6">
        <svg width="180" height="180" viewBox="0 0 180 180">
          {data.map((item, i) => {
            const offset = data.slice(0, i).reduce((sum, d) => sum + (d.percent * 4.398), 0)
            const dashArray = item.percent * 4.398 + ' 439.8'
            return (
              <circle
                key={i}
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke={item.color}
                strokeWidth="14"
                strokeDasharray={dashArray}
                strokeDashoffset={-offset}
              />
            )
          })}
        </svg>
      </div>
      <div className="space-y-2">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span style={{ color: '#1A1714' }}>{item.label}</span>
            <span className="ml-auto font-bold" style={{ color: item.color }}>
              {item.percent}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
