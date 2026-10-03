import { COLORS } from '../../../constants/theme'
import { SAMPLE_COOPERATIVE_UNIONS } from '../../../data/sampleAdminData'
import { Button } from '../../shared/Button'
import { Card } from '../../shared/Card'

export function AdminUnions() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Cooperative Unions
        </h2>
        <Button variant="primary" size="md">+ Add Union</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_COOPERATIVE_UNIONS.map((union, i) => (
          <Card key={i} hover shadow="sm">
            <div style={{ textAlign: 'center' }}>
              {/* Logo Circle */}
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto text-2xl font-bold text-white"
                style={{ backgroundColor: COLORS.gold }}
              >
                {union.name.charAt(0)}
              </div>

              {/* Name */}
              <h3 className="text-sm font-bold mb-3" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
                {union.name} LMT
              </h3>

              {/* Details */}
              <div className="space-y-2 mb-4">
                <div>
                  <p className="text-xs" style={{ color: COLORS.text.light }}>
                    Location
                  </p>
                  <p className="text-xs font-semibold" style={{ color: COLORS.text.dark }}>
                    {union.location}
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: COLORS.text.light }}>
                    Members
                  </p>
                  <p className="text-xs font-semibold" style={{ color: COLORS.primary }}>
                    {union.members}
                  </p>
                </div>
              </div>

              {/* Button */}
              <Button variant="primary" size="sm" fullWidth>
                View Details
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
