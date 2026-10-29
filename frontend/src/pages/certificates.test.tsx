import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Providers, signInAs } from '../tests/providers'
import Dashboard from './Dashboard'
import CertificateVerify from './CertificateVerify'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

function openCertificates() {
  signInAs('MEMBER')
  render(<Dashboard />, { wrapper: Providers })
  click(/^Profile/)
  click('Certificates')
}

afterEach(() => vi.restoreAllMocks())

describe('member certificates', () => {
  it('lists both certificates, valid ones first, with their numbers', () => {
    openCertificates()
    expect(screen.getByText('Certificate of Membership')).toBeInTheDocument()
    expect(screen.getByText('Certificate of Clearance')).toBeInTheDocument()
    expect(screen.getByText(/TCTA-CERT-2026-00026 · Issued/)).toBeInTheDocument()
    expect(screen.getAllByText('Valid')).toHaveLength(2)
  })

  it('shows a certificate in the company’s name with a QR code to the Verify page', async () => {
    openCertificates()
    click('View', 1)
    const dialog = screen.getByRole('dialog', { name: 'Certificate of Membership' })
    const art = within(dialog).getByRole('img', { name: 'Certificate of Membership for Coastal Cashew Traders Ltd' })
    expect(art).toHaveTextContent('CERTIFICATE')
    expect(art).toHaveTextContent('OF MEMBERSHIP')
    expect(art).toHaveTextContent('Coastal Cashew Traders Ltd')
    expect(art).toHaveTextContent('CERTIFICATE NO. TCTA-CERT-2026-00025')
    await vi.waitFor(() => expect(art.querySelector('img')?.getAttribute('src')).toMatch(/^data:image\/svg\+xml/))
  })

  it('prints only the certificate for Download PDF, then tidies up', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    openCertificates()
    click('Download PDF')

    await vi.waitFor(() => expect(print).toHaveBeenCalledTimes(1))
    expect(document.body).toHaveClass('printing-certificate')
    expect(document.title).toMatch(/^Certificate of (Membership|Clearance) TCTA-CERT-/)
    act(() => {
      window.dispatchEvent(new Event('afterprint'))
    })
    expect(document.body).not.toHaveClass('printing-certificate')
    expect(document.querySelector('.certificate-print')).toBeNull()
  })
})

describe('verifying a certificate', () => {
  const openVerify = (path = '/verify') =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <CertificateVerify />
      </MemoryRouter>,
    )

  it('checks the number a QR code brings and says it is valid', async () => {
    openVerify('/verify?number=TCTA-CERT-2026-00025')
    expect(await screen.findByText('Certificate Verified ✓')).toBeInTheDocument()
    expect(screen.getByText('Coastal Cashew Traders Ltd')).toBeInTheDocument()
    expect(screen.getByText('VALID')).toBeInTheDocument()
  })

  it('says why a genuine certificate is no longer valid', async () => {
    openVerify()
    fireEvent.change(screen.getByLabelText('Enter Certificate Number'), { target: { value: 'tcta-cert-2026-00031' } })
    fireEvent.click(screen.getByRole('button', { name: 'Verify' }))
    expect(await screen.findByText('Certificate Not Valid')).toBeInTheDocument()
    expect(screen.getByText(/The membership is suspended\./)).toBeInTheDocument()
  })

  it('reports a number that does not exist', async () => {
    openVerify()
    fireEvent.change(screen.getByLabelText('Enter Certificate Number'), { target: { value: 'TCTA-CERT-2026-99999' } })
    fireEvent.click(screen.getByRole('button', { name: 'Verify' }))
    expect(await screen.findByText('Certificate Not Found')).toBeInTheDocument()
  })
})
