"use client";

import { AlertTriangle } from "lucide-react";

export interface ExactLoopBadgeProps {
  toolName: string | null;
  argumentsHash: string | null;
}

export function ExactLoopBadge({
  toolName,
  argumentsHash,
}: ExactLoopBadgeProps) {
  const hashPrefix = (argumentsHash ?? "n/a").slice(0, 8);

  return (
    <div
      role="alert"
      className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/80 bg-gradient-to-r from-red-950/90 via-amber-950/85 to-red-950/90 px-3 py-2 text-xs text-amber-100 shadow-sm animate-pulse"
    >
      <div className="flex items-center gap-2 font-bold tracking-wide text-amber-200">
        <AlertTriangle
          className="h-4 w-4 shrink-0 text-red-400"
          aria-hidden="true"
        />
        <span>EXACT LOOP DETECTED — 3x Identical Repetition</span>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11px] text-amber-200/90">
        <span>{`tool: ${toolName ?? "unknown"}`}</span>
        <span className="rounded bg-slate-950/70 px-1.5 py-0.5 text-red-300">
          {`hash: ${hashPrefix}`}
        </span>
      </div>
    </div>
  );
}
