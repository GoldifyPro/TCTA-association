import type { Claim } from '../api/types'

export const MOCK_CLAIMS: Claim[] = [
  {
    id: 'TCTA-CLM-2026-00001',
    memberId: 'TCTA-MEM-2026-00025',
    memberName: 'Coastal Traders',
    product: 'Raw Cashew Kernels (W240)',
    type: 'QUALITY_ISSUE',
    status: 'UNDER_REVIEW',
    description: 'Quality of cashew received did not match expected grading standards.',
    details: '',
    submittedAt: '2026-09-20',
  },
  {
    id: 'TCTA-CLM-2026-00002',
    memberId: 'TCTA-MEM-2026-00023',
    memberName: 'Global Traders',
    product: 'Roasted Cashews',
    type: 'QUANTITY_SHORTAGE',
    status: 'SUBMITTED',
    description: 'Delivered quantity was below the contracted weight.',
    details: '',
    submittedAt: '2026-09-18',
  },
  {
    id: 'TCTA-CLM-2026-00003',
    memberId: 'TCTA-MEM-2026-00024',
    memberName: 'Premium Foods',
    product: 'Cashew Pieces',
    type: 'FRAUD',
    status: 'IN_PROGRESS',
    description: 'Grading certificate supplied with the lot appears to be forged.',
    details: '',
    submittedAt: '2026-09-15',
  },
]
