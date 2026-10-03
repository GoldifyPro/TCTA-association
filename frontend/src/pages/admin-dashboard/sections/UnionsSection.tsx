export default function UnionsSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Cooperative Unions
        </h2>
        <button className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90" style={{ backgroundColor: '#1B3D2B' }}>
          + Add Union
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { name: 'TANECU', location: 'Tandaimba, Newala', members: '450' },
          { name: 'LINDI MWAMBAO', location: 'Lindi Lulu and Kilwa', members: '380' },
          { name: 'CORECU', location: 'Pwani', members: '520' },
          { name: 'TAMCU', location: 'Tunduru', members: '310' },
          { name: 'TARECU', location: 'Tanga', members: '420' },
          { name: 'MAMCU', location: 'Mtwara Masasu', members: '560' },
          { name: 'RUNALI', location: 'Rwangwa, Nachingwea, Liwale', members: '480' },
          { name: 'SIFACU', location: 'Singida', members: '350' },
          { name: 'MOFACU', location: 'Morogoro', members: '390' },
          { name: 'KYECU', location: 'Mbeya', members: '410' },
        ].map((union, i) => (
          <div key={i} className="rounded-lg p-6" style={{ border: '1px solid #E5E0D8', backgroundColor: 'white', textAlign: 'center' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto text-2xl font-bold text-white"
              style={{ backgroundColor: '#C49228' }}
            >
              {union.name.charAt(0)}
            </div>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
              {union.name} LMT
            </h3>
            <div className="space-y-2 mb-4">
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Location</p>
                <p className="text-xs font-semibold" style={{ color: '#1A1714' }}>{union.location}</p>
              </div>
              <div>
                <p className="text-xs" style={{ color: '#746C64' }}>Members</p>
                <p className="text-xs font-semibold" style={{ color: '#1B3D2B' }}>{union.members}</p>
              </div>
            </div>
            <button className="w-full py-2 rounded text-xs font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
