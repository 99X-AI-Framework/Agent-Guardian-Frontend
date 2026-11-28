"use client";

import { Server, Shield } from "lucide-react";

export interface HeaderProps {
  isConnected: boolean;
  apiBaseUrl: string;
}

export function Header({ isConnected, apiBaseUrl }: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-wider text-slate-100 sm:text-lg">
              AGENT GUARDIAN
            </h1>
            <p className="text-xs text-slate-400">
              External Agent Telemetry &amp; Loop Supervisor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
            <Server className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>{apiBaseUrl}</span>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold tracking-wider ${
              isConnected
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-red-500/40 bg-red-500/15 text-red-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? "animate-pulse bg-emerald-400"
                  : "bg-red-400"
              }`}
            />
            {isConnected ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
      </div>
    </header>
  );
}
