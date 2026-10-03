import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the home page with the site navigation', () => {
    render(<App />)
    expect(screen.getAllByText('Tanzania Cashew Exporters Association').length).toBeGreaterThan(0)
    expect(screen.getByTitle('Chat with us on WhatsApp')).toBeInTheDocument()
  })
})
