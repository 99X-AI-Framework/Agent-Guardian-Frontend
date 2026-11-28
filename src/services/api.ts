import type { RunRecord } from "@/types/types";

export interface ApiHealthResponse {
  ok: boolean;
  db: boolean;
}

const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8765";

function normalizeBaseUrl(apiBaseUrl: string): string {
  return apiBaseUrl.replace(/\/+$/, "");
}

export async function fetchRuns(
  apiBaseUrl: string = DEFAULT_API_BASE_URL
): Promise<RunRecord[]> {
  const response = await fetch(`${normalizeBaseUrl(apiBaseUrl)}/api/runs`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch runs (${response.status})`);
  }

  const data = (await response.json()) as
    | RunRecord[]
    | { runs?: RunRecord[] };
  return Array.isArray(data) ? data : (data.runs ?? []);
}

export async function fetchHealth(
  apiBaseUrl: string = DEFAULT_API_BASE_URL
): Promise<ApiHealthResponse> {
  const response = await fetch(`${normalizeBaseUrl(apiBaseUrl)}/api/health`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch health (${response.status})`);
  }

  return (await response.json()) as ApiHealthResponse;
}
