import type { ChangeEvent } from 'react'
import type { RunRecord } from '../types/types'
import { formatTimestamp, RUN_STATUS_LABELS } from '../utils/format'
import { RunStatusBadge } from './RunStatusBadge'

// Real run ids are never empty, so '' safely represents "All Runs".
const ALL_RUNS_VALUE = ''

interface RunSelectorProps {
  runs: RunRecord[]
  selectedRunId: string | null
  onSelectRun: (runId: string | null) => void
  isLoading?: boolean
}

export function RunSelector({ runs, selectedRunId, onSelectRun, isLoading = false }: RunSelectorProps) {
  const selectedRun = runs.find((run) => run.run_id === selectedRunId) ?? null

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    onSelectRun(value === ALL_RUNS_VALUE ? null : value)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor="run-selector" className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Run
      </label>
      <select
        id="run-selector"
        value={selectedRunId ?? ALL_RUNS_VALUE}
        onChange={handleChange}
        disabled={isLoading && runs.length === 0}
        className="min-w-72 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 font-mono text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
      >
        <option value={ALL_RUNS_VALUE}>All Runs</option>
        {/* Keeps the dropdown in sync with the stream if the run drops out of /api/runs. */}
        {selectedRunId && !selectedRun && (
          <option value={selectedRunId}>{selectedRunId} · not in run list</option>
        )}
        {runs.map((run) => (
          <option key={run.run_id} value={run.run_id}>
            {run.run_id} · {RUN_STATUS_LABELS[run.status]} · {formatTimestamp(run.started_at)}
          </option>
        ))}
      </select>

      {isLoading && runs.length === 0 && <span className="text-sm text-slate-400">Loading runs…</span>}

      {selectedRun && (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <RunStatusBadge status={selectedRun.status} />
          <span>Started {formatTimestamp(selectedRun.started_at)}</span>
        </div>
      )}
    </div>
  )
}
