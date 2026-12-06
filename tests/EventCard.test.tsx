// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EventCard } from '../src/components/EventCard'
import { ExactLoopBadge } from '../src/components/ExactLoopBadge'
import { makeEvent } from './factories'

describe('ExactLoopBadge', () => {
  it('shows the alert text, tool name and the first 8 chars of the hash', () => {
    render(<ExactLoopBadge toolName="search_web" argumentsHash="abcdef1234567890" />)

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('EXACT LOOP DETECTED (3x Repetition)')
    expect(screen.getByText('search_web')).toBeTruthy()
    expect(screen.getByText('abcdef12')).toBeTruthy()
    expect(alert.className).toContain('animate-alert-glow')
  })

  it('shows placeholders when tool name and hash are missing', () => {
    render(<ExactLoopBadge toolName={null} />)
    expect(screen.getAllByText('—')).toHaveLength(2)
  })
})

describe('EventCard', () => {
  it('renders an LLM call with a purple type badge and provider/model title', () => {
    render(<EventCard event={makeEvent({ event_type: 'LLM_CALL', provider: 'openai', model: 'gpt-4o' })} />)

    expect(screen.getByText('LLM_CALL').className).toContain('text-purple-300')
    expect(screen.getByText('openai · gpt-4o')).toBeTruthy()
  })

  it('renders a tool execution with a blue badge, duration, status and correlation id', () => {
    const event = makeEvent({ tool_name: 'read_file', duration_ms: 142, correlation_id: 'corr-xyz' })
    render(<EventCard event={event} />)

    expect(screen.getByText('TOOL_EXECUTION').className).toContain('text-blue-300')
    expect(screen.getByText('read_file')).toBeTruthy()
    expect(screen.getByText('142ms')).toBeTruthy()
    expect(screen.getByText('SUCCESS').className).toContain('text-emerald-300')
    expect(screen.getByText('corr-xyz').className).toContain('font-mono')
  })

  it('shows arguments_preview as monospace text, never as HTML', () => {
    const preview = '<img src=x onerror="alert(1)"> {"api_key": "[REDACTED]"}'
    const { container } = render(<EventCard event={makeEvent({ arguments_preview: preview })} />)

    const pre = container.querySelector('pre')
    expect(pre?.textContent).toBe(preview)
    expect(pre?.className).toContain('font-mono')
    expect(container.querySelector('img')).toBeNull()
  })

  it('uses a red border and red status badge for errors', () => {
    const { container } = render(<EventCard event={makeEvent({ status: 'ERROR' })} />)

    expect(container.querySelector('article')?.className).toContain('border-red-500')
    expect(screen.getByText('ERROR').className).toContain('text-red-300')
  })

  it('shows the Exact Loop badge and amber border only for flagged events', () => {
    const flagged = makeEvent({ tool_name: 'search_web', arguments_hash: '0123456789ab', detection_flags: ['EXACT_LOOP'] })
    const { container, rerender } = render(<EventCard event={flagged} />)

    expect(screen.getByRole('alert')).toBeTruthy()
    expect(container.querySelector('article')?.className).toContain('border-amber-500')

    rerender(<EventCard event={makeEvent({ detection_flags: [] })} />)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
