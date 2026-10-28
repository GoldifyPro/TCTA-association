import { isLive } from '../config'
import { mockDeleteProduct, mockSaveProduct } from '../mocks/market'
import { apiRequest } from './client'
import type { CatalogueProduct } from './types'

// Admins keep the Sales Catalogue; writes follow `adminProducts`.

export type ProductFields = Omit<CatalogueProduct, 'id'>

/** Adds a product (`id` null) or saves changes to one. */
export function saveProduct(id: number | null, fields: ProductFields): Promise<CatalogueProduct> {
  if (!isLive('adminProducts')) return Promise.resolve().then(() => mockSaveProduct(id, fields))
  return id === null
    ? apiRequest<CatalogueProduct>('/catalogue/', { method: 'POST', body: fields })
    : apiRequest<CatalogueProduct>(`/catalogue/${id}/`, { method: 'PATCH', body: fields })
}

export async function deleteProduct(id: number): Promise<void> {
  if (!isLive('adminProducts')) return mockDeleteProduct(id)
  await apiRequest(`/catalogue/${id}/`, { method: 'DELETE' })
}
