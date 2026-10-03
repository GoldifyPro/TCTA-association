import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import App from './App'
import { PAGE_PATHS, pageFromPath } from './navigation'

function LocationProbe() {
  return <div data-testid="location">{useLocation().pathname}</div>
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  )
}

const currentPath = () => screen.getByTestId('location').textContent

describe('App routing', () => {
  it('renders the home page with the site navigation at /', () => {
    renderAt('/')
    expect(screen.getAllByText('Tanzania Cashew Exporters Association').length).toBeGreaterThan(0)
    expect(screen.getByTitle('Chat with us on WhatsApp')).toBeInTheDocument()
  })

  it('renders the page for a deep link', () => {
    renderAt('/contact')
    expect(currentPath()).toBe('/contact')
    expect(screen.getAllByText(/contact/i).length).toBeGreaterThan(0)
  })

  it('redirects unknown paths to home', () => {
    renderAt('/does-not-exist')
    expect(currentPath()).toBe('/')
  })

  it('updates the URL when navigating from the navbar', async () => {
    renderAt('/')
    await userEvent.click(screen.getAllByRole('button', { name: 'About' })[0])
    expect(currentPath()).toBe('/about')
  })

  it('shows the login form at /dashboard when logged out, without site layout', () => {
    renderAt('/dashboard')
    expect(screen.getByText('Access your TCTA member dashboard')).toBeInTheDocument()
    expect(screen.queryByText('TCTA Limited')).not.toBeInTheDocument()
  })

  it('does not grant admin access just by visiting /admin', () => {
    renderAt('/admin')
    expect(screen.getByText('Access your TCTA member dashboard')).toBeInTheDocument()
    expect(localStorage.getItem('adminLoggedIn')).toBeNull()
  })

  it('shows the member dashboard at /dashboard when logged in', () => {
    localStorage.setItem('memberLoggedIn', 'true')
    renderAt('/dashboard')
    expect(screen.queryByText('Access your TCTA member dashboard')).not.toBeInTheDocument()
  })
})

describe('pageFromPath', () => {
  it('maps every page path back to its page', () => {
    for (const [page, path] of Object.entries(PAGE_PATHS)) {
      expect(pageFromPath(path)).toBe(page)
    }
  })

  it('ignores a trailing slash', () => {
    expect(pageFromPath('/about/')).toBe('about')
  })
})
