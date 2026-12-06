// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ExecutionTimeline } from '../src/components/ExecutionTimeline'
import { makeEvent } from './factories'

// jsdom does not implement element scrolling.
const scrollTo = vi.fn()

beforeEach(() => {
  scrollTo.mockClear()
  Element.prototype.scrollTo = scrollTo as unknown as Element['scrollTo']
})

afterEach(() => {
  delete (Element.prototype as Partial<Element>).scrollTo
})

describe('ExecutionTimeline', () => {
  it('shows the empty state when there are no events', () => {
    render(<ExecutionTimeline events={[]} />)
    expect(screen.getByText('Waiting for agent events…')).toBeTruthy()
  })

  it('renders events in order and never shows heartbeats', () => {
    const events = [
      makeEvent({ row_id: 1, event_type: 'LLM_CALL', provider: 'openai' }),
      makeEvent({ row_id: 2, event_type: 'HEARTBEAT' }),
      makeEvent({ row_id: 3, tool_name: 'read_file' }),
    ]
    render(<ExecutionTimeline events={events} />)

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(2)
    expect(cards[0].textContent).toContain('openai')
    expect(cards[1].textContent).toContain('read_file')
    expect(screen.queryByText('HEARTBEAT')).toBeNull()
    expect(screen.getByText('2 events')).toBeTruthy()
  })

  it('renders RUN_START and RUN_END as divider rows', () => {
    const events = [
      makeEvent({ row_id: 1, event_type: 'RUN_START' }),
      makeEvent({ row_id: 2, event_type: 'RUN_END', status: 'ERROR' }),
    ]
    render(<ExecutionTimeline events={events} />)

    expect(screen.getByRole('separator', { name: 'Run started' })).toBeTruthy()
    expect(screen.getByRole('separator', { name: 'Run ended with error' })).toBeTruthy()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('scrolls to the latest event while auto-scroll is on', () => {
    const { rerender } = render(<ExecutionTimeline events={[makeEvent({ row_id: 1 })]} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)

    rerender(<ExecutionTimeline events={[makeEvent({ row_id: 1 }), makeEvent({ row_id: 2 })]} />)
    expect(scrollTo).toHaveBeenCalledTimes(2)
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'smooth' }))
  })

  it('stops scrolling when the toggle is switched off', () => {
    const { rerender } = render(<ExecutionTimeline events={[makeEvent({ row_id: 1 })]} />)
    const toggle = screen.getByRole('button', { name: 'Auto-scroll to latest' })
    expect(toggle.getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    scrollTo.mockClear()

    rerender(<ExecutionTimeline events={[makeEvent({ row_id: 1 }), makeEvent({ row_id: 2 })]} />)
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
