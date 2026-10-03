import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Providers } from '../tests/providers'
import { AppProvider } from '../AppContext'
import Registration from './Registration'
import { applicationFormData } from '../api/applications'
import type { RegFormData } from '../types'

function renderAtDocumentsStep() {
  const utils = render(<AppProvider><Registration /></AppProvider>, { wrapper: Providers })
  fireEvent.click(screen.getByRole('button', { name: /^Next: Directors/ }))
  fireEvent.click(screen.getByRole('button', { name: /^Next: Documents/ }))
  return utils
}

function chooseFile(container: HTMLElement, file: File) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement
  fireEvent.change(input, { target: { files: [file] } })
}

const pdf = (name: string, bytes = 1024) => new File([new Uint8Array(bytes)], name, { type: 'application/pdf' })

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
