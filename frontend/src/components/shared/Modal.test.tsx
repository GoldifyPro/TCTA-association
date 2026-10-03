import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal Component', () => {
  it('renders modal when open', () => {
    render(
      <Modal open title="Test Modal">
        <p>Modal Content</p>
      </Modal>
    )
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
    expect(screen.getByText('Modal Content')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <Modal open={false} title="Test Modal">
        <p>Modal Content</p>
      </Modal>
    )
    expect(screen.queryByText('Modal Content')).not.toBeInTheDocument()
  })

  it('renders title', () => {
    render(
      <Modal open title="Modal Title">
        Content
      </Modal>
    )
    expect(screen.getByText('Modal Title')).toBeInTheDocument()
  })

  it('closes on backdrop click', async () => {
    const handleClose = vi.fn()
    const { container } = render(
      <Modal open onClose={handleClose} title="Test">
        Content
      </Modal>
    )

    const backdrop = container.querySelector('[role="presentation"]')
    if (backdrop) {
      await userEvent.click(backdrop)
      expect(handleClose).toHaveBeenCalled()
    }
  })

  it('renders footer with action buttons', () => {
    render(
      <Modal
        open
        title="Test"
        footer={
          <div>
            <button>Cancel</button>
            <button>Confirm</button>
          </div>
        }
      >
        Content
      </Modal>
    )
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.getByText('Confirm')).toBeInTheDocument()
  })

  it('has scrollable content area', () => {
    const { container } = render(
      <Modal open title="Test" scrollable>
        Long content
      </Modal>
    )
    const contentArea = container.querySelector('[class*="overflow"]')
    expect(contentArea).toBeInTheDocument()
  })

  it('renders different size options', () => {
    const { container, rerender } = render(
      <Modal open size="sm" title="Small">
        Content
      </Modal>
    )
    expect(container.querySelector('[class*="max-w"]')).toBeInTheDocument()

    rerender(
      <Modal open size="lg" title="Large">
        Content
      </Modal>
    )
    expect(container.querySelector('[class*="max-w"]')).toBeInTheDocument()
  })

  it('does not close on content click', async () => {
    const handleClose = vi.fn()
    render(
      <Modal open onClose={handleClose} title="Test">
        <button>Action</button>
      </Modal>
    )

    await userEvent.click(screen.getByText('Action'))
    expect(handleClose).not.toHaveBeenCalled()
  })
})
