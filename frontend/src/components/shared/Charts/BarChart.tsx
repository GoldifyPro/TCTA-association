interface BarData {
  label: string
  value: number
  color?: string
}

interface BarChartProps {
  title: string
  data: BarData[]
  height?: number
  showValues?: boolean
  subtitle?: string
}

export function BarChart({
  title,
  data,
  height = 300,
  showValues = true,
  subtitle,
}: BarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value))
  const barHeight = height - 60

  return (
    <div className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
      <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>
        {title}
      </h3>

      <div style={{ height: `${height}px`, display: 'flex', flexDirection: 'column' }}>
        {/* Chart Area */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            flex: 1,
            gap: '16px',
            borderBottom: '2px solid #E5E0D8',
            paddingBottom: '10px',
          }}
        >
          {data.map((item, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
              }}
            >
              {/* Bar */}
              <div
                style={{
                  width: '100%',
                  height: `${(item.value / maxValue) * barHeight}px`,
                  backgroundColor: item.color || '#1B3D2B',
                  borderRadius: '4px 4px 0 0',
                  marginBottom: '8px',
                  transition: 'background-color 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              />

              {/* Value Label */}
              {showValues && (
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: '#1B3D2B',
                    marginBottom: '4px',
                  }}
                >
                  {item.value}
                </span>
              )}

              {/* Category Label */}
              <span
                style={{
                  fontSize: '11px',
                  color: '#746C64',
                  textAlign: 'center',
                  wordBreak: 'break-word',
                  maxWidth: '60px',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {subtitle && (
        <p className="text-xs text-center mt-4" style={{ color: '#746C64' }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
