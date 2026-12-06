import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, fetchHealth, fetchRuns } from '../src/services/api'
import { makeRun } from './factories'

const API = 'http://127.0.0.1:8765'

function stubFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchRuns', () => {
  it('requests /api/runs and returns the array', async () => {
    const runs = [makeRun()]
    const fetchMock = stubFetch(runs)

    await expect(fetchRuns(API)).resolves.toEqual(runs)
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/runs`, expect.anything())
  })

  it('rejects a response that is not an array', async () => {
    stubFetch({ runs: [] })
    await expect(fetchRuns(API)).rejects.toThrow(/expected an array/)
  })

  it('rejects HTTP errors with the status code', async () => {
    stubFetch({ detail: 'boom' }, 500)
    const error = await fetchRuns(API).catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(500)
  })
})

describe('fetchHealth', () => {
  it('requests /api/health and returns the body', async () => {
    const fetchMock = stubFetch({ ok: true, db: true })

    await expect(fetchHealth(API)).resolves.toEqual({ ok: true, db: true })
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/health`, expect.anything())
  })
})
