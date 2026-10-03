import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button Component', () => {
  describe('Rendering', () => {
    it('renders button with text', () => {
      render(<Button>Click Me</Button>)
      expect(screen.getByText('Click Me')).toBeInTheDocument()
    })

    it('renders button with children', () => {
      render(<Button>Test Button</Button>)
      expect(screen.getByRole('button', { name: /test button/i })).toBeInTheDocument()
    })
  })

  describe('Variants', () => {
    it('renders primary variant', () => {
      const { container } = render(<Button variant="primary">Primary</Button>)
      const button = container.querySelector('button')
      expect(button).toHaveStyle({ backgroundColor: '#1B3D2B' })
    })

    it('renders secondary variant', () => {
      const { container } = render(<Button variant="secondary">Secondary</Button>)
      const button = container.querySelector('button')
      expect(button).toHaveStyle({ backgroundColor: '#F4F4F4' })
    })

    it('renders success variant', () => {
      const { container } = render(<Button variant="success">Success</Button>)
      const button = container.querySelector('button')
      expect(button).toHaveStyle({ backgroundColor: '#C9E5D4' })
    })

    it('renders gold variant', () => {
      const { container } = render(<Button variant="gold">Gold</Button>)
      const button = container.querySelector('button')
      expect(button).toHaveStyle({ backgroundColor: '#C49228' })
    })
  })

  describe('Sizes', () => {
    it('renders small size', () => {
      render(<Button size="sm">Small</Button>)
      expect(screen.getByText('Small')).toBeInTheDocument()
    })

    it('renders medium size', () => {
      render(<Button size="md">Medium</Button>)
      expect(screen.getByText('Medium')).toBeInTheDocument()
    })

    it('renders large size', () => {
      render(<Button size="lg">Large</Button>)
      expect(screen.getByText('Large')).toBeInTheDocument()
    })
  })

  describe('States', () => {
    it('can be disabled', () => {
      render(<Button disabled>Disabled</Button>)
      expect(screen.getByRole('button')).toBeDisabled()
    })

    it('shows disabled opacity', () => {
      const { container } = render(<Button disabled>Disabled</Button>)
      const button = container.querySelector('button')
      expect(button).toHaveStyle({ opacity: '0.5' })
    })

    it('renders full width', () => {
      render(<Button fullWidth>Full Width</Button>)
      expect(screen.getByRole('button')).toHaveClass('w-full')
    })
  })

  describe('Interactions', () => {
    it('handles click events', async () => {
      const handleClick = vi.fn()
      render(<Button onClick={handleClick}>Click</Button>)

      await userEvent.click(screen.getByRole('button'))
      expect(handleClick).toHaveBeenCalledOnce()
    })

    it('does not call onClick when disabled', async () => {
      const handleClick = vi.fn()
      render(<Button disabled onClick={handleClick}>Click</Button>)

      await userEvent.click(screen.getByRole('button'))
      expect(handleClick).not.toHaveBeenCalled()
    })

    it('changes background on hover', async () => {
      const { container } = render(<Button>Hover</Button>)
      const button = container.querySelector('button')!

      await userEvent.hover(button)
      expect(button.style.backgroundColor).toBe('#0F2118')
    })
  })

  describe('Button Type', () => {
    it('has button type by default', () => {
      render(<Button>Default</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
    })

    it('can be submit type', () => {
      render(<Button type="submit">Submit</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })

    it('can be reset type', () => {
      render(<Button type="reset">Reset</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'reset')
    })
  })

  describe('Accessibility', () => {
    it('is keyboard accessible', async () => {
      const handleClick = vi.fn()
      render(<Button onClick={handleClick}>Test</Button>)

      const button = screen.getByRole('button')
      button.focus()
      expect(button).toHaveFocus()

      await userEvent.keyboard('{Enter}')
      expect(handleClick).toHaveBeenCalled()
    })
  })
})
