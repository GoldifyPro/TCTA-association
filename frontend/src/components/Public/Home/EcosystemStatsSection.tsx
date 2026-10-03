import { COLORS, FONTS } from '../../../constants/theme'
import { Card } from '../../shared/Card'
import { ECOSYSTEM_STATS } from '../../../data/samplePublicData'

export function EcosystemStatsSection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: COLORS.gold }}>
            Key Metrics
          </p>
          <h2
            className="text-4xl font-bold leading-tight text-center"
            style={{ fontFamily: FONTS.serif, color: COLORS.primary, letterSpacing: '-0.02em' }}
          >
            Ecosystem Stats
          </h2>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ECOSYSTEM_STATS.map((stat, i) => (
            <Card key={i} hover shadow="md">
              <div className="text-center">
                {/* Icon */}
                <div
                  className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4 text-2xl"
                  style={{ backgroundColor: '#EBF4EE', color: COLORS.primary }}
                >
                  {stat.icon === 'users' && '👥'}
                  {stat.icon === 'globe' && '🌍'}
                  {stat.icon === 'checkmark' && '✓'}
                </div>

                {/* Value */}
                <p
                  className="text-5xl font-bold mb-2"
                  style={{ color: COLORS.gold, fontFamily: FONTS.serif }}
                >
                  {stat.value}
                </p>

                {/* Label */}
                <h3 className="text-lg font-bold mb-2" style={{ color: COLORS.primary }}>
                  {stat.label}
                </h3>

                {/* Description */}
                <p className="text-sm" style={{ color: COLORS.text.light }}>
                  {stat.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
