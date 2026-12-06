import clsx from 'clsx'
import { Database, ShieldCheck } from 'lucide-react'
import type { BackendHealth } from '../services/api'

interface HeaderProps {
  isConnected: boolean
  apiBaseUrl: string
  backendHealth: BackendHealth | null
}

export function Header({ isConnected, apiBaseUrl, backendHealth }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-slate-800 bg-slate-950/60 px-6 py-3">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-indigo-400" aria-hidden="true" />
        <div>
          <h1 className="text-lg font-semibold tracking-[0.2em]">AGENT GUARDIAN</h1>
          <p className="text-xs text-slate-400">External Agent Telemetry &amp; Loop Supervisor</p>
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-3 text-xs">
        <span className="font-mono text-slate-500" title="Backend API">
          {apiBaseUrl}
        </span>
        <DbIndicator health={backendHealth} />
        <span
          className={clsx(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ring-1 ring-inset',
            isConnected
              ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
              : 'bg-red-500/15 text-red-300 ring-red-500/40',
          )}
        >
          <span
            className={clsx('h-2 w-2 rounded-full', isConnected ? 'bg-emerald-400' : 'bg-red-400')}
            aria-hidden="true"
          />
          {isConnected ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
    </header>
  )
}

// TODO(contract): confirm with Karunathilaka what `ok` and `db` each mean in
// /api/health; this treats `db` as "database reachable".
function DbIndicator({ health }: { health: BackendHealth | null }) {
  const state = health === null ? 'unknown' : health.db ? 'ok' : 'down'
  const label = { unknown: 'DB ?', ok: 'DB OK', down: 'DB DOWN' }[state]

  return (
    <span
      title="Database status from /api/health"
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-1 ring-1 ring-inset',
        state === 'ok' && 'text-emerald-300 ring-emerald-500/40',
        state === 'down' && 'text-red-300 ring-red-500/40',
        state === 'unknown' && 'text-slate-400 ring-slate-600',
      )}
    >
      <Database className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
