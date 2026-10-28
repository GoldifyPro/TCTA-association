import type { CSSProperties } from 'react'
import type { ProductStatus } from '../api/types'

/** The Sales Catalogue status pill's colours, the same for admins and members. */
export const PRODUCT_STATUS_STYLES: Record<ProductStatus, CSSProperties> = {
  AVAILABLE: { backgroundColor: '#C9E5D4', color: '#1B3D2B' },
  OUT_OF_STOCK: { backgroundColor: '#F1EEE9', color: '#6B635B' },
}
