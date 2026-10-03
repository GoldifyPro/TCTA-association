import { COLORS } from '../../../constants/theme'
import { Button } from '../../shared/Button'

interface Product {
  name: string
  category: string
  grade: string
  price: string
  qty: string
  status: string
}

const SAMPLE_CATALOGUE: Product[] = [
  { name: 'Raw Cashew Kernels', category: 'Raw Materials', grade: 'W320', price: '8,500', qty: '2,450 MT', status: 'Available' },
  { name: 'Roasted & Salted Kernels', category: 'Processed', grade: 'W240', price: '12,000', qty: '1,200 MT', status: 'Available' },
  { name: 'Cashew Butter', category: 'Processed', grade: 'Premium', price: '18,000', qty: '450 MT', status: 'Available' },
]

export function AdminCatalogue() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold" style={{ color: COLORS.primary, fontFamily: 'Lora, Georgia, serif' }}>
          Manage Sales Catalogue
        </h2>
        <Button variant="primary" size="md">+ Add Product</Button>
      </div>

      <div className="bg-white rounded-lg overflow-hidden" style={{ border: `1px solid ${COLORS.border}` }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: COLORS.primary, color: 'white' }}>
                <th className="px-6 py-3 text-left text-sm font-semibold">Product Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Grade</th>
                <th className="px-6 py-3 text-right text-sm font-semibold">Price (TZS)</th>
                <th className="px-6 py-3 text-right text-sm font-semibold">Available Qty</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_CATALOGUE.map((item, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.dark }}>
                    {item.name}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.light }}>
                    {item.category}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: COLORS.text.light }}>
                    {item.grade}
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-medium" style={{ color: COLORS.text.dark }}>
                    {item.price}
                  </td>
                  <td className="px-6 py-4 text-sm text-right" style={{ color: COLORS.text.light }}>
                    {item.qty}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: COLORS.primary }}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
