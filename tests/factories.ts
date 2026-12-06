// Test data shaped by the types in the plan, not real backend samples.
import type { RunRecord, StoredEvent } from '../src/types/types'

export function makeEvent(overrides: Partial<StoredEvent> = {}): StoredEvent {
  return {
    row_id: 1,
    protocol_version: '1.0',
    message_id: 'msg-1',
    run_id: 'run-a',
    correlation_id: 'corr-1',
    timestamp: '2026-01-01T12:00:00.000Z',
    event_type: 'TOOL_EXECUTION',
    status: 'SUCCESS',
    is_transport_detail: false,
    detection_flags: [],
    ...overrides,
  }
}

export function makeRun(overrides: Partial<RunRecord> = {}): RunRecord {
  return {
    run_id: 'run-a',
    started_at: '2026-01-01T12:00:00.000Z',
    dropped_count: 0,
    status: 'active',
    ...overrides,
  }
}
