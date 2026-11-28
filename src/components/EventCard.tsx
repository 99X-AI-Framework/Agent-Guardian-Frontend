"use client";

import { Clock, Cpu, Globe, Wrench } from "lucide-react";
import { ExactLoopBadge } from "@/components/ExactLoopBadge";
import type { StoredEvent } from "@/types/types";

export interface EventCardProps {
  event: StoredEvent;
}

function formatEventTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
    hour12: false,
  });
}

export function EventCard({ event }: EventCardProps) {
  const isError = event.status === "ERROR";
  const hasExactLoop = event.detection_flags.includes("EXACT_LOOP");
  const isTransport = event.is_transport_detail === true;

  const borderClass = isError
    ? "border-red-500/80"
    : hasExactLoop
      ? "border-amber-500/80"
      : "border-slate-800";

  const containerClass = isTransport
    ? `ml-6 rounded-xl border ${borderClass} bg-slate-900/45 p-3 opacity-80 transition-colors`
    : `rounded-xl border ${borderClass} bg-slate-900/90 p-4 shadow-sm transition-colors`;

  return (
    <article className={containerClass}>
      {hasExactLoop && (
        <ExactLoopBadge
          toolName={event.tool_name}
          argumentsHash={event.arguments_hash}
        />
      )}

      {/* Top row: Type/Transport badge, tool/provider, timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {isTransport ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>HTTP TRANSPORT DETAIL</span>
            </span>
          ) : event.event_type === "LLM_CALL" ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-purple-300">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              <span>LLM_CALL</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-blue-300">
              <Wrench className="h-3 w-3" aria-hidden="true" />
              <span>TOOL_EXECUTION</span>
            </span>
          )}

          {event.tool_name && (
            <span className="font-mono text-xs font-semibold text-slate-100">
              {event.tool_name}
            </span>
          )}

          {event.provider && (
            <span className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
              {event.provider}
            </span>
          )}
        </div>

        <span className="font-mono text-[11px] text-slate-400">
          {formatEventTime(event.timestamp)}
        </span>
      </div>

      {/* Arguments preview — strictly React text node (REQ-11.8) */}
      <div className="mt-2.5">
        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-slate-950 p-2 font-mono text-xs text-slate-200">
          {event.arguments_preview || "(empty preview)"}
        </pre>
      </div>

      {/* Bottom row: duration_ms, status badge, step_id, correlation_id */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono text-slate-300">
            <Clock className="h-3 w-3 text-slate-500" aria-hidden="true" />
            {`${event.duration_ms} ms`}
          </span>

          <span
            className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono font-semibold ${
              isError
                ? "border border-red-500/40 bg-red-500/15 text-red-300"
                : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {event.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-slate-500">
          <span>{`step: ${event.step_id}`}</span>
          <span>{`corr: ${event.correlation_id}`}</span>
        </div>
      </div>
    </article>
  );
}
