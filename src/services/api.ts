import type { RunRecord } from '../types/types'

// Called directly (not through the Vite proxy), so the backend must allow the
// http://localhost:3000 origin via CORS.
export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8765'

export interface BackendHealth {
  ok: boolean
  db: boolean
}

export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal })
  if (!response.ok) {
    throw new ApiError(`GET ${url} failed with HTTP ${response.status}`, response.status)
  }
  return response.json()
}

// TODO(contract): the plan does not show the /api/runs response body. This
// assumes a bare RunRecord[]; a wrapped shape ({ runs: [...] }) is rejected
// loudly rather than rendered as an empty list.
export async function fetchRuns(
  apiBaseUrl: string = DEFAULT_API_BASE_URL,
  signal?: AbortSignal,
): Promise<RunRecord[]> {
  const body = await getJson(`${apiBaseUrl}/api/runs`, signal)
  if (!Array.isArray(body)) {
    throw new ApiError('Unexpected /api/runs response: expected an array of runs')
  }
  return body as RunRecord[]
}

export async function fetchHealth(
  apiBaseUrl: string = DEFAULT_API_BASE_URL,
  signal?: AbortSignal,
): Promise<BackendHealth> {
  return (await getJson(`${apiBaseUrl}/api/health`, signal)) as BackendHealth
}
