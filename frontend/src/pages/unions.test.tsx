import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Dashboard from './Dashboard'

// These tests run in order and share the sample data: the admin edits unions, then a member views them.

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

function cardOf(name: string) {
  return screen.getByRole('heading', { name: `${name} LTD` }).closest('div.rounded-lg') as HTMLElement
}

function openAdminUnions() {
  signInAs('ADMIN')
  render(<AdminDashboard />, { wrapper: Providers })
  click(/^Cooperative Unions$/)
}

describe('admin managing cooperative unions', () => {
  it('adds a union, which appears first', async () => {
    openAdminUnions()
    click('+ Add Union')
    const dialog = screen.getByRole('dialog', { name: 'Add Union' })
    const add = within(dialog).getByRole('button', { name: 'Add Union' })
    expect(add).toBeDisabled()

    fireEvent.change(within(dialog).getByPlaceholderText('e.g. TANECU'), { target: { value: 'darecu' } })
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Tandahimba, Newala'), { target: { value: 'Dar es Salaam' } })
    fireEvent.click(add)

    expect(await screen.findByRole('heading', { name: 'DARECU LTD' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('refuses a name that is already used', async () => {
    openAdminUnions()
    click('+ Add Union')
    const dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. TANECU'), { target: { value: 'Tanecu' } })
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Tandahimba, Newala'), { target: { value: 'Newala' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Union' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('A union with this name already exists.')
  })

  it('edits the member count and contacts, and hides a union from members', async () => {
    openAdminUnions()
    fireEvent.click(within(cardOf('TANECU')).getByRole('button', { name: 'View Details' }))
    const dialog = screen.getByRole('dialog', { name: 'TANECU LTD' })
    fireEvent.change(within(dialog).getByLabelText('Member AMCOS'), { target: { value: '180' } })
    fireEvent.change(within(dialog).getByLabelText('Phone'), { target: { value: '+255 700 111 222' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(within(cardOf('TANECU')).getByText('180')).toBeInTheDocument()

    fireEvent.click(within(cardOf('SIFACU')).getByRole('button', { name: 'View Details' }))
    fireEvent.click(screen.getByLabelText(/Visible to members/))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(within(cardOf('SIFACU')).getByText('Hidden from members')).toBeInTheDocument()
  })
})

describe('members viewing cooperative unions', () => {
  it('shows a union’s details and contacts', () => {
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click(/^Cooperative Unions$/)

    fireEvent.click(within(cardOf('TANECU')).getByRole('button', { name: 'View Details' }))
    const dialog = screen.getByRole('dialog', { name: 'TANECU LTD' })
    expect(within(dialog).getByText('Tandahimba and Newala Cooperative Union')).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: '+255 700 111 222' })).toHaveAttribute('href', 'tel:+255700111222')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(within(cardOf('CORECU')).getByRole('button', { name: 'View Details' }))
    expect(screen.getByText('Contact details have not been added yet.')).toBeInTheDocument()
    expect(screen.getByText('A description of this union has not been added yet.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    fireEvent.click(within(cardOf('MAMCU')).getByRole('button', { name: 'View Details' }))
    expect(screen.getByRole('link', { name: 'mamcu.or.tz' })).toHaveAttribute('href', 'https://mamcu.or.tz/')
  })
})
