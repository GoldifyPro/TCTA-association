import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'

// These tests share the sample staff list.

function openUsers() {
  signInAs('ADMIN')
  render(<AdminDashboard />, { wrapper: Providers })
  fireEvent.click(screen.getAllByRole('button', { name: /^User Management/ })[0])
}

const rowOf = (text: string) => screen.getByText(text).closest('tr') as HTMLElement

describe('staff accounts', () => {
  it('adds a staff user and shows the temporary password once', async () => {
    openUsers()
    fireEvent.click(screen.getByRole('button', { name: '+ Add Staff User' }))
    const dialog = screen.getByRole('dialog', { name: 'Add Staff User' })
    fireEvent.change(within(dialog).getByLabelText('First name (required)'), { target: { value: 'Neema' } })
    fireEvent.change(within(dialog).getByLabelText('Last name'), { target: { value: 'Juma' } })
    fireEvent.change(within(dialog).getByLabelText('Email (their login)'), { target: { value: 'neema@tcta.co.tz' } })
    fireEvent.change(within(dialog).getByLabelText('Role'), { target: { value: 'EDITOR' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Staff User' }))

    expect(await within(dialog).findByRole('status')).toHaveTextContent('Demo-Pass-2026')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }))
    expect(within(rowOf('Neema Juma')).getByText('Editor')).toBeInTheDocument()
  })

  it('refuses an email that is already used', async () => {
    openUsers()
    fireEvent.click(screen.getByRole('button', { name: '+ Add Staff User' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('First name (required)'), { target: { value: 'Copy' } })
    fireEvent.change(within(dialog).getByLabelText('Email (their login)'), { target: { value: 'SARAH@tcta.co.tz' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Staff User' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Another account already uses this email.')
  })

  it('revokes and restores access, but not for yourself', async () => {
    openUsers()
    expect(within(rowOf('John Mwale')).queryByRole('button', { name: 'Revoke' })).not.toBeInTheDocument()

    fireEvent.click(within(rowOf('David Khambi')).getByRole('button', { name: 'Revoke' }))
    fireEvent.click(within(rowOf('David Khambi')).getByRole('button', { name: 'Revoke access' }))
    await waitFor(() => expect(within(rowOf('David Khambi')).getByText('Revoked')).toBeInTheDocument())

    fireEvent.click(within(rowOf('David Khambi')).getByRole('button', { name: 'Restore' }))
    await waitFor(() => expect(within(rowOf('David Khambi')).getByText('Active')).toBeInTheDocument())
  })
})
