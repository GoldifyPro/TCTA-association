import type { CSSProperties } from 'react'
import type { ApplicationStatus } from '../../api/types'

/** The status pill's colours, the same on the application cards and in the document viewer. */
export const STATUS_STYLES: Record<ApplicationStatus, CSSProperties> = {
  SUBMITTED: { backgroundColor: '#FAF0D4', color: '#6B4E0E' },
  APPROVED: { backgroundColor: '#C9E5D4', color: '#1B3D2B' },
  ACTIVATED: { backgroundColor: '#1B3D2B', color: 'white' },
  REJECTED: { backgroundColor: '#FEE2E2', color: '#991B1B' },
}
