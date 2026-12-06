// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LiveDashboard } from '../src/components/LiveDashboard'
import { makeEvent, makeRun } from './factories'

const NOW = new Date('2026-01-01T12:05:00.000Z')

function secondsAgo(seconds: number): string {
  return new Date(NOW.getTime() - seconds * 1000).toISOString()
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('LiveDashboard', () => {
  it('shows an active, healthy run with its elapsed time', () => {
    const run = makeRun({ started_at: secondsAgo(125), last_heartbeat_at: secondsAgo(4) })
    render(<LiveDashboard run={run} events={[]} />)

    expect(screen.getByText('Active')).toBeTruthy()
    expect(screen.getByText('2m 05s')).toBeTruthy()
    expect(screen.getByText('HEALTHY')).toBeTruthy()
    expect(screen.getByText('Last heartbeat 4s ago')).toBeTruthy()
  })

  it('turns unhealthy, pulsing, once the heartbeat is older than 15s', () => {
    const run = makeRun({ last_heartbeat_at: secondsAgo(10) })
    render(<LiveDashboard run={run} events={[]} />)
    expect(screen.getByText('HEALTHY')).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(6000)
    })

    const badge = screen.getByText('UNHEALTHY – MISSED HEARTBEAT')
    expect(badge.className).toContain('animate-pulse')
    expect(screen.getByText(/agent process may be hung/)).toBeTruthy()
  })

  it('is unhealthy when an active run has never sent a heartbeat', () => {
    render(<LiveDashboard run={makeRun()} events={[]} />)

    expect(screen.getByText('UNHEALTHY – MISSED HEARTBEAT')).toBeTruthy()
    expect(screen.getByText('No heartbeat received')).toBeTruthy()
  })

  it('shows ended runs as ENDED with a frozen duration', () => {
    const run = makeRun({
      status: 'ended',
      started_at: secondsAgo(300),
      ended_at: secondsAgo(240),
      last_heartbeat_at: secondsAgo(240),
    })
    render(<LiveDashboard run={run} events={[]} />)

    expect(screen.getByText('Ended')).toBeTruthy()
    expect(screen.getByText('1m 00s')).toBeTruthy()
    expect(screen.getByText('ENDED')).toBeTruthy()
    expect(screen.getByText('Agent finished execution.')).toBeTruthy()
  })

  it('keeps failed runs visibly distinct from ended ones', () => {
    render(<LiveDashboard run={makeRun({ status: 'failed' })} events={[]} />)

    expect(screen.getByText('Failed')).toBeTruthy()
    expect(screen.getByText('ENDED')).toBeTruthy()
    expect(screen.getByText('Agent run failed.')).toBeTruthy()
  })

  it('shows the dropped_count from the run record', () => {
    render(<LiveDashboard run={makeRun({ dropped_count: 7 })} events={[]} />)

    expect(screen.getByText('7')).toBeTruthy()
    expect(screen.getByText('Telemetry events dropped by the worker')).toBeTruthy()
  })

  it('counts only LLM calls and tool executions as steps', () => {
    const events = [
      makeEvent({ row_id: 1, event_type: 'RUN_START' }),
      makeEvent({ row_id: 2, event_type: 'LLM_CALL' }),
      makeEvent({ row_id: 3, event_type: 'TOOL_EXECUTION' }),
      makeEvent({ row_id: 4, event_type: 'RUN_END' }),
    ]
    render(<LiveDashboard run={makeRun({ dropped_count: 0 })} events={events} />)

    const stepsCard = screen.getByText('Total Steps').closest('div')
    expect(stepsCard?.querySelector('p')?.textContent).toBe('2')
  })

  it('asks the operator to pick a run when All Runs is selected', () => {
    render(<LiveDashboard run={null} events={[makeEvent({ event_type: 'LLM_CALL' })]} />)

    expect(screen.getAllByText('Select a run to see this metric.')).toHaveLength(3)
    expect(screen.getByText('LLM calls + tool executions across all runs')).toBeTruthy()
  })
})
