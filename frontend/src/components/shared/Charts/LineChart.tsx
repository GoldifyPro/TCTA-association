interface DataPoint {
  x: number
  y: number
  label: string
  value: string
}

interface LineChartProps {
  title: string
  points: DataPoint[]
  yAxisLabels: string[]
  subtitle?: string
}

export function LineChart({ title, points, yAxisLabels, subtitle }: LineChartProps) {
  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>{title}</h3>
      <div style={{ width: '100%', height: '300px', position: 'relative' }}>
        <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={`h-${i}`}
              x1="60"
              y1={50 + i * 50}
              x2="580"
              y2={50 + i * 50}
              stroke="#E5E0D8"
              strokeWidth="1"
            />
          ))}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={`v-${i}`}
              x1={60 + i * 130}
              y1="50"
              x2={60 + i * 130}
              y2="250"
              stroke="#E5E0D8"
              strokeWidth="1"
            />
          ))}

          {/* Data line */}
          <polyline
            points={points.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#1B3D2B"
            strokeWidth="3"
          />

          {/* Data points */}
          {points.map((point, i) => (
            <g key={i}>
              <circle cx={point.x} cy={point.y} r="5" fill="#1B3D2B" />
              <text
                x={point.x}
                y={point.y - 15}
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#1B3D2B"
              >
                {point.value}
              </text>
              <text
                x={point.x}
                y="280"
                textAnchor="middle"
                fontSize="11"
                fill="#746C64"
              >
                {point.label}
              </text>
            </g>
          ))}

          {/* Y-axis labels */}
          {yAxisLabels.map((label, i) => (
            <text
              key={`y-${i}`}
              x="40"
              y={245 - i * 50}
              textAnchor="end"
              fontSize="11"
              fill="#746C64"
            >
              {label}
            </text>
          ))}
        </svg>
      </div>
      {subtitle && (
        <p className="text-xs text-center mt-4" style={{ color: '#746C64' }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
