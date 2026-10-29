import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import App from './App'
import { PAGE_PATHS, pageFromPath } from './navigation'
import { loadSession } from './auth/session'
import { signInAs } from './tests/providers'

function LocationProbe() {
  const navigate = useNavigate()
  return (
    <>
      <div data-testid="location">{useLocation().pathname}</div>
      {/* The browser's Back button, for the router's own history. */}
      <button data-testid="back" onClick={() => navigate(-1)} />
    </>
  )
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
const LOGIN_TEXT = 'Access your TCTA member dashboard'

function submitLogin(email: string, password: string) {
  fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: email } })
  fireEvent.change(screen.getByPlaceholderText('Enter your password'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Login' }))
}

describe('App routing', () => {
  it('renders the home page with the site navigation at /', () => {
    renderAt('/')
    expect(screen.getAllByText('Tanzania Cashew Exporters Association').length).toBeGreaterThan(0)
    expect(screen.getByTitle('Chat with us on WhatsApp')).toBeInTheDocument()
  })

  it('offers the WhatsApp chat to visitors and on the sign-in page, not inside the member dashboard', async () => {
    renderAt('/dashboard')
    expect(screen.getByText(LOGIN_TEXT)).toBeInTheDocument()
    expect(screen.getByTitle('Chat with us on WhatsApp')).toBeInTheDocument()
  })

  it('hides the WhatsApp chat from signed-in members', async () => {
    signInAs('MEMBER')
    renderAt('/dashboard')
    await screen.findByRole('button', { name: 'Account menu' })
    expect(screen.queryByTitle('Chat with us on WhatsApp')).not.toBeInTheDocument()
  })

  it('renders the page for a deep link', () => {
    renderAt('/contact')
    expect(currentPath()).toBe('/contact')
    expect(screen.getAllByText(/contact/i).length).toBeGreaterThan(0)
  })

  it('shows "Back to top" after scrolling down and scrolls back up', () => {
    renderAt('/about')
    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument()
    Object.defineProperty(window, 'scrollY', { value: 900, configurable: true })
    fireEvent.scroll(window)
    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }))
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  })

  it('redirects unknown paths to home', () => {
    renderAt('/does-not-exist')
    expect(currentPath()).toBe('/')
  })

  it('has no What We Do page or link', () => {
    renderAt('/what-we-do')
    expect(currentPath()).toBe('/')
    expect(screen.queryByRole('button', { name: 'What We Do' })).not.toBeInTheDocument()
  })

  it('has no combined Announcements page; News and Events have their own', async () => {
    renderAt('/announcements')
    expect(currentPath()).toBe('/')
    await userEvent.click(screen.getByRole('button', { name: 'Events' }))
    expect(currentPath()).toBe('/events')
  })

  it('points applicants to their application status from the footer', async () => {
    renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'Check Application Status' }))
    await waitFor(() => expect(currentPath()).toBe('/application-status'))
  })

  it.each([['/membership'], ['/dashboard']])('links to the application status from %s', async path => {
    renderAt(path)
    fireEvent.click(screen.getByRole('button', { name: 'Check your application status' }))
    await waitFor(() => expect(currentPath()).toBe('/application-status'))
  })

  it('does not show the applicant link on the staff login', () => {
    renderAt('/admin')
    expect(screen.queryByRole('button', { name: 'Check your application status' })).not.toBeInTheDocument()
  })

  it('updates the URL when navigating from the navbar', async () => {
    renderAt('/')
    await userEvent.click(screen.getAllByRole('button', { name: 'About' })[0])
    expect(currentPath()).toBe('/about')
  })
})

describe('auth', () => {
  it('shows the login form at /dashboard when logged out, without site layout', () => {
    renderAt('/dashboard')
    expect(screen.getByText(LOGIN_TEXT)).toBeInTheDocument()
    expect(screen.queryByText('TCTA Limited')).not.toBeInTheDocument()
  })

  it('does not grant admin access just by visiting /admin', () => {
    renderAt('/admin')
    expect(screen.getByText(LOGIN_TEXT)).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })

  it('validates the form before calling the login service', () => {
    renderAt('/dashboard')
    submitLogin('member@example.com', '')
    expect(screen.getByText('Please fill in all fields')).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })

  it('logs a member in and shows the member dashboard', async () => {
    renderAt('/dashboard')
    submitLogin('member@example.com', 'secret')
    expect(await screen.findByRole('heading', { name: 'Ongoing Auctions' })).toBeInTheDocument()
    expect(screen.queryByText(LOGIN_TEXT)).not.toBeInTheDocument()
    expect(loadSession()?.user.role).toBe('MEMBER')
  })

  it('sends the demo admin to /admin after logging in from /dashboard', async () => {
    renderAt('/dashboard')
    submitLogin('admin@tcta.co.tz', 'admin123')
    await waitFor(() => expect(currentPath()).toBe('/admin'))
    expect(await screen.findByText('Admin Overview')).toBeInTheDocument()
    expect(screen.getByText('admin@tcta.co.tz')).toBeInTheDocument()
  })

  it('keeps members out of the admin dashboard', () => {
    signInAs('MEMBER')
    renderAt('/admin')
    expect(currentPath()).toBe('/dashboard')
    expect(screen.queryByText('Admin Overview')).not.toBeInTheDocument()
  })

  it('restores the session on reload', async () => {
    signInAs('MEMBER')
    renderAt('/dashboard')
    expect(await screen.findByRole('heading', { name: 'Ongoing Auctions' })).toBeInTheDocument()
    expect(screen.queryByText(LOGIN_TEXT)).not.toBeInTheDocument()
  })

  it('signs out, clears the session and returns home', async () => {
    signInAs('ADMIN')
    renderAt('/admin')
    fireEvent.click(await screen.findByRole('button', { name: 'Sign Out' }))
    expect(currentPath()).toBe('/')
    expect(loadSession()).toBeNull()
  })

  it('ignores a corrupted stored session', () => {
    localStorage.setItem('tcta.session', '{"user":{"role":"SUPERUSER"}}')
    renderAt('/admin')
    expect(screen.getByText(LOGIN_TEXT)).toBeInTheDocument()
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

describe('forgotten passwords', () => {
  it('asks for a link from the login page', async () => {
    renderAt('/dashboard')
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }))
    await waitFor(() => expect(currentPath()).toBe('/forgot-password'))
    fireEvent.change(await screen.findByPlaceholderText('you@example.com'), { target: { value: 'info@coastal.co.tz' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send Link' }))
    expect(await screen.findByRole('status')).toHaveTextContent('we have sent it a link')
  })

  it('sets the password from the emailed link and goes to the login', async () => {
    renderAt('/reset-password?uid=MQ&token=demo&welcome=1')
    expect(await screen.findByRole('heading', { name: 'Choose your password' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Cashew-2027' } })
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'Cashew-2028' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set Password' }))
    expect(screen.getByRole('alert')).toHaveTextContent('do not match')

    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'Cashew-2027' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set Password' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Your password has been set')
    fireEvent.click(screen.getByRole('button', { name: 'Go to Login' }))
    await waitFor(() => expect(currentPath()).toBe('/dashboard'))
  })

  it('offers a new link when the old one has expired', async () => {
    renderAt('/reset-password?uid=MQ&token=old')
    fireEvent.change(await screen.findByLabelText('New password'), { target: { value: 'Cashew-2027' } })
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'Cashew-2027' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set Password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('expired')
    fireEvent.click(screen.getByRole('button', { name: 'Ask for a new link' }))
    await waitFor(() => expect(currentPath()).toBe('/forgot-password'))
  })
})

describe('dashboard sections in the address', () => {
  it('opens a section from its address, so refreshing stays there', async () => {
    signInAs('ADMIN')
    renderAt('/admin/messages')
    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeInTheDocument()
  })

  it('puts the chosen section in the address and goes back with Back', async () => {
    signInAs('MEMBER')
    renderAt('/dashboard')
    await screen.findByRole('heading', { name: 'Ongoing Auctions' })
    fireEvent.click(screen.getAllByRole('button', { name: /^My Claims/ })[0])
    expect(currentPath()).toBe('/dashboard/claims')

    fireEvent.click(screen.getAllByRole('button', { name: /^Statistics/ })[0])
    expect(currentPath()).toBe('/dashboard/statistics')
    expect(screen.getByRole('heading', { name: 'Statistics' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('back'))
    expect(currentPath()).toBe('/dashboard/claims')
    expect(await screen.findByRole('heading', { name: 'My Claims' })).toBeInTheDocument()
  })

  it('shows the first section for an unknown address, without the site menu', async () => {
    signInAs('ADMIN')
    renderAt('/admin/nonsense')
    expect(await screen.findByText('Admin Overview')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'About' })).not.toBeInTheDocument() // no site navbar
  })
})
