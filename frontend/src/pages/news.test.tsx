import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { Providers, signInAs } from '../tests/providers'
import AdminDashboard from './AdminDashboard'
import Dashboard from './Dashboard'

// These tests share the sample posts: the public reads them, then an admin writes one.

const click = (name: string | RegExp, index = 0) => fireEvent.click(screen.getAllByRole('button', { name })[index])

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('News & Updates on the website', () => {
  it('lists published posts by category, without drafts', () => {
    renderAt('/news')
    expect(screen.getByText('TCTA One-Stop Centre Opens for the 2026 Cashew Season')).toBeInTheDocument()
    expect(screen.queryByText('October price movements (draft)')).not.toBeInTheDocument()

    click('Regulatory')
    expect(screen.getByText('Cashewnut Board of Tanzania: Quality Standards Update for 2026')).toBeInTheDocument()
    expect(screen.queryByText('TCTA One-Stop Centre Opens for the 2026 Cashew Season')).not.toBeInTheDocument()
  })

  it('opens the full article from Read More, and back to News', async () => {
    renderAt('/news')
    click('Read More →')
    expect(await screen.findByRole('heading', { level: 1, name: 'TCTA One-Stop Centre Opens for the 2026 Cashew Season' })).toBeInTheDocument()
    expect(screen.getByText(/full article appears here/)).toBeInTheDocument()

    click('← Back to News')
    expect(await screen.findByRole('heading', { level: 1, name: 'News & Updates' })).toBeInTheDocument()
  })

  it('says when an article does not exist', async () => {
    renderAt('/news/999')
    expect(await screen.findByRole('alert')).toHaveTextContent('This news item is not available.')
  })
})

describe('admins writing News & Updates', () => {
  function openAdminNews() {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    click(/^Announcements/)
  }

  it('saves a draft, then publishes it to the website and members', async () => {
    openAdminNews()
    expect(screen.getByRole('heading', { name: 'Manage News & Updates' })).toBeInTheDocument()
    click('+ New Post')
    const dialog = screen.getByRole('dialog', { name: 'New Post' })
    fireEvent.change(within(dialog).getByLabelText('Title (required)'), { target: { value: 'Mtwara warehouses inspected' } })
    fireEvent.change(within(dialog).getByLabelText('Category'), { target: { value: 'REGULATORY' } })
    fireEvent.change(within(dialog).getByLabelText('Summary for the news card (required)'), { target: { value: 'CBT inspected warehouses.' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Draft' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    const row = screen.getByText('Mtwara warehouses inspected').closest('div.rounded-lg') as HTMLElement
    expect(within(row).getByText('Draft')).toBeInTheDocument()
    fireEvent.click(within(row).getByRole('button', { name: 'Edit Mtwara warehouses inspected' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Publish' }))
    await waitFor(() => expect(within(row).getByText('Published')).toBeInTheDocument())
  })

  it('shows the published post to members under Updates', () => {
    signInAs('MEMBER')
    render(<Dashboard />, { wrapper: Providers })
    click(/^Profile/)
    click(/^Updates/)
    expect(screen.getByText('Mtwara warehouses inspected')).toBeInTheDocument()
    expect(screen.queryByText('October price movements (draft)')).not.toBeInTheDocument()
  })

  it('refuses a post without a title', () => {
    openAdminNews()
    click('+ New Post')
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: 'Publish' })).toBeDisabled()
  })
})
