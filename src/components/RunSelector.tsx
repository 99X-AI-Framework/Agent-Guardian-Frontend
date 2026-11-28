"use client";

import { Activity, ChevronDown, Layers } from "lucide-react";
import type { RunRecord } from "@/types/types";

export interface RunSelectorProps {
  runs: RunRecord[];
  selectedRunId: string | null;
  onSelectRun: (runId: string | null) => void;
  isLoading?: boolean;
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

export function RunSelector({
  runs,
  selectedRunId,
  onSelectRun,
  isLoading = false,
}: RunSelectorProps) {
  const selectedRun =
    selectedRunId !== null
      ? (runs.find((run) => run.run_id === selectedRunId) ?? null)
      : null;

  const activeCount = runs.filter((run) => !isRunEnded(run)).length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        <label
          htmlFor="run-selector"
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          <Layers className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>Execution Run</span>
        </label>

        <div className="relative min-w-[260px] flex-1 sm:max-w-xl">
          <select
            id="run-selector"
            value={selectedRunId ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              onSelectRun(value === "" ? null : value);
            }}
            disabled={isLoading && runs.length === 0}
            className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-950 py-2 pl-3 pr-9 font-mono text-xs text-slate-100 shadow-sm transition-colors hover:border-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">
              {`All Runs (${activeCount} Active / ${runs.length} Total)`}
            </option>
            {runs.map((run) => {
              const badge = isRunEnded(run) ? "Ended" : "Active";
              return (
                <option key={run.run_id} value={run.run_id}>
                  {`${run.run_id} [${badge}] — ${formatTimestamp(run.started_at)}`}
                </option>
              );
            })}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs">
        {selectedRun ? (
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold ${
                isRunEnded(selectedRun)
                  ? "border-slate-700 bg-slate-800 text-slate-300"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRunEnded(selectedRun)
                    ? "bg-slate-400"
                    : "animate-pulse bg-emerald-400"
                }`}
              />
              {isRunEnded(selectedRun) ? "Ended" : "Active"}
            </span>
            <span className="hidden font-mono text-slate-400 md:inline">
              {`Started ${formatTimestamp(selectedRun.started_at)}`}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-medium text-sky-300">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            {isLoading && runs.length === 0
              ? "Loading runs..."
              : `${activeCount} Active / ${runs.length} Total`}
          </span>
        )}
      </div>
    </div>
  );
}
