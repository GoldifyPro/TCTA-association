export default function SalesCatalogueSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Sales Catalogue</h1>

      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#1B3D2B', color: 'white' }}>
              <th className="px-6 py-3 text-left text-sm font-semibold">Product Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Grade</th>
              <th className="px-6 py-3 text-right text-sm font-semibold">Price (TZS)</th>
              <th className="px-6 py-3 text-right text-sm font-semibold">Available Qty</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', price: '8,500', qty: '2,450 MT', status: 'Available' },
              { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', price: '12,000', qty: '1,200 MT', status: 'Available' },
              { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', price: '18,000', qty: '450 MT', status: 'Available' },
              { name: 'Whole Cashew Kernels', category: 'Premium', grade: 'W180', price: '15,500', qty: '850 MT', status: 'Available' },
              { name: 'Cashew Pieces', category: 'By-products', grade: 'Standard', price: '4,200', qty: '3,100 MT', status: 'Available' },
              { name: 'Broken Cashew Kernels', category: 'By-products', grade: 'Grade B', price: '3,800', qty: '2,800 MT', status: 'Available' },
            ].map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.name}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.category}</td>
                <td className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.grade}</td>
                <td className="px-6 py-4 text-sm text-right font-medium" style={{ color: '#1A1714' }}>{item.price}</td>
                <td className="px-6 py-4 text-sm text-right" style={{ color: '#746C64' }}>{item.qty}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
