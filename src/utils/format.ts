import type { RunStatus } from '../types/types'

const PLACEHOLDER = '—'

export const RUN_STATUS_LABELS: Record<RunStatus, string> = {
  active: 'Active',
  ended: 'Ended',
  failed: 'Failed',
}

export function parseTimestamp(value: string | null | undefined): number | null {
  if (!value) return null
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : ms
}

export function formatTimestamp(value: string | null | undefined): string {
  const ms = parseTimestamp(value)
  return ms === null ? PLACEHOLDER : new Date(ms).toLocaleString()
}

// 45s, 2m 05s, 1h 02m 03s
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return PLACEHOLDER
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSec / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  const pad = (n: number) => String(n).padStart(2, '0')

  if (hours > 0) return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
  if (minutes > 0) return `${minutes}m ${pad(seconds)}s`
  return `${seconds}s`
}
