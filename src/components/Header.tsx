"use client";

import { Server, Shield } from "lucide-react";

export interface HeaderProps {
  isConnected: boolean;
  apiBaseUrl: string;
}

export function Header({ isConnected, apiBaseUrl }: HeaderProps) {
  return (
    <header className="border-b border-[#e2e8e5] bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d1e7dd] bg-[#eef7f3] text-[#16805c]">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[#111827] sm:text-lg">
              AGENT GUARDIAN
            </h1>
            <p className="text-xs font-medium text-[#52606d]">
              External Agent Telemetry &amp; Loop Supervisor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8e5] bg-[#f8faf9] px-3 py-1.5 font-mono text-xs text-[#334155]">
            <Server className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
            <span>{apiBaseUrl}</span>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
              isConnected
                ? "border-[#113028] bg-[#113028] text-white shadow-xs"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? "animate-pulse bg-emerald-400"
                  : "bg-red-500"
              }`}
            />
            {isConnected ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
      </div>
    </header>
  );
}
