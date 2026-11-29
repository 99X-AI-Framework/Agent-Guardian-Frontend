"use client";

import { useEffect, useRef, useState } from "react";
import type { StoredEvent } from "@/types/types";

export interface UseEventStreamResult {
  events: StoredEvent[];
  isConnected: boolean;
  connectionError: string | null;
  lastEventId: string | null;
}

const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8765";
const CLOSED_RETRY_DELAY_MS = 2000;

export function useEventStream(
  runId: string | null,
  apiBaseUrl: string = DEFAULT_API_BASE_URL
): UseEventStreamResult {
  const [events, setEvents] = useState<StoredEvent[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const [reconnectTick, setReconnectTick] = useState<number>(0);

  const seenIdsRef = useRef<Set<number>>(new Set());
  const activeKeyRef = useRef<string>("");

  useEffect(() => {
    const seenIds = seenIdsRef.current;
    const streamKey = `${apiBaseUrl}::${runId ?? "__all__"}`;
    const isNewTarget = activeKeyRef.current !== streamKey;

    if (isNewTarget) {
      activeKeyRef.current = streamKey;
      seenIds.clear();
      setEvents([]);
      setLastEventId(null);
      setIsConnected(false);
      setConnectionError(null);
    }

    const baseUrl = apiBaseUrl.replace(/\/+$/, "");
    const url = runId
      ? `${baseUrl}/api/stream?run_id=${encodeURIComponent(runId)}&backfill=200`
      : `${baseUrl}/api/stream?backfill=200`;

    let retryTimer: number | null = null;
    let isRetrying = false;
    const es = new EventSource(url);

    es.onopen = () => {
      setIsConnected(true);
      setConnectionError(null);
    };

    es.onmessage = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as Partial<StoredEvent> | null;
        if (
          !parsed ||
          typeof parsed.row_id !== "number" ||
          (parsed.event_type !== "LLM_CALL" &&
            parsed.event_type !== "TOOL_EXECUTION")
        ) {
          return;
        }

        if (seenIds.has(parsed.row_id)) {
          return;
        }

        seenIds.add(parsed.row_id);
        setEvents((prev) => [...prev, parsed as StoredEvent]);
        setLastEventId(event.lastEventId || String(parsed.row_id));
      } catch {
        // Ignore malformed SSE payloads
      }
    };

    const handleReset = () => {
      seenIds.clear();
      setEvents([]);
      setLastEventId(null);
    };

    es.addEventListener("reset", handleReset);

    es.onerror = () => {
      setIsConnected(false);
      setConnectionError("Connection lost. Reconnecting...");
      // EventSource permanently closes on HTTP 503 (e.g., DB not ready yet); retry with backoff.
      if (es.readyState === EventSource.CLOSED && retryTimer === null) {
        retryTimer = window.setTimeout(() => {
          retryTimer = null;
          isRetrying = true;
          setReconnectTick((tick) => tick + 1);
        }, CLOSED_RETRY_DELAY_MS);
      }
    };

    return () => {
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
      es.removeEventListener("reset", handleReset);
      es.close();
      if (!isRetrying) {
        activeKeyRef.current = "";
        seenIds.clear();
        setEvents([]);
        setLastEventId(null);
      }
    };
}, [runId, apiBaseUrl, reconnectTick]);

return {
  events,
  isConnected,
  connectionError,
  lastEventId,
};
}
