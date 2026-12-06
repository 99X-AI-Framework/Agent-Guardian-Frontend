// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Header } from '../src/components/Header'

const API = 'http://127.0.0.1:8765'

describe('Header', () => {
  it('shows the title, subtitle and backend URL', () => {
    render(<Header isConnected apiBaseUrl={API} backendHealth={null} />)

    expect(screen.getByRole('heading', { name: 'AGENT GUARDIAN' })).toBeTruthy()
    expect(screen.getByText('External Agent Telemetry & Loop Supervisor')).toBeTruthy()
    expect(screen.getByText(API)).toBeTruthy()
  })

  it('shows ONLINE or OFFLINE from the stream connection', () => {
    const { rerender } = render(<Header isConnected apiBaseUrl={API} backendHealth={null} />)
    expect(screen.getByText('ONLINE')).toBeTruthy()

    rerender(<Header isConnected={false} apiBaseUrl={API} backendHealth={null} />)
    expect(screen.getByText('OFFLINE')).toBeTruthy()
  })

  it('shows the database state from /api/health', () => {
    const { rerender } = render(<Header isConnected apiBaseUrl={API} backendHealth={null} />)
    expect(screen.getByText('DB ?')).toBeTruthy()

    rerender(<Header isConnected apiBaseUrl={API} backendHealth={{ ok: true, db: true }} />)
    expect(screen.getByText('DB OK')).toBeTruthy()

    rerender(<Header isConnected apiBaseUrl={API} backendHealth={{ ok: true, db: false }} />)
    expect(screen.getByText('DB DOWN')).toBeTruthy()
  })
})
