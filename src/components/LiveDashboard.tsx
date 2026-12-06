import clsx from 'clsx'
import { Activity, HeartPulse, Layers, PackageX, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNow } from '../hooks/useNow'
import {
  computeHealth,
  DEFAULT_HEARTBEAT_INTERVAL_SEC,
  MISSED_HEARTBEATS_BEFORE_UNHEALTHY,
} from '../types/health'
import type { HealthStatus, RunRecord, StoredEvent } from '../types/types'
import { isStepEvent } from '../utils/events'
import { formatDuration, formatTimestamp, parseTimestamp } from '../utils/format'
import { RunStatusBadge } from './RunStatusBadge'

interface LiveDashboardProps {
  // null when no single run is selected ("All Runs", or runs not loaded yet).
  run: RunRecord | null
  events: StoredEvent[]
  heartbeatIntervalSec?: number
}

export function LiveDashboard({
  run,
  events,
  heartbeatIntervalSec = DEFAULT_HEARTBEAT_INTERVAL_SEC,
}: LiveDashboardProps) {
  const now = useNow()

  // TODO(contract): only counts events received by this page (the stream
  // backfills at most 200), so very long runs may be under-counted.
  const stepCount = events.filter(isStepEvent).length

  return (
    <section aria-label="Live dashboard" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardCard icon={Activity} title="Run Status">
        {run ? <RunStatusContent run={run} now={now} /> : <NoRunSelected />}
      </DashboardCard>

      <DashboardCard icon={HeartPulse} title="Health">
        {run ? (
          <HealthContent
            health={computeHealth(run, heartbeatIntervalSec, now)}
            run={run}
            now={now}
            thresholdSec={MISSED_HEARTBEATS_BEFORE_UNHEALTHY * heartbeatIntervalSec}
          />
        ) : (
          <NoRunSelected />
        )}
      </DashboardCard>

      <DashboardCard icon={PackageX} title="Telemetry Health">
        {run ? <DroppedContent droppedCount={run.dropped_count} /> : <NoRunSelected />}
      </DashboardCard>

      <DashboardCard icon={Layers} title="Total Steps">
        <p className="text-3xl font-semibold tabular-nums">{stepCount}</p>
        <p className="mt-1 text-sm text-slate-400">
          LLM calls + tool executions{run ? '' : ' across all runs'}
        </p>
      </DashboardCard>
    </section>
  )
}

interface DashboardCardProps {
  icon: LucideIcon
  title: string
  children: ReactNode
}

function DashboardCard({ icon: Icon, title, children }: DashboardCardProps) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
        <Icon className="h-4 w-4 text-indigo-400" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </div>
  )
}

function NoRunSelected() {
  return <p className="text-sm text-slate-500">Select a run to see this metric.</p>
}

function RunStatusContent({ run, now }: { run: RunRecord; now: Date }) {
  const startedMs = parseTimestamp(run.started_at)
  const endMs = run.status === 'active' ? now.getTime() : parseTimestamp(run.ended_at)
  const elapsed = startedMs !== null && endMs !== null ? formatDuration(endMs - startedMs) : '—'

  return (
    <>
      <RunStatusBadge status={run.status} />
      <p className="mt-2 text-2xl font-semibold tabular-nums">{elapsed}</p>
      <p className="mt-1 text-sm text-slate-400">Started {formatTimestamp(run.started_at)}</p>
    </>
  )
}

const HEALTH_BADGE: Record<HealthStatus, { label: string; className: string }> = {
  healthy: { label: 'HEALTHY', className: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40' },
  unhealthy: {
    label: 'UNHEALTHY – MISSED HEARTBEAT',
    className: 'animate-pulse bg-red-500/20 text-red-300 ring-red-500/60',
  },
  ended: { label: 'ENDED', className: 'bg-slate-500/15 text-slate-300 ring-slate-500/40' },
}

interface HealthContentProps {
  health: HealthStatus
  run: RunRecord
  now: Date
  thresholdSec: number
}

function HealthContent({ health, run, now, thresholdSec }: HealthContentProps) {
  const badge = HEALTH_BADGE[health]
  const lastHeartbeatMs = parseTimestamp(run.last_heartbeat_at)
  const heartbeatAge =
    lastHeartbeatMs === null ? 'No heartbeat received' : `Last heartbeat ${formatDuration(now.getTime() - lastHeartbeatMs)} ago`

  let detail: string
  if (health === 'ended') {
    detail = run.status === 'failed' ? 'Agent run failed.' : 'Agent finished execution.'
  } else if (health === 'unhealthy') {
    detail = `Warning: agent process may be hung (no heartbeat within ${thresholdSec}s).`
  } else {
    detail = `Heartbeat within the ${thresholdSec}s window.`
  }

  return (
    <>
      <span
        className={clsx(
          'inline-flex rounded-md px-2 py-1 text-xs font-bold tracking-wide ring-1 ring-inset',
          badge.className,
        )}
      >
        {badge.label}
      </span>
      <p className="mt-2 text-sm text-slate-300">{detail}</p>
      {health !== 'ended' && <p className="mt-1 text-xs text-slate-500">{heartbeatAge}</p>}
    </>
  )
}

// TODO(contract): confirm with Cooray whether dropped_count is cumulative for
// the run or per heartbeat window.
function DroppedContent({ droppedCount }: { droppedCount: number }) {
  const hasDrops = droppedCount > 0
  return (
    <>
      <p className={clsx('text-3xl font-semibold tabular-nums', hasDrops ? 'text-amber-300' : 'text-emerald-300')}>
        {droppedCount}
      </p>
      <p className="mt-1 text-sm text-slate-400">
        {hasDrops ? 'Telemetry events dropped by the worker' : 'No telemetry dropped'}
      </p>
    </>
  )
}
