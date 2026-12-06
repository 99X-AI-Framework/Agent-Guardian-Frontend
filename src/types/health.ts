import type { HealthStatus, RunRecord } from './types'

// TODO(contract): confirm the 5 s worker heartbeat interval with Cooray.
export const DEFAULT_HEARTBEAT_INTERVAL_SEC = 5

export const MISSED_HEARTBEATS_BEFORE_UNHEALTHY = 3

export function computeHealth(
  run: RunRecord,
  heartbeatIntervalSec: number = DEFAULT_HEARTBEAT_INTERVAL_SEC,
  now: Date = new Date(),
): HealthStatus {
  // A finished process is not expected to heartbeat; 'failed' is still shown
  // as its own state by the run-status UI, not by the health indicator.
  if (run.status === 'ended' || run.status === 'failed') return 'ended'
  if (!run.last_heartbeat_at) return 'unhealthy'

  const lastHeartbeatMs = new Date(run.last_heartbeat_at).getTime()
  const diffSec = (now.getTime() - lastHeartbeatMs) / 1000

  // An unparseable timestamp yields NaN, which fails this check and reports
  // 'unhealthy' rather than silently claiming the agent is alive.
  return diffSec <= MISSED_HEARTBEATS_BEFORE_UNHEALTHY * heartbeatIntervalSec
    ? 'healthy'
    : 'unhealthy'
}
