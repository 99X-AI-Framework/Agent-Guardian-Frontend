import { useEffect, useState } from 'react'
import { type BackendHealth, DEFAULT_API_BASE_URL, fetchHealth } from '../services/api'

export const HEALTH_POLL_INTERVAL_MS = 5000

export interface UseBackendHealthResult {
  // null until the first successful response.
  health: BackendHealth | null
  error: string | null
}

export function useBackendHealth(apiBaseUrl: string = DEFAULT_API_BASE_URL): UseBackendHealthResult {
  const [health, setHealth] = useState<BackendHealth | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    const poll = async () => {
      try {
        const next = await fetchHealth(apiBaseUrl, controller.signal)
        if (controller.signal.aborted) return
        setHealth(next)
        setError(null)
      } catch (err) {
        if (controller.signal.aborted) return
        // A stale "DB OK" would be misleading once the backend is unreachable.
        setHealth(null)
        setError(err instanceof Error ? err.message : String(err))
      }
      timer = setTimeout(poll, HEALTH_POLL_INTERVAL_MS)
    }

    void poll()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [apiBaseUrl])

  return { health, error }
}
