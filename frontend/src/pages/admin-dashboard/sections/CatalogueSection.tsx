import Loaded from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CatalogueProduct } from '../../../api/types'
import { PRODUCT_STATUS_LABELS, formatNumber, formatTonnes } from '../../../lib/format'

function CatalogueView({ items }: { items: CatalogueProduct[] }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Sales Catalogue
        </h2>
        <button className="px-5 py-2.5 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
          + Add Product
        </button>
      </div>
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
            {items.map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #E0D8CE' }}>
                <td data-label="Product Name" className="px-6 py-4 text-sm" style={{ color: '#1A1714' }}>{item.name}</td>
                <td data-label="Category" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.category}</td>
                <td data-label="Grade" className="px-6 py-4 text-sm" style={{ color: '#746C64' }}>{item.grade}</td>
                <td data-label="Price (TZS)" className="px-6 py-4 text-sm text-right font-medium" style={{ color: '#1A1714' }}>{formatNumber(item.pricePerKg)}</td>
                <td data-label="Available Qty" className="px-6 py-4 text-sm text-right" style={{ color: '#746C64' }}>{formatTonnes(item.availableTonnes)}</td>
                <td data-label="Status" className="px-6 py-4 text-sm">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#C9E5D4', color: '#1B3D2B' }}>
                    {PRODUCT_STATUS_LABELS[item.status]}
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

export default function CatalogueSection() {
  return <Loaded resource={RESOURCES.adminProducts}>{items => <CatalogueView items={items} />}</Loaded>
}
