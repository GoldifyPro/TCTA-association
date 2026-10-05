import { useEffect, useState } from 'react'
import { isLive } from '../config'
import { mockPaymentSettings } from '../mocks/applications'
import { getPaymentInstructions } from './payments'
import type { PaymentInstructions } from './types'

/**
 * The membership fees from Admin › Settings › Payment Details, for the public pages, so they always
 * match the Payment page. null while loading or if the server can't be reached; sample data shows at once.
 */
export function useFees(): PaymentInstructions | null {
  const live = isLive('applications')
  const [fees, setFees] = useState<PaymentInstructions | null>(() => (live ? null : mockPaymentSettings()))

  useEffect(() => {
    if (!live) return
    const controller = new AbortController()
    getPaymentInstructions(controller.signal).then(setFees, () => {
      // Leave the dashes: the fees are shown again on the Payment page once an application is approved.
    })
    return () => controller.abort()
  }, [live])

  return fees
}
