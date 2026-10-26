import { fireEvent, screen, within } from '@testing-library/react'

/** Opens the current window's history (its History button) and returns the history view. */
export async function openHistory(): Promise<HTMLElement> {
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^History \(/ }))
  return screen.findByRole('dialog', { name: /^History of/ })
}

/** Back from the history view; returns the window again (it is drawn afresh). */
export async function backFromHistory(): Promise<HTMLElement> {
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Back' }))
  return screen.findByRole('dialog', { name: name => !name.startsWith('History of') })
}
