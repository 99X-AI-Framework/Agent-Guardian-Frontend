// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pickDefaultRunId, RUNS_POLL_INTERVAL_MS, useRunsList } from '../src/hooks/useRunsList'
import type { RunRecord } from '../src/types/types'
import { makeRun } from './factories'

const API = 'http://127.0.0.1:8765'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}

async function flush(ms = 0) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.useFakeTimers()
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('pickDefaultRunId', () => {
  it('prefers the first active run', () => {
    const runs: RunRecord[] = [
      makeRun({ run_id: 'old', status: 'ended' }),
      makeRun({ run_id: 'live', status: 'active' }),
    ]
    expect(pickDefaultRunId(runs)).toBe('live')
  })

  it('falls back to the first run, or null when there are none', () => {
    expect(pickDefaultRunId([makeRun({ run_id: 'old', status: 'ended' })])).toBe('old')
    expect(pickDefaultRunId([])).toBeNull()
  })
})

describe('useRunsList', () => {
  it('loads runs and selects the active run by default', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([makeRun({ run_id: 'old', status: 'ended' }), makeRun({ run_id: 'live' })]),
    )
    const { result } = renderHook(() => useRunsList(API))
    expect(result.current.isLoading).toBe(true)

    await flush()

    expect(result.current.isLoading).toBe(false)
    expect(result.current.runs.map((r) => r.run_id)).toEqual(['old', 'live'])
    expect(result.current.selectedRunId).toBe('live')
    expect(result.current.error).toBeNull()
  })

  it(`polls every ${RUNS_POLL_INTERVAL_MS}ms`, async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse([makeRun()])))
    renderHook(() => useRunsList(API))

    await flush()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await flush(RUNS_POLL_INTERVAL_MS)
    expect(fetchMock).toHaveBeenCalledTimes(2)

    await flush(RUNS_POLL_INTERVAL_MS)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('keeps the operator selection, including All Runs, across polls', async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(jsonResponse([makeRun({ run_id: 'a' }), makeRun({ run_id: 'b', status: 'ended' })])),
    )
    const { result } = renderHook(() => useRunsList(API))
    await flush()

    act(() => result.current.setSelectedRunId('b'))
    await flush(RUNS_POLL_INTERVAL_MS)
    expect(result.current.selectedRunId).toBe('b')

    act(() => result.current.setSelectedRunId(null))
    await flush(RUNS_POLL_INTERVAL_MS)
    expect(result.current.selectedRunId).toBeNull()
  })

  it('reports errors, keeps the last runs, and recovers on the next poll', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse([makeRun({ run_id: 'a' })]))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse([makeRun({ run_id: 'a' })]))
    const { result } = renderHook(() => useRunsList(API))

    await flush()
    await flush(RUNS_POLL_INTERVAL_MS)
    expect(result.current.error).toBe('Failed to fetch')
    expect(result.current.runs).toHaveLength(1)

    await flush(RUNS_POLL_INTERVAL_MS)
    expect(result.current.error).toBeNull()
  })

  it('stops polling after unmount', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse([])))
    const { unmount } = renderHook(() => useRunsList(API))
    await flush()

    unmount()
    await flush(RUNS_POLL_INTERVAL_MS * 3)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
