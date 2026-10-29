import type { Certificate, CertificateKind } from '../api/types'
import { verifyLink } from '../api/certificates'
import { formatDateLong } from './format'

export const CERTIFICATE_KIND_LABELS: Record<CertificateKind, string> = {
  MEMBERSHIP: 'Certificate of Membership',
  CLEARANCE: 'Certificate of Clearance',
}

/** The sentence under the member's name. */
export function certificateWording(certificate: Certificate): string {
  return certificate.kind === 'MEMBERSHIP'
    ? 'for being duly registered and accepted as a member of the Tanzania Cashew Exporters Association (TCTA), ' +
        `entitled to the rights and privileges of membership. Member since ${formatDateLong(certificate.memberSince)}.`
    : 'for being a member in good standing of the Tanzania Cashew Exporters Association (TCTA), having paid the ' +
        `annual membership fee in full. This clearance is valid until ${formatDateLong(certificate.validUntil)}.`
}

/** The QR code printed on a certificate (an SVG data URL), leading to the Verify page with its number. */
export async function certificateQrCode(number: string): Promise<string> {
  const { toString } = await import('qrcode')
  const svg = await toString(verifyLink(number), { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#163F33', light: '#FFFFFF' } })
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
