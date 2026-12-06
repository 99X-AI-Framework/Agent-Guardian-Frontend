// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildStreamUrl, useEventStream } from '../src/hooks/useEventStream'
import { FakeEventSource } from './fakes/FakeEventSource'
import { makeEvent } from './factories'

const API = 'http://127.0.0.1:8765'

beforeEach(() => {
  FakeEventSource.reset()
  vi.stubGlobal('EventSource', FakeEventSource)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('buildStreamUrl', () => {
  it('includes run_id and backfill for a single run', () => {
    expect(buildStreamUrl(API, 'loop-001')).toBe(`${API}/api/stream?run_id=loop-001&backfill=200`)
  })

  it('omits run_id for the all-runs stream', () => {
    expect(buildStreamUrl(API, null)).toBe(`${API}/api/stream?backfill=200`)
  })

  it('encodes run ids that contain reserved characters', () => {
    expect(buildStreamUrl(API, 'a&b c')).toBe(`${API}/api/stream?run_id=a%26b+c&backfill=200`)
  })
})

describe('useEventStream', () => {
  it('connects to the stream URL and reports the open state', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const source = FakeEventSource.latest()

    expect(source.url).toBe(`${API}/api/stream?run_id=run-a&backfill=200`)
    expect(result.current.isConnected).toBe(false)

    act(() => source.emitOpen())
    expect(result.current.isConnected).toBe(true)
    expect(result.current.connectionError).toBeNull()
  })

  it('adds execution events and tracks lastEventId', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const source = FakeEventSource.latest()

    act(() => {
      source.emitMessage(makeEvent({ row_id: 1, event_type: 'LLM_CALL' }), '1')
      source.emitMessage(makeEvent({ row_id: 2 }), '2')
    })

    expect(result.current.events.map((e) => e.row_id)).toEqual([1, 2])
    expect(result.current.lastEventId).toBe(2)
  })

  it('keeps HEARTBEAT events out of the timeline', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const heartbeat = makeEvent({ row_id: 5, event_type: 'HEARTBEAT' })

    act(() => FakeEventSource.latest().emitMessage(heartbeat, '5'))

    expect(result.current.events).toEqual([])
    expect(result.current.lastHeartbeat).toEqual(heartbeat)
    expect(result.current.lastEventId).toBe(5)
  })

  it('ignores rows it has already received (reconnect backfill)', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const source = FakeEventSource.latest()

    act(() => {
      source.emitMessage(makeEvent({ row_id: 1 }))
      source.emitMessage(makeEvent({ row_id: 2 }))
      source.emitError()
      source.emitOpen()
      source.emitMessage(makeEvent({ row_id: 1 }))
      source.emitMessage(makeEvent({ row_id: 2 }))
      source.emitMessage(makeEvent({ row_id: 3 }))
    })

    expect(result.current.events.map((e) => e.row_id)).toEqual([1, 2, 3])
  })

  it('keeps events ordered by row_id when one arrives late', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const source = FakeEventSource.latest()

    act(() => {
      source.emitMessage(makeEvent({ row_id: 1 }))
      source.emitMessage(makeEvent({ row_id: 3 }))
      source.emitMessage(makeEvent({ row_id: 2 }))
    })

    expect(result.current.events.map((e) => e.row_id)).toEqual([1, 2, 3])
  })

  it('skips messages that are not valid JSON', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { result } = renderHook(() => useEventStream('run-a', API))

    act(() => FakeEventSource.latest().emitMessage('not json'))

    expect(result.current.events).toEqual([])
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })

  it('reports a retrying error while the browser reconnects', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))
    const source = FakeEventSource.latest()

    act(() => {
      source.emitOpen()
      source.emitError()
    })

    expect(result.current.isConnected).toBe(false)
    expect(result.current.connectionError).toMatch(/Retrying via SSE/)

    act(() => source.emitOpen())
    expect(result.current.isConnected).toBe(true)
    expect(result.current.connectionError).toBeNull()
  })

  it('reports a distinct error when the browser stops retrying', () => {
    const { result } = renderHook(() => useEventStream('run-a', API))

    act(() => FakeEventSource.latest().emitError({ closed: true }))

    expect(result.current.isConnected).toBe(false)
    expect(result.current.connectionError).toMatch(/will not retry/)
  })

  it('closes the old stream and resets state when runId changes', () => {
    const { result, rerender } = renderHook(({ runId }) => useEventStream(runId, API), {
      initialProps: { runId: 'run-a' as string | null },
    })
    const first = FakeEventSource.latest()
    act(() => {
      first.emitOpen()
      first.emitMessage(makeEvent({ row_id: 1 }), '1')
    })

    rerender({ runId: 'run-b' })
    const second = FakeEventSource.latest()

    expect(first.readyState).toBe(FakeEventSource.CLOSED)
    expect(second).not.toBe(first)
    expect(second.url).toBe(`${API}/api/stream?run_id=run-b&backfill=200`)
    expect(result.current.events).toEqual([])
    expect(result.current.lastEventId).toBeNull()
    expect(result.current.isConnected).toBe(false)
  })

  it('leaves exactly one open stream under StrictMode double-mounting', () => {
    renderHook(() => useEventStream('run-a', API), { reactStrictMode: true })

    const open = FakeEventSource.instances.filter((s) => s.readyState !== FakeEventSource.CLOSED)
    expect(FakeEventSource.instances.length).toBeGreaterThan(1)
    expect(open).toHaveLength(1)
  })

  it('opens no stream while disabled, and connects once enabled', () => {
    const { result, rerender } = renderHook(({ enabled }) => useEventStream('run-a', API, { enabled }), {
      initialProps: { enabled: false },
    })

    expect(FakeEventSource.instances).toHaveLength(0)
    expect(result.current.isConnected).toBe(false)
    expect(result.current.connectionError).toBeNull()

    rerender({ enabled: true })
    expect(FakeEventSource.instances).toHaveLength(1)
    expect(FakeEventSource.latest().url).toBe(`${API}/api/stream?run_id=run-a&backfill=200`)
  })

  it('closes the stream on unmount', () => {
    const { unmount } = renderHook(() => useEventStream(null, API))
    const source = FakeEventSource.latest()

    unmount()

    expect(source.readyState).toBe(FakeEventSource.CLOSED)
  })
})
