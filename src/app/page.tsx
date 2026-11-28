"use client";

import { AlertCircle } from "lucide-react";
import { DisconnectedBanner } from "@/components/DisconnectedBanner";
import { ExecutionTimeline } from "@/components/ExecutionTimeline";
import { Header } from "@/components/Header";
import { LiveDashboard } from "@/components/LiveDashboard";
import { RunSelector } from "@/components/RunSelector";
import { useEventStream } from "@/hooks/useEventStream";
import { useRunsList } from "@/hooks/useRunsList";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8765";

export default function OperatorConsolePage() {
  const {
    runs,
    selectedRunId,
    setSelectedRunId,
    selectedRun,
    isLoading,
    error: runsError,
    now,
  } = useRunsList(API_BASE_URL);

  const { events, isConnected, connectionError } = useEventStream(
    selectedRunId,
    API_BASE_URL
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-slate-100 lg:h-screen">
      <DisconnectedBanner
        isConnected={isConnected}
        connectionError={connectionError}
      />

      <Header isConnected={isConnected} apiBaseUrl={API_BASE_URL} />

      <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6 lg:overflow-hidden">
        <RunSelector
          runs={runs}
          selectedRunId={selectedRunId}
          onSelectRun={setSelectedRunId}
          isLoading={isLoading}
        />

        {runsError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>{`Runs polling error: ${runsError}`}</span>
          </div>
        )}

        <LiveDashboard
          selectedRun={selectedRun}
          runs={runs}
          events={events}
          now={now}
        />

        <ExecutionTimeline events={events} selectedRunId={selectedRunId} />
      </main>
    </div>
  );
}
