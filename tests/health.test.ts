import { describe, expect, it } from "vitest";
import { computeHealth } from "../src/types/health";
import type { RunRecord } from "../src/types/types";

const BASE_NOW = new Date("2026-01-01T12:00:00.000Z");

function makeRun(overrides: Partial<RunRecord> = {}): RunRecord {
  return {
    run_id: "run-001",
    started_at: "2026-01-01T11:55:00.000Z",
    ended_at: null,
    last_heartbeat_at: new Date(BASE_NOW.getTime() - 5_000).toISOString(),
    dropped_count: 0,
    status: "active",
    healthy: true,
    ...overrides,
  };
}

describe("computeHealth", () => {
  it('returns "healthy" at 10s and 14.9s elapsed since last_heartbeat_at', () => {
    const runAt10s = makeRun({
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 10_000).toISOString(),
    });
    const runAt14_9s = makeRun({
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 14_900).toISOString(),
    });

    expect(computeHealth(runAt10s, 5, BASE_NOW)).toBe("healthy");
    expect(computeHealth(runAt14_9s, 5, BASE_NOW)).toBe("healthy");
  });

  it('returns "unhealthy" at 15.0s and 16s elapsed since last_heartbeat_at', () => {
    const runAt15s = makeRun({
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 15_000).toISOString(),
    });
    const runAt16s = makeRun({
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 16_000).toISOString(),
    });

    expect(computeHealth(runAt15s, 5, BASE_NOW)).toBe("unhealthy");
    expect(computeHealth(runAt16s, 5, BASE_NOW)).toBe("unhealthy");
  });

  it('returns "unhealthy" when last_heartbeat_at is null on an active run', () => {
    const runNoHeartbeat = makeRun({
      status: "active",
      ended_at: null,
      last_heartbeat_at: null,
    });

    expect(computeHealth(runNoHeartbeat, 5, BASE_NOW)).toBe("unhealthy");
  });

  it('returns "ended" when status === "ended" or ended_at is non-null', () => {
    const endedByStatus = makeRun({
      status: "ended",
      ended_at: null,
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 1_000).toISOString(),
    });
    const endedByTimestamp = makeRun({
      status: "active",
      ended_at: "2026-01-01T11:59:59.000Z",
      last_heartbeat_at: new Date(BASE_NOW.getTime() - 1_000).toISOString(),
    });

    expect(computeHealth(endedByStatus, 5, BASE_NOW)).toBe("ended");
    expect(computeHealth(endedByTimestamp, 5, BASE_NOW)).toBe("ended");
  });
});
