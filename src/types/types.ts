export type StoredEventType = "LLM_CALL" | "TOOL_EXECUTION";
export type DetectionFlag = "EXACT_LOOP";

export interface StoredEvent {
  row_id: number;
  protocol_version: string;
  message_id: string;
  run_id: string;
  step_id: string;
  correlation_id: string;
  parent_correlation_id: string | null;
  timestamp: string;
  event_type: StoredEventType;
  tool_name: string | null;
  provider: string;
  arguments_preview: string;
  arguments_hash: string | null;
  output_hash: string | null;
  status: "SUCCESS" | "ERROR";
  duration_ms: number;
  is_transport_detail: boolean;
  detection_flags: DetectionFlag[];
}

export interface RunRecord {
  run_id: string;
  started_at: string;
  ended_at: string | null;
  last_heartbeat_at: string | null;
  dropped_count: number;
  status: "active" | "ended";
  healthy: boolean | null;
}

export type HealthStatus = "healthy" | "unhealthy" | "ended";
