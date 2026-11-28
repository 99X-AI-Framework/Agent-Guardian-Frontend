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
    <div className="flex min-h-screen flex-col bg-[#f4f7f6] text-[#111827] lg:h-screen">
      <DisconnectedBanner
        isConnected={isConnected}
        connectionError={connectionError}
      />

      <Header isConnected={isConnected} apiBaseUrl={API_BASE_URL} />

      <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6 lg:overflow-hidden">
        <RunSelector
          runs={runs}
          selectedRunId={selectedRunId}
          onSelectRun={setSelectedRunId}
          isLoading={isLoading}
        />

        {runsError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 shadow-xs"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-amber-600"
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
