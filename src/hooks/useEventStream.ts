import { useEffect, useState } from 'react'
import { DEFAULT_API_BASE_URL } from '../services/api'
import type { StoredEvent } from '../types/types'

// TODO(contract): confirm with Karunathilaka that 200 is the intended backfill size.
export const STREAM_BACKFILL = 200

export const STREAM_RETRYING_MESSAGE = 'Backend connection lost. Retrying via SSE (Last-Event-ID)...'
export const STREAM_CLOSED_MESSAGE =
  'Event stream closed by the browser; it will not retry automatically. Reload the page to reconnect.'

export interface UseEventStreamResult {
  events: StoredEvent[]
  // TODO(contract): the plan says this holds the heartbeat's dropped_count, but
  // StoredEvent has no dropped_count field. Until the contract says where it
  // lives, the whole HEARTBEAT event is kept and the dashboard reads
  // dropped_count from RunRecord.
  lastHeartbeat: StoredEvent | null
  isConnected: boolean
  connectionError: string | null
  lastEventId: number | null
}

export function buildStreamUrl(apiBaseUrl: string, runId: string | null): string {
  const params = new URLSearchParams()
  if (runId) params.set('run_id', runId)
  params.set('backfill', String(STREAM_BACKFILL))
  return `${apiBaseUrl}/api/stream?${params.toString()}`
}

function insertByRowId(events: StoredEvent[], event: StoredEvent): StoredEvent[] {
  const next = [...events, event]
  const previous = events[events.length - 1]
  if (previous && previous.row_id > event.row_id) {
    next.sort((a, b) => a.row_id - b.row_id)
  }
  return next
}

export interface UseEventStreamOptions {
  // When false no connection is opened, e.g. until the run to stream is known.
  enabled?: boolean
}

export function useEventStream(
  runId: string | null,
  apiBaseUrl: string = DEFAULT_API_BASE_URL,
  { enabled = true }: UseEventStreamOptions = {},
): UseEventStreamResult {
  const [events, setEvents] = useState<StoredEvent[]>([])
  const [lastHeartbeat, setLastHeartbeat] = useState<StoredEvent | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [lastEventId, setLastEventId] = useState<number | null>(null)

  // Reset during render (not in the effect) so the previous run's events are
  // never shown, even for one frame, after switching streams.
  const streamUrl = enabled ? buildStreamUrl(apiBaseUrl, runId) : null
  const [activeStreamUrl, setActiveStreamUrl] = useState(streamUrl)
  if (activeStreamUrl !== streamUrl) {
    setActiveStreamUrl(streamUrl)
    setEvents([])
    setLastHeartbeat(null)
    setIsConnected(false)
    setConnectionError(null)
    setLastEventId(null)
  }

  useEffect(() => {
    if (streamUrl === null) return

    // Scoped to this connection so a reconnect backfill (which replays rows we
    // already have) cannot create duplicate timeline entries.
    const seenRowIds = new Set<number>()
    const source = new EventSource(streamUrl)

    source.onopen = () => {
      setIsConnected(true)
      setConnectionError(null)
    }

    // TODO(contract): onmessage only receives events sent without an "event:"
    // field. If the backend names its events, switch to addEventListener(name).
    source.onmessage = (message: MessageEvent<string>) => {
      let event: StoredEvent
      try {
        event = JSON.parse(message.data) as StoredEvent
      } catch {
        console.warn('useEventStream: ignoring non-JSON message', message.data)
        return
      }

      // TODO(contract): confirm the SSE "id:" line carries row_id.
      const id = Number(message.lastEventId)
      if (message.lastEventId !== '' && Number.isFinite(id)) setLastEventId(id)

      if (event.event_type === 'HEARTBEAT') {
        setLastHeartbeat(event)
        return
      }

      if (seenRowIds.has(event.row_id)) return
      seenRowIds.add(event.row_id)
      setEvents((prev) => insertByRowId(prev, event))
    }

    source.onerror = () => {
      setIsConnected(false)
      // CONNECTING means the browser will retry on its own (sending
      // Last-Event-ID). CLOSED means it has given up, e.g. after an HTTP error
      // status or a non-text/event-stream response.
      // TODO(contract): decide on manual reconnect/backoff once the backend's
      // reconnection behaviour is documented.
      setConnectionError(
        source.readyState === EventSource.CLOSED ? STREAM_CLOSED_MESSAGE : STREAM_RETRYING_MESSAGE,
      )
    }

    return () => {
      source.close()
    }
  }, [streamUrl])

  return { events, lastHeartbeat, isConnected, connectionError, lastEventId }
}
