// Mirrors Karunathilaka's contract.py / CONTRACT.md (as specified in the plan PDF).
// TODO(contract): verify every field name, optionality and enum value once
// CONTRACT.md and contract.py are available.

export type EventType =
  | 'RUN_START'
  | 'RUN_END'
  | 'HEARTBEAT'
  | 'LLM_CALL'
  | 'TOOL_EXECUTION'

export type EventStatus = 'SUCCESS' | 'ERROR'

export type RunStatus = 'active' | 'ended' | 'failed'

export interface StoredEvent {
  row_id: number
  protocol_version: string
  message_id: string
  run_id: string
  step_id?: string
  correlation_id: string
  parent_correlation_id?: string
  // TODO(contract): confirm the format includes a UTC offset ("Z" or "+00:00").
  // Without one, the browser parses it as local time.
  timestamp: string
  event_type: EventType
  tool_name?: string | null
  provider?: string | null
  model?: string | null
  arguments_preview?: string
  arguments_hash?: string
  output_hash?: string
  status: EventStatus
  duration_ms?: number
  is_transport_detail: boolean
  // TODO(contract): obtain the full list of flag values from Ayodhya
  // ('EXACT_LOOP' is the only one named in the plan).
  detection_flags: string[]
}

export interface RunRecord {
  run_id: string
  agent_name?: string
  started_at: string
  ended_at?: string | null
  // TODO(contract): same timestamp-format question as StoredEvent.timestamp.
  last_heartbeat_at?: string
  dropped_count: number
  status: RunStatus
}

export type HealthStatus = 'healthy' | 'unhealthy' | 'ended'
