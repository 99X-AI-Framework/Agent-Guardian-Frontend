"use client";

import { Loader2 } from "lucide-react";

export interface DisconnectedBannerProps {
  isConnected: boolean;
  connectionError?: string | null;
}

export function DisconnectedBanner({
  isConnected,
  connectionError,
}: DisconnectedBannerProps) {
  if (isConnected) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 flex items-center justify-center gap-2.5 border-b border-red-500/50 bg-red-950/95 px-4 py-2 text-xs font-medium text-red-100 backdrop-blur"
    >
      <Loader2
        className="h-4 w-4 shrink-0 animate-spin text-red-300"
        aria-hidden="true"
      />
      <span>
        Backend stream disconnected. Reconnecting via SSE (Last-Event-ID)...
      </span>
      {connectionError && (
        <span className="hidden font-mono text-[11px] text-red-300/80 md:inline">
          {`(${connectionError})`}
        </span>
      )}
    </div>
  );
}
