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
      className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400 bg-gradient-to-r from-red-50 via-amber-50 to-red-50 px-3.5 py-2.5 text-xs text-red-950 shadow-xs animate-pulse"
    >
      <div className="flex items-center gap-2 font-bold tracking-wide text-red-800">
        <AlertTriangle
          className="h-4 w-4 shrink-0 text-red-600"
          aria-hidden="true"
        />
        <span>EXACT LOOP DETECTED — 3x Identical Repetition</span>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11px] text-amber-950">
        <span>{`tool: ${toolName ?? "unknown"}`}</span>
        <span className="rounded-md border border-red-200 bg-white/90 px-2 py-0.5 font-semibold text-red-700">
          {`hash: ${hashPrefix}`}
        </span>
      </div>
    </div>
  );
}
