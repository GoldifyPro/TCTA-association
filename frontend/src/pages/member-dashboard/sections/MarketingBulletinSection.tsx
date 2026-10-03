export default function MarketingBulletinSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Marketing Bulletin</h1>
      <div className="space-y-5">
        {[
          { id: 'MB-2026-09', title: 'September Market Update: Cashew Prices Stabilize', date: '25 Sep 2026', category: 'Market Update', content: 'Global cashew kernel prices have stabilized around the 9,500-10,000 TZS/kg range. Demand from Asian markets remains strong with increased orders from Vietnam and India for processing. Local exports are expected to increase by 15% in Q4.', status: 'Published' },
          { id: 'MB-2026-08', title: 'New Export Regulations: Documentation Requirements', date: '18 Sep 2026', category: 'Regulatory', content: 'The Tanzania Bureau of Standards has updated export documentation requirements effective October 1, 2026. All cashew shipments must now include QR-coded certificates and digital traceability records. Members are advised to prepare their documentation systems accordingly.', status: 'Published' },
          { id: 'MB-2026-07', title: 'Member Opportunity: Bulk Purchase Agreement Available', date: '10 Sep 2026', category: 'Opportunity', content: 'A major European distributor is seeking bulk cashew kernels for the 2026-2027 season. Interested members can register through the TCTA portal. Minimum order: 100 MT. Price negotiations scheduled for October 15-17, 2026 in Dar es Salaam.', status: 'Published' },
          { id: 'MB-2026-06', title: 'Quality Standards Reminder: Grade W320 Specifications', date: '05 Sep 2026', category: 'Standards', content: 'Reminder: Grade W320 cashew kernels must have moisture content below 5% and foreign matter not exceeding 2%. Recent quality checks revealed some batches failing these standards. Please review your processing procedures to ensure compliance and avoid shipment rejections.', status: 'Published' },
          { id: 'MB-2026-05', title: 'Training Alert: Post-Harvest Management Workshop', date: '28 Aug 2026', category: 'Training', content: 'Free post-harvest management training for TCTA members scheduled for September 3-5, 2026 at the TCTA Training Centre in Mtwara. Learn best practices for cashew storage, quality control, and moisture management. Lunch provided. Register at the One-Stop Centre.', status: 'Published' },
          { id: 'MB-2026-04', title: 'Currency Update: Tanzanian Shilling Trends and Impact', date: '20 Aug 2026', category: 'Market Update', content: 'The TZS has strengthened against major currencies, improving export margins for cashew traders. Current rates: 1 USD = 2,610 TZS. This trend is expected to continue through Q4 2026. Lock in favorable exchange rates with your banks now.', status: 'Published' },
        ].map((bulletin, i) => (
          <div key={i} className="bg-white rounded-lg p-6" style={{ border: '1px solid #E5E0D8' }}>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: '#F4F4F4', color: '#746C64' }}>
                    {bulletin.category}
                  </span>
                  <span className="text-xs" style={{ color: '#A09890' }}>{bulletin.date}</span>
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
                  {bulletin.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4D4540' }}>
                  {bulletin.content}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="px-3 py-1.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                  {bulletin.status}
                </span>
              </div>
            </div>
            <div className="pt-4 flex gap-2" style={{ borderTop: '1px solid #E5E0D8' }}>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Read More
              </button>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Share
              </button>
              <button className="text-xs font-semibold px-3 py-1.5 rounded" style={{ backgroundColor: '#F4F4F4', color: '#1B3D2B' }}>
                Archive
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
