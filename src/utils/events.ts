import type { StoredEvent } from '../types/types'

// TODO(contract): confirm the exact flag string with Ayodhya.
export const EXACT_LOOP_FLAG = 'EXACT_LOOP'

export function hasExactLoop(event: StoredEvent): boolean {
  return event.detection_flags.includes(EXACT_LOOP_FLAG)
}

export function isStepEvent(event: StoredEvent): boolean {
  return event.event_type === 'LLM_CALL' || event.event_type === 'TOOL_EXECUTION'
}
