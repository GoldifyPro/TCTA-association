import { isLive } from '../config'
import { mockVerifyCertificate } from '../mocks/certificates'
import { ApiError, apiRequest } from './client'
import type { Certificate } from './types'

/** The public Verify page: the certificate with this number, or null if there is none. Follows `certificates`. */
export async function verifyCertificate(number: string): Promise<Certificate | null> {
  const wanted = number.trim().toUpperCase()
  if (!isLive('certificates')) return mockVerifyCertificate(wanted)
  try {
    return await apiRequest<Certificate>(`/certificates/verify/${encodeURIComponent(wanted)}/`, { auth: false })
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

/** Where a certificate's QR code leads: the Verify page with its number filled in. */
export const verifyLink = (number: string) => `${window.location.origin}/verify?number=${encodeURIComponent(number)}`
