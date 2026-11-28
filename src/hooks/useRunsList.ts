"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchRuns } from "@/services/api";
import type { RunRecord } from "@/types/types";

export interface UseRunsListResult {
  runs: RunRecord[];
  selectedRunId: string | null;
  setSelectedRunId: (runId: string | null) => void;
  selectedRun: RunRecord | null;
  isLoading: boolean;
  error: string | null;
  now: Date;
}

const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8765";
const POLL_INTERVAL_MS = 2000;
const CLOCK_TICK_MS = 1000;

function pickDefaultRunId(runs: RunRecord[]): string | null {
  if (runs.length === 0) return null;

  const byNewest = (a: RunRecord, b: RunRecord) =>
    new Date(b.started_at).getTime() - new Date(a.started_at).getTime();

  const activeRuns = runs
    .filter((run) => run.status === "active" && run.ended_at === null)
    .sort(byNewest);

  if (activeRuns.length > 0) {
    return activeRuns[0].run_id;
  }

  const allSorted = [...runs].sort(byNewest);
  return allSorted[0]?.run_id ?? null;
}

export function useRunsList(
  apiBaseUrl: string = DEFAULT_API_BASE_URL
): UseRunsListResult {
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [selectedRunId, setSelectedRunIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  const hasManualSelection = useRef<boolean>(false);

  const setSelectedRunId = useCallback((runId: string | null) => {
    hasManualSelection.current = true;
    setSelectedRunIdState(runId);
  }, []);

  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setNow(new Date());
    }, CLOCK_TICK_MS);

    return () => {
      window.clearInterval(clockInterval);
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const pollRuns = async () => {
      try {
        const nextRuns = await fetchRuns(apiBaseUrl);
        if (isCancelled) return;

        setRuns(nextRuns);
        setError(null);

        setSelectedRunIdState((current) => {
          if (current !== null) {
            const stillExists = nextRuns.some((r) => r.run_id === current);
            if (stillExists) {
              return current;
            }
            // Selected run disappeared (e.g., DB reset) — re-select default
            hasManualSelection.current = false;
            return pickDefaultRunId(nextRuns);
          }

          // current === null: only auto-select if user has NOT manually chosen "All Runs"
          if (!hasManualSelection.current) {
            return pickDefaultRunId(nextRuns);
          }

          return null;
        });
      } catch (err) {
        if (isCancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to fetch runs list"
        );
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void pollRuns();
    const pollInterval = window.setInterval(() => {
      void pollRuns();
    }, POLL_INTERVAL_MS);

    return () => {
      isCancelled = true;
      window.clearInterval(pollInterval);
    };
  }, [apiBaseUrl]);

  const selectedRun = useMemo(() => {
    if (selectedRunId === null) return null;
    return runs.find((run) => run.run_id === selectedRunId) ?? null;
  }, [runs, selectedRunId]);

  return {
    runs,
    selectedRunId,
    setSelectedRunId,
    selectedRun,
    isLoading,
    error,
    now,
  };
}
