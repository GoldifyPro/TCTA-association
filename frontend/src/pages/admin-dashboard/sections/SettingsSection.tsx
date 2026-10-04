import PaymentSettingsCard from '../PaymentSettingsCard'

export default function SettingsSection() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
        Settings
      </h2>
      <div className="space-y-6">
        <PaymentSettingsCard />

        <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
          <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>General Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span style={{ color: '#746C64' }}>Organization Name</span>
              <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Edit
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: '#746C64' }}>Contact Email</span>
              <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Edit
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: '#746C64' }}>Phone Number</span>
              <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Edit
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-8 bg-white" style={{ border: '1px solid #E0D8CE' }}>
          <h3 className="text-lg font-bold mb-6" style={{ color: '#1B3D2B' }}>Email Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span style={{ color: '#746C64' }}>SMTP Configuration</span>
              <button className="text-sm px-3 py-1 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Configure
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
