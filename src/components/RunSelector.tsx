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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2e8e5] bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_12px_rgba(16,24,40,0.03)]">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        <label
          htmlFor="run-selector"
          className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2563eb]"
        >
          <Layers className="h-4 w-4 text-[#16805c]" aria-hidden="true" />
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
            className="w-full appearance-none rounded-lg border border-[#d5dfdb] bg-[#f8faf9] py-2 pl-3 pr-9 font-mono text-xs text-[#111827] transition-colors hover:border-[#b7c7c1] focus:border-[#113028] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#113028]/15 disabled:cursor-not-allowed disabled:opacity-60"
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
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]"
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
                  ? "border-slate-200 bg-slate-100 text-slate-600"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRunEnded(selectedRun)
                    ? "bg-slate-400"
                    : "animate-pulse bg-emerald-500"
                }`}
              />
              {isRunEnded(selectedRun) ? "Ended" : "Active"}
            </span>
            <span className="hidden font-mono text-[#64748b] md:inline">
              {`Started ${formatTimestamp(selectedRun.started_at)}`}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-medium text-[#2563eb]">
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
