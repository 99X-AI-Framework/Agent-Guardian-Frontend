import type { HealthStatus, RunRecord } from "./types";

export function computeHealth(
  run: RunRecord,
  heartbeatIntervalSec: number = 5,
  now: Date = new Date()
): HealthStatus {
  if (run.status === "ended" || run.ended_at !== null) return "ended";
  if (!run.last_heartbeat_at) return "unhealthy";
  const diffSec =
    (now.getTime() - new Date(run.last_heartbeat_at).getTime()) / 1000;
  return diffSec < 3 * heartbeatIntervalSec ? "healthy" : "unhealthy";
}
