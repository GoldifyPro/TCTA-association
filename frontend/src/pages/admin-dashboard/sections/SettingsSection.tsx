import EmailSettingsCard from '../EmailSettingsCard'
import MembersGroupCard from '../MembersGroupCard'
import PaymentSettingsCard from '../PaymentSettingsCard'
import SiteSettingsCard from '../SiteSettingsCard'

export default function SettingsSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Settings
      </h2>
      <div className="space-y-6">
        <PaymentSettingsCard />
        <SiteSettingsCard />
        <MembersGroupCard />
        <EmailSettingsCard />
      </div>
    </div>
  )
}
