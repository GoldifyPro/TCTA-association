import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Contact from './Contact'

// These tests share the sample messages: a visitor writes, then an admin handles it.

describe('contact form and Messages', () => {
  it('sends a message from the Contact page', async () => {
    render(<MemoryRouter><Contact /></MemoryRouter>)
    const form = screen.getByRole('button', { name: 'Send Message' }).closest('form') as HTMLElement
    const [name, email] = within(form).getAllByRole('textbox')
    fireEvent.change(name, { target: { value: 'Halima Omari' } })
    fireEvent.change(email, { target: { value: 'halima@example.com' } })
    fireEvent.change(within(form).getByRole('combobox'), { target: { value: 'MEMBER_SUPPORT' } })
    fireEvent.change(within(form).getByPlaceholderText('Your message...'), { target: { value: 'My claim needs an update.' } })
    fireEvent.submit(form)

    expect(await screen.findByText('Message Sent')).toBeInTheDocument()
  })

  it('shows the new message to admins, counted in the menu, and marks it handled', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    const menuItem = screen.getAllByRole('button', { name: /^Messages/ })[0]
    expect(menuItem).toHaveTextContent('2')
    fireEvent.click(menuItem)

    const card = screen.getByText('Halima Omari').closest('div.rounded-lg') as HTMLElement
    expect(within(card).getByText('Member Support')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Reply by Email' })).toHaveAttribute('href', expect.stringContaining('mailto:halima@example.com'))

    fireEvent.change(within(card).getByPlaceholderText('e.g. Called back on Monday'), { target: { value: 'Replied by email' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Mark as Handled' }))
    await waitFor(() => expect(screen.queryByText('Halima Omari')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /^Handled \(/ }))
    const handled = screen.getByText('Halima Omari').closest('div.rounded-lg') as HTMLElement
    expect(within(handled).getByDisplayValue('Replied by email')).toBeInTheDocument()
    expect(within(handled).getByText(/Handled by/)).toBeInTheDocument()
  })
})
