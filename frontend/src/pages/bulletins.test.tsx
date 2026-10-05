import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Bulletins from './Bulletins'
import Dashboard from './Dashboard'

// These tests share the sample bulletins: the public reads them, then an admin writes one.

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

describe('market bulletins', () => {
  it('lists published bulletins on the website with their PDFs, without drafts', () => {
    render(<MemoryRouter><Bulletins /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1, name: 'Market Bulletins' })).toBeInTheDocument()
    expect(screen.getByText('Issue 12 · September 2026')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Open Bulletin (PDF)' }).length).toBe(3)
    expect(screen.queryByText('October bulletin (draft)')).not.toBeInTheDocument()
  })

  it('lets an admin draft a bulletin from the auction results and publish it', async () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Marketing Bulletins/)
    click('+ New Bulletin')
    const dialog = screen.getByRole('dialog', { name: 'New Bulletin' })
    expect(within(dialog).getByRole('button', { name: 'Publish' })).toBeDisabled()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Draft from auction data' }))
    expect(await within(dialog).findByRole('status')).toHaveTextContent('Filled from the auction results')
    expect((within(dialog).getByLabelText('Title (required)') as HTMLInputElement).value).toMatch(/^Cashew auctions: season \d{4}\/\d{2} so far$/)
    expect((within(dialog).getByLabelText('Summary for the bulletin list (required)') as HTMLTextAreaElement).value).toMatch(/auctions sold [\d,]+ tonnes/)

    fireEvent.change(within(dialog).getByLabelText('Issue number'), { target: { value: '14' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText(/Cashew auctions: season/).closest('div.rounded-lg')).toHaveTextContent('Published')
  })

  it('shows members the published bulletin, with its text under Read More', () => {
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click(/^Marketing Bulletin/)
    const card = screen.getByText(/Cashew auctions: season/).closest('div.rounded-lg') as HTMLElement
    expect(within(card).getByText(/Issue 14/)).toBeInTheDocument()
    fireEvent.click(within(card).getByRole('button', { name: 'Read More' }))
    expect(within(card).getByText(/By union:/)).toBeInTheDocument()
  })
})
