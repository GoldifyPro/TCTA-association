import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Dashboard from './Dashboard'
import Events from './Events'

// These tests share the sample events: the public reads them, then an admin adds one.

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

describe('Events on the website', () => {
  it('lists upcoming events and exhibitions, then past ones, without drafts', () => {
    render(<MemoryRouter><Events /></MemoryRouter>)
    expect(screen.getByText('Tanzania Cashew Industry Convention 2026')).toBeInTheDocument()
    expect(screen.getByText('Global Nuts & Dried Fruits Expo')).toBeInTheDocument()
    expect(screen.queryByText('Grading workshop (draft)')).not.toBeInTheDocument()

    const past = screen.getByRole('heading', { name: 'Past Events' }).parentElement as HTMLElement
    expect(within(past).getByText('Mtwara Regional Business Expo 2025')).toBeInTheDocument()
    expect(screen.getAllByText('Date to be confirmed').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Registration open').length).toBe(1)
  })
})

describe('admins managing events', () => {
  function openAdminEvents() {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Exhibitions/)
  }

  it('adds an exhibition and publishes it, then members see it', async () => {
    openAdminEvents()
    expect(screen.getByRole('heading', { name: 'Events & Exhibitions' })).toBeInTheDocument()
    click('+ Add Event')
    const dialog = screen.getByRole('dialog', { name: 'Add Event' })
    expect(within(dialog).getByRole('button', { name: 'Publish' })).toBeDisabled()

    fireEvent.change(within(dialog).getByLabelText('Title (required)'), { target: { value: 'Cashew Week Expo' } })
    fireEvent.change(within(dialog).getByLabelText('Type'), { target: { value: 'EXHIBITION' } })
    fireEvent.change(within(dialog).getByLabelText('Location (required)'), { target: { value: 'Arusha' } })
    fireEvent.change(within(dialog).getByLabelText('Start date (required)'), { target: { value: '2099-03-10' } })
    fireEvent.change(within(dialog).getByLabelText('End date (for events over several days)'), { target: { value: '2099-03-01' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('The end date cannot be before the start date.')

    fireEvent.change(within(dialog).getByLabelText('End date (for events over several days)'), { target: { value: '2099-03-12' } })
    fireEvent.change(within(dialog).getByLabelText('TCTA booth or stand'), { target: { value: 'Stand 7' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    const card = screen.getByText('Cashew Week Expo').closest('div.rounded-lg') as HTMLElement
    expect(within(card).getByText('Published')).toBeInTheDocument()
    expect(within(card).getByText('10-12 Mar 2099')).toBeInTheDocument()
  })

  it('shows members every published event under Exhibitions', () => {
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click(/^Exhibitions/)
    expect(screen.getByRole('heading', { name: 'Events & Exhibitions' })).toBeInTheDocument()
    const card = screen.getByText('Cashew Week Expo').closest('div.rounded-lg') as HTMLElement
    expect(within(card).getByText('Stand 7')).toBeInTheDocument()
    expect(screen.getByText('TCTA Member Assembly: 2026 Season Opening')).toBeInTheDocument()
    expect(screen.queryByText('Grading workshop (draft)')).not.toBeInTheDocument()
  })
})
