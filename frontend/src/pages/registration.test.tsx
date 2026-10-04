import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Providers } from '../tests/providers'
import { AppProvider } from '../AppContext'
import Registration from './Registration'
import { applicationFormData } from '../api/applications'
import type { RegFormData } from '../types'

const COMPANY = ['Coastal Cashew Traders Ltd', 'BRELA-123', 'TIN-456', 'Mtwara', '+255 654 321 098', 'info@coastal.co.tz']

function fillTextboxes(values: string[]) {
  screen.getAllByRole('textbox').forEach((box, i) => fireEvent.change(box, { target: { value: values[i] ?? '' } }))
}

function renderAtDocumentsStep() {
  const utils = render(<AppProvider><Registration /></AppProvider>, { wrapper: Providers })
  fillTextboxes(COMPANY)
  fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))
  fillTextboxes(['Ahmed Hassan', '+255 700 000 001'])
  fireEvent.click(screen.getByRole('button', { name: /^Next: Documents/ }))
  return utils
}

function chooseFile(container: HTMLElement, file: File) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement
  fireEvent.change(input, { target: { files: [file] } })
}

const pdf = (name: string, bytes = 1024) => new File([new Uint8Array(bytes)], name, { type: 'application/pdf' })

describe('registration steps', () => {
  it('will not move on until the required company details are filled in', () => {
    render(<AppProvider><Registration /></AppProvider>, { wrapper: Providers })

    fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please fill in: Company Name, BRELA Registration Number, TIN Number')
    expect(screen.getByText('Step 1 — Company Information')).toBeInTheDocument()

    fillTextboxes([...COMPANY.slice(0, 5), 'not-an-email'])
    fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid company email address.')
  })

  it('needs complete directors and the four required documents', () => {
    render(<AppProvider><Registration /></AppProvider>, { wrapper: Providers })
    fillTextboxes(COMPANY)
    fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))

    fillTextboxes(['Ahmed Hassan', ''])
    fireEvent.click(screen.getByRole('button', { name: /^Next: Documents/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Every director needs a full name and a contact number.')

    fillTextboxes(['Ahmed Hassan', '+255 700 000 001'])
    fireEvent.click(screen.getByRole('button', { name: /^Next: Documents/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Next: Review/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please upload all four required documents.')
  })

  it('takes an optional director photo, refusing non-images', () => {
    render(<AppProvider><Registration /></AppProvider>, { wrapper: Providers })
    fillTextboxes(COMPANY)
    fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))
    const photoInput = screen.getByLabelText('Director 1 photo')

    fireEvent.change(photoInput, { target: { files: [pdf('photo.pdf')] } })
    expect(screen.getByRole('alert')).toHaveTextContent('Only JPEG or PNG photos are accepted.')

    fireEvent.change(photoInput, { target: { files: [new File(['x'], 'ahmed.jpg', { type: 'image/jpeg' })] } })
    expect(screen.getByText('📷 ahmed.jpg')).toBeInTheDocument()
  })
})

describe('registration documents', () => {
  it('keeps the chosen file and shows its name', () => {
    const { container } = renderAtDocumentsStep()
    fireEvent.click(screen.getAllByRole('button', { name: 'Upload' })[0])
    chooseFile(container, pdf('brela-certificate.pdf'))

    expect(screen.getByText('brela-certificate.pdf')).toBeInTheDocument()
    expect(screen.getByText('Uploaded ✓')).toBeInTheDocument()
  })

  it('rejects files over 10MB and unsupported types', () => {
    const { container } = renderAtDocumentsStep()
    fireEvent.click(screen.getAllByRole('button', { name: 'Upload' })[0])

    chooseFile(container, pdf('huge.pdf', 10 * 1024 * 1024 + 1))
    expect(screen.getByRole('alert')).toHaveTextContent('larger than 10MB')

    chooseFile(container, new File(['x'], 'notes.docx'))
    expect(screen.getByRole('alert')).toHaveTextContent('Only PDF, JPEG or PNG')
    expect(screen.queryByText('Uploaded ✓')).not.toBeInTheDocument()
  })

  it('removes an uploaded document', () => {
    const { container } = renderAtDocumentsStep()
    fireEvent.click(screen.getAllByRole('button', { name: 'Upload' })[0])
    chooseFile(container, pdf('tin.pdf'))
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(screen.queryByText('tin.pdf')).not.toBeInTheDocument()
  })
})

describe('application form data', () => {
  it('sends company fields in snake_case, directors as JSON and one file per document', () => {
    const cert = pdf('cert.pdf')
    const id = pdf('id.pdf')
    const data: RegFormData = {
      companyName: 'Coastal Cashew Traders Ltd',
      brelaNumber: '123',
      tinNumber: '456',
      location: 'Mtwara',
      contactPhone: '+255 700',
      contactEmail: 'info@coastal.tz',
      directors: [{ name: 'Ahmed', contact: '+255 701' }, { name: '', contact: '' }],
      docs: { cert: 'cert.pdf', dirId: 'id.pdf' },
      files: { cert, dirId: id },
    }

    const form = applicationFormData(data)

    expect(form.get('company_name')).toBe('Coastal Cashew Traders Ltd')
    expect(form.get('contact_email')).toBe('info@coastal.tz')
    expect(JSON.parse(form.get('directors') as string)).toEqual([{ name: 'Ahmed', contact: '+255 701' }])
    expect((form.get('doc_cert') as File).name).toBe('cert.pdf')
    expect((form.get('doc_dir_id') as File).name).toBe('id.pdf')
  })
})
