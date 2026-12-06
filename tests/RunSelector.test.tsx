// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { RunSelector } from '../src/components/RunSelector'
import { makeRun } from './factories'

const runs = [
  makeRun({ run_id: 'loop-001', status: 'active' }),
  makeRun({ run_id: 'nohb-001', status: 'ended' }),
  makeRun({ run_id: 'crash-001', status: 'failed' }),
]

describe('RunSelector', () => {
  it('lists All Runs first, then each run with its status', () => {
    render(<RunSelector runs={runs} selectedRunId={null} onSelectRun={() => {}} />)

    const options = screen.getAllByRole('option').map((o) => o.textContent ?? '')
    expect(options[0]).toBe('All Runs')
    expect(options[1]).toMatch(/^loop-001 · Active · /)
    expect(options[2]).toMatch(/^nohb-001 · Ended · /)
    expect(options[3]).toMatch(/^crash-001 · Failed · /)
  })

  it('reports the chosen run id, and null for All Runs', () => {
    const onSelectRun = vi.fn()
    render(<RunSelector runs={runs} selectedRunId="loop-001" onSelectRun={onSelectRun} />)
    const select = screen.getByLabelText('Run')

    fireEvent.change(select, { target: { value: 'nohb-001' } })
    fireEvent.change(select, { target: { value: '' } })

    expect(onSelectRun).toHaveBeenNthCalledWith(1, 'nohb-001')
    expect(onSelectRun).toHaveBeenNthCalledWith(2, null)
  })

  it('shows the status pill for the selected run', () => {
    render(<RunSelector runs={runs} selectedRunId="crash-001" onSelectRun={() => {}} />)

    expect((screen.getByLabelText('Run') as HTMLSelectElement).value).toBe('crash-001')
    expect(screen.getByText('Failed', { selector: 'span' })).toBeTruthy()
  })

  it('keeps showing a selected run that is no longer in the list', () => {
    render(<RunSelector runs={runs} selectedRunId="gone-001" onSelectRun={() => {}} />)

    expect((screen.getByLabelText('Run') as HTMLSelectElement).value).toBe('gone-001')
    expect(screen.getByRole('option', { name: 'gone-001 · not in run list' })).toBeTruthy()
  })

  it('shows a loading hint before the first runs arrive', () => {
    render(<RunSelector runs={[]} selectedRunId={null} onSelectRun={() => {}} isLoading />)

    expect(screen.getByText('Loading runs…')).toBeTruthy()
    expect((screen.getByLabelText('Run') as HTMLSelectElement).disabled).toBe(true)
  })
})
