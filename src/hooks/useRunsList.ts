import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_API_BASE_URL, fetchRuns } from '../services/api'
import type { RunRecord } from '../types/types'

export const RUNS_POLL_INTERVAL_MS = 2000

export interface UseRunsListResult {
  runs: RunRecord[]
  // null means "All Runs".
  selectedRunId: string | null
  setSelectedRunId: (runId: string | null) => void
  isLoading: boolean
  error: string | null
}

// TODO(contract): if several runs are active, this picks the first one in the
// order /api/runs returns them; confirm that order with Karunathilaka.
export function pickDefaultRunId(runs: RunRecord[]): string | null {
  const run = runs.find((r) => r.status === 'active') ?? runs[0]
  return run?.run_id ?? null
}

export function useRunsList(apiBaseUrl: string = DEFAULT_API_BASE_URL): UseRunsListResult {
  const [runs, setRuns] = useState<RunRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // undefined = the operator has not chosen yet, so follow the default run.
  const [userSelection, setUserSelection] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    // Schedules the next poll only after the previous one settles, so a slow
    // backend never has overlapping /api/runs requests in flight.
    const poll = async () => {
      try {
        const next = await fetchRuns(apiBaseUrl, controller.signal)
        if (controller.signal.aborted) return
        setRuns(next)
        setError(null)
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      }
      setIsLoading(false)
      timer = setTimeout(poll, RUNS_POLL_INTERVAL_MS)
    }

    void poll()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [apiBaseUrl])

  const setSelectedRunId = useCallback((runId: string | null) => setUserSelection(runId), [])
  const selectedRunId = userSelection === undefined ? pickDefaultRunId(runs) : userSelection

  return { runs, selectedRunId, setSelectedRunId, isLoading, error }
}
