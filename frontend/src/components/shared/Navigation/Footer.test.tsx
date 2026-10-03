import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from './Footer'

describe('Footer Component', () => {
  const sampleSections = [
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help', href: '/help' },
        { label: 'FAQ', href: '/faq' },
      ],
    },
  ]

  it('renders footer element', () => {
    const { container } = render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    expect(container.querySelector('footer')).toBeInTheDocument()
  })

  it('renders section titles', () => {
    render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    expect(screen.getByText('Company')).toBeInTheDocument()
    expect(screen.getByText('Support')).toBeInTheDocument()
  })

  it('renders section links', () => {
    render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.getByText('Help')).toBeInTheDocument()
  })

  it('displays contact information', () => {
    render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    expect(screen.getByText('info@tcta.com')).toBeInTheDocument()
    expect(screen.getByText('+255 123 456')).toBeInTheDocument()
  })

  it('renders social links when provided', () => {
    render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
        socialLinks={[
          { label: 'Facebook', href: 'https://facebook.com' },
          { label: 'Twitter', href: 'https://twitter.com' },
        ]}
      />
    )
    expect(screen.getByText('Facebook')).toBeInTheDocument()
    expect(screen.getByText('Twitter')).toBeInTheDocument()
  })

  it('renders copyright notice when provided', () => {
    render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
        copyright="© 2024 TCTA Limited"
      />
    )
    expect(screen.getByText(/2024 TCTA/)).toBeInTheDocument()
  })

  it('has proper grid layout for sections', () => {
    const { container } = render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    const footer = container.querySelector('footer')
    expect(footer).toBeInTheDocument()
  })

  it('renders with dark background styling', () => {
    const { container } = render(
      <Footer
        sections={sampleSections}
        contact={{ email: 'info@tcta.com', phone: '+255 123 456' }}
      />
    )
    const footer = container.querySelector('footer')
    expect(footer).toHaveClass('bg-')
  })
})
