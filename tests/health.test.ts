import { describe, expect, it } from 'vitest'
import { computeHealth } from '../src/types/health'
import type { RunRecord } from '../src/types/types'

const NOW = new Date('2026-01-01T12:00:00.000Z')

function secondsAgo(seconds: number): string {
  return new Date(NOW.getTime() - seconds * 1000).toISOString()
}

function makeRun(overrides: Partial<RunRecord> = {}): RunRecord {
  return {
    run_id: 'test-run',
    started_at: secondsAgo(60),
    dropped_count: 0,
    status: 'active',
    ...overrides,
  }
}

describe('computeHealth', () => {
  it('is healthy when the last heartbeat was 10s ago', () => {
    const run = makeRun({ last_heartbeat_at: secondsAgo(10) })
    expect(computeHealth(run, 5, NOW)).toBe('healthy')
  })

  it('is unhealthy when the last heartbeat was 16s ago', () => {
    const run = makeRun({ last_heartbeat_at: secondsAgo(16) })
    expect(computeHealth(run, 5, NOW)).toBe('unhealthy')
  })

  it('is still healthy at exactly 3 intervals (15s)', () => {
    const run = makeRun({ last_heartbeat_at: secondsAgo(15) })
    expect(computeHealth(run, 5, NOW)).toBe('healthy')
  })

  it('is unhealthy when no heartbeat has been received', () => {
    expect(computeHealth(makeRun(), 5, NOW)).toBe('unhealthy')
  })

  it('reports ended for ended and failed runs regardless of heartbeat age', () => {
    const stale = secondsAgo(600)
    expect(computeHealth(makeRun({ status: 'ended', last_heartbeat_at: stale }), 5, NOW)).toBe('ended')
    expect(computeHealth(makeRun({ status: 'failed', last_heartbeat_at: stale }), 5, NOW)).toBe('ended')
  })

  it('is unhealthy when the heartbeat timestamp cannot be parsed', () => {
    const run = makeRun({ last_heartbeat_at: 'not-a-timestamp' })
    expect(computeHealth(run, 5, NOW)).toBe('unhealthy')
  })

  it('scales the threshold with the heartbeat interval', () => {
    const run = makeRun({ last_heartbeat_at: secondsAgo(25) })
    expect(computeHealth(run, 10, NOW)).toBe('healthy')
    expect(computeHealth(run, 5, NOW)).toBe('unhealthy')
  })
})
