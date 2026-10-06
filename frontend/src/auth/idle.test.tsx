import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import AdminDashboard from '../pages/AdminDashboard'
import { Providers, signInAs } from '../tests/providers'
import { loadSession } from './session'

const MINUTE = 60_000

describe('signing staff out after inactivity', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('warns a minute before, then signs an admin out after 30 minutes without activity', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })

    act(() => vi.advanceTimersByTime(28 * MINUTE))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    act(() => vi.advanceTimersByTime(MINUTE + 5_000))
    expect(screen.getByRole('alert')).toHaveTextContent(/signed out in \d+ seconds/)
    expect(loadSession()).not.toBeNull()

    act(() => vi.advanceTimersByTime(MINUTE))
    expect(loadSession()).toBeNull()
  })

  it('stays signed in from the warning, keeping whatever is open', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })
    fireEvent.click(screen.getAllByRole('button', { name: /^Reports$/ })[0])

    act(() => vi.advanceTimersByTime(29 * MINUTE + 10_000))
    fireEvent.click(screen.getByRole('button', { name: 'Stay signed in' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    act(() => vi.advanceTimersByTime(20 * MINUTE))
    expect(loadSession()).not.toBeNull()
    expect(screen.getByText('Members Report')).toBeInTheDocument()
  })

  it('counts using the page as activity', () => {
    signInAs('ADMIN')
    render(<AdminDashboard />, { wrapper: Providers })

    act(() => vi.advanceTimersByTime(25 * MINUTE))
    fireEvent.keyDown(window, { key: 'Tab' })
    act(() => vi.advanceTimersByTime(25 * MINUTE))
    expect(loadSession()).not.toBeNull()
  })
})
