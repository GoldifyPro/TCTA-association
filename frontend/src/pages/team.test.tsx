import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Team from './Team'

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

describe('team page', () => {
  it('shows the posts from the Team list, with initials until a photo is added', () => {
    render(<MemoryRouter><Team /></MemoryRouter>)
    expect(screen.getByText('Chairperson')).toBeInTheDocument()
    expect(screen.getByText('Communications')).toBeInTheDocument()
    expect(screen.queryByText('[Chairperson Name]')).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument() // no stock photos of strangers
  })

  it('lets an admin name the Secretary, who then signs certificates', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click('Team Page')
    const leadership = await screen.findByRole('list', { name: 'Leadership Council' })
    expect(within(leadership).getAllByText('Name not set')).toHaveLength(3)

    fireEvent.click(within(leadership).getByRole('button', { name: 'Edit General Secretary' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit General Secretary' })
    fireEvent.change(within(dialog).getByLabelText(/^Name/), { target: { value: 'Juma Mohamed' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(leadership).findByText('Juma Mohamed')).toBeInTheDocument()
    expect(within(leadership).getByText(/General Secretary · Signs certificates as Secretary/)).toBeInTheDocument()
  })
})
