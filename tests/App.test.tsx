// @vitest-environment jsdom
import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { FakeEventSource } from './fakes/FakeEventSource'
import { makeEvent, makeRun } from './factories'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}

function stubBackend({ runsOk = true } = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.endsWith('/api/runs')) {
        return Promise.resolve(
          runsOk ? jsonResponse([makeRun({ run_id: 'loop-001', agent_name: 'loop_agent' })]) : jsonResponse({}, 500),
        )
      }
      if (url.endsWith('/api/health')) return Promise.resolve(jsonResponse({ ok: true, db: true }))
      return Promise.resolve(jsonResponse({}, 404))
    }),
  )
}

async function renderWithRunSelected() {
  render(<App />)
  await waitFor(() => expect(FakeEventSource.latest().url).toContain('run_id=loop-001'))
  return FakeEventSource.latest()
}

beforeEach(() => {
  FakeEventSource.reset()
  vi.stubGlobal('EventSource', FakeEventSource)
  Element.prototype.scrollTo = vi.fn() as unknown as Element['scrollTo']
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete (Element.prototype as Partial<Element>).scrollTo
})

describe('App', () => {
  it('selects the active run, streams it, and shows ONLINE and DB OK', async () => {
    stubBackend()
    const source = await renderWithRunSelected()

    expect(screen.getByText('OFFLINE')).toBeTruthy()
    act(() => source.emitOpen())
    expect(screen.getByText('ONLINE')).toBeTruthy()

    expect(await screen.findByText('DB OK')).toBeTruthy()
    expect(screen.getByText('loop_agent')).toBeTruthy()
  })

  it('never opens an All Runs stream before the run list has loaded', async () => {
    stubBackend()
    await renderWithRunSelected()

    expect(FakeEventSource.instances.map((s) => s.url)).toEqual([
      'http://127.0.0.1:8765/api/stream?run_id=loop-001&backfill=200',
    ])
  })

  it('shows the Exact Loop alert when a flagged event arrives', async () => {
    stubBackend()
    const source = await renderWithRunSelected()

    act(() => {
      source.emitOpen()
      source.emitMessage(
        makeEvent({
          row_id: 3,
          run_id: 'loop-001',
          tool_name: 'search_web',
          arguments_hash: 'deadbeefcafe',
          detection_flags: ['EXACT_LOOP'],
        }),
        '3',
      )
    })

    expect(screen.getByRole('alert').textContent).toContain('EXACT LOOP DETECTED (3x Repetition)')
    expect(screen.getByText('deadbeef')).toBeTruthy()
    expect(screen.getByText('last event #3')).toBeTruthy()
  })

  it('shows the disconnected banner while the stream is down', async () => {
    stubBackend()
    const source = await renderWithRunSelected()

    act(() => {
      source.emitOpen()
      source.emitError()
    })
    expect(screen.getByRole('status').textContent).toContain('Backend connection lost')

    act(() => source.emitOpen())
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('reports a failed /api/runs request', async () => {
    stubBackend({ runsOk: false })
    render(<App />)

    expect((await screen.findByRole('alert')).textContent).toMatch(/Could not load runs: .*HTTP 500/)
  })
})
