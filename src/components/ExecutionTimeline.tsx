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
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#e2e8e5] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_6px_16px_rgba(16,24,40,0.04)]"
    >
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8e5] bg-[#f8faf9] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#16805c]" aria-hidden="true" />
          <h2 className="text-sm font-bold tracking-tight text-[#111827]">
            Execution Timeline
          </h2>
          <span className="rounded-full border border-[#d5dfdb] bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-[#113028]">
            {visibleEvents.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#334155]">
          <label className="inline-flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={showTransportDetails}
              onChange={(event) =>
                setShowTransportDetails(event.target.checked)
              }
              className="h-3.5 w-3.5 rounded border-[#cbd5e1] accent-[#113028] focus:ring-[#113028]"
            />
            {showTransportDetails ? (
              <Eye className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
            ) : (
              <EyeOff
                className="h-3.5 w-3.5 text-[#94a3b8]"
                aria-hidden="true"
              />
            )}
            <span className="font-medium">
              Show nested HTTP transport details
            </span>
            {hiddenTransportCount > 0 && (
              <span className="rounded bg-[#e8efec] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#334155]">
                {hiddenTransportCount}
              </span>
            )}
          </label>

          <label className="inline-flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(event) => setAutoScroll(event.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#cbd5e1] accent-[#113028] focus:ring-[#113028]"
            />
            <ArrowDownToLine
              className={`h-3.5 w-3.5 ${
                autoScroll ? "text-[#16805c]" : "text-[#94a3b8]"
              }`}
              aria-hidden="true"
            />
            <span className="font-medium">Auto-scroll to latest</span>
          </label>
        </div>
      </div>

      {/* Scrollable timeline body */}
      <div
        ref={scrollContainerRef}
        className="flex-1 space-y-3 overflow-y-auto bg-[#fafcfb] p-5"
      >
        {visibleEvents.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d5dfdb] bg-white px-6 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#e2e8e5] bg-[#f4f7f6] text-[#64748b]">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[#111827]">
              {selectedRunId
                ? `No events recorded yet for run "${selectedRunId}"`
                : "Waiting for live agent telemetry events..."}
            </p>
            <p className="mt-1 max-w-md text-xs text-[#64748b]">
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
