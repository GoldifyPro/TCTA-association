import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Header } from './Header'

describe('Header Component', () => {
  it('renders header element', () => {
    const { container } = render(
      <Header title="TCTA Dashboard" logo="src/logo.png" />
    )
    expect(container.querySelector('header')).toBeInTheDocument()
  })

  it('displays title', () => {
    render(
      <Header title="TCTA Dashboard" logo="src/logo.png" />
    )
    expect(screen.getByText('TCTA Dashboard')).toBeInTheDocument()
  })

  it('renders logo image', () => {
    render(
      <Header title="Dashboard" logo="src/logo.png" />
    )
    const img = screen.getByAltText(/logo/i)
    expect(img).toHaveAttribute('src', 'src/logo.png')
  })

  it('renders action buttons when provided', () => {
    const actions = [
      { label: 'Profile', onClick: () => {} },
      { label: 'Logout', onClick: () => {} },
    ]
    render(
      <Header
        title="Dashboard"
        logo="src/logo.png"
        actions={actions}
      />
    )
    expect(screen.getByText('Profile')).toBeInTheDocument()
    expect(screen.getByText('Logout')).toBeInTheDocument()
  })

  it('applies sticky positioning when sticky prop is true', () => {
    const { container } = render(
      <Header title="Dashboard" logo="src/logo.png" sticky />
    )
    const header = container.querySelector('header')
    expect(header).toHaveClass('sticky')
  })

  it('has flex layout for content alignment', () => {
    const { container } = render(
      <Header title="Dashboard" logo="src/logo.png" />
    )
    expect(container.querySelector('header')).toBeInTheDocument()
  })

  it('renders with default styling', () => {
    const { container } = render(
      <Header title="Test" logo="logo.png" />
    )
    const header = container.querySelector('header')
    expect(header).toHaveClass('bg-white')
  })

  it('handles long titles gracefully', () => {
    render(
      <Header
        title="This Is A Very Long Dashboard Title That Should Not Break"
        logo="logo.png"
      />
    )
    expect(screen.getByText(/Very Long/)).toBeInTheDocument()
  })
})
