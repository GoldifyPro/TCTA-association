import { COLORS } from '../../../constants/theme'
import { SAMPLE_STATISTICS_METRICS } from '../../../data/sampleAdminData'
import { PieChart } from '../../shared/Charts/PieChart'
import { LineChart } from '../../shared/Charts/LineChart'

export function AdminStatistics() {
  const pieData = [
    { label: 'MAMCU LTD', percent: 16, color: '#1B3D2B' },
    { label: 'TANECU', percent: 12, color: '#C49228' },
    { label: 'RUNALI LTD', percent: 10, color: '#746C64' },
    { label: 'CORECU', percent: 9, color: '#A09890' },
    { label: 'Others', percent: 53, color: '#E5D0C0' },
  ]

  const linePoints = [
    { x: 90, y: 130, label: 'May', value: '800' },
    { x: 220, y: 165, label: 'Jun', value: '1,100' },
    { x: 350, y: 85, label: 'Jul', value: '1,450' },
    { x: 480, y: 130, label: 'Aug', value: '950' },
    { x: 580, y: 180, label: 'Sep', value: '1,200' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
        Statistics
      </h2>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {SAMPLE_STATISTICS_METRICS.map((metric, i) => (
          <div key={i} className="rounded-lg p-5 bg-white" style={{ border: `1px solid ${COLORS.borderLight}` }}>
            <p className="text-xs mb-2" style={{ color: COLORS.text.light }}>
              {metric.label}
            </p>
            <div className="flex items-end justify-between">
              <p className="font-bold text-sm" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
                {metric.value}
              </p>
              <span className="text-xs font-semibold px-2 py-1 rounded" style={{ backgroundColor: metric.color, color: COLORS.primary }}>
                {metric.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-8">
        <PieChart title="Market Share by Association" data={pieData} />
        <LineChart
          title="Monthly Sales Trend (2026)"
          points={linePoints}
          yAxisLabels={['0', '400', '800', '1,200', '1,600']}
          subtitle="Sales Volume in MT"
        />
      </div>
    </div>
  )
}
