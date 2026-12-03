import { DisconnectedBanner } from './components/DisconnectedBanner'
import { ExecutionTimeline } from './components/ExecutionTimeline'
import { Header } from './components/Header'
import { LiveDashboard } from './components/LiveDashboard'
import { RunSelector } from './components/RunSelector'
import { useBackendHealth } from './hooks/useBackendHealth'
import { useEventStream } from './hooks/useEventStream'
import { useRunsList } from './hooks/useRunsList'
import { DEFAULT_API_BASE_URL } from './services/api'

const API_BASE_URL = DEFAULT_API_BASE_URL

function App() {
  const { runs, selectedRunId, setSelectedRunId, isLoading, error: runsError } = useRunsList(API_BASE_URL)
  // Wait for the first /api/runs answer so the stream opens on the default run
  // directly, instead of briefly streaming "All Runs" and then switching.
  const { events, isConnected, connectionError, lastEventId } = useEventStream(selectedRunId, API_BASE_URL, {
    enabled: !isLoading,
  })
  const { health: backendHealth } = useBackendHealth(API_BASE_URL)

  const selectedRun = runs.find((run) => run.run_id === selectedRunId) ?? null

  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-slate-100 lg:h-screen">
      <DisconnectedBanner isConnected={isConnected} connectionError={connectionError} />
      <Header isConnected={isConnected} apiBaseUrl={API_BASE_URL} backendHealth={backendHealth} />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-800 px-6 py-3">
        <RunSelector
          runs={runs}
          selectedRunId={selectedRunId}
          onSelectRun={setSelectedRunId}
          isLoading={isLoading}
        />
        {selectedRun?.agent_name && (
          <span className="text-sm text-slate-400">
            Agent <span className="font-medium text-slate-200">{selectedRun.agent_name}</span>
          </span>
        )}
        {lastEventId !== null && (
          <span className="font-mono text-xs text-slate-500">last event #{lastEventId}</span>
        )}
        {runsError && (
          <span role="alert" className="text-sm text-red-300">
            Could not load runs: {runsError}
          </span>
        )}
      </div>

      <main className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:p-6">
        <LiveDashboard run={selectedRun} events={events} />
        <div className="flex min-h-96 flex-1 flex-col lg:min-h-0">
          <ExecutionTimeline events={events} />
        </div>
      </main>
    </div>
  )
}

export default App
