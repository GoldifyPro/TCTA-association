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

    const list = () => screen.getByRole('list', { name: 'Messages' })
    fireEvent.click(within(list()).getByRole('button', { name: /Halima Omari/ }))
    const card = screen.getByRole('region', { name: 'Open message' })
    expect(within(card).getByText('Member Support')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'halima@example.com' })).toHaveAttribute('href', 'mailto:halima@example.com')
    expect(within(card).getByRole('textbox', { name: 'Reply to Halima Omari' })).toBeInTheDocument()

    fireEvent.click(within(card).getByRole('button', { name: '+ Internal note' }))
    fireEvent.change(within(card).getByPlaceholderText('e.g. Called back on Monday'), { target: { value: 'Replied by email' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Mark as handled' }))
    await waitFor(() => expect(within(list()).queryByText('Halima Omari')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /^Handled \(/ }))
    const row = within(list()).getByRole('button', { name: /Halima Omari/ })
    expect(row).toHaveTextContent('Handled')
    fireEvent.click(row)
    expect(within(screen.getByRole('region', { name: 'Open message' })).getByDisplayValue('Replied by email')).toBeInTheDocument()
  })
})
