import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CatalogueProduct } from '../../../api/types'
import { PRODUCT_STATUS_LABELS, formatNumber, formatTonnes } from '../../../lib/format'
import { PRODUCT_STATUS_STYLES } from '../../../lib/productStatus'

function SalesCatalogueView({ items }: { items: CatalogueProduct[] }) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ fontFamily: 'Lora, Georgia, serif', color: '#1B3D2B' }}>Sales Catalogue</h1>

      <div className="overflow-x-auto">
        <table className="w-full stack-table" style={{ borderCollapse: 'collapse' }}>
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
            {items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td data-label="Product Name" className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.name}</td>
                <td data-label="Category" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.category}</td>
                <td data-label="Grade" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.grade}</td>
                <td data-label="Price (TZS)" className="px-6 py-4 text-sm text-right font-medium" style={{ color: '#1A1714' }}>{formatNumber(item.pricePerKg)}</td>
                <td data-label="Available Qty" className="px-6 py-4 text-sm text-right" style={{ color: '#746C64' }}>{formatTonnes(item.availableTonnes)}</td>
                <td data-label="Status" className="px-6 py-4 text-sm">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={PRODUCT_STATUS_STYLES[item.status]}>
                    {PRODUCT_STATUS_LABELS[item.status]}
                  </span>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm" style={{ color: '#746C64' }}>The catalogue is empty for now.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function SalesCatalogueSection() {
  return <Loaded resource={RESOURCES.products}>{items => <SalesCatalogueView items={items} />}</Loaded>
}
