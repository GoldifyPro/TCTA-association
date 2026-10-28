import { useState } from 'react'
import { ApiError } from '../../api/client'
import { deleteProduct, saveProduct } from '../../api/catalogue'
import type { ProductFields } from '../../api/catalogue'
import type { CatalogueProduct, ProductStatus } from '../../api/types'
import Field from '../../components/Field'
import Modal from '../../components/Modal'
import { PRODUCT_STATUS_LABELS } from '../../lib/format'
import { fieldClass, fieldStyle } from '../../lib/form'

const EMPTY: ProductFields = { name: '', category: '', grade: '', pricePerKg: 0, availableTonnes: 0, status: 'AVAILABLE' }

/** Add a Sales Catalogue product (`product` null) or edit / delete one. */
export default function ProductModal({
  product,
  categories,
  onSaved,
  onClose,
}: {
  product: CatalogueProduct | null
  /** Categories already used, offered as suggestions. */
  categories: string[]
  onSaved: () => void
  onClose: () => void
}) {
  const [form, setForm] = useState<ProductFields>(product ? { ...product } : EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const set = <K extends keyof ProductFields>(key: K, value: ProductFields[K]) => setForm({ ...form, [key]: value })
  const number = (text: string) => Number(text.replace(/[^\d.]/g, '')) || 0
  const complete = form.name.trim() && form.category.trim() && form.pricePerKg > 0

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError('')
    try {
      await action()
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.')
      setBusy(false)
    }
  }

  return (
    <Modal label={product ? `Edit ${product.name}` : 'Add Product'} onClose={onClose}>
      <div className="p-8">
        <h2 className="text-xl font-bold mb-6" style={{ color: '#1B3D2B', fontFamily: 'Lora, Georgia, serif' }}>
          {product ? 'Edit Product' : 'Add Product'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Product name" wide>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Whole Cashew Kernels" className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Category">
            <input value={form.category} onChange={e => set('category', e.target.value)} list="product-categories" placeholder="e.g. Processed" className={fieldClass} style={fieldStyle} />
            <datalist id="product-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Grade">
            <input value={form.grade} onChange={e => set('grade', e.target.value)} placeholder="e.g. W320" className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Price (TZS per kg)">
            <input inputMode="numeric" value={form.pricePerKg || ''} onChange={e => set('pricePerKg', Math.round(number(e.target.value)))} className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Available quantity (tonnes)">
            <input inputMode="decimal" value={form.availableTonnes || ''} onChange={e => set('availableTonnes', number(e.target.value))} className={fieldClass} style={fieldStyle} />
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={e => set('status', e.target.value as ProductStatus)} className={fieldClass} style={fieldStyle}>
              {(Object.keys(PRODUCT_STATUS_LABELS) as ProductStatus[]).map(status => (
                <option key={status} value={status}>{PRODUCT_STATUS_LABELS[status]}</option>
              ))}
            </select>
          </Field>
        </div>
        {error && <div role="alert" className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}>{error}</div>}
      </div>
      <div className="p-6 flex flex-wrap items-center justify-end gap-3" style={{ borderTop: '1px solid #E0D8CE' }}>
        {product && (
          <span className="mr-auto">
            {confirmingDelete ? (
              <span className="flex items-center gap-2 text-sm">
                Delete this product?
                <button onClick={() => run(() => deleteProduct(product.id))} disabled={busy} className="px-3 py-1.5 rounded text-white font-semibold" style={{ backgroundColor: '#991B1B' }}>Delete</button>
                <button onClick={() => setConfirmingDelete(false)} className="px-3 py-1.5 rounded" style={{ border: '1px solid #E0D8CE' }}>Keep</button>
              </span>
            ) : (
              <button onClick={() => setConfirmingDelete(true)} className="px-4 py-2.5 rounded text-sm font-semibold" style={{ border: '1px solid #991B1B', color: '#991B1B' }}>Delete…</button>
            )}
          </span>
        )}
        <button onClick={onClose} className="px-5 py-2.5 rounded text-sm" style={{ border: '1px solid #E0D8CE', color: '#3D3830' }}>Cancel</button>
        <button
          onClick={() => run(() => saveProduct(product?.id ?? null, { ...form, name: form.name.trim(), category: form.category.trim(), grade: form.grade.trim() }))}
          disabled={busy || !complete}
          className="px-5 py-2.5 rounded text-white text-sm font-semibold"
          style={{ backgroundColor: '#1B3D2B', opacity: busy || !complete ? 0.5 : 1 }}
        >
          {busy ? 'Saving…' : product ? 'Save' : 'Add Product'}
        </button>
      </div>
    </Modal>
  )
}
