"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownToLine, Eye, EyeOff, Terminal } from "lucide-react";
import { EventCard } from "@/components/EventCard";
import type { StoredEvent } from "@/types/types";

export interface ExecutionTimelineProps {
  events: StoredEvent[];
  selectedRunId?: string | null;
}

export function ExecutionTimeline({
  events,
  selectedRunId = null,
}: ExecutionTimelineProps) {
  const [showTransportDetails, setShowTransportDetails] =
    useState<boolean>(false);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const visibleEvents = useMemo(
    () => events.filter((e) => !e.is_transport_detail || showTransportDetails),
    [events, showTransportDetails]
  );

  const hiddenTransportCount = useMemo(
    () => events.filter((e) => e.is_transport_detail).length,
    [events]
  );

  useEffect(() => {
    if (!autoScroll) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [visibleEvents.length, autoScroll]);

  return (
    <section
      aria-label="Execution Timeline"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60"
    >
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">
            Execution Timeline
          </h2>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
            {visibleEvents.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <label className="inline-flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={showTransportDetails}
              onChange={(event) =>
                setShowTransportDetails(event.target.checked)
              }
              className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-950 text-sky-500 focus:ring-sky-500"
            />
            {showTransportDetails ? (
              <Eye className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            ) : (
              <EyeOff
                className="h-3.5 w-3.5 text-slate-500"
                aria-hidden="true"
              />
            )}
            <span>Show nested HTTP transport details</span>
            {hiddenTransportCount > 0 && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                {hiddenTransportCount}
              </span>
            )}
          </label>

          <label className="inline-flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(event) => setAutoScroll(event.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-950 text-sky-500 focus:ring-sky-500"
            />
            <ArrowDownToLine
              className={`h-3.5 w-3.5 ${
                autoScroll ? "text-emerald-400" : "text-slate-500"
              }`}
              aria-hidden="true"
            />
            <span>Auto-scroll to latest</span>
          </label>
        </div>
      </div>

      {/* Scrollable timeline body */}
      <div
        ref={scrollContainerRef}
        className="flex-1 space-y-3 overflow-y-auto p-4"
      >
        {visibleEvents.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 px-6 py-10 text-center">
            <Terminal
              className="mb-3 h-8 w-8 text-slate-600"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-slate-300">
              {selectedRunId
                ? `No events recorded yet for run "${selectedRunId}"`
                : "Waiting for live agent telemetry events..."}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              {hiddenTransportCount > 0
                ? `${hiddenTransportCount} nested HTTP transport ${
                    hiddenTransportCount === 1 ? "event is" : "events are"
                  } hidden. Enable "Show nested HTTP transport details" to inspect them.`
                : "LLM_CALL and TOOL_EXECUTION events streamed over SSE will appear here chronologically."}
            </p>
          </div>
        ) : (
          visibleEvents.map((event) => (
            <EventCard key={event.row_id} event={event} />
          ))
        )}
      </div>
    </section>
  );
}
