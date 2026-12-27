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
    ? "border-red-400"
    : hasExactLoop
      ? "border-amber-400"
      : "border-[#e2e8e5]";

  const containerClass = isTransport
    ? `ml-6 rounded-xl border ${borderClass} bg-[#f8faf9] p-3.5 opacity-85 transition-colors`
    : `rounded-xl border ${borderClass} bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors`;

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
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>HTTP TRANSPORT DETAIL</span>
            </span>
          ) : event.event_type === "LLM_CALL" ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-purple-700">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              <span>LLM_CALL</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-blue-700">
              <Wrench className="h-3 w-3" aria-hidden="true" />
              <span>TOOL_EXECUTION</span>
            </span>
          )}

          {event.tool_name && (
            <span className="font-mono text-xs font-semibold text-[#111827]">
              {event.tool_name}
            </span>
          )}

          {event.provider && (
            <span className="rounded-md border border-[#e2e8e5] bg-[#f4f7f6] px-2 py-0.5 font-mono text-[11px] text-[#52606d]">
              {event.provider}
            </span>
          )}
        </div>

        <span className="font-mono text-[11px] text-[#64748b]">
          {formatEventTime(event.timestamp)}
        </span>
      </div>

      {/* Arguments preview — strictly React text node (REQ-11.8) */}
      <div className="mt-2.5">
        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-[#e5eae8] bg-[#f4f7f6] p-2.5 font-mono text-xs text-[#1e293b]">
          {event.arguments_preview || "(empty preview)"}
        </pre>
      </div>

      {/* Bottom row: duration_ms, status badge, step_id, correlation_id */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748b]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono font-medium text-[#334155]">
            <Clock className="h-3 w-3 text-[#94a3b8]" aria-hidden="true" />
            {`${event.duration_ms} ms`}
          </span>

          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono font-semibold ${
              isError
                ? "border border-red-200 bg-red-50 text-red-700"
                : "border border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {event.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[#64748b]">
          <span>{`step: ${event.step_id}`}</span>
          <span>{`corr: ${event.correlation_id}`}</span>
        </div>
      </div>
    </article>
  );
}
