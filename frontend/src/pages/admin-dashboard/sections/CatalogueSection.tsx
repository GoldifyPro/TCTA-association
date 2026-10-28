import { useState } from 'react'
import { ResourceStatus } from '../../../components/Loaded'
import { RESOURCES } from '../../../api/resources'
import type { CatalogueProduct } from '../../../api/types'
import { useResource } from '../../../api/useResource'
import { PRODUCT_STATUS_LABELS, formatNumber, formatTonnes } from '../../../lib/format'
import ProductModal from '../ProductModal'
import { PRODUCT_STATUS_STYLES } from '../../../lib/productStatus'

function CatalogueView({ items, onChanged }: { items: CatalogueProduct[]; onChanged: () => void }) {
  // The product being edited, 'new' while adding one, or null.
  const [editing, setEditing] = useState<CatalogueProduct | 'new' | null>(null)
  const categories = [...new Set(items.map(item => item.category))].sort()
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          Manage Sales Catalogue
        </h2>
        <button onClick={() => setEditing('new')} className="px-5 py-2.5 rounded text-sm font-semibold text-white" style={{ backgroundColor: '#1B3D2B' }}>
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
              <th className="px-6 py-3"><span className="sr-only">Actions</span></th>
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
                <td data-label="" className="px-6 py-4 text-right">
                  <button
                    onClick={() => setEditing(item)}
                    aria-label={`Edit ${item.name}`}
                    className="px-3 py-1.5 rounded text-xs font-semibold"
                    style={{ border: '1px solid #1B3D2B', color: '#1B3D2B' }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-sm" style={{ color: '#746C64' }}>
                  No products yet. Add the first one with + Add Product.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {editing && (
        <ProductModal product={editing === 'new' ? null : editing} categories={categories} onSaved={onChanged} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}

export default function CatalogueSection() {
  const state = useResource(RESOURCES.adminProducts)
  return (
    <ResourceStatus state={state} onRetry={state.reload}>
      {items => <CatalogueView items={items} onChanged={state.refresh} />}
    </ResourceStatus>
  )
}
