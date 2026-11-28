"use client";

import {
  Activity,
  AlertTriangle,
  HeartPulse,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { computeHealth } from "@/types/health";
import type { HealthStatus, RunRecord, StoredEvent } from "@/types/types";

export interface LiveDashboardProps {
  selectedRun: RunRecord | null;
  runs: RunRecord[];
  events: StoredEvent[];
  now: Date;
}

function isRunEnded(run: RunRecord): boolean {
  return run.status === "ended" || run.ended_at !== null;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatElapsed(startedAt: string, endRef: Date): string {
  const startMs = new Date(startedAt).getTime();
  if (Number.isNaN(startMs)) return "—";
  const totalSec = Math.max(0, Math.floor((endRef.getTime() - startMs) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
  }
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

export function LiveDashboard({
  selectedRun,
  runs,
  events,
  now,
}: LiveDashboardProps) {
  const activeRuns = runs.filter((run) => !isRunEnded(run));

  // Card 1: Run Status
  const selectedEnded = selectedRun ? isRunEnded(selectedRun) : false;
  const elapsedEndRef =
    selectedRun && selectedRun.ended_at
      ? new Date(selectedRun.ended_at)
      : now;

  // Card 2: Heartbeat Health (NEVER call computeHealth(null))
  let healthState: HealthStatus | "idle";
  let healthSubtitle: string;

  if (selectedRun !== null) {
    const computed = computeHealth(selectedRun, 5, now);
    healthState = computed;

    if (computed === "ended") {
      healthSubtitle = selectedRun.ended_at
        ? `Ended at ${formatTimestamp(selectedRun.ended_at)}`
        : "Run has completed";
    } else if (!selectedRun.last_heartbeat_at) {
      healthSubtitle = "No heartbeat recorded yet";
    } else {
      const ageSec = Math.max(
        0,
        (now.getTime() - new Date(selectedRun.last_heartbeat_at).getTime()) /
          1000
      );
      healthSubtitle = `Last heartbeat ${ageSec.toFixed(1)}s ago`;
    }
  } else {
    const unhealthyActive = activeRuns.filter(
      (run) => computeHealth(run, 5, now) === "unhealthy"
    );
    const healthyActive = activeRuns.filter(
      (run) => computeHealth(run, 5, now) === "healthy"
    );

    if (unhealthyActive.length > 0) {
      healthState = "unhealthy";
      healthSubtitle = `${unhealthyActive.length} of ${activeRuns.length} active ${
        activeRuns.length === 1 ? "run" : "runs"
      } missed heartbeat`;
    } else if (healthyActive.length > 0) {
      healthState = "healthy";
      healthSubtitle = `All ${healthyActive.length} active ${
        healthyActive.length === 1 ? "run" : "runs"
      } within <15s window`;
    } else {
      healthState = "idle";
      healthSubtitle =
        runs.length > 0 ? "No currently active runs" : "Waiting for runs";
    }
  }

  // Card 3: Telemetry Integrity
  const droppedCount =
    selectedRun !== null
      ? selectedRun.dropped_count
      : runs.reduce((sum, run) => sum + (run.dropped_count ?? 0), 0);
  const hasDropped = droppedCount > 0;

  // Card 4: Top-Level Steps (exclude is_transport_detail === true)
  const topLevelStepsCount = events.filter(
    (event) => event.is_transport_detail === false
  ).length;
  const hiddenTransportCount = events.length - topLevelStepsCount;

  return (
    <section
      aria-label="Live Telemetry Dashboard"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Card 1: Run Status */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Run Status</span>
          <Activity className="h-4 w-4 text-sky-400" aria-hidden="true" />
        </div>

        {selectedRun !== null ? (
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  selectedEnded
                    ? "border-slate-700 bg-slate-800 text-slate-300"
                    : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    selectedEnded
                      ? "bg-slate-400"
                      : "animate-pulse bg-emerald-400"
                  }`}
                />
                {selectedEnded ? "ENDED" : "ACTIVE"}
              </span>
              <span className="font-mono text-xs text-slate-300">
                {formatElapsed(selectedRun.started_at, elapsedEndRef)}
              </span>
            </div>
            <p className="truncate font-mono text-xs text-slate-400">
              {`Started: ${formatTimestamp(selectedRun.started_at)}`}
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-1.5">
            <p className="text-lg font-bold text-slate-100">
              {`${activeRuns.length} Active / ${runs.length} Total Runs`}
            </p>
            <p className="text-xs text-slate-400">
              Aggregated across all tracked runs
            </p>
          </div>
        )}
      </div>

      {/* Card 2: Heartbeat Health */}
      <div
        className={`rounded-xl border p-4 shadow-sm transition-colors ${
          healthState === "unhealthy"
            ? "border-red-500/60 bg-red-950/30"
            : healthState === "healthy"
              ? "border-emerald-500/30 bg-slate-900/90"
              : "border-slate-800 bg-slate-900/90"
        }`}
      >
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Heartbeat Health</span>
          <HeartPulse
            className={`h-4 w-4 ${
              healthState === "unhealthy"
                ? "animate-pulse text-red-400"
                : healthState === "healthy"
                  ? "text-emerald-400"
                  : "text-slate-400"
            }`}
            aria-hidden="true"
          />
        </div>

        <div className="mt-3 space-y-1.5">
          {healthState === "healthy" && (
            <p className="text-sm font-bold tracking-wide text-emerald-400">
              HEALTHY (&lt;15s)
            </p>
          )}
          {healthState === "unhealthy" && (
            <p className="animate-pulse text-sm font-bold tracking-wide text-red-400">
              UNHEALTHY — MISSED HEARTBEAT
            </p>
          )}
          {healthState === "ended" && (
            <p className="text-sm font-bold tracking-wide text-slate-400">
              ENDED
            </p>
          )}
          {healthState === "idle" && (
            <p className="text-sm font-bold tracking-wide text-slate-400">
              ENDED / IDLE
            </p>
          )}
          <p className="text-xs text-slate-400">{healthSubtitle}</p>
        </div>
      </div>

      {/* Card 3: Telemetry Integrity */}
      <div
        className={`rounded-xl border p-4 shadow-sm ${
          hasDropped
            ? "border-amber-500/60 bg-amber-950/25"
            : "border-slate-800 bg-slate-900/90"
        }`}
      >
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Telemetry Integrity</span>
          {hasDropped ? (
            <ShieldAlert
              className="h-4 w-4 text-amber-400"
              aria-hidden="true"
            />
          ) : (
            <ShieldCheck
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-mono text-2xl font-bold ${
                hasDropped ? "text-amber-300" : "text-slate-100"
              }`}
            >
              {droppedCount}
            </span>
            <span className="text-xs text-slate-400">dropped events</span>
          </div>
          {hasDropped ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Queue overflow warning — events dropped</span>
            </p>
          ) : (
            <p className="text-xs text-emerald-400/90">
              Zero telemetry drops reported
            </p>
          )}
        </div>
      </div>

      {/* Card 4: Top-Level Steps */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Top-Level Steps</span>
          <ListChecks className="h-4 w-4 text-violet-400" aria-hidden="true" />
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-slate-100">
              {topLevelStepsCount}
            </span>
            <span className="text-xs text-slate-400">
              {topLevelStepsCount === 1 ? "step" : "steps"}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {hiddenTransportCount > 0
              ? `Excludes ${hiddenTransportCount} nested HTTP transport ${
                  hiddenTransportCount === 1 ? "detail" : "details"
                }`
              : "LLM calls & tool executions"}
          </p>
        </div>
      </div>
    </section>
  );
}
