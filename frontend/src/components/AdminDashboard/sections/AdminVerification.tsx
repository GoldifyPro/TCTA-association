import { COLORS } from '../../../constants/theme'
import { Button } from '../../shared/Button'
import { Card } from '../../shared/Card'

interface VerificationItem {
  id: string
  name: string
  documents: string
  status: 'verified' | 'pending'
  date: string
}

const SAMPLE_VERIFICATION: VerificationItem[] = [
  { id: 'TCTA-MEM-2026-00025', name: 'Coastal Cashew Traders', documents: '5/5', status: 'verified', date: '18 Sep 2026' },
  { id: 'TCTA-MEM-2026-00024', name: 'Premium Foods Inc', documents: '4/5', status: 'pending', date: 'Awaiting' },
  { id: 'TCTA-MEM-2026-00023', name: 'Global Traders Ltd', documents: '5/5', status: 'verified', date: '15 Sep 2026' },
]

export function AdminVerification() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
        Trader Details & Document Verification
      </h2>

      <div className="space-y-4">
        {SAMPLE_VERIFICATION.map((item) => (
          <Card key={item.id} hover>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* Left Side */}
              <div className="flex-1">
                <p className="text-xs font-semibold mb-1" style={{ color: COLORS.gold }}>
                  {item.id}
                </p>
                <h3 className="text-sm font-bold mb-2" style={{ color: COLORS.primary }}>
                  {item.name}
                </h3>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <span style={{ color: COLORS.text.light }}>Documents:</span>
                    <p style={{ color: COLORS.text.dark }} className="font-medium">
                      {item.documents}
                    </p>
                  </div>
                  <div>
                    <span style={{ color: COLORS.text.light }}>Status:</span>
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold inline-block"
                      style={{
                        backgroundColor: item.status === 'verified' ? '#C9E5D4' : '#FAF0D4',
                        color: COLORS.primary,
                      }}
                    >
                      {item.status === 'verified' ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: COLORS.text.light }}>Date:</span>
                    <p style={{ color: COLORS.text.dark }}>{item.date}</p>
                  </div>
                </div>
              </div>

              {/* Right Side - Action Button */}
              <Button
                variant={item.status === 'verified' ? 'secondary' : 'primary'}
                size="md"
              >
                {item.status === 'verified' ? 'View' : 'Review'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
