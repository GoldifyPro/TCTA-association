import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as files from '../../lib/files'
import ReportsSection from './sections/ReportsSection'

afterEach(() => vi.restoreAllMocks())

describe('Admin › Reports', () => {
  it('downloads each report for the chosen season', async () => {
    const save = vi.spyOn(files, 'saveFile').mockImplementation(() => {})
    render(<ReportsSection />)
    const picker = screen.getByRole('combobox') as HTMLSelectElement
    const previous = picker.options[1].value
    fireEvent.change(picker, { target: { value: previous } })
    expect(screen.getByText(`Sold auctions in ${previous}, with totals by union.`)).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Generate' })[1])
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
    const [file, name] = save.mock.calls[0]
    expect(name).toBe(`TCTA sales ${previous.replace('/', '-')}.csv`)
    expect(file.type).toBe('text/csv')

    fireEvent.click(screen.getAllByRole('button', { name: 'Generate' })[0])
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2))
    expect(save.mock.calls[1][1]).toBe('TCTA members.csv')
  })
})
