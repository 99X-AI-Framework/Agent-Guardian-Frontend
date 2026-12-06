// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DisconnectedBanner } from '../src/components/DisconnectedBanner'
import { STREAM_CLOSED_MESSAGE, STREAM_RETRYING_MESSAGE } from '../src/hooks/useEventStream'

describe('DisconnectedBanner', () => {
  it('is hidden while connected', () => {
    const { container } = render(<DisconnectedBanner isConnected connectionError={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('is hidden while the first connection is still being made', () => {
    const { container } = render(<DisconnectedBanner isConnected={false} connectionError={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows the retry message with a spinner after the stream drops', () => {
    render(<DisconnectedBanner isConnected={false} connectionError={STREAM_RETRYING_MESSAGE} />)

    const banner = screen.getByRole('status')
    expect(banner.textContent).toBe('Backend connection lost. Retrying via SSE (Last-Event-ID)...')
    expect(banner.querySelector('.animate-spin')).not.toBeNull()
  })

  it('drops the spinner when the browser has stopped retrying', () => {
    render(<DisconnectedBanner isConnected={false} connectionError={STREAM_CLOSED_MESSAGE} />)

    const banner = screen.getByRole('status')
    expect(banner.textContent).toContain('will not retry automatically')
    expect(banner.querySelector('.animate-spin')).toBeNull()
  })
})
